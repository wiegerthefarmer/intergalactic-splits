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

# The eyeball every face is built around, and the opening of the lids.
EYE = dict(x=.128, z=.222, r=.076)

# What sets one face apart from another.
base = dict(face=(.258, .262, .268), jaw=.168, jawY=-.212, jawR=.07, chin=(.07, .052, .058), chinY=-.35, chinZ=.225, cheek=.062, cheekY=-.1, cheekX=.168,
    brow=.03, browY=.088, bridge=.022, nose=.372, noseY=-.112, tip=.036, wing=.021, nostril=.034, hump=0, ear=.9, plump=.08,
    open=(.066, .041, .033), tilt=.0, mouthY=-.222, w=.1, up=.0095, low=.0145)
hers = dict(base, jaw=.126, jawR=.062, chin=(.044, .046, .05), chinY=-.345, chinZ=.22, brow=.018, bridge=.016, nose=.36, tip=.029, wing=.016, nostril=.027, ear=.76,
    open=(.068, .046, .034), tilt=.1, w=.092, up=.0125, low=.0175, cheek=.066)
# One face for each build, so no two regulars share a head.
faces = {
 'Man Classic': dict(base),
 'Man Tall': dict(base, face=(.24, .275, .262), jaw=.14, jawR=.062, chin=(.054, .06, .06), chinY=-.372, nose=.388, noseY=-.12, tip=.033, bridge=.021, hump=.014, plump=.05, cheek=.055, cheekX=.172, open=(.065, .036, .03)),
 'Man Strong': dict(base, face=(.27, .262, .268), jaw=.178, jawY=-.215, jawR=.08, chin=(.084, .058, .06), chinY=-.352, chinZ=.232, brow=.038, browY=.084, nose=.37, tip=.042, wing=.028, nostril=.043, bridge=.029, up=.0155, low=.02, w=.106, open=(.066, .037, .031)),
 'Man Stout': dict(base, face=(.282, .262, .27), jaw=.165, jawY=-.21, jawR=.1, chin=(.066, .05, .058), chinY=-.342, cheek=.08, cheekY=-.115, plump=.12, nose=.384, noseY=-.118, tip=.05, wing=.03, nostril=.043, bridge=.026, ear=1.0),
 'Man Small': dict(base, face=(.256, .25, .262), jaw=.138, jawR=.07, chin=(.052, .046, .054), chinY=-.338, nose=.362, tip=.037, wing=.02, brow=.022, ear=1.02, plump=.09, open=(.067, .045, .034)),
 'Woman Classic': dict(hers),
 'Woman Tall': dict(hers, face=(.24, .27, .26), jaw=.118, jawR=.056, chin=(.04, .052, .05), chinY=-.362, cheek=.062, cheekX=.174, cheekY=-.092, nose=.368, noseY=-.118, tip=.026, plump=.05, tilt=.14, open=(.068, .042, .032)),
 'Woman Small': dict(hers, face=(.262, .245, .264), jaw=.126, jawR=.07, chin=(.042, .042, .048), chinY=-.332, noseY=-.105, tip=.03, wing=.018, cheek=.075, cheekY=-.11, plump=.1, open=(.07, .05, .036), tilt=.06),
 'Woman Stout': dict(hers, face=(.278, .258, .268), jaw=.15, jawR=.09, chin=(.05, .046, .052), chinY=-.34, cheek=.082, cheekY=-.112, plump=.12, tip=.033, wing=.02, nostril=.031, w=.096),
 'Woman Strong': dict(hers, face=(.256, .262, .264), jaw=.146, jawR=.064, chin=(.052, .05, .054), chinY=-.352, cheek=.068, cheekX=.176, cheekY=-.095, tip=.034, wing=.021, nostril=.034, bridge=.019, up=.0155, low=.021, w=.1),
}
def head(p, smile):
    # Only the left half is sculpted; the game mirrors it.
    c = Clay((-.036, -.48, -.4), (.42, .42, .46), .005); X, Y, Z = np.moveaxis(c.grid, -1, 0)
    c.add(c.ball((0, .085, -.015), (.332, .3, .335)))
    c.add(c.ball((0, -.1, .04), p['face']), .08)
    # Jaw from below the ears to the chin.
    c.both(lambda s: c.rod((s*p['jaw'], p['jawY'], .01), (s*.05, p['chinY']+.03, .19), p['jawR'], p['jawR']*.8), .1)
    c.add(c.ball((0, p['chinY'], p['chinZ']), p['chin']), .08)
    if p['plump']: c.both(lambda s: c.ball((s*.14, -.185, .17), (p['plump'],)*3), .1)
    # Smiling lifts the cheeks and makes them rounder.
    k = p['cheek'] * (1.1 if smile else 1); cy = p['cheekY'] + (.014 if smile else 0)
    c.both(lambda s: c.ball((s*p['cheekX'], cy, .222), (k*1.15, k*.85, k*.95)), .085)
    c.both(lambda s: c.rod((s*.05, p['browY'], .287), (s*.2, p['browY']+.004, .215), p['brow'], p['brow']*.8), .06)
    # Sockets, then lids laid over the eyeball, then the opening between them.
    e = EYE; w, up, low = p['open']
    c.both(lambda s: c.ball((s*.1, .008, .36), (.075, .05, .062)), .05, cut=True)
    c.both(lambda s: c.ball((s*e['x'], 0, e['z']), e['r']+.0105), .022)
    for s in (-1, 1):
        x = (X - s*e['x']) * s; y = Y - x*p['tilt']
        hole = (np.sqrt((np.abs(x)/w)**2.3 + (np.abs(y)/np.where(y > 0, up, low))**2) - 1) * min(up, low) * .9
        c.cut(np.maximum(hole, e['z'] + .012 - Z), .006)
    # Nose: one smooth wedge into the tip, with soft wings.
    z, y = p['nose'], p['noseY']; t, g = p['tip'], p['wing']
    c.add(c.rod((0, .03, .283), (0, y+.012, z-t*.95), p['bridge']*.85, t*.72), .045)
    if p['hump']: c.add(c.ball((0, -.03, .312), (.016, .04, .02+p['hump']*.5)), .035)
    c.add(c.ball((0, y, z-t), (t, t*.86, t)), .03)
    c.both(lambda s: c.ball((s*p['nostril'], y-.008, z-t*1.75), (g, g*.95, g*1.35)), .024)
    c.both(lambda s: c.ball((s*p['nostril']*.62, y-t*.86, z-t*1.3), (.008, .009, .013)), .008, cut=True)
    c.cut(c.rod((0, y-t-.03, z-.07), (0, p['mouthY']+.034, .325), .005), .022)
    # Mouth. Lips follow the line where they meet; a smile opens below it.
    W, my = p['w'] * (1.08 if smile else .92), p['mouthY']; curl = .036 if smile else 0; deep = .056 if smile else 0
    c.add(c.ball((0, my-.005, .225), (W*1.05, .075, .078)), .07)
    line = lambda x: my + curl*(x/W)**2; under = lambda x: line(x) - deep*np.sqrt(np.maximum(0, 1-(x/W)**2))
    skin = c.d.copy()
    def front(x, y):
        column = skin[tuple(np.round((np.array([abs(x), y]) - c.low[:2]) / c.step).astype(int))]
        i = np.flatnonzero(column < 0)[-1]; return c.low[2] + c.step*(i + column[i]/(column[i]-column[i+1]))
    us = np.linspace(0, 1, 9); lips = np.full(c.d.shape, 9, np.float32)
    for edge, r, lift in ((line, p['up'], lambda u: r*.75 + .003*np.exp(-((u-.24)/.14)**2) - .002*np.exp(-(u/.1)**2)), (under, p['low'], lambda u: -r*.75)):
        if not smile: r = r*.86
        at = [(u*W, edge(u*W) + lift(u)*np.sqrt(max(0, 1-u**2)), front(u*W, edge(u*W)) - r*.35) for u in us]
        rs = [r*max(.0, 1-u**2)**.5*.95 + .0035 for u in us]
        if smile: at, rs = at[:-1] + [(W*.985, line(W), front(W, line(W))-.004)], rs
        for a, b, ra, rb in zip(at, at[1:], rs, rs[1:]): lips = c.soft(lips, c.rod(a, b, ra, rb), .006)
    c.add(lips, .013)
    if smile:
        gap = np.maximum(np.maximum(Y - line(X), under(X) - Y) * .8, np.abs(X) - W*.985)
        c.cut(np.maximum(gap, .175 - Z), .006)
        c.both(lambda s: c.ball((s*(W+.014), line(W)+.004, front(W+.012, line(W))+.008), (.012, .022, .013)), .022, cut=True)
    else:
        for a, b in zip(us, us[1:]): c.cut(c.rod((a*W, line(a*W), front(a*W, my)+p['up']*.75), (b*W, line(b*W), front(b*W, my)+p['up']*.75*(1-b)), .0025), .009)
    c.cut(c.rod((-.03, under(0)-p['low']*2-.018, front(0, under(0))+.016), (.03, under(0)-p['low']*2-.018, front(0, under(0))+.016), .012), .03)
    # Ears with a rim, a hollow and a lobe.
    e = p['ear']; turned = lambda s: np.array(spin('y', s*.5)) @ np.array(spin('x', -.16))
    c.both(lambda s: c.ball((s*.33, -.03, -.03), (.024*e, .088*e, .056*e), turned(s)), .018)
    c.both(lambda s: c.ball((s*.336, -.03-.072*e, -.012), (.021*e, .028*e, .026*e)), .015)
    c.both(lambda s: c.ball((s*.357, -.028, -.012), (.02*e, .056*e, .031*e), turned(s)), .012, cut=True)
    c.both(lambda s: c.ball((s*.337, -.048, .022), (.015, .022, .014)), .01)
    fine = lambda q: .8 if q.z > .16 and -.4 < q.y < .09 and abs(q.x) < .22 else .6 if q.x > .3 and -.14 < q.y < .08 else .35 if q.z > .05 else 0
    v, n, f = c.mesh(3600, fine, half=True)
    # Four masks for the paint: lips, shade in the creases, inside of the mouth, blush.
    at = lambda grid, q: c.sample(grid, q)
    lip = np.clip(1 - at(lips, v)/.0045, 0, 1)
    calm = c.calm(); shade = np.mean([np.clip(at(calm, v + n*h)/h, 0, 1) for h in (.012, .024, .045)], 0)
    zf = np.array([front(min(abs(x), W), np.clip(y, my-.08, my+.05)) for x, y in v[:, :2]])
    inside = np.clip((zf - v[:, 2] - .012)/.012, 0, 1) * (np.abs(v[:, 0]) < W+.006) * (v[:, 1] < line(v[:, 0])+.03) * (v[:, 1] > under(v[:, 0])-.03) if smile else np.zeros(len(v))
    blob = lambda x, y, z, r: np.exp(-(((np.abs(v[:, 0])-x)**2 + (v[:, 1]-y)**2 + (v[:, 2]-z)**2)/r**2))
    blush = np.clip(blob(p['cheekX']+.01, cy-.012, .27, .075) + .55*blob(0, y, z, .05) + .5*blob(.345, -.03, -.02, .07), 0, 1)
    look = dict(mouth=[round(float(q), 4) for q in (my, W, curl, deep, front(0, my), front(W*.8, line(W*.8)))], eye=[EYE['x'], EYE['z'], EYE['r'], w, up, low, p['tilt']])
    return (v, n, f, np.stack([lip, shade, inside, blush], -1)), look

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
def both_moods(name):
    # The same face at rest and smiling.
    out = {}
    for mood in ('rest', 'smile'):
        clay, look = head(faces[name], mood == 'smile'); out[mood] = dict(pack(*clay), **look)
    return out

if __name__ == '__main__':
    names = [n for n in faces if not only or n in only]
    with multiprocessing.get_context('fork').Pool(4) as pool: heads = dict(zip(names, pool.map(both_moods, names)))
    text = '// Written by tools/sculpt/sculpt.py. Do not edit.\n'
    text += 'export const heads=' + json.dumps(heads, separators=(',', ':')) + '\nexport const palm=' + json.dumps(pack(*hand()), separators=(',', ':')) + '\n'
    out.write_text(text)
    print({k: (h['smile']['n'], h['smile']['f']) for k, h in heads.items()}, len(text))
