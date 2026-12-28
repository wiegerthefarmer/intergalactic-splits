# Sculpts the bowlers' heads and hands in Blender and packs them for the game.
#   pip install bpy && python tools/sculpt/sculpt.py
# Shapes are soft blends of simple solids, meshed with OpenVDB, thinned out in
# Blender, and written to game/sculpts.js. A head is measured from between the
# eyes and a right hand from the wrist, both in the units of game/figure.js.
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

# What sets one head apart from another. `wide`, `long` and `jaw` shape the head,
# `eye` is the size of an eyeball and `nose` is its size, height and reach.
base = dict(wide=1, long=.0, jaw=.225, chin=.05, cheek=.075, eye=.092, eyeY=.055, nose=(.05, .044, .055), noseY=-.075, ear=1, mouth=.165, brow=.03)
hers = dict(base, jaw=.2, chin=.034, eye=.098, nose=(.034, .03, .04), ear=.72, mouth=.145, brow=.012, cheek=.082)
builds = {
 'Man Classic': dict(base),
 'Man Tall': dict(base, wide=.9, long=.045, jaw=.18, chin=.06, nose=(.04, .062, .085), noseY=-.085, ear=1.1, eye=.086, mouth=.15),
 'Man Strong': dict(base, wide=1.02, jaw=.275, chin=.085, nose=(.068, .046, .05), ear=.85, eye=.084, brow=.042, mouth=.185),
 'Man Stout': dict(base, wide=1.06, long=-.015, jaw=.27, chin=.03, cheek=.105, nose=(.07, .062, .07), ear=1.15, mouth=.17),
 'Man Small': dict(base, wide=.96, long=-.03, jaw=.19, nose=(.044, .04, .07), ear=1.35, eye=.1, mouth=.15),
 'Woman Classic': dict(hers),
 'Woman Tall': dict(hers, wide=.9, long=.045, jaw=.16, nose=(.028, .036, .068), mouth=.13, eye=.094),
 'Woman Small': dict(hers, wide=.99, long=-.03, jaw=.205, nose=(.032, .027, .034), eye=.106, cheek=.092, mouth=.14),
 'Woman Stout': dict(hers, wide=1.04, jaw=.245, cheek=.105, nose=(.042, .034, .042), mouth=.155),
 'Woman Strong': dict(hers, wide=.97, jaw=.215, chin=.046, nose=(.044, .034, .042), mouth=.165, eye=.094),
}
def head(p, smile, style):
    # Only the left half is sculpted; the game mirrors it.
    clay = style == 'clay'
    c = Clay((-.049, -.54, -.42), (.49, .42, .6), .007); X, Y, Z = np.moveaxis(c.grid, -1, 0); w, r = p['wide'], p['eye']
    if clay:
        # One soft lump: a round skull that runs down into a heavy loaf of a jaw.
        c.add(c.ball((0, .085, -.015), (.332, .3, .335)))
        c.add(c.ball((0, -.17-p['long'], .03), (p['jaw']*1.12*w, .2, .265)), .16)
        c.add(c.ball((0, -.2-p['long'], .15), (p['mouth']*1.35, .13, .17)), .1)
        c.add(c.ball((0, -.345-p['long'], .2), (p['chin']*1.5, p['chin'], .07)), .09)
        c.both(lambda s: c.ball((s*p['mouth']*1.12, -.13-p['long']*.5+(.025 if smile else 0), .2), (p['cheek'],)*3), .09)
        ex, ey, ez = r*.99, p['eyeY'], .262
        c.both(lambda s: c.ball((s*ex, ey, ez-.03), (r*1.12, r*1.12, r*.9)), .05)
        my, W, curl, deep = -.235-p['long'], p['mouth']*(1.12 if smile else 1), .05 if smile else 0, .085 if smile else 0
        nx, ny, nz = p['nose']; at = (0, p['noseY'], .335 + nz*.6); c.add(c.ball(at, (nx, ny, nz)), .03)
        e = p['ear']; turned = lambda s: np.array(spin('y', s*.55)) @ np.array(spin('x', -.12))
        c.both(lambda s: c.ball((s*.335, -.03, -.01), (.03, .085*e, .062*e), turned(s)), .025)
        c.both(lambda s: c.ball((s*.366, -.028, .012), (.022, .05*e, .034*e), turned(s)), .018, cut=True)
        # The dents and lumps that thumbs leave behind.
        c.d += .0032*np.sin(X*31+Y*17+1)*np.sin(Y*37-Z*13)*np.sin(Z*29+X*11+2)
    else:
        # A foam puppet: a tall dome over a wide mouth that hinges the whole face.
        c.add(c.ball((0, .1, -.015), (.335*max(.95, w), .29, .335)))
        c.add(c.ball((0, -.18-p['long'], .055), (.3*w, .235, .31)), .14)
        c.add(c.ball((0, -.13-p['long'], .2), (.24*w, .16, .2)), .09)
        ex, ey, ez = r*1.05, .075, .3; at = (0, -.045, .43)
        my, W, curl, deep = -.165-p['long'], .235*w, .035 if smile else -.004, .135 if smile else .028
    line = lambda x: my + curl*(x/W)**2; under = lambda x: line(x) - deep*np.sqrt(np.maximum(0, 1-(x/W)**2))
    skin = c.d.copy()
    def front(x, y):
        column = skin[tuple(np.round((np.array([abs(x), y]) - c.low[:2]) / c.step).astype(int))]
        solid = np.flatnonzero(column < 0)
        if not len(solid): return 0
        i = solid[-1]; return c.low[2] + c.step*(i + column[i]/(column[i]-column[i+1]))
    us = np.linspace(0, 1, 11)
    if deep:
        gap = np.maximum(np.maximum(Y - line(X), under(X) - Y) * .85, np.abs(X) - W*.99)
        # A soft roll around the opening, then the opening itself.
        c.add(np.maximum(np.abs(gap) - (.012 if clay else .016), skin - .008), .014)
        c.cut(np.maximum(gap, (.12 if clay else .08) - Z), .012)
    else:
        for a, b in zip(us, us[1:]): c.cut(c.rod((a*W, line(a*W), front(a*W, my)+.006), (b*W, line(b*W), front(b*W, my)+.006), .008), .016)
    if clay: c.both(lambda s: c.ball((s*(W+.012), line(W), front(W+.01, line(W))+.012), (.012, .026, .018)), .03, cut=True)
    fine = lambda q: .8 if q.z > .16 and q.y < .02 and abs(q.x) < W+.05 else .5 if q.z > .05 or q.x > .29 else .1
    v, n, f = c.mesh(3000, fine, half=True)
    # Four masks for the paint: unused, shade in the creases, inside of the mouth, blush.
    calm = c.calm(); shade = np.mean([np.clip(c.sample(calm, v + n*h)/h, 0, 1) for h in (.014, .03, .06)], 0)
    zf = np.array([front(min(abs(x), W), np.clip(y, my-deep, my+.05)) for x, y in v[:, :2]])
    inside = np.clip((zf - v[:, 2] - .014)/.012, 0, 1) * (np.abs(v[:, 0]) < W+.006) * (v[:, 1] < line(v[:, 0])+.04) * (v[:, 1] > under(v[:, 0])-.006) if deep else np.zeros(len(v))
    blob = lambda x, y, z, r: np.exp(-(((np.abs(v[:, 0])-x)**2 + (v[:, 1]-y)**2 + (v[:, 2]-z)**2)/r**2))
    blush = np.clip(blob(p['mouth']*1.2, -.11-p['long']*.5, .28, .085) + (.8*blob(*at, .07) + .6*blob(.36, -.03, 0, .08) if clay else 0), 0, 1)
    num = lambda q: round(float(q), 4)
    look = dict(mouth=[num(q) for q in (my, W, curl, deep, front(0, my-deep*.4), front(W*.8, line(W*.8)))], eye=[num(q) for q in (ex, ey, ez, r)], nose=[num(q) for q in (*at[1:], p['nose'][0])], brow=p['brow'])
    return (v, n, f, np.stack([np.zeros(len(v)), shade, inside, blush], -1)), look

