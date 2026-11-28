#!/usr/bin/env python3
"""Regenerate the World wordmark and font coverage from local OFL Figtree files.

Requires fontTools, brotli and uharfbuzz (authoring only). Run from any directory:
    python3 tools/render-world-wordmark.py
The setting comes from brand/brand.json; never edit the generated SVG/coverage.
Shaping/line-box calculation follows the Office's tools/draw-camera-wordmark.py.
"""
import hashlib
import io
import json
from pathlib import Path

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[1]
BRAND = json.loads((ROOT / 'brand/brand.json').read_text())
FONTS = ROOT / 'assets/fonts'


def line(spec):
    font = instantiateVariableFont(TTFont(FONTS / 'figtree-latin-wght-normal.woff2'), {'wght': spec['weight']})
    font.flavor = None
    data = io.BytesIO()
    font.save(data)
    shaper = hb.Font(hb.Face(data.getvalue()))
    text = hb.Buffer()
    text.add_str(spec['text'])
    text.guess_segment_properties()
    hb.shape(shaper, text, {'kern': True, 'liga': False})
    glyphs = font.getGlyphSet()
    scale = spec['size'][0] / font['head'].unitsPerEm
    bounds, placed, x = BoundsPen(glyphs), [], 0
    for i, (info, pos) in enumerate(zip(text.glyph_infos, text.glyph_positions)):
        name = font.getGlyphName(info.codepoint)
        at = (x + pos.x_offset * scale, -pos.y_offset * scale)
        placed.append((name, at))
        glyphs[name].draw(TransformPen(bounds, (scale, 0, 0, -scale, *at)))
        x += pos.x_advance * scale
        if i < len(spec['text']) - 1:
            x += spec['spacing'] * spec['size'][0]
    ascent = font['hhea'].ascent / font['head'].unitsPerEm
    content = (font['hhea'].ascent - font['hhea'].descent) / font['head'].unitsPerEm
    baseline = ((spec['line'] - content) / 2 + ascent) * spec['size'][0]
    return glyphs, placed, scale, bounds.bounds, x, baseline


def outline(row, dx, dy):
    glyphs, placed, scale, _, _, _ = row
    pen = SVGPathPen(glyphs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    for name, (x, y) in placed:
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x + dx, y + dy)))
    return pen.getCommands()


def main():
    mark = BRAND['wordmark']
    rows = [line(mark[key]) for key in ('main', 'town')]
    baselines = [rows[0][5], mark['main']['size'][0] * mark['main']['line'] + mark['gap'] + rows[1][5]]
    width = max(row[4] for row in rows)
    top = baselines[0] + rows[0][3][1]
    bottom = baselines[1] + rows[1][3][3]
    paths = []
    for key, row, base in zip(('main', 'town'), rows, baselines):
        path = outline(row, (width - row[4]) / 2 + 1, base - top + 1)
        colour = BRAND['colours'][mark[key]['colour']]['hex']
        paths.append(f'<path fill="{colour}" d="{path}"/>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width + 2:.2f} {bottom - top + 2:.2f}" role="img" aria-label="Johansson World">' + ''.join(paths) + '</svg>\n'
    (ROOT / mark['outlines']).write_text(svg)
    coverage = {'family': 'Figtree', 'sourcePackage': '@fontsource-variable/figtree@5.3.0', 'license': 'OFL-1.1', 'generator': 'tools/render-world-wordmark.py', 'files': []}
    for name in ('figtree-latin-wght-normal.woff2', 'figtree-latin-ext-wght-normal.woff2'):
        path = FONTS / name
        coverage['files'].append({'file': name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'codePoints': sorted(TTFont(path).getBestCmap())})
    (FONTS / 'figtree-coverage.json').write_text(json.dumps(coverage, indent=2) + '\n')
    print('Generated', mark['outlines'], 'and assets/fonts/figtree-coverage.json')


if __name__ == '__main__':
    main()
