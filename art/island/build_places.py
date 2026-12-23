"""Builds the six places children visit, each a small sea island in the same style as the map.

  blender -b -P art/island/build_places.py -- OUT_DIR [place ...]
  (or run with a Python that has the `bpy` and `shapely` packages)

Writes <place>_raw.glb, <place>.blend and <place>.png (transparent, for the loading-screen badge).

The app animates empties by name (see src/components/PlaceScene.tsx):
  P_Spin_*   turns about its upright axis      P_Wheel_*  turns facing the viewer
  P_Swing_*  rocks back and forth              P_Bob_*    floats up and down
  P_Tap_*    hops when a child taps it
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from toykit import *

args = [a for a in sys.argv[1:] if not a.startswith('-') and not a.endswith('.py')]
OUT = os.path.abspath(args[0])
WANT = args[1:] or ['knowledge', 'market', 'safari', 'farm', 'story', 'fun']
os.makedirs(OUT, exist_ok=True)

RED, YEL, GRN, BLU, PUR, ORG = '#EF476F', '#FFC531', '#16A56B', '#477DEB', '#9B5DE5', '#FF8A34'
RAINBOW = (RED, ORG, YEL, GRN, BLU, PUR)
EYE = '#22303C'
INK = NAVY


# ------------------------------------------------------------------ extra parts
def text(k, m, s, size, col, depth=.06):
    """Upright letters facing the viewer (-Y), centred on m."""
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body, cu.size, cu.extrude, cu.offset = s, size, depth / 2, size * .025
    cu.align_x, cu.align_y, cu.resolution_u = 'CENTER', 'CENTER', 3
    o = bpy.data.objects.new('t', cu)
    bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    k.add([v.co[:] for v in me.vertices], [list(p.vertices) for p in me.polygons], col, m @ R(90, 'X'))
    bpy.data.objects.remove(o)


def kid(k, m, shirt, skin='#7A4A2E', shorts='#3A4F7A', wave=False, basket=None):
    """About .75 tall."""
    for x in (-.07, .07):
        k.rod(m, (x, 0, 0), (x, 0, .2), .045, skin); k.box(m @ T(x, -.025, 0), .08, .14, .05, W, .015)
    k.cyl(m @ T(0, 0, .15), .15, .13, .1, shorts, 10)
    k.cyl(m @ T(0, 0, .22), .15, .09, .24, shirt, 10)
    k.rod(m, (-.1, 0, .42), (-.2, -.05, .24), .035, skin)
    k.rod(m, (.1, 0, .42), (.22, -.03, .62) if wave else (.2, -.05, .24), .035, skin)
    k.ball(m @ T(0, 0, .58), .14, skin, 2)
    k.ball(m @ T(0, .025, .625) @ Sc(1.04, 1, .85), .14, '#2A1D1A', 1)
    for x in (-.05, .05):
        k.ball(m @ T(x, -.13, .59), .02, EYE, 1)
    if basket:
        k.cyl(m @ T(0, 0, .74), .13, .2, .12, '#B97B43', 10)
        for a in range(5):
            k.ball(m @ T(.1 * math.cos(a * 1.257), .1 * math.sin(a * 1.257), .88), .075, basket, 1)


def fence(k, pts, col=W, h=.32, closed=False):
    line = LineString(pts + pts[:1] if closed else pts)
    n = max(1, round(line.length / .5))
    P = [line.interpolate(i / n, True).coords[0] for i in range(n + 1)]
    for a, b in zip(P, P[1:]):
        for z in (.45, .8):
            k.rod(Matrix(), (*a, h * z), (*b, h * z), .025, col, 5)
    for p in P:
        k.box(T(*p, 0), .08, .08, h, col, .015)


def bunting(k, a, b, n=9, sag=.35):
    a, b = Vector(a), Vector(b)
    pt = lambda t: a.lerp(b, t) - Vector((0, 0, sag * 4 * t * (1 - t)))
    q = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
    for i in range(n):
        k.rod(Matrix(), pt(i / n), pt((i + 1) / n), .012, W, 4)
        k.prism(Matrix.Translation(pt((i + .5) / n)) @ R(q), [(-.1, 0), (0, -.24), (.1, 0)], .02, RAINBOW[i % 6])


def pole(k, x, y, h, col=W):
    k.cyl(T(x, y, 0), .05, .04, h, col, 8); k.ball(T(x, y, h), .08, YEL, 1)


def path(k, pts, gap=.52, r=.2):
    line = LineString(smooth(resample(LineString(pts), .2), 6, False))
    d = 0
    while d <= line.length:
        k.cyl(T(*line.interpolate(d).coords[0], -.035) @ R(random.uniform(0, 90)), r, r * .92, .08, '#FFF4D4', 9)
        d += gap


def pad(k, x, y, r, rim, top='#FFF0CB', n=44):
    k.cyl(T(x, y, -.1), r, r * .98, .16, rim, n); k.cyl(T(x, y, .02), r * .9, r * .89, .07, top, n)


def rock(k, x, y, r, col='#C7B299'):
    k.ball(T(x, y, r * .3) @ R(random.uniform(0, 360)) @ Sc(1.2, 1, .8), r, col, 1, .1)


def flowers(k, x, y, col, n=5, r=.28):
    for i in range(n):
        a = i * 2.4; q = r * math.sqrt((i + .5) / n)
        p = T(x + q * math.cos(a), y + q * math.sin(a), 0)
        k.cyl(p, .02, .015, .16, '#3E9B4A', 5); k.ball(p @ T(0, 0, .18) @ Sc(1, 1, .6), .07, col, 1); k.ball(p @ T(0, 0, .215), .03, YEL, 1)


def pond(k, x, y, a, b, rim='#F9E7B4'):
    k.cyl(T(x, y, -.06) @ Sc(a, b, 1), 1.14, 1.08, .1, rim, 30); k.cyl(T(x, y, -.03) @ Sc(a, b, 1), 1, 1, .08, '#38B6EC', 30)
    k.cyl(T(x, y, .045) @ Sc(a, b, 1), .74, .74, .012, '#6FD0F4', 26)


def swing_seat(name, x, y, z, col, objs):
    k = Kit()
    for s in (-.16, .16):
        k.rod(Matrix(), (s, 0, 0), (s, 0, -z + .32), .014, INK, 4)
    k.box(T(0, 0, -z + .28), .42, .2, .05, col, .015)
    objs.append(k.obj('Swing_' + name, loc=(x, y, z))[0])


def quad(k, m, body, legs, head, mane=None):
    """A chunky four-legged animal, nose towards +X, about .8 tall."""
    k.ball(m @ T(0, 0, .5) @ Sc(1.4, .85, .85), .3, body, 2)
    for x in (-.24, .24):
        for y in (-.13, .13):
            k.cyl(m @ T(x, y, 0), .07, .065, .36, legs, 8)
    if mane:
        k.ball(m @ T(.38, 0, .72) @ Sc(.7, 1, 1), .31, mane, 1, .05)
    k.ball(m @ T(.48, 0, .74), .2, head, 2)
    k.ball(m @ T(.63, 0, .68) @ Sc(1, .9, .75), .11, head, 1)
    k.ball(m @ T(.72, 0, .71), .035, EYE, 1)
    for y in (-1, 1):
        k.ball(m @ T(.42, .13 * y, .92), .06, body if not mane else head, 1)
        k.ball(m @ T(.63, .09 * y, .8), .026, EYE, 1)


def lion(k, m):
    quad(k, m, '#F6B73C', '#EBA62E', '#FBC95A', '#B8602A')
    k.rod(m, (-.38, 0, .55), (-.6, 0, .78), .025, '#EBA62E'); k.ball(m @ T(-.62, 0, .8), .07, '#B8602A', 1)


def zebra(k, m):
    quad(k, m, W, '#EDEFF3', W)
    for i, x in enumerate((-.26, -.13, 0, .13, .26)):
        rr = .3 * math.sqrt(max(.05, 1 - (x / .42) ** 2)) * .85 + .012
        k.torus(m @ T(x, 0, .5) @ R(90, 'Y'), rr, .026, INK, 16, 5)
    for i in range(4):
        k.box(m @ T(.18 + i * .07, 0, .78 + i * .055) @ R(30, 'Y'), .06, .05, .14, INK, .01)
    k.rod(m, (-.4, 0, .55), (-.5, 0, .3), .025, INK)


def goat(k, m, c=W):
    quad(k, m @ Sc(.72), c, '#C9BBA8', c)
    for y in (-.05, .05):
        k.rod(m @ Sc(.72), (.44, y, .9), (.34, y * 1.8, 1.06), .03, '#8A6B4B', 5, .012)


def hen(k, m, c=W):
    k.ball(m @ T(0, 0, .2) @ Sc(1.2, .9, .95), .16, c, 2); k.ball(m @ T(.15, 0, .37), .09, c, 1)
    k.rod(m, (.22, 0, .37), (.3, 0, .35), .03, YEL, 5, .005); k.ball(m @ T(.14, 0, .46) @ Sc(1.2, .5, 1), .045, RED, 1)
    k.ball(m @ T(-.2, 0, .28) @ Sc(.7, .6, 1.2), .09, c, 1)
    for y in (-.05, .05):
        k.rod(m, (0, y, 0), (0, y, .1), .014, YEL, 4); k.ball(m @ T(.2, y * 1.2, .4), .014, EYE, 1)


def hippo(k, m):
    c, d = '#A48BB5', '#8E769F'
    k.ball(m @ T(0, 0, .1) @ Sc(1.35, 1, .85), .4, c, 2); k.ball(m @ T(.5, 0, .22), .24, c, 2)
    k.ball(m @ T(.68, 0, .14) @ Sc(.8, 1.15, .75), .2, d, 2)
    for y in (-1, 1):
        k.ball(m @ T(.45, .15 * y, .43), .06, d, 1); k.ball(m @ T(.62, .11 * y, .38), .045, W, 1); k.ball(m @ T(.65, .115 * y, .385), .024, EYE, 1)
        k.ball(m @ T(.82, .08 * y, .22), .025, EYE, 1)


def tortoise(k, m):
    """Ijapa, the clever tortoise of Yoruba folktales."""
    c = '#8CC152'
    k.ball(m @ T(0, 0, .22) @ Sc(1.15, 1, .8), .48, '#9A6238', 2)
    k.torus(m @ T(0, 0, .2) @ Sc(1.15, 1, 1), .47, .07, '#E3B062', 24, 6)
    for a in range(6):
        k.ball(m @ T(.36 * math.cos(a * 1.047), .31 * math.sin(a * 1.047), .44) @ Sc(1, 1, .5), .12, '#C98A4E', 1)
    k.ball(m @ T(0, 0, .59) @ Sc(1, 1, .4), .15, '#C98A4E', 1)
    k.rod(m, (.45, 0, .2), (.68, 0, .42), .1, c, 8); k.ball(m @ T(.74, 0, .5), .18, c, 2)
    for y in (-1, 1):
        k.ball(m @ T(.86, .08 * y, .56), .05, W, 1); k.ball(m @ T(.9, .085 * y, .565), .027, EYE, 1)
        for x in (-.32, .34):
            k.cyl(m @ T(x, .34 * y, 0), .1, .1, .2, c, 8)
    k.cyl(m @ T(.7, 0, .64) @ R(-8, 'Y'), .2, .2, .035, RED, 14); k.cyl(m @ T(.7, 0, .67) @ R(-8, 'Y'), .13, .12, .16, RED, 14)


def danfo(k, m):
    """Lagos's yellow minibus with its two black stripes."""
    k.box(m @ T(0, 0, .2), 1.7, .8, .55, '#FFC91F', .08); k.box(m @ T(-.08, 0, .72), 1.45, .74, .42, '#FFC91F', .08)
    for z in (.42, .55):
        k.box(m @ T(0, 0, z), 1.72, .82, .05, '#23303B', .005)
    for s in (-1, 1):
        for x in (-.55, -.1, .35):
            k.box(m @ T(x, .375 * s, .78), .34, .02, .26, '#BDE9FA', .008)
        for x in (-.52, .52):
            q = m @ T(x, .4 * s, .2) @ R(90, 'X') @ T(0, 0, -.08)
            k.cyl(q, .2, .2, .16, '#2F3E4E', 14); k.cyl(q @ T(0, 0, -.01), .1, .1, .18, '#D5DDE5', 10)
        k.ball(m @ T(.86, .26 * s, .42), .075, '#FFF7D6', 1)
    k.box(m @ T(.645, 0, .78), .02, .6, .28, '#BDE9FA', .008); k.box(m @ T(.87, 0, .2), .06, .7, .1, W, .02)
    for x, c in ((-.45, RED), (0, GRN), (.3, BLU)):
        k.box(m @ T(x, 0, 1.13), .34, .5, .2, c, .03)


