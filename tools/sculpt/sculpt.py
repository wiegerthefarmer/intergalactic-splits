# Sculpts the puppets' heads in Blender and packs them for the game.
#   pip install bpy && python tools/sculpt/sculpt.py
# Name heads after the command to sculpt only those.
# Shapes are soft blends of simple solids, meshed with OpenVDB, thinned out in
# Blender, and written to game/sculpts.js. A head is measured from between the
# eyes, in the units of game/figure.js.
import base64, json, multiprocessing, sys
from pathlib import Path
import numpy as np
import bpy, bmesh
bpy.utils.expose_bundled_modules()
import openvdb

class Clay:
    def __init__(self, low, high, step):
        self.low, self.step = np.array(low, float), step
        axes = [np.arange(a, b, step) for a, b in zip(low, high)]
        self.grid = np.stack(np.meshgrid(*axes, indexing='ij'), -1).astype(np.float32)
        self.d = np.full(self.grid.shape[:3], 9, np.float32)
    @staticmethod
    def soft(a, b, k):
        h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
        return b + (a - b) * h - k * h * (1 - h)
    def add(self, d, k=.03): self.d = self.soft(self.d, d, k)
    def cut(self, d, k=.03): self.d = -self.soft(-self.d, d, k)
    def ball(self, at, r, turn=None):
        p = self.grid - np.array(at, np.float32); r = np.broadcast_to(np.array(r, np.float32), 3)
        if turn is not None: p = p @ np.array(turn, np.float32)
        q = np.linalg.norm(p / r, axis=-1); g = np.linalg.norm(p / r**2, axis=-1)
        return q * (q - 1) / np.maximum(g, 1e-6)
    def rod(self, a, b, ra, rb=None, flat=None):
        a, b = np.array(a, np.float32), np.array(b, np.float32); rb = ra if rb is None else rb
        ab = b - a; h = np.clip(((self.grid - a) @ ab) / (ab @ ab), 0, 1)
        q = self.grid - a - h[..., None] * ab
        if flat is not None: q = q * np.array(flat, np.float32)
        return np.linalg.norm(q, axis=-1) - (ra + (rb - ra) * h)
    def both(self, make, k=.03, cut=False):
        for side in (-1, 1): (self.cut if cut else self.add)(make(side), k)
    def sample(self, grid, q):
        at = (q - self.low) / self.step; i = np.clip(at.astype(int), 0, np.array(self.d.shape) - 2); t = np.clip(at - i, 0, 1)
        return sum(np.prod(np.where(np.array(k), t, 1 - t), -1) * grid[tuple((i + k).T)] for k in np.ndindex(2, 2, 2))
    def calm(self, times=2):
        # The clay with its finest ripples smoothed out, for shading.
        d = self.d
        for _ in range(times):
            for axis in range(3):
                q = np.pad(d, [(1, 1) if k == axis else (0, 0) for k in range(3)], 'edge'); at = lambda a, b: q[tuple(slice(a, b) if k == axis else slice(None) for k in range(3))]
                d = at(0, -2)*.25 + at(1, -1)*.5 + at(2, None)*.25
        return d
    def mesh(self, faces, keep=None, half=False):
        vdb = openvdb.FloatGrid(9.0); vdb.copyFromArray(self.d); vdb.transform = openvdb.createLinearTransform(1.0)
        points, _, quads = vdb.convertToPolygons(0.0, 0.0)
        m = bpy.data.meshes.new('clay'); m.from_pydata((points * self.step + self.low).tolist(), [], quads[:, ::-1].tolist())
        if half:
            b = bmesh.new(); b.from_mesh(m)
            bmesh.ops.bisect_plane(b, geom=[*b.verts, *b.edges, *b.faces], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
            b.to_mesh(m); b.free()
        o = bpy.data.objects.new('clay', m); bpy.context.collection.objects.link(o)
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        if keep:
            # Spend triangles where they show: on the features, not the scalp.
            g = o.vertex_groups.new(name='keep')
            for v in m.vertices: g.add([v.index], keep(v.co), 'REPLACE')
        d = o.modifiers.new('thin', 'DECIMATE'); d.ratio = faces / sum(len(q.vertices) - 2 for q in m.polygons)
        if keep: d.vertex_group = 'keep'; d.invert_vertex_group = True; d.vertex_group_factor = 1
        bpy.ops.object.modifier_apply(modifier='thin')
        m = o.data; m.calc_loop_triangles()
        v = np.array([p.co for p in m.vertices]); f = np.array([t.vertices for t in m.loop_triangles])
        bpy.data.objects.remove(o)
        seam = np.abs(v[:, 0]) < 1e-4
        if half: v[seam, 0] = 0
        # Shading follows the clay itself, so few triangles still look smooth.
        n = np.stack(np.gradient(self.calm() if half else self.d, self.step), -1); at = (v - self.low) / self.step
        i = np.clip(at.astype(int), 0, np.array(self.d.shape) - 2); t = at - i; out = 0
        for c in np.ndindex(2, 2, 2):
            w = np.prod(np.where(np.array(c), t, 1 - t), -1); out = out + w[:, None] * n[tuple((i + c).T)]
        if half: out[seam, 0] = 0
        n = out / np.linalg.norm(out, axis=1, keepdims=True)
        a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
        wrong = np.einsum('ij,ij->i', np.cross(b - a, c - a), n[f].mean(1)) < 0
        f[wrong] = f[wrong][:, ::-1]
        return v, n, f

def spin(axis, a):
    c, s = np.cos(a), np.sin(a)
    return {'x': [[1,0,0],[0,c,-s],[0,s,c]], 'y': [[c,0,s],[0,1,0],[-s,0,c]], 'z': [[c,-s,0],[s,c,0],[0,0,1]]}[axis]

# What sets one puppet apart from another. `skull` and `jaw` are the half sizes
# and height of the two halves of the foam, `long` drops the jaw, `eye` is the
# size of an eyeball, `gap` how far apart they sit and `nose` half its size.
base = dict(skull=(.335, .29, .335, .1), jaw=(.3, .235, .31, -.18), long=0, eye=.094, gap=1.05, eyeY=.075, nose=(.066, .06, .06), noseY=-.045, mouth=.235, mouthY=-.165, brow=.03, cheek=0)
hers = dict(base, jaw=(.285, .225, .305, -.18), eye=.102, eyeY=.07, nose=(.05, .047, .05), mouth=.21, brow=.013, cheek=.04)
toon = dict(base, skull=(.343, .31, .33, .06), jaw=(.325, .24, .31, -.13), eye=.1, eyeY=.06, nose=(.074, .068, .07), noseY=-.06, mouth=.245, mouthY=-.17, brow=.034)
builds = {
 'Man Classic': dict(base),
 'Man Tall': dict(base, skull=(.318, .29, .335, .1), jaw=(.245, .25, .3, -.18), long=.055, eye=.086, nose=(.05, .085, .066), noseY=-.07, mouth=.19, brow=.034),
 'Man Strong': dict(base, jaw=(.345, .24, .315, -.2), eye=.082, eyeY=.085, nose=(.085, .056, .056), mouth=.265, brow=.042),
 'Man Stout': dict(base, jaw=(.35, .22, .32, -.16), eye=.09, nose=(.088, .08, .08), noseY=-.04, mouth=.25, cheek=.07),
 'Man Small': dict(base, jaw=(.27, .2, .3, -.15), long=-.02, eye=.108, gap=1.0, nose=(.048, .044, .06), mouth=.2, brow=.024),
 'Woman Classic': dict(hers),
 'Woman Tall': dict(hers, skull=(.318, .29, .335, .1), jaw=(.235, .245, .295, -.18), long=.05, eye=.095, nose=(.036, .05, .068), noseY=-.06, mouth=.175, cheek=0),
 'Woman Small': dict(hers, jaw=(.28, .2, .3, -.15), long=-.02, eye=.112, nose=(.043, .038, .045), mouth=.19),
 'Woman Stout': dict(hers, jaw=(.335, .215, .315, -.16), nose=(.06, .055, .06), mouth=.23, cheek=.07),
 'Woman Strong': dict(hers, jaw=(.305, .235, .31, -.19), eye=.096, nose=(.062, .046, .05), mouth=.235, brow=.016),
 'Human Classic': dict(toon),
 'Human Tall': dict(toon, jaw=(.28, .26, .3, -.16), long=.03, eye=.094, nose=(.058, .092, .08), noseY=-.075, mouth=.215),
 'Human Stout': dict(toon, jaw=(.36, .23, .325, -.13), eye=.092, nose=(.092, .08, .08), cheek=.075),
 'Human Small': dict(toon, jaw=(.3, .21, .3, -.11), eye=.114, nose=(.055, .05, .055), mouth=.215),
 'Human Strong': dict(toon, jaw=(.355, .25, .32, -.16), eye=.088, nose=(.098, .066, .07), mouth=.27, brow=.044),
 'Cat': dict(base, skull=(.405, .305, .33, .0), jaw=(.32, .19, .29, -.12), eye=.105, gap=1.12, eyeY=.075, nose=(.04, .028, .03), noseY=-.035, mouth=.2, mouthY=-.125, cheek=.08, brow=.022),
 'Yeti': dict(base, skull=(.395, .36, .335, .05), jaw=(.35, .21, .29, -.16), eye=.096, eyeY=.06, nose=(.075, .055, .05), noseY=-.05, mouth=.25, mouthY=-.165, brow=.045),
 'Alien': dict(base, skull=(.415, .33, .345, .11), jaw=(.21, .19, .26, -.19), eye=.118, gap=1.2, eyeY=.09, nose=(.028, .022, .026), noseY=-.07, mouth=.15, mouthY=-.175, brow=.02),
}
# Heads that are not foam balls. Each returns the clay before the mouth is cut.
def pin(c, p):
    c.add(c.ball((0, .1, 0), (.335, .345, .325))); c.add(c.ball((0, -.32, 0), (.17, .2, .17)), .16)
    c.add(c.ball((0, p['mouthY']-.01, .16), (p['mouth']*1.12, .15, .15)), .09)
def pumpkin(c, p):
    X, Y, Z = np.moveaxis(c.grid, -1, 0); around = np.arctan2(X, Z)
    c.add(c.ball((0, -.02, 0), (.44, .325, .39)))
    c.add(c.ball((0, p['mouthY'], .2), (p['mouth']*1.05, .15, .19)), .09)
    c.d = c.d + .055*(1-np.abs(np.cos(around*5)))**1.7*np.clip(1.25-np.abs(Y+.02)/.34, 0, 1)*np.clip((Y+.4)/.2, .35, 1)
    c.cut(c.ball((0, .35, 0), (.14, .09, .14)), .07)
def octopus(c, p):
    # A soft bag of a head that leans back over a small face, with eyes on bumps.
    c.add(c.ball((0, .25, -.09), (.37, .35, .37), spin('x', .25)))
    c.add(c.ball((0, .0, .0), (.275, .28, .28)), .17)
    c.add(c.ball((0, -.17, .04), (.265, .15, .25)), .1)
    c.both(lambda s: c.ball((s*.155, .05, .17), (.115, .12, .11)), .07)
    c.add(c.ball((0, p['mouthY']-.0, .19), (p['mouth']*1.15, .12, .14)), .07)
def dinosaur(c, p):
    # A long flat snout in front of a small skull, with heavy brows.
    c.add(c.ball((0, .11, -.07), (.29, .27, .31)))
    c.add(c.ball((0, -.1, -.04), (.27, .25, .27)), .12)
    c.add(c.ball((0, -.035, .25), (.235, .135, .285)), .1)
    c.add(c.ball((0, -.215, .2), (.225, .105, .29)), .07)
    c.both(lambda s: c.ball((s*.1, .055, .45), (.06, .045, .055)), .045)
    c.both(lambda s: c.ball((s*.155, .235, .12), (.1, .06, .13), spin('x', -.25)), .05)
    c.both(lambda s: c.ball((s*.112, .07, .505), (.021, .017, .03)), .012, cut=True)
def dragon(c, p):
    # Narrower, with round nostrils to smoke from and wide cheeks.
    c.add(c.ball((0, .1, -.05), (.3, .275, .31)))
    c.add(c.ball((0, -.11, -.03), (.28, .23, .27)), .12)
    c.add(c.ball((0, -.045, .22), (.19, .125, .26)), .09)
    c.add(c.ball((0, -.03, .4), (.165, .1, .1)), .07)
    c.add(c.ball((0, -.205, .18), (.185, .095, .27)), .07)
    c.both(lambda s: c.ball((s*.095, .055, .43), (.062, .058, .06)), .035)
    c.both(lambda s: c.ball((s*.1, .066, .495), (.029, .025, .035)), .012, cut=True)
    c.both(lambda s: c.ball((s*.235, -.115, .04), (.085, .09, .11)), .07)
def frog(c, p):
    # Wide and flat, nearly all mouth, with the eyes on top.
    c.add(c.ball((0, .0, -.03), (.4, .235, .33)))
    c.add(c.ball((0, -.17, .02), (.385, .17, .33)), .1)
    c.add(c.ball((0, p['mouthY'], .15), (p['mouth']*1.08, .13, .21)), .09)
    c.both(lambda s: c.ball((s*.2, .2, .08), (.135, .14, .135)), .06)
    c.both(lambda s: c.ball((s*.055, .035, .335), (.014, .01, .03)), .012, cut=True)
def fish(c, p):
    # A round goldfish seen from the front, with a pout.
    c.add(c.ball((0, .02, -.03), (.265, .29, .33)))
    c.add(c.ball((0, .0, -.3), (.08, .13, .16)), .16)
    c.add(c.ball((0, p['mouthY'], .22), (p['mouth']*1.5, .115, .13)), .07)
    c.both(lambda s: c.ball((s*.2, .1, .1), (.1, .12, .11)), .06)
def mummy(c, p):
    # Hollow cheeks and a long jaw under the bandages.
    c.add(c.ball((0, .1, -.013), (.33, .29, .33)))
    c.add(c.ball((0, -.19, .045), (.265, .235, .29)), .13)
    c.add(c.ball((0, p['mouthY']+.02, .2), (p['mouth']*1.05, .15, .18)), .09)
    c.both(lambda s: c.ball((s*.3, -.13, .16), (.07, .1, .09)), .08, cut=True)
def bear(c, p):
    # A broad head on heavy cheeks, with a short muzzle that holds the mouth and round ears.
    c.add(c.ball((0, .07, -.03), (.375, .32, .33)))
    c.add(c.ball((0, -.15, .02), (.37, .23, .3)), .13)
    c.add(c.ball((0, -.115, .24), (.215, .165, .2)), .08)
    c.add(c.ball((0, p['mouthY']-.03, .2), (p['mouth']*1.1, .14, .19)), .07)
    c.both(lambda s: c.ball((s*.285, .315, -.04), (.115, .115, .06)), .035)
    c.both(lambda s: c.ball((s*.288, .318, .03), (.07, .07, .045)), .03, cut=True)
def snail(c, p):
    # A soft, narrow head that leans into a long upper lip. The eyes are up on stalks.
    c.add(c.ball((0, .03, -.02), (.27, .235, .28)))
    c.add(c.ball((0, -.13, .05), (.285, .2, .29)), .14)
    c.add(c.ball((0, p['mouthY']+.01, .2), (p['mouth']*1.1, .125, .17)), .09)
    c.both(lambda s: c.ball((s*.135, .2, .05), (.085, .1, .085)), .07)
    c.both(lambda s: c.ball((s*.05, .0, .335), (.013, .009, .03)), .012, cut=True)
forms = {'Bear': bear, 'Snail': snail, 'Pin': pin, 'Pumpkin': pumpkin, 'Octopus': octopus, 'Dinosaur': dinosaur, 'Dragon': dragon, 'Frog': frog, 'Fish': fish, 'Mummy': mummy}
builds |= {
 'Pin': dict(base, eye=.09, gap=1.06, eyeY=.105, nose=(.045, .04, .045), noseY=.0, mouth=.18, mouthY=-.095, brow=.026, ez=.26, deep=.115),
 'Pumpkin': dict(base, nose=(.04, .04, .03), noseY=-.03, mouth=.27, mouthY=-.125, deep=.13, holes=(.165, .005, .098, .155), faces=4200),
 'Octopus': dict(base, eye=.105, gap=1.42, eyeY=.06, ez=.2, nose=(.02, .02, .02), mouth=.165, mouthY=-.155, deep=.12, brow=.026, tall=.68),
 'Dinosaur': dict(base, eye=.088, gap=1.72, eyeY=.15, ez=.165, nose=(.02, .02, .02), mouth=.215, mouthY=-.125, deep=.12, brow=.036, faces=2600),
 'Dragon': dict(base, eye=.092, gap=1.55, eyeY=.145, ez=.17, nose=(.02, .02, .02), mouth=.18, mouthY=-.125, deep=.115, brow=.03, faces=2600),
 'Frog': dict(base, eye=.112, gap=1.8, eyeY=.255, ez=.125, nose=(.02, .02, .02), mouth=.32, mouthY=-.095, deep=.14, brow=.022, faces=2500),
 'Fish': dict(base, eye=.11, gap=1.7, eyeY=.11, ez=.155, nose=(.02, .02, .02), mouth=.095, mouthY=-.1, deep=.085, brow=.02, back=.52),
 'Bear': dict(base, eye=.088, gap=1.5, eyeY=.1, ez=.235, nose=(.062, .044, .045), noseY=-.035, mouth=.2, mouthY=-.17, deep=.12, brow=.036, tall=.48),
 'Snail': dict(base, eye=.1, gap=1.5, eyeY=.1, ez=.2, nose=(.02, .02, .02), mouth=.225, mouthY=-.12, deep=.125, brow=.02),
 'Mummy': dict(base, eye=.1, eyeY=.07, nose=(.04, .04, .035), noseY=-.05, mouth=.215, mouthY=-.18, brow=.026),
}
def head(p, form=None):
    # A tall dome over a wide mouth that hinges the whole face. Only the left
    # half is sculpted; the game mirrors it. The mouth is open, and the game's joints shut it.
    c = Clay((-.049, -.54, -p.get('back', .42)), (.49, p.get('tall', .46), .6), .007); X, Y, Z = np.moveaxis(c.grid, -1, 0); r, long = p['eye'], p['long']
    (a, b, d, y), (ja, jb, jd, jy) = p['skull'], p['jaw']
    if form: form(c, p)
    else:
        c.add(c.ball((0, y, -.013), (a, b, d)))
        c.add(c.ball((0, jy-long, .055), (ja, jb, jd)), .14)
        c.add(c.ball((0, p['mouthY']+.035-long, .2), (p['mouth']*1.02, .16, .2)), .09)
        if p['cheek']: c.both(lambda s: c.ball((s*p['mouth']*1.02, p['mouthY']+.05-long, .2), (p['cheek']*1.1,)*3), .08)
    ex, ey, ez = r*p['gap'], p['eyeY'], p.get('ez', .3 - (p['gap'] - 1.05)*.25)
    my, W, curl, deep = p['mouthY']-long, p['mouth'], .035, p.get('deep', .135)
    line = lambda x: my + curl*(x/W)**2; under = lambda x: line(x) - deep*np.sqrt(np.maximum(0, 1-(x/W)**2))
    skin = c.d.copy()
    def front(x, y):
        column = skin[tuple(np.round((np.array([abs(x), y]) - c.low[:2]) / c.step).astype(int))]; solid = np.flatnonzero(column < 0)
        if not len(solid): return 0
        i = solid[-1]; return c.low[2] + c.step*(i + column[i]/(column[i]-column[i+1]))
    # A soft roll around the opening, then the opening itself.
    gap = np.maximum(np.maximum(Y - line(X), under(X) - Y) * .85, np.abs(X) - W*.99)
    c.add(np.maximum(np.maximum(np.abs(gap) - .016, skin - .008), .03 - Z), .014)
    c.cut(np.maximum(gap, .08 - Z), .012)
    # Carved eyes and nose: triangles with round corners, each with a soft hem.
    holes, carved = p.get('holes'), np.full(c.d.shape, 9, np.float32)
    wedge = lambda x, y, base, wide, high: np.maximum((np.abs(x)*high + (y - base)*wide - wide*high)/np.hypot(high, wide), base - y)
    if holes:
        hx, hy, hw, hh = holes
        carved = np.minimum(wedge(np.abs(X) - hx, Y, hy, hw, hh), wedge(X, Y, -.062, .036, .056))
        c.add(np.maximum(np.maximum(np.abs(carved) - .013, skin - .006), .03 - Z), .012)
        c.cut(np.maximum(carved, .1 - Z), .014)
    v, n, f = c.mesh(p.get('faces', 2300), lambda q: .8 if q.z > .16 and (q.y < .02 or holes and abs(abs(q.x)-hx) < hw+.03 and q.y < hy+hh+.03) and abs(q.x) < W+.05 else .4 if q.z > .05 else .15, half=True)
    # Four masks for the paint: unused, shade in the creases, inside of the mouth, blush.
    calm = c.calm(); shade = np.mean([np.clip(c.sample(calm, v + n*h)/h, 0, 1) for h in (.014, .03, .06)], 0)
    zf = np.array([front(min(abs(x), W), np.clip(y, my-deep, my+.05)) for x, y in v[:, :2]])
    inside = np.clip((zf - v[:, 2] - .014)/.012, 0, 1) * (np.abs(v[:, 0]) < W+.006) * (v[:, 1] < line(v[:, 0])+.04) * (v[:, 1] > under(v[:, 0])-.006) * (v[:, 2] > -.1)
    if holes: inside = np.maximum(inside, (c.sample(carved, v) < .01) * np.clip((-c.sample(skin, v) - .02)/.02, 0, 1) * (v[:, 2] > .05))
    blush = np.exp(-(((np.abs(v[:, 0])-W*1.05)**2 + (v[:, 1]-my-.075)**2 + (v[:, 2]-.25)**2)/.085**2))
    num = lambda q: round(float(q), 4)
    look = dict(mouth=[num(q) for q in (my, W, curl, deep, front(0, my-deep*.4), front(W*.8, line(W*.8)))], eye=[num(q) for q in (ex, ey, ez, r)], nose=[p['noseY']-long*.4, *p['nose']], brow=p['brow'])
    if holes: look['holes'] = holes
    return (v, n, f, np.stack([np.zeros(len(v)), shade, inside, blush], -1)), look

def pack(v, n, f, w=None):
    scale = np.abs(v).max() / 32767
    raw = [np.round(v/scale).astype('<i2').tobytes(), f.astype('<u2').tobytes(), np.round(n*127).astype('i1').tobytes()]
    if w is not None: raw.append(np.round(w*255).astype('u1').tobytes())
    return dict(n=len(v), f=len(f), scale=round(float(scale), 10), weights=w is not None, data=base64.b64encode(b''.join(raw)).decode())

bpy.ops.wm.read_factory_settings(use_empty=True)
only = sys.argv[1:]; out = Path(__file__).resolve().parents[2] / 'game/sculpts.js'
def carve(name):
    clay, look = head(builds[name], forms.get(name)); return dict(pack(*clay), **look)

if __name__ == '__main__':
    jobs = [name for name in builds if not only or name in only]
    with multiprocessing.get_context('fork').Pool(4) as pool: heads = dict(zip(jobs, pool.map(carve, jobs, 1)))
    # Heads that were not named stay as they are.
    if only: heads = json.loads(out.read_text().split('export const heads=')[1]) | heads
    text = '// Written by tools/sculpt/sculpt.py. Do not edit.\n'
    text += 'export const heads=' + json.dumps(heads, separators=(',', ':')) + '\n'
    out.write_text(text); print(len(jobs), 'heads', len(text))
