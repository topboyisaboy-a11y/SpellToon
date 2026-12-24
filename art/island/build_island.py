"""Builds SPELLTUNE's Nigeria-shaped island in Blender.

  blender -b -P art/island/build_island.py -- OUT_DIR
  (or run with a Python that has the `bpy` and `shapely` packages)

Writes island_raw.glb, nigeria-island.blend and island_render.png to OUT_DIR.
Units: 1.7 per degree. Blender +Y is north, which becomes -Z in three.js.
All colour is vertex colour with baked ambient occlusion, so the GLB has no textures.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from toykit import *

OUT = os.path.abspath(sys.argv[-1])
os.makedirs(OUT, exist_ok=True)
S = 1.7
geo = lambda lon, lat: ((lon - 8.65) * S, (lat - 9.1) * S)

# Places sit where they make sense on the real map
SITES = {
    'knowledge': geo(7.55, 9.45),   # the capital, at the centre
    'market': geo(4.25, 7.95),      # south-west trading cities
    'safari': geo(11.55, 10.9),     # north-east, near Yankari
    'farm': geo(8.35, 6.75),        # Benue, the food basket
    'story': geo(8.75, 11.95),      # the old walled cities of the north
    'fun': geo(5.35, 11.85),        # north-west
    'cinema': geo(9.75, 9.58),      # Jos, home of the National Film Institute
}

# ------------------------------------------------------------------ terrain
data = json.load(open(os.path.join(HERE, 'nigeria.json')))


ring = LineString([geo(*c) for c in data['outline']])
pts = smooth(resample(ring, .16)[:-1], 2, True)
LAND = Polygon(pts).buffer(0)
if LAND.geom_type != 'Polygon':
    LAND = max(LAND.geoms, key=lambda g: g.area)
LAND = shapely.geometry.polygon.orient(LAND, 1)
EDGE = np.array(LAND.exterior.coords)[:-1]
BORDER = LAND.exterior

rivers = []  # (points, half width, falls at start, falls at end)
for name, w in (('niger', .24), ('benue', .22), ('delta_east', .13), ('delta_nun', .13), ('kaduna', .1)):
    line = LineString([geo(*c) for c in data['rivers'][name]])
    line = LineString(smooth(resample(line, .15), 6, False)).intersection(LAND)
    if line.geom_type != 'LineString':
        line = max(line.geoms, key=lambda g: g.length)
    rivers.append((resample(line, .14), w))
RIVER = shapely.union_all([LineString(p).buffer(w) for p, w in rivers])


def fields(P):
    P = np.atleast_2d(P)
    sp = shapely.points(P)
    d = shapely.distance(sp, BORDER)
    h = .1 + .3 * sm(d, 0, .9)
    n = np.array([noise.noise(Vector((x * .45, y * .45, 3.1))) for x, y in P])
    h += .1 * n * sm(d, .3, 1.2)
    lx, ly = P[:, 0] / S + 8.65, P[:, 1] / S + 9.1
    for lon, lat, r, a in ((9.75, 9.35, .75, 1.0), (11.55, 7.55, .85, 1.25), (12.75, 9.0, .55, .7), (9.25, 5.95, .4, .5)):
        q = np.hypot(lx - lon, ly - lat) / r
        h += a * np.exp(-q * q * 1.6) * (1 + .5 * n)
    for x, y in SITES.values():
        t = 1 - sm(np.hypot(P[:, 0] - x, P[:, 1] - y), 1.75, 2.3)
        h = h * (1 - t) + .4 * t
    return h, d, n, lx, ly


def carve(P, h):
    dr = shapely.distance(shapely.points(np.atleast_2d(P)), RIVER)
    return h - .26 * (1 - sm(dr, -.01, .13)), dr


g = .24
xs, ys = np.meshgrid(np.arange(-11, 11, g), np.arange(-9, 9, g))
grid = np.c_[xs.ravel() + (np.round(ys.ravel() / g) % 2) * g / 2, ys.ravel()]
grid = grid[shapely.contains_xy(LAND.buffer(-.12), grid[:, 0], grid[:, 1])]
bank = []
for off in (0, .07, .15):
    b = RIVER.buffer(off)
    for poly in (b.geoms if hasattr(b, 'geoms') else [b]):
        bank += list(resample(poly.exterior, .15))
bank = np.array(bank)
bank = bank[shapely.contains_xy(LAND.buffer(-.05), bank[:, 0], bank[:, 1])]
dg = shapely.distance(shapely.points(grid), RIVER)
grid = grid[(dg > .24) | (dg <= 0)]
V, F = cdt(np.r_[grid, bank], [EDGE])
cen = np.array([V[f].mean(0) for f in F])
F = [f for f, k in zip(F, shapely.contains_xy(LAND, cen[:, 0], cen[:, 1])) if k]
H, D, N, LX, LY = fields(V)
Hc, DR = carve(V, H)

# rainforest, savanna, Sahel: the real south-to-north change in the land
lat = LY + N * .9
stops = [(4.2, '#1F9A5B'), (6.6, '#35B35F'), (8.4, '#74CB57'), (10.2, '#A9D655'), (11.6, '#E9CF62'), (13.8, '#F6C565')]
C = np.zeros((len(V), 3))
sl = np.array([s for s, _ in stops])
sc = np.array([rgb(c) for _, c in stops])
for k in range(3):
    C[:, k] = np.interp(lat, sl, sc[:, k])
hill = sm(H, .75, 1.35)[:, None]
C = C * (1 - hill) + np.array(rgb('#C9A36A')) * hill
bk = (1 - sm(DR, .03, .16))[:, None]
C = C * (1 - bk) + np.array(rgb('#F3DFA0')) * bk
kit = Kit()
kit.v = [(*p, z) for p, z in zip(V, Hc)]
kit.f = F
kit.c = [(0, 0, 0)] * len(F)
BVH = BVHTree.FromPolygons(kit.v, kit.f)


def ground(x, y):
    hit = BVH.ray_cast(Vector((x, y, 9)), Vector((0, 0, -1)))[0]
    return hit.z if hit else 0


# cliffs, following the coast
nE = len(EDGE)
tan = np.roll(EDGE, -1, 0) - np.roll(EDGE, 1, 0)
nor = np.c_[tan[:, 1], -tan[:, 0]]
nor /= np.linalg.norm(nor, axis=1)[:, None]
he = carve(EDGE, fields(EDGE)[0])[0]
cliff = Kit()
wob = np.array([noise.noise(Vector((x * 1.6, y * 1.6, 0))) for x, y in EDGE])
eC = np.array([C[np.argmin(((V - p) ** 2).sum(1))] for p in EDGE])
layers = [(0, he), (.07, he - .06), (.05, he - .2 + wob * .1), (-.02, he * 0 - .42 + wob * .12), (.03, he * 0 - .72 + wob * .08), (.0, he * 0 - 1.2)]
for off, z in layers:
    cliff.v += [(*(EDGE[i] + nor[i] * off), z[i]) for i in range(nE)]
lc = [None, None, '#C98A55', '#A96A41', '#8A5236']
for L in range(5):
    for i in range(nE):
        j = (i + 1) % nE
        cliff.f.append([(L + 1) * nE + i, (L + 1) * nE + j, L * nE + j, L * nE + i])
        cliff.c.append(tuple(eC[i] * (.92 if L == 0 else .74)) if L < 2 else mix(lc[L], '#E0A469', .25 * max(0, wob[i])))

# beach shelf, foam and shallow water
beach = Kit()
shelf(LAND, beach, -.05, .5, -.8, -1.03, '#FBE3A6', '#F2CF86')
water = Kit()
shelf(LAND, water, .44, .6, SEA + .012, SEA + .01, '#FFFFFF', '#FFFFFF')
shelf(LAND, water, .6, 1.0, SEA + .004, SEA + .004, '#A3EFEC', '#A3EFEC')
shelf(LAND, water, 1.0, 1.5, SEA, SEA, '#74DCEB', '#74DCEB')

# rivers, with falls where they meet the coast
for p, w in rivers:
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    z = fields(p)[0] - .1
    w = w + .05
    vs, fs, cs = [], [], []
    rows = [(p[i], n[i], z[i]) for i in range(len(p))]
    for end in (0, -1):
        if BORDER.distance(Point(p[end])) < .1:
            o = t[end] * (1 if end else -1)
            drop = [(p[end] + o * a, n[end], zz) for a, zz in ((.1, z[end] - .03), (.17, z[end] - .3), (.2, -.98))]
            rows = rows + drop if end else drop[::-1] + rows
    for q, m_, zz in rows:
        for s in (-1, -.55, .55, 1):
            vs.append((*(q + m_ * w * s), zz))
    for i in range(len(rows) - 1):
        steep = abs(rows[i][2] - rows[i + 1][2]) > .12
        for k in range(3):
            a = i * 4 + k
            fs.append([a, a + 4, a + 5, a + 1])
            cs.append('#EAFBFF' if steep and k == 1 else '#9FE6F7' if steep or k != 1 else '#38B6EC')
    k = len(water.v)
    water.add(vs, fs, cs)

makers = dict(knowledge=make_knowledge, market=make_market, safari=make_safari, farm=make_farm, story=make_story, fun=make_fun, cinema=make_cinema)
objs = []
parents = {}
for id, fn in makers.items():
    x, y = SITES[id]
    o, e = fn().obj('LM_' + id, loc=(x, y, .4))
    objs.append(o); parents[id] = e
ferris(parents['fun'], FERRIS, objs)

# ------------------------------------------------------------------ scenery
sc_ = Kit()
KN = SITES['knowledge']
rl = [LineString(p) for p, _ in rivers]
trail_pts = []
taken = []
links = [('knowledge', 'market', .5), ('knowledge', 'story', .35), ('cinema', 'story', .15), ('cinema', 'safari', -.1), ('knowledge', 'farm', -.35), ('knowledge', 'fun', -.45), ('story', 'safari', -.5), ('farm', 'cinema', .15), ('fun', 'story', -.4)]
for a, b, bend in links:
    A, B = np.array(SITES[a]), np.array(SITES[b])
    t = np.linspace(0, 1, 80)[:, None]
    M = (A + B) / 2 + np.array([-(B - A)[1], (B - A)[0]]) / np.linalg.norm(B - A) * bend * 2
    curve = LineString((1 - t) ** 2 * A + 2 * t * (1 - t) * M + t * t * B)
    x = curve.intersection(RIVER.buffer(.12))
    spans = [s for s in (x.geoms if hasattr(x, 'geoms') else [x]) if s.length > .1]
    for s in spans:  # humpback footbridge
        p, q = np.array(s.coords[0]), np.array(s.coords[-1])
        L = np.linalg.norm(q - p) + .4
        mm = T(*((p + q) / 2), .42) @ R(math.degrees(math.atan2(*(q - p)[::-1])))
        n = 9
        for i in range(n):
            u = (i + .5) / n * 2 - 1
            z = .2 * (1 - u * u)
            sc_.box(mm @ T(u * L / 2, 0, z) @ R(math.degrees(math.atan(.4 * u * 2 / L)), 'Y'), L / n * .9, .42, .06, '#C98A4E' if i % 2 else '#DDA264', .015)
            if i % 2 == 0:
                for y in (-.2, .2):
                    sc_.rod(mm, (u * L / 2, y, z), (u * L / 2, y, z + .22), .025, '#8A5A35', 5)
        taken.append((*((p + q) / 2), .7))
    d = 0
    while d < curve.length:
        p = np.array(curve.interpolate(d).coords[0])
        if min(np.hypot(*(p - np.array(s))) for s in SITES.values()) > 1.85 and all(Point(p).distance(s) > .22 for s in spans) and all(np.hypot(*(p - q)) > .28 for q in trail_pts):
            trail_pts.append(p)
            sc_.cyl(T(*p, ground(*p) - .03) @ R(random.uniform(0, 90)), .15, .135, .08, '#FFF4D4', 9)
        d += .4
TR = shapely.union_all([Point(p).buffer(.18) for p in trail_pts])

# Zuma Rock, by the capital
zx, zy = geo(6.15, 9.75)
taken.append((zx, zy, .8))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=.72)
for v in bm.verts:
    v.co.z = max(-.1, v.co.z) * 1.25; r = 1 + .06 * noise.noise(v.co * 3); v.co.x *= 1.15 * r; v.co.y *= .85 * r
bm.verts.index_update(); bm.normal_update()
cs = []
for f in bm.faces:
    c = f.calc_center_median(); a = math.atan2(c.y, c.x)
    cs.append(mix('#B39A85', '#DDC9B1', (.5 + .5 * math.sin(a * 11)) * float(sm(.85 - c.z, 0, .5))))
sc_.add([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], cs, T(zx, zy, ground(zx, zy)))
bm.free()

# Kano's groundnut pyramids
for lon, la, s in ((10.35, 12.15, 1), (10.75, 12.35, .75)):
    x, y = geo(lon, la); taken.append((x, y, .6))
    for i in range(5):
        w = (.95 - i * .19) * s
        sc_.box(T(x, y, ground(x, y) - .03 + i * .15 * s) @ R(20), w, w, .16 * s, '#D9A35B' if i % 2 else '#E9BC78', .03)


placed = [(x, y, r) for x, y, r in taken]
inner = LAND.buffer(-.28)
for _ in range(9000):
    if len(placed) > 330:
        break
    x, y = random.uniform(-10.3, 10.3), random.uniform(-8.3, 8.2)
    P = Point(x, y)
    if not inner.contains(P) or P.distance(RIVER) < .2 or P.distance(TR) < .12:
        continue
    if min(math.hypot(x - a, y - b) for a, b in SITES.values()) < 2.0:
        continue
    la = y / S + 9.1
    dens = 1 if la < 7.4 else .55 if la < 9 else .22 if la < 11 else .1
    if noise.noise(Vector((x * .5, y * .5, 9))) < .25 - dens * .75 or random.random() > dens + .15:
        continue
    gap = .36 if la < 7.4 else .5
    if any(math.hypot(x - a, y - b) < (gap if r < .3 else r) for a, b, r in placed):
        continue
    placed.append((x, y, .2))
    m = T(x, y, ground(x, y) - .03) @ R(random.uniform(0, 360))
    s = random.uniform(.8, 1.2)
    dcoast = P.distance(BORDER)
    if la < 6.6 and dcoast < .8:
        palm(sc_, m, s * 1.05)
    elif la < 7.9:
        jungle(sc_, m, s)
    elif la < 10.6:
        savanna(sc_, m, s * 1.05)
    elif random.random() < .55:
        acacia(sc_, m, s * .72)
    else:
        for _k in range(3):
            sc_.ball(m @ T(random.uniform(-.2, .2), random.uniform(-.2, .2), .05) @ Sc(1, 1, .7), random.uniform(.08, .15), '#D9B57E', 1, .1)
print('scenery items', len(placed))


# ------------------------------------------------------------------ sky and sea friends
def floaty(name, kit, loc):
    o, _ = kit.obj(name, loc=loc)
    objs.append(o)


b = Kit()
n = 24
prof = [(.12, -.72), (.42, -.35), (.62, .05), (.6, .4), (.38, .68), (.0, .8)]
for i in range(len(prof) - 1):
    (r0, z0), (r1, z1) = prof[i], prof[i + 1]
    b.cyl(T(0, 0, z0), r0, r1, z1 - z0, W, n, False, ['#0E9B57'] * 4 + [W] * 4 + ['#0E9B57'] * 4 + ['#0E9B57'] * 4 + [W] * 4 + ['#0E9B57'] * 4)
b.box(T(0, 0, -1.2), .3, .3, .24, '#B97B43')
for x in (-.12, .12):
    for y in (-.12, .12):
        b.rod(Matrix(), (x, y, -1), (x * .9, y * .9, -.7), .012, WOOD, 4)
floaty('Balloon', b, (*geo(13.1, 7.0), 3.4))
for i, (lon, la, z, s) in enumerate(((2.0, 13.4, 2.6, 1.0), (14.3, 13.9, 3.0, .85), (2.3, 6.0, 2.2, .8))):
    c = Kit()
    for x, y, zz, r in ((0, 0, 0, .5), (.55, .05, -.06, .38), (-.55, 0, -.08, .36), (.2, .1, .22, .34), (-.95, .03, -.16, .2), (.95, 0, -.15, .22)):
        c.ball(T(x * s, y * s, zz * s) @ Sc(1, .8, .72), r * s, W, 2)
    floaty(f'Cloud{i}', c, (*geo(lon, la), z))
bo = Kit()
bo.prism(R(0), [(-.62, .28), (-.4, 0), (.4, 0), (.68, .3)], .4, '#EF476F'); bo.box(T(0, 0, .26), 1.12, .44, .06, W, .02)
bo.rod(Matrix(), (.05, 0, .3), (.05, 0, 1.4), .025, WOOD)
bo.prism(T(0, 0, 0), [(.1, .42), (.62, .46), (.1, 1.36)], .03, '#FFC531'); bo.prism(T(0, 0, 0), [(.0, .42), (-.42, .46), (.0, 1.2)], .03, W)
floaty('Boat', bo, (*geo(3.7, 4.9), SEA - .06))

# ------------------------------------------------------------------ objects, ambient occlusion
to, _ = kit.obj('Terrain', sharp=60)
arr = np.ones((len(to.data.loops), 4), np.float32)
vi = np.zeros(len(to.data.loops), int); to.data.loops.foreach_get('vertex_index', vi)
arr[:, :3] = C[vi]
to.data.color_attributes['Col'].data.foreach_set('color', arr.ravel())
co, _ = cliff.obj('Cliffs', sharp=50)
be, _ = beach.obj('Beach')
so, _ = sc_.obj('Scenery')
wo, _ = water.obj('Water', sharp=80)
static = [to, co, be, so]
scene = bpy.context.scene
bake(static + objs, [be])
wo.data.color_attributes.render_color_index = 0

bpy.ops.export_scene.gltf(filepath=OUT + '/island_raw.glb', export_format='GLB', export_yup=True, export_texcoords=False)

# ------------------------------------------------------------------ camera, light and a transparent render for the loading screen
cam = bpy.data.cameras.new('Cam'); cam.lens = 60
c = bpy.data.objects.new('Cam', cam); scene.collection.objects.link(c); scene.camera = c
c.location = (0, -25, 36)
c.rotation_euler = (Vector((0, -.55, -.2)) - c.location).to_track_quat('-Z', 'Y').to_euler()
sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 3.6; sun.angle = .12; sun.color = (1, .95, .86)
s = bpy.data.objects.new('Sun', sun); s.rotation_euler = (math.radians(42), math.radians(-28), 0); scene.collection.objects.link(s)
scene.world.use_nodes = True
bg = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (.72, .87, 1, 1); bg.inputs[1].default_value = .75
scene.view_settings.view_transform = 'Standard'
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 1104, 800
scene.cycles.samples = 48
scene.render.filepath = OUT + '/island_render.png'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/nigeria-island.blend', compress=True)
for o in bpy.data.objects:
    o.hide_render = o.name.startswith('Cloud')
bpy.ops.render.render(write_still=True)