def cloth(k, m):
    """Folded and rolled ankara cloth on a rack."""
    k.box(m, 1.5, .5, .4, '#C98A4E')
    for i, (c, d) in enumerate(((RED, YEL), (BLU, W), (PUR, YEL), (GRN, ORG), (ORG, BLU))):
        x = -.58 + i * .29
        for j in range(3):
            k.box(m @ T(x, 0, .41 + j * .1), .25, .42, .09, (c, d, c)[j], .02)
    for x in (-.7, .7):
        k.rod(m, (x, .2, 0), (x, .2, 1.5), .04, WOOD)
    k.rod(m, (-.78, .2, 1.45), (.78, .2, 1.45), .035, WOOD)
    for i, (c, d) in enumerate(((BLU, YEL), (RED, W), (GRN, YEL))):
        x = -.45 + i * .45
        k.box(m @ T(x, .2, .8), .4, .03, .66, c, .005)
        for a in range(6):
            k.cyl(m @ T(x - .1 + .2 * (a % 2), .18, .92 + .2 * (a // 2)) @ R(90, 'X'), .06, .06, .02, d, 8)


def rows(k, x0, x1, y0, n, kind, gap=.42):
    for i in range(n):
        y = y0 + i * gap
        k.box(T((x0 + x1) / 2, y, -.03), x1 - x0, .28, .14, '#8E5A38', .05)
        for x in np.arange(x0 + .2, x1 - .1, .34):
            m = T(x, y, .1)
            if kind == 'carrot':
                k.ball(m @ T(0, 0, .02), .085, ORG, 1)
                for a in range(3):
                    k.rod(m, (0, 0, .06), (.09 * math.cos(a * 2.1), .09 * math.sin(a * 2.1), .27), .022, '#4FBF4A', 4, .008)
            elif kind == 'cabbage':
                k.ball(m @ T(0, 0, .06), .13, '#8EDB63', 1, .05); k.ball(m @ T(0, 0, .12), .08, '#C4F09A', 1)
            elif kind == 'maize':
                k.rod(m, (0, 0, 0), (0, 0, .72), .03, '#4FA83F', 6)
                for a in range(3):
                    k.add([(0, -.03, .25 + a * .1), (.2, 0, .42 + a * .1), (.32, 0, .3 + a * .1), (0, .03, .25 + a * .1)], [[0, 1, 3], [1, 2, 3], [3, 1, 0], [3, 2, 1]], '#5FC255', m @ R(a * 130))
                k.ball(m @ T(.06, -.04, .5) @ Sc(.7, .7, 1.6), .075, YEL, 1)
            else:
                k.ball(m @ T(0, 0, .06), .11, '#4FB548', 1, .1); k.ball(m @ T(.07, -.06, .1), .045, RED, 1); k.ball(m @ T(-.06, -.05, .13), .045, RED, 1)


# ------------------------------------------------------------------ the little island under each place
def base(ground, seed, round_):
    """Wobbly round land with the same cliffs, beach and foam as the map. Flat top at z=0."""
    ang = np.linspace(0, math.tau, 220, False)
    rad = np.array([5.45 + .42 * noise.noise(Vector((1.3 * math.cos(a) + seed * 7.3, 1.3 * math.sin(a), 0))) + .1 * noise.noise(Vector((4 * math.cos(a), 4 * math.sin(a), seed))) for a in ang])
    LAND = Polygon(np.c_[rad * np.cos(ang) * 1.08, rad * np.sin(ang) * (1 if round_ else .93) + (0 if round_ else .32)])
    edge = resample(LAND.exterior, .16)[:-1]
    LAND = Polygon(edge)
    g = .17
    xs, ys = np.meshgrid(np.arange(-7, 7, g), np.arange(-7, 7, g))
    P = np.c_[xs.ravel() + (np.round(ys.ravel() / g) % 2) * g / 2, ys.ravel()]
    # rows that follow the coast keep the rim free of sliver triangles
    P = P[shapely.contains_xy(LAND.buffer(-.6), P[:, 0], P[:, 1])]
    P = np.r_[P, np.concatenate([resample(LAND.buffer(-q).exterior, .16)[:-1] for q in (.15, .3, .45)])]
    V_, F_ = cdt(P, [edge])
    d = shapely.distance(shapely.points(V_), LAND.exterior)
    n = np.array([noise.noise(Vector((x * .5, y * .5, seed + 2.))) for x, y in V_])
    z = -.16 * (1 - sm(d, 0, .55))
    a, b, c = (np.array(rgb(q)) for q in ground)
    t = sm(n, -.35, .4)[:, None]
    C_ = a * (1 - t) + b * t
    e = (1 - sm(d, .1, .7))[:, None] * .55
    C_ = C_ * (1 - e) + c * e
    k = Kit(); k.v = [(*p, q) for p, q in zip(V_, z)]; k.f = F_; k.c = [(0, 0, 0)] * len(F_)
    top = k.obj('Terrain', sharp=60)[0]
    vi = np.zeros(len(top.data.loops), int); top.data.loops.foreach_get('vertex_index', vi)
    arr = np.ones((len(vi), 4), np.float32); arr[:, :3] = C_[vi]
    top.data.color_attributes['Col'].data.foreach_set('color', arr.ravel())
    N = len(edge)
    tan = np.roll(edge, -1, 0) - np.roll(edge, 1, 0); nor = np.c_[tan[:, 1], -tan[:, 0]]; nor /= np.linalg.norm(nor, axis=1)[:, None]
    if ((edge * nor).sum(1)).mean() < 0:
        nor = -nor
    w = np.array([noise.noise(Vector((x * 1.4, y * 1.4, seed))) for x, y in edge])
    cl = Kit()
    for off, zz in ((0, w * 0 - .16), (.09, w * 0 - .22), (.06, -.42 + w * .12), (-.02, -.66 + w * .12), (.02, w * 0 - 1.2)):
        cl.v += [(*(edge[i] + nor[i] * off), zz[i]) for i in range(N)]
    for L in range(4):
        for i in range(N):
            j = (i + 1) % N
            cl.f.append([(L + 1) * N + i, (L + 1) * N + j, L * N + j, L * N + i])
            cl.c.append(tuple(c * (.95 if L == 0 else .76)) if L < 2 else rgb(('#C98A55', '#A96A41')[L - 2]))
    cliffs = cl.obj('Cliffs', sharp=85)[0]
    bk = Kit(); shelf(LAND, bk, -.05, .55, -.8, -1.03, '#FBE3A6', '#F2CF86'); beach = bk.obj('Beach')[0]
    wk = Kit()
    shelf(LAND, wk, .48, .66, SEA + .012, SEA + .01, W, W)
    shelf(LAND, wk, .66, 1.05, SEA + .004, SEA + .004, '#A3EFEC', '#A3EFEC'); shelf(LAND, wk, 1.05, 1.5, SEA, SEA, '#74DCEB', '#74DCEB')
    return LAND, [top, cliffs, beach], beach, wk.obj('Water', sharp=80)[0]


def scatter(k, LAND, busy, tree, n, gap=.62, rim=.42, inner=3.7):
    """Trees round the edge, clear of everything placed by hand. The front stays open to the viewer."""
    put, area = 0, LAND.buffer(-rim)
    done = []
    for _ in range(4000):
        if put >= n:
            break
        x, y = random.uniform(-6, 6), random.uniform(-5.6, 5.6)
        if not area.contains(Point(x, y)) or math.hypot(x, y) < inner or y < -2.4:
            continue
        if any(math.hypot(x - a, y - b) < r for a, b, r in busy) or any(math.hypot(x - a, y - b) < gap for a, b in done):
            continue
        done.append((x, y)); put += 1
        tree(k, T(x, y, -.03) @ R(random.uniform(0, 360)), random.uniform(1.25, 1.75))


def dressing(k, LAND, busy, dry):
    """Grass tufts, pebbles and flowers on the open ground, mostly towards the viewer."""
    area, done = LAND.buffer(-.4), []
    for _ in range(3000):
        if len(done) >= 30:
            break
        x, y = random.uniform(-5.6, 5.6), random.uniform(-4.9, 1.5)
        if not area.contains(Point(x, y)) or abs(x) < .55 or any(math.hypot(x - a, y - b) < q * .85 for a, b, q in busy) or any(math.hypot(x - a, y - b) < .75 for a, b in done):
            continue
        done.append((x, y))
        i = len(done) % 5
        if i == 0:
            flowers(k, x, y, random.choice((RED, PUR, ORG, W)), 4, .22)
        elif i == 1 and dry:
            rock(k, x, y, random.uniform(.1, .17), '#D3AE7E')
        else:
            for a in range(5):
                q = a * 1.257 + x
                k.rod(T(x, y, -.02), (0, 0, 0), (.13 * math.cos(q), .13 * math.sin(q), random.uniform(.2, .32)), .03, '#A9BE45' if dry else random.choice(('#3FA653', '#56BC55')), 4, .005)


def big_baobab(k, m, s):
    m = m @ Sc(s)
    baobab(k, m)
    for x, y, z, q in ((0, 0, 1.22, .24), (.2, -.2, 1.16, .18), (-.22, -.16, 1.18, .19), (.24, .2, 1.2, .2), (-.18, .24, 1.17, .19), (.44, -.02, 1.1, .15), (-.46, .04, 1.1, .15)):
        k.ball(m @ T(x, y, z) @ Sc(1, 1, .75), q, random.choice(('#6FB543', '#82C64E')), 2, .04)


def tap(objs, name, fn, m, z=0):
    """Something a child can tap: its own node, pivoting at its feet."""
    k = Kit(); p = m.to_translation(); q = m.copy(); q.translation = (0, 0, 0)
    fn(k, q)
    objs.append(k.obj('Tap_' + name, loc=(p.x, p.y, p.z + z))[0])


# ------------------------------------------------------------------ the six places
def knowledge(k, objs):
    pad(k, 0, 1.5, 2.35, BLU)
    school(k, T(0, 1.75, .08) @ Sc(1.85))
    path(k, [(0, .1), (0, -1.2), (-.2, -4.6)]); path(k, [(-.4, -1.5), (-3, -1.3)]); path(k, [(.4, -1.5), (3, -1.2)])
    # letter and number blocks
    for i, (x, y, z, ch, c, a) in enumerate(((-2.75, -2.55, 0, 'A', RED, 14), (-1.85, -2.75, 0, 'B', GRN, -10), (-2.28, -2.62, .74, 'C', PUR, 5))):
        def block(kk, m, ch=ch, c=c):
            kk.box(m, .74, .74, .74, c, .07); kk.box(m @ T(0, -.36, .1), .56, .05, .54, W, .02); text(kk, m @ T(0, -.4, .36), ch, .56, c)
        tap(objs, f'Block{ch}', block, T(x, y, z) @ R(a))
    for i, c in enumerate((ORG, BLU, RED)):
        tap(objs, f'Number{i + 1}', lambda kk, m, i=i, c=c: text(kk, m @ T(0, 0, .36), str(i + 1), 1.05, c, .15), T(1.75 + i * .62, -2.75 + i * .22, 0) @ R(8 * (i - 1)))
    # reading tree with a round bench
    m = T(-3.35, .1, 0)
    k.cyl(m, .24, .17, 1.3, '#8A5A35', 10); k.cyl(m @ T(0, 0, .26), .72, .72, .09, '#DDA264', 20); k.cyl(m, .62, .62, .26, '#B97B43', 20)
    for x, y, z, r in ((0, 0, 1.95, .85), (.5, .15, 1.6, .58), (-.5, -.05, 1.62, .6)):
        k.ball(m @ T(x, y, z), r, '#46B955', 2, .03)
    kid(k, T(-2.55, -.45, 0) @ R(35), YEL)
    b = T(-2.62, -.62, .3) @ R(35)
    for s in (-1, 1):
        k.box(b @ T(.09 * s, -.06, 0) @ R(-18 * s, 'Y'), .19, .24, .03, W, .005)
    # giant books to climb
    z = 0
    for c, a, s in ((RED, 8, 1.35), (YEL, -7, 1.2), (GRN, 12, 1.05), (PUR, -4, .9)):
        q = T(3.5, 1.75, z) @ R(a)
        k.box(q, s, s * .72, .27, c, .03); k.box(q @ T(.05, -.03, .045), s - .04, s * .72, .18, W, .008); z += .27
    # globe on a stand
    k.cyl(T(3.35, -.35, 0), .42, .3, .14, WOOD, 16); k.rod(Matrix(), (3.35, -.35, .1), (3.35, -.35, .4), .05, YEL)
    k.torus(T(3.35, -.35, .98) @ R(90, 'X'), .66, .035, YEL, 28, 6)
    g = Kit(); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=.56); bm.verts.index_update()
    g.add([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces],
          ['#5CC46A' if noise.noise(f.calc_center_median() * 2.6 + Vector((3, 1, 4))) > .08 else '#4CB9F0' for f in bm.faces]); bm.free()
    objs.append(g.obj('Spin_Globe', loc=(3.35, -.35, .98))[0])
    # swings
    for x in (-4.35, -2.85):
        for y in (1.75, 2.35):
            k.rod(Matrix(), (x, y, 0), (x, 2.05, 1.45), .05, BLU)
    k.rod(Matrix(), (-4.45, 2.05, 1.45), (-2.75, 2.05, 1.45), .05, YEL)
    swing_seat('A', -3.95, 2.05, 1.45, RED, objs); swing_seat('B', -3.25, 2.05, 1.45, GRN, objs)
    # pencil fence along the back
    for i in range(11):
        a = math.radians(48 + i * 8.4)
        pencil(k, T(4.55 * math.cos(a) * 1.05, 4.5 * math.sin(a), -.05) @ R(random.uniform(-4, 4), 'Y') @ Sc(.85), RAINBOW[i % 6])
    kid(k, T(.75, -.95, 0) @ R(-15), RED, wave=True); kid(k, T(-.85, -1.05, 0) @ R(12), GRN); kid(k, T(2.25, -1.55, 0) @ R(20), PUR, wave=True)
    flowers(k, -1.55, -.75, RED); flowers(k, 1.6, -.6, YEL); flowers(k, 4.3, .9, PUR)
    return [(0, 1.5, 2.5), (-3.35, .1, 1.3), (-3.6, 2.05, 1.3), (3.5, 1.75, 1.1), (3.35, -.35, 1), (-2.3, -2.6, 1.2), (2.4, -2.5, 1.2)] + [(4.7 * math.cos(math.radians(a)), 4.5 * math.sin(math.radians(a)), .5) for a in range(48, 136, 6)]


def market(k, objs):
    pad(k, 0, .1, 2.0, ORG)
    # shaded well of fruit at the centre, under the big umbrella
    u = T(0, .1, .08) @ Sc(1.9)
    k.rod(u, (0, 0, 0), (0, 0, 1.3), .035, WOOD); k.cyl(u @ T(0, 0, .98), .74, .06, .42, YEL, 16, True, [YEL, YEL, '#F47745', '#F47745'] * 4); k.ball(u @ T(0, 0, 1.42), .05, RED, 1)
    k.cyl(u, .44, .44, .26, '#C98A4E', 18); k.cyl(u @ T(0, 0, .26), .48, .48, .04, '#E7B877', 18)
    for a in range(9):
        k.ball(u @ T(.31 * math.cos(a * .698), .31 * math.sin(a * .698), .37), .095, (RED, ORG, '#7BC043')[a % 3], 1)
    goods = (('#E53E3E', YEL, '#3FB950'), (ORG, '#7BC043', '#E53E3E'), (YEL, '#8B5A2B', ORG), ('#7BC043', '#E53E3E', YEL), ('#E53E3E', ORG, '#7BC043'))
    for i, (a, c) in enumerate(((158, '#F47745'), (125, RED), (90, GRN), (55, BLU), (22, PUR))):
        x, y = 3.35 * math.cos(math.radians(a)), .35 + 3.1 * math.sin(math.radians(a))
        stall(k, T(x, y, 0) @ R(a - 90) @ Sc(1.65), c, goods[i])
    cloth(k, T(-3.4, -1.35, 0) @ R(38) @ Sc(1.05))
    tap(objs, 'Danfo', danfo, T(3.05, -1.75, 0) @ R(-152) @ Sc(1.05))
    # jollof on the fire
    def pot(kk, m):
        for a in range(3):
            kk.rod(m, (.32 * math.cos(a * 2.1), .32 * math.sin(a * 2.1), .04), (-.1 * math.cos(a * 2.1), -.1 * math.sin(a * 2.1), .06), .06, WOOD)
        for a in range(5):
            kk.cyl(m @ T(.13 * math.cos(a * 1.257), .13 * math.sin(a * 1.257), .05), .08, 0, .24, (ORG, YEL)[a % 2], 6)
        kk.cyl(m @ T(0, 0, .25), .3, .43, .3, '#38495A', 16); kk.torus(m @ T(0, 0, .55), .43, .035, '#52667A', 20, 5)
        kk.cyl(m @ T(0, 0, .5), .4, .4, .06, '#F0602F', 16)
        for a in range(7):
            kk.ball(m @ T(.25 * math.cos(a * .9), .25 * math.sin(a * .9), .57), .045, ('#7BC043', YEL)[a % 2], 1)
        kk.rod(m, (.1, 0, .5), (.34, .1, 1.05), .03, '#DDA264')
    tap(objs, 'Pot', pot, T(-1.45, -2.95, 0) @ Sc(1.15))
    kid(k, T(-2.25, -2.6, 0) @ R(60) @ Sc(1.15), PUR)
    tap(objs, 'Seller', lambda kk, m: kid(kk, m, '#1FA0C8', basket=ORG), T(.55, -2.35, 0) @ R(-10) @ Sc(1.2))
    kid(k, T(1.75, -1.2, 0) @ R(-30) @ Sc(1.05), RED, wave=True); kid(k, T(-1.95, -.35, .08) @ R(70), GRN, basket='#7BC043'); kid(k, T(1.85, 1.05, .08) @ R(150), YEL)
    # palm-oil barrels, yams and baskets
    for x, y, c in ((1.6, -3.35, BLU), (2.05, -3.5, GRN)):
        k.cyl(T(x, y, 0), .22, .22, .55, c, 14)
        for z in (.12, .4):
            k.torus(T(x, y, z), .225, .02, W, 16, 4)
    for i in range(7):
        k.rod(T(-.35 + .2 * (i % 4) + .1 * (i // 4), -3.75, .1 + .15 * (i // 4)), (0, -.28, 0), (0, .28, .03), .1, '#A9744A', 7, .07)
    for a, b in (((-4.5, .2), (-2.4, 3.9)), ((-2.4, 3.9), (2.4, 3.9)), ((2.4, 3.9), (4.5, .2))):
        bunting(k, (*a, 2.5), (*b, 2.5), 11)
    for x, y in ((-4.5, .2), (-2.4, 3.9), (2.4, 3.9), (4.5, .2)):
        pole(k, x, y, 2.5)
    path(k, [(0, -2), (-.4, -3), (.6, -4.7)])
    return [(0, .1, 2.2), (-3.4, -1.35, 1.4), (3.05, -1.75, 1.6), (-1.6, -2.9, 1.2)] + [(3.3 * math.cos(math.radians(a)), .35 + 3.1 * math.sin(math.radians(a)), 1.25) for a in (158, 125, 90, 55, 22)] + [(-4.5, .2, .5), (4.5, .2, .5), (-2.4, 3.9, .4), (2.4, 3.9, .4)]


def safari(k, objs):
    # waterhole
    pond(k, .55, -1.2, 1.75, 1.15)
    tap(objs, 'Hippo', hippo, T(.75, -1.05, .04) @ R(-150) @ Sc(1.05))
    for a in (20, 75, 140, 200, 300, 340):
        x, y = .55 + 2.15 * math.cos(math.radians(a)), -1.2 + 1.5 * math.sin(math.radians(a)); rock(k, x, y, random.uniform(.14, .24))
        for i in range(4):
            k.rod(T(x + .25, y + .1, 0), (0, 0, 0), (random.uniform(-.12, .12), random.uniform(-.1, .1), random.uniform(.35, .6)), .025, '#7FB03C', 4, .006)
    tap(objs, 'Giraffe', giraffe, T(-2.0, .55, 0) @ R(-25) @ Sc(1.7)); tap(objs, 'GiraffeCalf', giraffe, T(-3.05, -.1, 0) @ R(15) @ Sc(1.05))
    tap(objs, 'Elephant', elephant, T(1.75, 1.35, 0) @ R(-140) @ Sc(1.75)); tap(objs, 'ElephantCalf', elephant, T(3.1, .55, 0) @ R(-155) @ Sc(.95))
    tap(objs, 'Zebra', zebra, T(-1.75, -2.15, 0) @ R(-20) @ Sc(1.15)); tap(objs, 'ZebraB', zebra, T(-2.95, -2.35, 0) @ R(-55) @ Sc(1.0))
    # lion on his rock
    for x, y, z, r in ((3.35, -1.55, .05, .75), (3.95, -1.2, .1, .5), (2.95, -1.95, 0, .42)):
        k.ball(T(x, y, z) @ Sc(1.2, 1, .75), r, '#CFAE88', 2, .05)
    tap(objs, 'Lion', lion, T(3.35, -1.55, .55) @ R(-125) @ Sc(1.0))
    big_baobab(k, T(-.15, 3.05, 0), 2.5)
    for x, y, s in ((-3.7, 2.2, 2.5), (3.3, 2.95, 2.3), (-4.35, -.9, 1.7), (1.5, 4.2, 1.6)):
        acacia(k, T(x, y, 0) @ R(random.uniform(0, 360)), s)
    # ranger's lookout
    m = T(-2.15, 3.3, 0)
    for x in (-.4, .4):
        for y in (-.4, .4):
            k.rod(m, (x * 1.25, y * 1.25, 0), (x, y, 1.5), .05, WOOD)
    k.box(m @ T(0, 0, 1.45), 1.15, 1.15, .1, '#DDA264', .02); fence_ = [(-.52, -.52), (.52, -.52), (.52, .52), (-.52, .52)]
    for a, b in zip(fence_, fence_[1:] + fence_[:1]):
        k.rod(m, (*a, 1.82), (*b, 1.82), .03, WOOD); k.rod(m, (*a, 1.5), (*a, 2.35), .04, WOOD)
    k.cyl(m @ T(0, 0, 2.3), .98, 0, .7, '#EBC25D', 14); kid(k, m @ T(.1, -.2, 1.55) @ Sc(.9), GRN, wave=True)
    for i in range(6):
        k.rod(m, (.35, -.62 - .0 * i, .2 + i * .22), (.65, -.62, .2 + i * .22), .022, WOOD, 5)
    for x in (.35, .65):
        k.rod(m, (x, -.68, 0), (x, -.56, 1.5), .028, WOOD, 5)
    # striped safari jeep
    def jeep(kk, m):
        kk.box(m @ T(0, 0, .22), 1.45, .72, .32, '#F1EAD8', .06); kk.box(m @ T(-.2, 0, .5), .85, .7, .14, '#F1EAD8', .04)
        for x in (-.55, -.3, -.05, .2, .45):
            kk.box(m @ T(x, 0, .24), .08, .735, .28, '#7A5A3E', .005)
        for s in (-1, 1):
            for x in (-.55, .18):
                kk.rod(m, (x, .3 * s, .6), (x, .3 * s, 1.12), .025, INK)
            for x in (-.45, .45):
                q = m @ T(x, .38 * s, .2) @ R(90, 'X') @ T(0, 0, -.07); kk.cyl(q, .21, .21, .14, '#2F3E4E', 14); kk.cyl(q @ T(0, 0, -.01), .1, .1, .16, YEL, 10)
            kk.ball(m @ T(.73, .22 * s, .42), .07, '#FFF7D6', 1)
        kk.box(m @ T(-.18, 0, 1.1), .95, .74, .07, GRN, .02); kid(kk, m @ T(-.05, -.12, .45) @ R(90) @ Sc(.8), RED)
    tap(objs, 'Jeep', jeep, T(-.55, -3.55, 0) @ R(-8))
    path(k, [(-4.4, -2.9), (-2, -3.4), (.6, -3.7), (2.6, -3.3), (4.3, -2.6)], .5, .17)
    for x, y, s in ((4.3, .3, 1), (-4.6, .9, .8), (2.2, -3.0, .6)):  # termite mounds
        for i, (dx, h) in enumerate(((0, .9), (.2, .55), (-.18, .6))):
            k.cyl(T(x + dx * s, y, -.03), .2 * s, .05 * s, h * s, '#C4824F', 8)
    return [(.55, -1.2, 2.5), (-2, .55, 1), (-3, -.1, .8), (1.8, 1.3, 1.2), (3.1, .5, .8), (-2.3, -2.2, 1.3), (3.4, -1.5, 1.3), (-.15, 3, 1.4), (-3.7, 2.2, 1), (3.3, 2.95, 1), (-2.15, 3.3, 1.1), (1.5, 4.2, .8), (-4.35, -.9, .8)]


def farm(k, objs):
    pad(k, -1.6, 2.35, 1.75, GRN)
    granary(k, T(-2.3, 2.35, .08) @ Sc(1.6)); granary(k, T(-.75, 2.75, .08) @ Sc(1.35))
    rows(k, -4.1, -.75, -2.75, 3, 'carrot'); rows(k, -4.4, -.75, -1.35, 3, 'cabbage')
    rows(k, .75, 3.7, -3.0, 2, 'tomato'); rows(k, .75, 4.2, -2.05, 3, 'maize')
    path(k, [(0, 1.2), (0, -1), (0, -4.7)]); path(k, [(.3, .2), (2.2, .3), (4.2, .3)])
    tap(objs, 'Tractor', tractor, T(1.55, .75, 0) @ R(-155) @ Sc(1.75))
    for x, y, s in ((3.6, 1.35, 1.7), (2.55, 2.75, 1.85), (4.05, 2.55, 1.45)):
        mango(k, T(x, y, 0) @ R(random.uniform(0, 360)) @ Sc(s))
    # wind pump
    m = T(.95, 3.55, 0)
    for a in range(4):
        q = a * math.pi / 2 + .785
        k.rod(m, (.5 * math.cos(q), .5 * math.sin(q), 0), (.08 * math.cos(q), .08 * math.sin(q), 2.6), .04, W)
    for z in (.7, 1.4):
        r = .5 - .42 * z / 2.6
        for a in range(4):
            q, p = a * math.pi / 2 + .785, a * math.pi / 2 + 2.356
            k.rod(m, (r * math.cos(q), r * math.sin(q), z), (r * math.cos(p), r * math.sin(p), z), .022, W, 5)
    k.box(m @ T(0, .45, 2.55), .05, .7, .34, RED, .01)
    w = Kit()
    for a in range(8):
        w.add([(0, 0, .1), (-.13, .04, .72), (.13, -.04, .72)], [[0, 1, 2], [2, 1, 0]], (RED, W)[a % 2], R(a * 45, 'Y'))
    w.cyl(T(0, .06, 0) @ R(90, 'X'), .12, .12, .14, YEL, 12)
    objs.append(w.obj('Wheel_WindPump', loc=(.95, 3.4, 2.65))[0])
    # hens, their house, goats and a scarecrow
    h = T(-4.0, .75, 0) @ R(28)
    k.box(h @ T(0, 0, .22), .95, .8, .62, '#E8655A', .04); k.prism(h @ T(0, 0, .84), [(-.62, 0), (.62, 0), (0, .46)], .98, W)
    k.cyl(h @ T(0, -.38, .5) @ R(90, 'X'), .19, .19, .05, INK, 14)
    for x in (-.38, .38):
        k.box(h @ T(x, 0, 0), .1, .7, .24, WOOD, .01)
    k.box(h @ T(0, -.66, .08) @ R(28, 'X'), .28, .62, .05, '#DDA264', .01)
    for i, (x, y, a, c) in enumerate(((-3.0, .2, -40, W), (-2.35, .55, 200, '#E9A15E'), (-3.55, -.2, 80, W))):
        tap(objs, f'Hen{i}', lambda kk, m, c=c: hen(kk, m, c), T(x, y, 0) @ R(a) @ Sc(1.25))
    tap(objs, 'Goat', goat, T(-1.25, .35, 0) @ R(-35) @ Sc(1.25)); tap(objs, 'GoatB', lambda kk, m: goat(kk, m, '#D9A877'), T(3.05, .05, 0) @ R(215) @ Sc(1.15))
    def scarecrow(kk, m):
        kk.rod(m, (0, 0, 0), (0, 0, 1.2), .04, WOOD); kk.rod(m, (-.5, 0, .85), (.5, 0, .85), .05, BLU)
        kk.cyl(m @ T(0, 0, .45), .24, .12, .48, BLU, 10); kk.ball(m @ T(0, 0, 1.1), .18, '#F1DDB0', 2)
        kk.cyl(m @ T(0, 0, 1.2), .34, .32, .04, YEL, 14); kk.cyl(m @ T(0, 0, 1.22), .19, .1, .24, YEL, 12)
        for x in (-.06, .06):
            kk.ball(m @ T(x, -.17, 1.13), .025, EYE, 1)
        for x in (-.55, .55):
            kk.ball(m @ T(x, 0, .85), .08, YEL, 1)
    tap(objs, 'Scarecrow', scarecrow, T(.38, -1.85, 0) @ Sc(1.05))
    fence(k, [(-4.7, -.9), (-4.65, -2.1), (-3.9, -3.3), (-2.6, -3.7), (-.55, -3.85)]); fence(k, [(.55, -3.85), (2.6, -3.75), (3.9, -3.25), (4.7, -2.1), (4.75, -.4)])
    kid(k, T(-.42, -2.2, 0) @ R(70), YEL, basket=ORG); kid(k, T(2.15, -.35, 0) @ R(20), PUR, wave=True)
    for x, y in ((.55, 2.05), (.95, 2.15), (.73, 1.8)):
        k.ball(T(x, y, .2) @ Sc(.85, .75, 1.1), .27, '#F1DDB0', 1); k.cyl(T(x, y, .44), .07, .11, .1, '#E3C78F', 8)
    return [(-1.6, 2.35, 2), (0, 0, 1), (-2.6, -2, 2.6), (2.5, -2, 2.6), (1.55, .75, 1.2), (3.3, 2.2, 1.9), (.95, 3.5, .9), (-4, .7, 1.1), (-2.8, .3, 1), (3, 0, .8)]


def story(k, objs):
    pad(k, 0, 1.25, 2.55, PUR)
    storybook(k, T(0, 1.2, -.02) @ Sc(1.75))
    # stories by the fire, under the big tree
    big_baobab(k, T(-3.6, .75, 0), 2.35)
    fx, fy = -2.05, -2.05
    k.cyl(T(fx, fy, -.02), 1.35, 1.32, .05, '#F3DFA0', 30)
    for a in range(9):
        rock(k, fx + .4 * math.cos(a * .698), fy + .4 * math.sin(a * .698), .1, '#A8968A')
    for a in range(3):
        k.rod(T(fx, fy, .05), (.28 * math.cos(a * 2.1), .28 * math.sin(a * 2.1), 0), (0, 0, .28), .05, WOOD)
    f = Kit()
    for a in range(5):
        f.cyl(T(.1 * math.cos(a * 1.257), .1 * math.sin(a * 1.257), 0), .12, 0, .42, (ORG, YEL)[a % 2], 7)
    f.cyl(Matrix(), .12, 0, .62, '#FFE27A', 7); objs.append(f.obj('Bob_Fire', loc=(fx, fy, .1))[0])
    for i, a in enumerate((205, 250, 295, 340, 25)):
        x, y = fx + 1.02 * math.cos(math.radians(a)), fy + 1.02 * math.sin(math.radians(a))
        k.cyl(T(x, y, 0), .16, .16, .1, '#B97B43', 9); kid(k, T(x, y, .02) @ R(a - 90) @ Sc(.88), RAINBOW[i])
    # the storyteller
    e = T(fx - .35, fy + 1.05, 0) @ R(10)
    k.cyl(e, .3, .3, .28, WOOD, 12); k.cyl(e @ T(0, 0, .2), .3, .13, .6, W, 12); k.ball(e @ T(0, 0, .95), .18, '#6B3F27', 2); k.cyl(e @ T(0, 0, 1.03), .185, .16, .16, PUR, 14)
    k.ball(e @ T(0, -.1, .86) @ Sc(1, .8, .9), .12, W, 1); k.rod(e, (.12, -.05, .7), (.34, -.2, .75), .045, W)
    tap(objs, 'Tortoise', tortoise, T(2.55, -2.35, 0) @ R(-145) @ Sc(1.35))
    # toadstool cottages
    for x, y, s, c in ((3.75, .35, 1.25, RED), (4.05, 1.75, .9, BLU), (-3.55, 2.75, .95, GRN)):
        m = T(x, y, 0) @ Sc(s)
        k.cyl(m, .42, .34, .75, '#FFF1D8', 14); k.cyl(m @ T(0, 0, .68), .85, .5, .28, c, 18); k.cyl(m @ T(0, 0, .95), .5, .08, .3, c, 18)
        for a in range(6):
            k.ball(m @ T(.6 * math.cos(a * 1.047), .6 * math.sin(a * 1.047), .86) @ Sc(1, 1, .6), .1, W, 1)
        k.box(m @ T(0, -.36, 0), .26, .1, .44, WOOD, .03); k.ball(m @ T(.18, -.33, .52), .07, '#FFE27A', 1)
    def chest(kk, m):
        kk.box(m, .85, .55, .4, '#A9683A', .03); kk.cyl(m @ T(-.425, 0, .4) @ R(90, 'Y'), .27, .27, .85, '#C07D45', 16)
        for x in (-.3, .3):
            kk.box(m @ T(x, 0, 0), .08, .58, .42, YEL, .01); kk.torus(m @ T(x, 0, .4) @ R(90, 'Y'), .27, .025, YEL, 18, 4)
        kk.box(m @ T(0, -.28, .28), .16, .06, .2, YEL, .02)
    tap(objs, 'Chest', chest, T(.65, -2.75, 0) @ R(-14) @ Sc(1.1))
    path(k, [(0, -1.1), (.15, -2), (-.3, -3.2), (0, -4.7)]); path(k, [(.5, -1.6), (2.2, -1), (3.6, -.4)])
    for x, y in ((1.35, -1.75), (-.65, -3.7), (3.0, -.15)):
        k.rod(Matrix(), (x, y, 0), (x, y, .85), .035, WOOD); k.cyl(T(x, y, .82), .12, .15, .24, '#FFE27A', 8); k.cyl(T(x, y, 1.06), .19, 0, .16, PUR, 8)
    # stars overhead
    for i, (x, y, z, r) in enumerate(((-2.4, 2.6, 4.1, .34), (2.5, 2.8, 4.4, .4), (3.9, 2.2, 3.2, .26), (-3.9, 2.4, 4.6, .24))):
        s = Kit()
        P_ = [(r * (1 if j % 2 == 0 else .48) * math.sin(j * math.pi / 5), r * (1 if j % 2 == 0 else .48) * math.cos(j * math.pi / 5)) for j in range(10)]
        for j in range(10):
            s.prism(Matrix(), [(0, 0), P_[j], P_[(j + 1) % 10]], .14, '#FFD84D')
        objs.append(s.obj(f'Bob_Star{i}', loc=(x, y, z))[0])
    flowers(k, 1.9, -3.6, PUR); flowers(k, -4.4, -1.1, RED); flowers(k, 3.2, -1.1, YEL)
    return [(0, 1.25, 2.7), (-3.6, .75, 1.3), (fx, fy, 1.8), (2.55, -2.35, 1.2), (3.75, .35, 1.2), (4.05, 1.75, .9), (-3.55, 2.75, 1), (.65, -2.75, .9)]


def fun(k, objs):
    pad(k, 0, 1.75, 2.1, RED)
    m = T(0, 1.95, 0); fz = 2.95; s = 1.85
    for y in (-.5, .5):
        for x in (-1.15, 1.15):
            k.rod(m, (x, y * 1.3, .08), (0, y, fz), .1, BLU, 8)
    k.box(m @ T(0, 0, .06), 2.7, 1.6, .2, YEL, .05)
    e = bpy.data.objects.new('P_Ferris', None); bpy.context.scene.collection.objects.link(e); e.location = (0, 1.95, fz); e.scale = (s, s, s)
    ferris(e, (0, 0, 0), objs)
    # carousel: the horses turn, the base stays
    c = Kit(); carousel(c, Sc(1.75)); objs.append(c.obj('Spin_Carousel', loc=(3.15, -.55, .02))[0]); pad(k, 3.15, -.55, 1.3, PUR)
    # helter-skelter
    m = T(-3.35, .65, 0)
    for i in range(6):
        k.cyl(m @ T(0, 0, i * .42), .66 - i * .055, .66 - (i + 1) * .055, .42, (W, RED)[i % 2], 18)
    k.cyl(m @ T(0, 0, 2.52), .52, .52, .08, YEL, 18); k.cyl(m @ T(0, 0, 2.6), .3, .3, .35, W, 14); k.cyl(m @ T(0, 0, 2.95), .52, 0, .6, BLU, 16)
    n, prev = 46, None
    for i in range(n + 1):
        t = i / n; a = math.radians(-60 + 700 * t); z = .12 + 2.2 * (1 - t); r = .98 - .28 * (1 - t)
        cur = [(rr * math.cos(a), rr * math.sin(a), z + dz) for rr, dz in ((r - .22, .0), (r - .16, -.05), (r + .16, -.05), (r + .22, .12))]
        if prev:
            for q in range(3):
                k.add([prev[q], prev[q + 1], cur[q + 1], cur[q]], [[0, 1, 2, 3], [3, 2, 1, 0]], (YEL, ORG, YEL)[q], m)
        prev = cur
    # talking drums to tap
    for i, (x, y, h, sc) in enumerate(((-2.7, -2.3, .5, 1.9), (-1.8, -2.75, .4, 1.8), (-3.45, -1.75, .42, 1.6))):
        tap(objs, f'Drum{i}', lambda kk, q, h=h: drum(kk, q, h), T(x, y, 0) @ Sc(sc))
    # coconut shy
    stall(k, T(2.0, -2.95, 0) @ R(18) @ Sc(1.45), RED, ('#8B5A2B', '#8B5A2B', '#8B5A2B'))
    # train that loops the whole park
    rr = 4.72
    for r in (rr - .13, rr + .13):
        k.torus(T(0, 0, .04) @ Sc(1.06, 1, 1), r, .028, '#8595A6', 90, 5)
    for i in range(72):
        a = i * math.tau / 72; k.box(T(rr * 1.06 * math.cos(a), rr * math.sin(a), -.03) @ R(math.degrees(a)), .46, .11, .06, WOOD, .01)
    # balloon bunches and bunting
    for j, (x, y) in enumerate(((-.75, -1.45), (1.55, -1.5))):
        def bunch(kk, q, j=j):
            for i in range(6):
                a = i * 1.047; px, py, pz = .24 * math.cos(a), .24 * math.sin(a), 1.35 + .22 * (i % 2)
                kk.rod(q, (0, 0, .1), (px, py, pz - .15), .009, W, 4); kk.ball(q @ T(px, py, pz) @ Sc(1, 1, 1.15), .2, RAINBOW[(i + j * 2) % 6], 2)
            kk.box(q, .2, .2, .14, INK, .03)
        tap(objs, f'Balloons{j}', bunch, T(x, y, 0) @ Sc(1.15))
    pole(k, -1.75, -.65, 2.1); pole(k, 1.75, -.65, 2.1); bunting(k, (-1.75, -.65, 2.1), (1.75, -.65, 2.1), 12)
    path(k, [(0, -.2), (0, -2), (.2, -4.2)])
    kid(k, T(.55, -.95, 0) @ R(-10), YEL, wave=True); kid(k, T(-1.2, -3.35, 0) @ R(20), GRN, wave=True); kid(k, T(1.05, -2.35, 0) @ R(-50), BLU); kid(k, T(-2.35, -1.2, 0) @ R(40), PUR)
    return [(0, 1.75, 2.3), (3.15, -.55, 1.5), (-3.35, .65, 1.3)]


def train(objs):
    t = Kit(); rr = 4.72
    for i, c in enumerate((RED, YEL, GRN, BLU)):
        a = math.radians(-100 - i * 13.5)
        m = T(rr * math.cos(a), rr * math.sin(a), .1) @ R(math.degrees(a) + 90) @ Sc(1.05)
        for x in (-.28, .28):
            for y in (-.2, .2):
                t.cyl(m @ T(x, y, .1) @ R(90, 'X') @ T(0, 0, -.03), .11, .11, .06, INK, 10)
        t.box(m @ T(0, 0, .14), .86, .46, .16, c, .03)
        if i == 0:
            t.cyl(m @ T(-.1, 0, .46) @ R(90, 'Y'), .18, .18, .54, c, 14); t.box(m @ T(-.26, 0, .28), .34, .44, .5, BLU, .03); t.box(m @ T(-.26, 0, .78), .46, .54, .07, YEL, .02)
            t.cyl(m @ T(.28, 0, .6), .05, .1, .22, INK, 10); t.ball(m @ T(.45, 0, .46), .08, '#FFF7D6', 1)
        else:
            t.box(m @ T(0, .19, .3), .8, .06, .22, c, .01); t.box(m @ T(0, -.19, .3), .8, .06, .22, c, .01)
            for x in (-.2, .2):
                kid(t, m @ T(x, 0, .12) @ R(90) @ Sc(.72), RAINBOW[(i * 2 + (x > 0)) % 6])
    return t


SETUP = {  # ground colours follow where each place sits on the map
    'knowledge': (knowledge, ('#7ACB55', '#9BD95F', '#B9E36E'), savanna, 9),
    'market': (market, ('#46B85D', '#63C75E', '#86D568'), palm, 9),
    'safari': (safari, ('#E9CB62', '#D8D060', '#F6DD8C'), None, 0),
    'farm': (farm, ('#5CC158', '#7DCF5C', '#9EDC68'), savanna, 9),
    'story': (story, ('#E8CB66', '#D9CE62', '#F6DD92'), acacia, 5),
    'fun': (fun, ('#EFCB6B', '#E3D067', '#F8E09A'), None, 0),
}


def build(id, seed):
    global MAT
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    random.seed(seed)
    fn, ground, tree, n = SETUP[id]
    LAND, static, beach, water = base(ground, seed, id == 'fun')
    k, objs = Kit(), []
    busy = fn(k, objs)
    if tree:
        scatter(k, LAND, busy, tree, n)
    if id != 'fun':
        dressing(k, LAND, busy, id in ('safari', 'story'))
    static.append(k.obj('Scene')[0])
    lip = static[1].data  # the grass lip touches the ground edge, which would bake as dark dashes
    clean = np.zeros(len(lip.loops) * 4, np.float32); lip.color_attributes['Col'].data.foreach_get('color', clean)
    bake(static + objs, [beach])
    shaded = np.zeros_like(clean); lip.color_attributes['Col'].data.foreach_get('color', shaded)
    top = np.repeat([lip.vertices[q.vertex_index].co.z > -.3 for q in lip.loops], 4)
    lip.color_attributes['Col'].data.foreach_set('color', np.where(top, clean, shaded))
    water.data.color_attributes.render_color_index = 0
    if id == 'fun':  # added after the shading, so it leaves no mark on the track it rolls over
        t = train(objs).obj('Spin_Train')[0]
        p = bpy.data.objects.new('P_Spin_Train', None); bpy.context.scene.collection.objects.link(p); t.parent = p; p.scale = (1.06, 1, 1)
        t.data.color_attributes.render_color_index = 0
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{id}_raw.glb', export_format='GLB', export_yup=True, export_texcoords=False)
    s = bpy.context.scene
    cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); cam.data.lens = 60; s.collection.objects.link(cam); s.camera = cam
    cam.location = (0, -22.5, 17.5); cam.rotation_euler = (Vector((0, 0, .45)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 3.6; sun.angle = .12; sun.color = (1, .95, .86)
    so = bpy.data.objects.new('Sun', sun); so.rotation_euler = (math.radians(42), math.radians(-28), 0); s.collection.objects.link(so)
    s.world.use_nodes = True
    bg = next(q for q in s.world.node_tree.nodes if q.type == 'BACKGROUND'); bg.inputs[0].default_value = (.72, .87, 1, 1); bg.inputs[1].default_value = .75
    s.view_settings.view_transform = 'Standard'; s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples = 900, 760, 32
    s.render.filepath = f'{OUT}/{id}.png'
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.outliner.orphans_purge(do_recursive=True)
    bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{id}.blend', compress=True)
    bpy.ops.render.render(write_still=True)


for i, id in enumerate(('knowledge', 'market', 'safari', 'farm', 'story', 'fun')):
    if id in WANT:
        build(id, 11 + i)
