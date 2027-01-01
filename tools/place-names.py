"""Draws the ribbon with each place's name into public/places/, and lists their sizes in src/places/sizes.ts. Run it again after changing a name or a colour.

    pip install fonttools && python tools/place-names.py

Every ribbon is arched like the signs on a theme-park map, and the letters are bent with it. They are saved as
shapes, so they look the same on every phone. A long name also gets a two-line ribbon for narrow screens.
"""
import colorsys
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONT = TTFont(ROOT / 'node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff')
OUT = ROOT / 'public/places'
PLACES = {  # the names and colours in src/App.tsx
    'knowledge': ('Knowledge Village', '#3d74e6'),
    'market': ('Market Square', '#f26a2e'),
    'safari': ('Safari Land', '#f0a010'),
    'farm': ('Green Farm', '#16a05f'),
    'story': ('Storyland', '#8a63d6'),
    'fun': ('Fun Park', '#e54848'),
    'cinema': ('Little Cinema', '#dd3f95'),
}
INK = '#00375f'
SIZE = 44  # letters
LINE = 39  # from one line to the next
PAD = 20  # band on each side of the letters
TAIL = 21  # how far the ends stick out
DROP = 11  # how far the ends hang below the band
EDGE = 5  # outline
BEND = 0.00042  # arch; the same circle for every ribbon

glyphs, cmap, unit = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['head'].unitsPerEm
k = SIZE / unit
CAP = 0.62 * SIZE


def shade(colour, by):
    r, g, b = (int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return '#%02x%02x%02x' % tuple(round(c * 255) for c in colorsys.hls_to_rgb(h, max(0, min(1, l * by)), s))


class Bent(BasePen):
    """Writes a letter as an SVG path, moved into place and bent along the arch."""

    def __init__(self, x, y):
        super().__init__(glyphs)
        self.x, self.y, self.d = x, y, []

    def at(self, p):
        x = self.x + p[0] * k
        return f'{x:.1f} {self.y - p[1] * k + BEND * x * x:.1f}'

    def _moveTo(self, p): self.d.append(f'M{self.at(p)}')
    def _lineTo(self, p): self.d.append(f'L{self.at(p)}')
    def _curveToOne(self, a, b, c): self.d.append(f'C{self.at(a)} {self.at(b)} {self.at(c)}')
    def _qCurveToOne(self, a, b): self.d.append(f'Q{self.at(a)} {self.at(b)}')
    def _closePath(self): self.d.append('Z')


def width(text): return sum(glyphs[cmap[ord(c)]].width * k + 1.2 for c in text) - 1.2


def write(text, y):
    x, d = -width(text) / 2, []
    for c in text:
        glyph = glyphs[cmap[ord(c)]]
        pen = Bent(x, y)
        glyph.draw(pen)
        d += pen.d
        x += glyph.width * k + 1.2
    return ''.join(d)


def strip(x0, x1, top, bottom, steps=10):
    """A piece of ribbon between two heights that follows the arch."""
    xs = [x0 + (x1 - x0) * i / steps for i in range(steps + 1)]
    line = [(x, top + BEND * x * x) for x in xs] + [(x, bottom + BEND * x * x) for x in reversed(xs)]
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in line) + 'Z'


def ribbon(lines, colour):
    half = max(width(line) for line in lines) / 2 + PAD
    tall = LINE * (len(lines) - 1) + CAP + 25
    top, bottom = -tall / 2, tall / 2
    dark, darker = shade(colour, 0.74), shade(colour, 0.5)
    ends = folds = ''
    for side in (-1, 1):
        inner, outer = side * (half - 15), side * (half + TAIL)
        lift = BEND * half * half + DROP
        mid = (top + bottom) / 2 + lift
        ends += f'M{inner:.1f} {top + lift:.1f}L{outer:.1f} {top + lift + 2:.1f}L{outer - side * 12:.1f} {mid + 1:.1f}L{outer:.1f} {bottom + lift + 2:.1f}L{inner:.1f} {bottom + lift:.1f}Z'
        edge = side * half
        folds += f'M{edge:.1f} {bottom + BEND * edge * edge:.1f}L{inner:.1f} {bottom + BEND * inner * inner:.1f}L{inner:.1f} {bottom + lift:.1f}Z'
    first = top + (tall - LINE * (len(lines) - 1) + CAP) / 2 - 0.5
    letters = ''.join(write(line, first + i * LINE) for i, line in enumerate(lines))
    x, y0, y1 = half + TAIL + EDGE / 2 + 1, top - EDGE / 2 - 1, bottom + BEND * half * half + DROP + 2 + EDGE / 2 + 1
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-x:.1f} {y0:.1f} {2 * x:.1f} {y1 - y0:.1f}" width="{2 * x:.0f}" height="{y1 - y0:.0f}"><g stroke="{INK}" stroke-width="{EDGE}" stroke-linejoin="round"><path fill="{dark}" d="{ends}"/><path fill="{darker}" d="{folds}"/><path fill="{colour}" d="{strip(-half, half, top, bottom)}"/></g><path fill="#fff" opacity=".3" d="{strip(-half + 5, half - 5, top + 4.5, top + 9)}"/><path fill="{dark}" d="{strip(-half + 2.5, half - 2.5, bottom - 7.5, bottom - 2.5)}"/><path fill="{INK}" stroke="{INK}" stroke-width="8.5" stroke-linejoin="round" transform="translate(0 1.8)" d="{letters}"/><path fill="#fff" d="{letters}"/></svg>''', (round(2 * x), round(y1 - y0))


OUT.mkdir(parents=True, exist_ok=True)
sizes = []
for place, (name, colour) in PLACES.items():
    both = []
    for file, lines in [(place, [name])] + ([(f'{place}-2', name.split(' '))] if len(name) > 11 else []):
        svg, size = ribbon(lines, colour)
        (OUT / f'{file}.svg').write_text(svg)
        both.append(f'[{size[0]}, {size[1]}]')
    sizes.append(f"  {place}: [{', '.join(both)}],\n")
(ROOT / 'src/places').mkdir(exist_ok=True)
(ROOT / 'src/places/sizes.ts').write_text('// Made by tools/place-names.py: how big each ribbon is, on one line and, for a long name, on two.\n'
    'export const SIZES: Record<string, [one: [number, number], two?: [number, number]]> = {\n' + ''.join(sizes) + '};\n')