def hand():
    # A relaxed right hand hanging down: palm toward +x, thumb toward +z. The
    # wrist is the origin and game/figure.js scales it.
    c = Clay((-.075, -.215, -.1), (.1, .04, .155), .0028)
    c.add(c.rod((0, .03, 0), (0, -.02, 0), .034, .036, (1.18, 1, .92)))
    c.add(c.ball((-.002, -.056, -.004), (.027, .047, .053)), .02)
    c.add(c.ball((.012, -.045, .028), (.024, .04, .024)), .016)
    c.add(c.ball((.012, -.052, -.032), (.019, .035, .02)), .014)
    part = [c.d.copy(), None, None]
    fingers = Clay.__new__(Clay); fingers.__dict__.update(c.__dict__); fingers.d = np.full_like(c.d, 9)
    knuckles = []
    for i, (z, long, r) in enumerate([(.038, .94, .0145), (.012, 1.04, .015), (-.0135, .97, .0142), (-.037, .78, .0125)]):
        fan = (z - .002) * .16
        a, b = np.array((-.006, -.088 + abs(z)*.12, z)), np.array((-.001, -.088 - .042*long, z + fan*.5))
        m, e = b + (.004, -.03*long, fan*.35), b + (.013, -.053*long, fan*.6)
        one = fingers.soft(fingers.rod(a, b, r*1.08, r*.98), fingers.rod(b, m, r*.98, r*.92), .004)
        one = fingers.soft(one, fingers.rod(m, e, r*.92, r*.78), .004)
        fingers.d = np.minimum(fingers.d, one); c.add(one, .011)
    thumb = c.soft(c.rod((.012, -.03, .038), (.026, -.062, .074), .021, .0175), c.rod((.026, -.062, .074), (.031, -.1, .092), .0175, .0125), .006)
    c.add(thumb, .014)
    v, n, f = c.mesh(1500)
    at = np.clip(((v - c.low) / c.step).round().astype(int), 0, np.array(c.d.shape) - 1); g = tuple(at.T)
    near = np.clip((part[0][g] - thumb[g]) / .02 + .5, 0, 1) * (v[:, 2] > .025) * (fingers.d[g] > thumb[g])
    step = lambda y, a, b: (lambda t: t*t*(3-2*t))(np.clip((y - a) / (b - a), 0, 1))
    digit, tip = step(-v[:, 1], .074, .1), step(-v[:, 1], .117, .14)
    w = np.stack([(1-near)*(1-digit), (1-near)*digit*(1-tip), (1-near)*digit*tip, near], 1)
    return v, n, f, w

