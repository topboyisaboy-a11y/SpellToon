"""Shared toy-style parts for the island and its places: mesh kit, landmarks, trees, coast and shading."""
import bpy, bmesh, json, math, os, random, sys
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt


random.seed(7)
SEA = -1.0
COL = {'cinema': '#E0489C', 'knowledge': '#477DEB', 'market': '#F47745', 'safari': '#FFB52E',
       'farm': '#16A56B', 'story': '#9B5DE5', 'fun': '#EF476F'}


def rgb(h):
    if not isinstance(h, str):
        return tuple(h)
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def sm(x, a, b):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ mesh kit
T = lambda x, y, z=0: Matrix.Translation((x, y, z))
def R(deg, axis='Z'):
    return Matrix.Rotation(math.radians(deg), 4, axis)
def Sc(x, y=None, z=None):
    y = x if y is None else y
    z = x if z is None else z
    return Matrix.Diagonal((x, y, z, 1))


class Kit:
    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def add(self, verts, faces, col, m=Matrix()):
        o = len(self.v)
        self.v += [tuple(m @ Vector(p)) for p in verts]
        flip = m.determinant() < 0
        for i, f in enumerate(faces):
            f = [o + k for k in f]
            self.f.append(f[::-1] if flip else f)
            self.c.append(rgb(col[i]) if isinstance(col, list) else rgb(col))

    def box(self, m, x, y, z, col, bev=.035):
        """Chamfered box standing on z=0."""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * x, v.co.y * y, (v.co.z + .5) * z))
        b = min(bev, x * .3, y * .3, z * .3)
        if b > .004:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=1, affect='EDGES')
        bm.verts.index_update()
        self.add([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], col, m)
        bm.free()

    def cyl(self, m, r0, r1, h, col, n=14, cap=True, stripes=None):
        vs = [(r0 * math.cos(a), r0 * math.sin(a), 0) for a in np.linspace(0, math.tau, n, False)]
        fs, cs = [], []
        if r1 > 1e-4:
            vs += [(r1 * math.cos(a), r1 * math.sin(a), h) for a in np.linspace(0, math.tau, n, False)]
            side = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
            caps = [list(range(n))[::-1], list(range(n, 2 * n))] if cap else []
        else:
            vs.append((0, 0, h))
            side = [[i, (i + 1) % n, n] for i in range(n)]
            caps = [list(range(n))[::-1]] if cap else []
        for i, f in enumerate(side):
            fs.append(f)
            cs.append(stripes[i * len(stripes) * (n // len(stripes)) // n % len(stripes)] if stripes else col)
        self.add(vs, fs + caps, cs + [col] * len(caps), m)

    def ball(self, m, r, col, sub=2, jit=0.):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        if jit:
            for v in bm.verts:
                v.co *= 1 + random.uniform(-jit, jit)
        bm.verts.index_update()
        self.add([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], col, m)
        bm.free()

    def torus(self, m, r, t, col, n=28, k=6):
        vs = [((r + t * math.cos(b)) * math.cos(a), (r + t * math.cos(b)) * math.sin(a), t * math.sin(b))
              for a in np.linspace(0, math.tau, n, False) for b in np.linspace(0, math.tau, k, False)]
        fs = [[i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + (j + 1) % k, i * k + (j + 1) % k]
              for i in range(n) for j in range(k)]
        self.add(vs, fs, col, m)

    def rod(self, m, a, b, r, col, n=6, r1=None):
        a, b = Vector(a), Vector(b)
        q = (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()
        self.cyl(m @ Matrix.Translation(a) @ q, r, r if r1 is None else r1, (b - a).length, col, n)

    def prism(self, m, pts, depth, col):
        """Polygon in XZ, extruded along Y (centred)."""
        n = len(pts)
        vs = [(x, -depth / 2, z) for x, z in pts] + [(x, depth / 2, z) for x, z in pts]
        self.add(vs, [list(range(n)), list(range(n, 2 * n))[::-1]] +
                 [[(i + 1) % n, i, n + i, n + (i + 1) % n] for i in range(n)], col, m)

    def obj(self, name, parent=None, loc=(0, 0, 0), sharp=38):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        # one CCW convention for every part, whatever order it was written in
        bm = bmesh.new()
        bm.from_mesh(me)
        if name not in ('Terrain', 'Water'):
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        arr = np.ones((len(me.loops), 4), np.float32)
        for p, c in zip(me.polygons, self.c):
            arr[p.loop_start:p.loop_start + p.loop_total, :3] = c
        ca.data.foreach_set('color', arr.ravel())
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(sharp))
        me.materials.append(MAT)
        o = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(o)
        if parent or any(loc):
            e = bpy.data.objects.new('P_' + name, None)
            bpy.context.scene.collection.objects.link(e)
            e.location = loc
            if parent:
                e.parent = parent
            o.parent = e
            return o, e
        return o, None


bpy.ops.wm.read_factory_settings(use_empty=True)
MAT = bpy.data.materials.new('Toy')
MAT.use_nodes = True
nt = MAT.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
bsdf.inputs['Roughness'].default_value = .72
at = nt.nodes.new('ShaderNodeVertexColor')
at.layer_name = 'Col'
nt.links.new(at.outputs['Color'], bsdf.inputs['Base Color'])

# ------------------------------------------------------------------ coast
def smooth(p, it, closed):
    p = np.array(p, float)
    for _ in range(it):
        q = (np.roll(p, 1, 0) + 2 * p + np.roll(p, -1, 0)) / 4
        if not closed:
            q[0], q[-1] = p[0], p[-1]
        p = q
    return p


def resample(line, step):
    n = max(2, int(line.length / step))
    return np.array([line.interpolate(i / n, True).coords[0] for i in range(n + 1)])


def cdt(points, loops):
    edges, base = [], len(points)
    allp = [Vector(p) for p in points]
    for lp in loops:
        k = len(allp)
        allp += [Vector(p) for p in lp]
        edges += [(k + i, k + (i + 1) % len(lp)) for i in range(len(lp))]
    v, _, f, *_ = delaunay_2d_cdt(allp, edges, [], 0, 1e-5)
    V = np.array([p[:] for p in v])
    out = []
    for t in f:
        a, b, c = V[t[0]], V[t[1]], V[t[2]]
        out.append(list(t) if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 else list(t)[::-1])
    return V, out


def shelf(LAND, kit, inner, outer, z0, z1, c0, c1):
    A, B = LAND.buffer(inner), LAND.buffer(outer)
    la = resample(A.exterior, .12)[:-1]  # fine enough that no edge cuts across the coast
    lb = resample(B.exterior, .12)[:-1]
    W, G = cdt([], [la, lb])
    cc = np.array([W[f].mean(0) for f in G])
    ok = shapely.contains_xy(B, cc[:, 0], cc[:, 1]) & ~shapely.contains_xy(A, cc[:, 0], cc[:, 1])
    dd = shapely.distance(shapely.points(W), A)
    t = np.clip(dd / (outer - inner), 0, 1)
    kit.add([(*p, z0 + (z1 - z0) * k) for p, k in zip(W, t)], [f for f, k in zip(G, ok) if k],
            [mix(c0, c1, float(t[f].mean())) for f, k in zip(G, ok) if k])


# ------------------------------------------------------------------ landmarks
W, NAVY, WOOD, CREAM, STONE = '#FFFFFF', '#27476B', '#9A6238', '#FFF3D6', '#D8CDBD'


def plaza(k, id):
    k.cyl(T(0, 0, -.12), 1.72, 1.66, .2, COL[id], 40)
    k.cyl(T(0, 0, .05), 1.5, 1.48, .07, '#FFF0CB', 40)


def person(k, m, shirt, skin='#7A4A2E'):
    k.cyl(m, .085, .05, .2, shirt, 8)
    k.ball(m @ T(0, 0, .26), .075, skin, 1)


def bush(k, m, r=.2, c='#2FAE5E'):
    k.ball(m @ T(0, 0, r * .6) @ Sc(1, 1, .8), r, c, 1, .06)


def school(k, m):
    k.box(m, 1.9, .85, .72, '#FFF6E3')
    k.prism(m @ T(0, 0, .72), [(-1.05, 0), (1.05, 0), (.8, .42), (-.8, .42)], 1.05, '#3B6FE0')
    for x in (-.72, -.42, .42, .72):
        k.box(m @ T(x, -.43, .24), .2, .05, .3, '#7FD0F5', .01)
        k.box(m @ T(x, -.44, .19), .26, .08, .05, W, .01)
    t = m @ T(0, -.18, 0)
    k.box(t, .62, .7, 1.5, '#FFE3A8')
    k.box(t @ T(0, 0, 1.5), .74, .82, .09, W)
    k.cyl(t @ T(0, 0, 1.58) @ R(45), .56, 0, .56, '#3B6FE0', 4)
    k.box(t @ T(0, -.35, 0), .3, .06, .46, '#8A4B2C', .02)
    k.cyl(t @ T(0, -.34, 1.13) @ R(90, 'X'), .22, .22, .05, NAVY, 20)
    k.cyl(t @ T(0, -.36, 1.13) @ R(90, 'X'), .18, .18, .05, W, 20)
    k.box(t @ T(0, -.415, 1.12), .035, .02, .14, NAVY, 0)
    k.box(t @ T(.045, -.415, 1.11), .11, .02, .035, NAVY, 0)
    # Nigeria's flag
    k.rod(t, (0, 0, 2.05), (0, 0, 2.75), .022, NAVY)
    for i, c in enumerate(('#0E9B57', W, '#0E9B57')):
        k.box(t @ T(.1 + i * .16, 0, 2.42), .16, .03, .3, c, 0)


def pencil(k, p, c='#FFC531'):
    k.cyl(p, .15, .15, .16, '#F58CA6', 6); k.cyl(p @ T(0, 0, .16), .155, .155, .08, '#C9D3DE', 6)
    k.cyl(p @ T(0, 0, .24), .15, .15, .95, c, 6)
    k.cyl(p @ T(0, 0, 1.19), .15, .05, .2, '#F7D9AE', 6); k.cyl(p @ T(0, 0, 1.39), .05, 0, .1, NAVY, 6)


def make_knowledge():
    k = Kit(); plaza(k, 'knowledge')
    school(k, T(0, .35, .12))
    pencil(k, T(1.12, -.45, .1) @ R(9, 'Y') @ R(-6, 'X'))
    # books and counting blocks
    z = .12
    for c, a, s in (('#EF476F', 8, .74), ('#FFC531', -9, .66), ('#16A56B', 14, .58)):
        b = T(-1.0, -.62, z) @ R(a)
        k.box(b, s, .5, .17, c, .02); k.box(b @ T(.03, -.02, .03), s - .02, .5, .11, W, .005); z += .17
    for x, y, zz, c, a in ((.18, -1.05, .12, '#EF476F', 12), (.54, -1.02, .12, '#16A56B', -8), (.36, -1.03, .44, '#9B5DE5', 20)):
        k.box(T(x, y, zz) @ R(a), .32, .32, .32, c, .04)
        k.box(T(x, y, zz + .09) @ R(a) @ T(0, -.155, 0), .15, .03, .15, W, .01)
    return k


def stall(k, m, c, goods):
    k.box(m, 1.0, .5, .34, '#C98A4E')
    k.box(m @ T(0, 0, .34), 1.08, .58, .05, '#E7B877', .015)
    for x in (-.48, .48):
        for y in (-.27, .27):
            k.rod(m, (x, y, .3), (x, y, .98), .028, WOOD)
    n = 6
    for i in range(n):
        x = -.6 + 1.2 * (i + .5) / n
        k.prism(m @ T(x, 0, .95) @ R(90), [(-.5, 0), (0, .3), (.42, .1), (.42, .04), (0, .22), (-.5, -.08)], 1.2 / n, c if i % 2 == 0 else W)
    for i, g_ in enumerate(goods):
        x = -.33 + i * .33
        k.cyl(m @ T(x, -.08, .38), .1, .15, .1, '#B97B43', 9)
        for a in range(4):
            k.ball(m @ T(x + .06 * math.cos(a * 1.57), -.08 + .06 * math.sin(a * 1.57), .5), .07, g_, 1)
        k.ball(m @ T(x, -.08, .57), .07, g_, 1)


def make_market():
    k = Kit(); plaza(k, 'market')
    stall(k, T(-.72, .55, .12) @ R(16) @ Sc(1.12), '#F47745', ('#E53E3E', '#FFC531', '#3FB950'))
    stall(k, T(.72, .6, .12) @ R(-16) @ Sc(1.12), '#EF476F', ('#FF9F2E', '#7BC043', '#E53E3E'))
    stall(k, T(-.62, -.78, .12) @ R(24) @ Sc(.98), '#16A56B', ('#FFC531', '#E53E3E', '#FF9F2E'))
    # big market umbrella
    u = T(.72, -.68, .12)
    k.rod(u, (0, 0, 0), (0, 0, 1.25), .035, WOOD)
    k.cyl(u @ T(0, 0, .95), .72, .06, .42, '#FFC531', 16, True, ['#FFC531', '#FFC531', '#F47745', '#F47745'] * 4)
    k.cyl(u, .34, .34, .3, '#C98A4E', 12)
    for a in range(5):
        k.ball(u @ T(.2 * math.cos(a * 1.257), .2 * math.sin(a * 1.257), .37), .1, ('#E53E3E', '#FF9F2E')[a % 2], 1)
    for x, y, c in ((0, .02, '#477DEB'), (.12, -1.1, '#9B5DE5'), (-1.3, -.15, '#FFC531'), (1.32, .0, '#16A56B')):
        person(k, T(x, y, .12) @ Sc(1.25), c)
        k.cyl(T(x, y, .52), .09, .13, .07, '#B97B43', 8)
    return k


def giraffe(k, m):
    c, s = '#FFC24A', '#B9692B'
    k.ball(m @ T(0, 0, .82) @ Sc(1.45, .8, .85), .25, c, 2)
    for x in (-.2, .2):
        for y in (-.11, .11):
            k.rod(m, (x, y, 0), (x, y, .75), .045, c); k.cyl(m @ T(x, y, 0), .055, .05, .08, s, 6)
    k.rod(m, (.24, 0, .85), (.5, 0, 1.72), .12, c, 8, .075)
    k.ball(m @ T(.6, 0, 1.76) @ R(20, 'Y') @ Sc(1.6, .85, .85), .115, c, 2)
    k.ball(m @ T(.74, 0, 1.7), .075, '#F4DFB6', 1)
    for y in (-.05, .05):
        k.rod(m, (.5, y, 1.8), (.48, y, 1.96), .016, s); k.ball(m @ T(.48, y, 1.97), .03, s, 1)
        k.ball(m @ T(.62, y * 1.9, 1.8), .022, '#22303C', 1)
    for x, y, z in ((-.15, -.19, .9), (.05, -.2, .8), (.18, -.17, .96), (-.15, .19, .9), (.05, .2, .8), (-.02, 0, 1.02), (.31, -.1, 1.1), (.38, -.085, 1.35), (.31, .1, 1.1), (.38, .085, 1.35)):
        k.ball(m @ T(x, y, z), .055, s, 1)
    k.rod(m, (-.34, 0, .85), (-.42, 0, .5), .016, s)


def elephant(k, m):
    c, d = '#93A9C4', '#7C93B0'
    k.ball(m @ T(0, 0, .52) @ Sc(1.3, 1, 1), .36, c, 2)
    for x in (-.22, .22):
        for y in (-.17, .17):
            k.cyl(m @ T(x, y, 0), .11, .1, .4, d, 9)
    k.ball(m @ T(.5, 0, .7), .25, c, 2)
    for y in (-1, 1):
        k.ball(m @ T(.42, .26 * y, .72) @ R(25 * y) @ Sc(.35, 1, 1.15), .2, d, 2)
        k.rod(m, (.66, .1 * y, .58), (.85, .12 * y, .56), .03, W, 6, .008)
        k.ball(m @ T(.69, .13 * y, .78), .027, '#22303C', 1)
    for a, b, r in (((.68, 0, .64), (.84, 0, .4), .085), ((.84, 0, .4), (.88, 0, .18), .065), ((.88, 0, .18), (1.0, 0, .12), .05)):
        k.rod(m, a, b, r, c, 8, r * .85)


def acacia(k, m, s=1.):
    m = m @ Sc(s)
    k.rod(m, (0, 0, 0), (.06, 0, .55), .055, '#8A5A35')
    k.rod(m, (.05, 0, .5), (.3, .05, .85), .035, '#8A5A35'); k.rod(m, (.05, 0, .5), (-.22, -.04, .88), .035, '#8A5A35')
    k.ball(m @ T(.03, 0, .95) @ Sc(1.7, 1.5, .4), .32, '#8CBF3F', 2, .04)
    k.ball(m @ T(.12, .05, 1.07) @ Sc(1.2, 1.1, .4), .26, '#A5D04C', 1, .04)


def baobab(k, b):
    k.cyl(b, .3, .2, .8, '#A9785A', 10)
    for a in range(5):
        x, y = .34 * math.cos(a * 1.257), .34 * math.sin(a * 1.257)
        k.rod(b, (0, 0, .7), (x, y, 1.05), .07, '#A9785A', 6, .04); k.ball(b @ T(x * 1.15, y * 1.15, 1.12) @ Sc(1, 1, .7), .17, '#6FB543', 1, .06)


def make_safari():
    k = Kit(); plaza(k, 'safari')
    k.cyl(T(0, 0, .1), 1.46, 1.44, .05, '#F2D27C', 36)
    k.cyl(T(.55, -.72, .12) @ Sc(1.35, .9, 1), .4, .38, .05, '#F9E7B4', 20)
    k.cyl(T(.55, -.72, .13) @ Sc(1.35, .9, 1), .34, .34, .05, '#38B6EC', 20)
    giraffe(k, T(-.55, -.1, .12) @ R(-28) @ Sc(1.12))
    elephant(k, T(.42, .1, .12) @ R(-38))
    acacia(k, T(-.95, .75, .12), 1.45); acacia(k, T(.95, .9, .12), 1.2)
    baobab(k, T(.05, 1.0, .12))
    for x, y, r in ((-1.1, -.75, .2), (-.85, -.95, .14), (1.25, -.15, .15)):
        k.ball(T(x, y, .16) @ Sc(1.2, 1, .8), r, '#C7A27C', 1, .1)
    return k


def granary(k, m):
    """Rumbu: a raised round granary with a thatched cap."""
    for a in range(5):
        k.cyl(m @ T(.3 * math.cos(a * 1.257), .3 * math.sin(a * 1.257), 0), .05, .05, .16, '#8A5A35', 6)
    k.cyl(m @ T(0, 0, .14), .4, .46, .62, '#D98E54', 16); k.torus(m @ T(0, 0, .42), .435, .03, W, 20, 5)
    k.cyl(m @ T(0, 0, .72), .66, .34, .26, '#EBC25D', 16); k.cyl(m @ T(0, 0, .96), .4, 0, .4, '#F6D679', 16)
    k.box(m @ T(0, -.42, .5), .2, .08, .2, '#7A4526', .01)


def tractor(k, t):
    k.box(t @ T(.2, 0, .2), .55, .32, .26, '#E8453C', .05); k.box(t @ T(-.18, 0, .18), .36, .4, .2, '#E8453C', .04)
    k.box(t @ T(-.18, 0, .38), .3, .34, .3, '#BDE9FA', .02); k.box(t @ T(-.18, 0, .68), .42, .46, .06, W, .02)
    k.rod(t, (.3, .08, .44), (.3, .08, .68), .025, NAVY)
    for x, r, w_ in ((-.22, .23, .13), (.34, .14, .1)):
        for s in (-1, 1):
            q = t @ T(x, s * .25, r) @ R(90, 'X') @ T(0, 0, -w_ / 2)
            k.cyl(q, r, r, w_, '#2F3E4E', 14); k.cyl(q @ T(0, 0, -.01), r * .5, r * .5, w_ + .02, '#FFC531', 10)


def mango(k, m):
    k.cyl(m, .1, .07, .55, '#8A5A35', 8)
    for x, y, z, r in ((0, 0, .9, .42), (.26, .08, .75, .28), (-.25, -.05, .77, .28)):
        k.ball(m @ T(x, y, z), r, '#2FA653', 2, .04)
    for a, z in ((.2, .8), (1.3, .68), (2.6, .86), (4.0, .75), (4.7, .95), (5.5, .7), (3.4, 1.05)):
        k.ball(m @ T(.42 * math.cos(a), .4 * math.sin(a), z), .075, '#FFB02E', 1)


def make_farm():
    k = Kit(); plaza(k, 'farm')
    for x, y, s in ((-.75, .62, 1.15), (-.02, .85, .92)):
        granary(k, T(x, y, .12) @ Sc(s))
    # ploughed rows
    for i in range(5):
        y = -.95 + i * .27
        w = math.sqrt(max(.1, 1.36 ** 2 - y * y))
        x0, x1 = -w, .12
        k.box(T((x0 + x1) / 2, y, .1), x1 - x0, .17, .09, '#8E5A38', .03)
        for x in np.arange(x0 + .14, x1 - .05, .23):
            if i in (0, 3):
                k.cyl(T(x, y, .16), .05, 0, .2, '#4FBF4A', 5); k.ball(T(x, y, .2), .06, '#FF8A34', 1)
            elif i in (1, 4):
                bush(k, T(x, y, .16), .095, '#63C94E')
            else:
                k.rod(T(x, y, .16), (0, 0, 0), (0, 0, .42), .025, '#4FA83F'); k.ball(T(x + .03, y, .42) @ Sc(.7, .7, 1.4), .06, '#FFD23F', 1)
    # tractor
    tractor(k, T(.82, -.3, .12) @ R(-62) @ Sc(1.15))
    # mango tree and sacks
    mango(k, T(.82, .82, .12))
    for x, y in ((.45, -1.12), (.72, -1.05)):
        k.ball(T(x, y, .25) @ Sc(.85, .75, 1.1), .16, '#F1DDB0', 1)
    return k


def storybook(g, M):
    k = Kit()
    # an open storybook with a walled northern city popping out of the pages
    b = T(0, -.05, .12)
    k.box(b, 2.45, 1.75, .09, '#7B3FCB', .03)
    for s in (-1, 1):
        prof = [(0, 0), (1.12, 0), (1.12, .16), (.9, .22), (.55, .25), (.22, .22), (0, .12)]
        k.prism(b @ T(0, 0, .09), [(x * s, z) for x, z in (prof if s > 0 else prof[::-1])], 1.58, '#FFFBEF')
        for i in range(4):
            k.box(b @ T(.6 * s, -.62 + i * .14, .325), .62 - .16 * (i == 3), .045, .02, '#C9B8E8', 0)
    z = .33
    wall = '#E9A15E'
    k.box(T(0, .34, z), 1.7, .2, .5, wall, .03)
    for x in np.arange(-.75, .8, .25):
        k.cyl(T(x, .34, z + .5) @ R(45), .1, 0, .2, '#F6BE7E', 4)
    for x in (-.88, .88):
        k.cyl(T(x, .34, z), .24, .19, .95, '#F0AE6B', 12); k.torus(T(x, .34, z + .72), .21, .025, W, 16, 5)
        k.cyl(T(x, .34, z + .95), .3, 0, .5, '#9B5DE5', 12); k.ball(T(x, .34, z + 1.47), .045, '#FFC531', 1)
    k.box(T(0, .3, z), .72, .36, .95, '#F0AE6B', .04)
    k.prism(T(0, .14, z), [(-.17, 0), (.17, 0), (.17, .34), (.1, .47), (0, .52), (-.1, .47), (-.17, .34)], .1, '#6B3A8F')
    k.box(T(0, .11, z + .66), .4, .04, .07, W, 0)
    for x in (-.29, .29):
        k.cyl(T(x, .3, z + .95) @ R(45), .1, 0, .3, '#F6BE7E', 4)
    k.ball(T(0, .3, z + .95) @ Sc(1, .8, 1), .24, '#9B5DE5', 2)
    # tales by moonlight
    n = 14
    pts = [(.42 * math.cos(a), .42 * math.sin(a)) for a in np.linspace(.75, math.tau - .75, n)]
    pts += [(.17 + .33 * math.cos(a), .33 * math.sin(a)) for a in np.linspace(math.tau - 1.0, 1.0, n)]
    vs = pts
    for i in range(n - 1):
        q = [vs[i], vs[i + 1], vs[2 * n - 2 - i], vs[2 * n - 1 - i]]
        k.prism(T(.05, .5, 2.15) @ R(-25, 'Y'), q, .14, '#FFD84D')
    k.rod(T(0, 0, 0), (.0, .5, 1.45), (.0, .5, 1.75), .02, '#FFD84D')
    for x, zz, r in ((.62, 2.35, .1), (-.72, 2.05, .08), (.55, 1.85, .06)):
        st = [(r * (1 if i % 2 == 0 else .45) * math.sin(i * math.pi / 5), r * (1 if i % 2 == 0 else .45) * math.cos(i * math.pi / 5)) for i in range(10)]
        for i in range(0, 10):
            k.prism(T(x, .5, zz), [(0, 0), st[i], st[(i + 1) % 10]], .06, '#FFF1A8')
    g.add(k.v, k.f, k.c, M)


def make_story():
    k = Kit(); plaza(k, 'story'); storybook(k, Matrix())
    for x, y, c in ((-.45, -1.2, '#EF476F'), (0, -1.28, '#FFC531'), (.45, -1.2, '#16A56B')):
        person(k, T(x, y, .12) @ Sc(1.2), c)
    return k


def make_cinema():
    """An open-air cinema: a big screen with red curtains, benches of children, popcorn and a film reel."""
    k = Kit()
    RED, DEEP, GOLD = '#EF476F', '#C92F58', '#FFC531'
    k.box(T(0, .72, .22), 2.35, .7, .22, '#B97B43', .04)                       # stage
    k.box(T(0, .85, 1.18), 2.2, .16, 1.72, NAVY, .05)                          # frame
    k.box(T(0, .755, 1.17), 1.72, .04, 1.2, '#7FD3F7', .01)                    # the picture: sky, sun and hills
    k.cyl(T(.5, .735, 1.5) @ R(90, 'X'), .15, .15, .03, '#FFD84D', 18)
    k.prism(T(0, .725, 0), [(-.86, .58), (.86, .58), (.86, .86), (.5, 1.02), (.12, .82), (-.3, 1.0), (-.86, .78)], .03, '#4DBB59')
    k.cyl(T(0, .72, 1.17) @ R(90, 'X'), .37, .37, .05, W, 28)                  # play button
    k.prism(T(.03, .66, 1.17), [(-.12, -.19), (.2, 0), (-.12, .19)], .06, RED)
    for sx in (-1, 1):                                                         # curtains, in folds
        for i in range(4):
            x = sx * (1.12 - i * .1); w = .062 - i * .004
            k.cyl(T(x, .68 - .03 * (i % 2), .34), w, w, 1.72, (RED, DEEP)[i % 2], 10)
    for i in range(9):
        k.ball(T(-1.0 + i * .25, .66, 2.02) @ Sc(1, .7, 1), .15, (RED, W)[i % 2], 1)
    k.box(T(0, .8, 2.2), 2.5, .34, .24, GOLD, .06)                             # marquee and its bulbs
    for i in range(9):
        k.ball(T(-1.08 + i * .27, .61, 2.2), .05, W, 1)
    st = [((.26 if i % 2 == 0 else .12) * math.sin(i * math.pi / 5), (.26 if i % 2 == 0 else .12) * math.cos(i * math.pi / 5)) for i in range(10)]
    for i in range(10):
        k.prism(T(0, .8, 2.52), [(0, 0), st[i], st[(i + 1) % 10]], .1, '#FFD84D')
    for y, n, sh in ((-.28, 4, 0), (-.78, 3, 2)):                              # benches, with children watching
        k.box(T(-.18, y, .22), n * .36 + .1, .2, .07, WOOD, .02)
        for i in range(n):
            person(k, T(-.18 + (i - (n - 1) / 2) * .36, y, .25) @ Sc(1.15), ('#477DEB', '#FFC531', '#16A56B', '#FF8A34', '#9B5DE5', '#22B8CF')[(i + sh) % 6])
    m = T(1.02, -.62, .1)                                                      # popcorn
    k.cyl(m, .2, .29, .52, W, 16, False, [RED, W] * 8)
    for i in range(12):
        a = i * 2.4; r = .22 * math.sqrt(i / 12)
        k.ball(m @ T(r * math.cos(a), r * math.sin(a), .56 + .1 * (1 - i / 12)), .095, ('#FFF6D8', '#FFE79A')[i % 3 == 0], 1)
    m = T(-1.12, -.62, .5) @ R(-28) @ R(90, 'X')                               # film reel, standing up
    k.cyl(m @ T(0, 0, -.05), .36, .36, .1, NAVY, 24)
    k.cyl(m @ T(0, 0, .05), .3, .3, .02, '#C9D3DE', 24)
    for i in range(5):
        k.cyl(m @ T(.19 * math.cos(i * 1.257), .19 * math.sin(i * 1.257), .06), .075, .075, .02, NAVY, 12)
    k.cyl(m @ T(0, 0, .06), .05, .05, .03, GOLD, 10)
    k.v = [(x * .93, y * .95 - .08, .12 + (z - .12) * .8) for x, y, z in k.v]   # low enough to leave Storyland in view
    plaza(k, 'cinema')
    return k


def carousel(k, c):
    k.cyl(c, .6, .58, .14, '#EF476F', 24); k.cyl(c @ T(0, 0, .14), .08, .08, .75, '#FFC531', 8)
    k.cyl(c @ T(0, 0, .86), .7, .7, .1, '#FFC531', 24); k.cyl(c @ T(0, 0, .95), .72, .05, .5, W, 24, True, ['#EF476F', '#EF476F', W, W] * 6)
    k.ball(c @ T(0, 0, 1.49), .07, '#FFC531', 1)
    for a in range(5):
        x, y = .42 * math.cos(a * 1.257 + .3), .42 * math.sin(a * 1.257 + .3)
        k.rod(c, (x, y, .14), (x, y, .88), .015, '#C9D3DE')
        k.ball(c @ T(x, y, .42) @ R(math.degrees(a * 1.257 + .3) + 90) @ Sc(1.5, .7, .8), .1, ('#477DEB', '#16A56B', '#9B5DE5', '#FFC531', '#FF9F2E')[a], 1)
        k.ball(c @ T(x, y, .42) @ R(math.degrees(a * 1.257 + .3) + 90) @ T(.13, 0, .1), .06, W, 1)


def drum(k, d, h):
    """Talking drum."""
    k.cyl(d, .19, .09, h / 2, '#C0622F', 12); k.cyl(d @ T(0, 0, h / 2), .09, .19, h / 2, '#E07B3C', 12)
    k.cyl(d @ T(0, 0, h), .2, .2, .05, '#FFF1D8', 12)


FERRIS = (-.35, .55, 1.62)
def make_fun():
    k = Kit(); plaza(k, 'fun')
    fx, fy, fz = FERRIS
    for y in (-.26, .26):
        for x in (-.62, .62):
            k.rod(T(fx, fy, 0), (x, y * 1.3, .12), (0, y, fz), .055, '#477DEB', 8)
    k.box(T(fx, fy, .1), 1.5, .85, .12, '#FFC531', .03)
    carousel(k, T(.88, -.45, .12))
    for x, y, h in ((-.85, -.72, .5), (-.42, -.98, .4)):
        drum(k, T(x, y, .12), h)
    # balloons
    for x, y, z, cc in ((.2, -1.2, 1.0, '#EF476F'), (.35, -1.14, 1.2, '#FFC531'), (.06, -1.12, 1.24, '#477DEB')):
        k.rod(Matrix(), (.2, -1.15, .15), (x, y, z - .12), .008, W, 4); k.ball(T(x, y, z) @ Sc(1, 1, 1.15), .13, cc, 2)
    return k


def ferris(parent, loc, objs):
    """Wheel and cabins as separate nodes, so the app can turn them."""
    rot = Kit()
    for y in (-.17, .17):
        rot.torus(T(0, y, 0) @ R(90, 'X'), 1.12, .04, W, 32, 6); rot.torus(T(0, y, 0) @ R(90, 'X'), .72, .022, '#FFC531', 28, 5)
        for a in range(8):
            rot.rod(T(0, y, 0), (0, 0, 0), (1.12 * math.cos(a * math.pi / 4), 0, 1.12 * math.sin(a * math.pi / 4)), .022, '#F7A8BB', 5)
    rot.cyl(T(0, .3, 0) @ R(90, 'X'), .13, .13, .6, '#FFC531', 12)
    o, WHEEL = rot.obj('FerrisWheel', parent, loc)
    objs.append(o)
    for a in range(8):
        c = Kit(); col = ('#EF476F', '#FFC531', '#16A56B', '#477DEB', '#9B5DE5', '#FF8A34', '#22B8CF', '#7BC043')[a]
        c.box(T(0, 0, -.34), .28, .26, .15, col, .03); c.cyl(T(0, 0, -.06), .2, .03, .1, col, 10)
        for x in (-.12, .12):
            c.rod(Matrix(), (x, 0, -.22), (x, 0, -.02), .014, W, 5)
        c.rod(Matrix(), (0, -.18, 0), (0, .18, 0), .02, NAVY, 5)
        o, _ = c.obj(f'Cabin{a}', WHEEL, (1.12 * math.cos(a * math.pi / 4), 0, 1.12 * math.sin(a * math.pi / 4)))
        objs.append(o)


def palm(k, m, s):
    m = m @ Sc(s)
    k.rod(m, (0, 0, 0), (.05, 0, .4), .05, '#A8774A', 6, .042); k.rod(m, (.05, 0, .4), (.16, 0, .8), .042, '#A8774A', 6, .032)
    for i in range(7):
        a = m @ T(.16, 0, .8) @ R(i * 51.4)
        k.add([(0, 0, .02), (.24, -.085, .12), (.24, .085, .12), (.5, 0, -.06), (.24, 0, .06)], [[0, 1, 2], [1, 3, 2], [0, 4, 1], [0, 2, 4], [1, 4, 3], [2, 3, 4]], ('#2FA653', '#48BD5B')[i % 2], a)
    k.ball(m @ T(.2, -.05, .75), .05, '#8A5A35', 1)


def jungle(k, m, s):
    m = m @ Sc(s)
    c = random.choice(('#1E8A50', '#25995A', '#34AC5B'))
    k.cyl(m, .06, .045, .34, '#84553A', 6)
    k.ball(m @ T(0, 0, .55), .3, c, 1, .06); k.ball(m @ T(.05, -.03, .82), .2, mix(c, '#7BD46A', .25), 1, .06)


def savanna(k, m, s):
    m = m @ Sc(s)
    k.cyl(m, .05, .04, .28, '#8A5A35', 6)
    k.ball(m @ T(0, 0, .44) @ Sc(1, 1, .85), .25, random.choice(('#59B848', '#6CC44E', '#83CB4F')), 1, .07)



def bake(objs, soft=()):
    """Multiplies soft contact shade into the vertex colours. `soft` objects get a lighter version."""
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.world = bpy.data.worlds.new('W')
    scene.world.light_settings.distance = 1.1
    scene.cycles.samples = 48
    scene.render.bake.target = 'VERTEX_COLORS'
    for o in objs:
        me = o.data
        ao = me.color_attributes.new('AO', 'FLOAT_COLOR', 'CORNER')
        me.color_attributes.active_color = ao
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO')
        nl = len(me.loops)
        A = np.zeros(nl * 4, np.float32); me.color_attributes['AO'].data.foreach_get('color', A)
        B_ = np.zeros(nl * 4, np.float32); me.color_attributes['Col'].data.foreach_get('color', B_)
        A, B_ = A.reshape(-1, 4), B_.reshape(-1, 4)
        a = np.clip(A[:, :1], 0, 1) ** .9
        if o in soft:
            a = .6 + .4 * a
        B_[:, :3] *= np.array([.34, .33, .5]) * (1 - a) + a   # cool, soft contact shade
        me.color_attributes['Col'].data.foreach_set('color', B_.ravel())
        me.color_attributes.remove(me.color_attributes['AO'])
        me.color_attributes.active_color = me.color_attributes['Col']
    for o in objs:
        o.data.color_attributes.render_color_index = 0
    print('tris', sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons))