def pack(v, n, f, w=None):
    scale = np.abs(v).max() / 32767
    raw = [np.round(v/scale).astype('<i2').tobytes(), f.astype('<u2').tobytes(), np.round(n*127).astype('i1').tobytes()]
    if w is not None: raw.append(np.round(w*255).astype('u1').tobytes())
    return dict(n=len(v), f=len(f), scale=round(float(scale), 10), weights=w is not None, data=base64.b64encode(b''.join(raw)).decode())

bpy.ops.wm.read_factory_settings(use_empty=True)
only = sys.argv[1:]; out = Path(__file__).resolve().parents[2] / 'game/sculpts.js'
def carve(job):
    style, name, mood = job; clay, look = head(builds[name], mood == 'smile', style)
    return dict(pack(*clay), **look)

if __name__ == '__main__':
    jobs = [(style, name, mood) for style in ('clay', 'puppet') for name in builds if not only or name in only for mood in ('rest', 'smile')]
    with multiprocessing.get_context('fork').Pool(4) as pool: done = pool.map(carve, jobs, 1)
    heads = {}
    for (style, name, mood), one in zip(jobs, done): heads.setdefault(style, {}).setdefault(name, {})[mood] = one
    text = '// Written by tools/sculpt/sculpt.py. Do not edit.\n'
    text += 'export const heads=' + json.dumps(heads, separators=(',', ':')) + '\nexport const palm=' + json.dumps(pack(*hand()), separators=(',', ':')) + '\n'
    out.write_text(text); print(len(jobs), one['n'], one['f'], len(text))
