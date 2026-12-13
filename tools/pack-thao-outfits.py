"""Repack the 84 dressed GLBs and three activity changes from private exports.

Run python3 tools/pack-thao-outfits.py WARDROBE_DIR ACTIVITY_DIR.
Only the exact garment filenames below are read. Keep fitting bodies off the site.
"""
from pathlib import Path
from itertools import product
from hashlib import sha256
import gzip, json, struct, sys

OUTPUT = Path(__file__).resolve().parents[1] / 'assets/avatars/island/thao-outfits.bin'


ACTIVITIES = {'swim': 'T1-B2', 'towel': 'D1', 'afterbath': 'D2'}


def pieces(raw, code):
    magic, version, total, length, kind = struct.unpack_from('<4sIII4s', raw)
    if (magic, version, total, kind) != (b'glTF', 2, len(raw), b'JSON'):
        raise ValueError(f'Bad GLB header for {code}')
    doc = json.loads(raw[20:20+length])
    parts = doc['meshes'][10:]
    scene = ACTIVITIES.get(code, code)
    expected = scene.split('-')
    if scene.startswith('D'):
        expected.insert(0, expected[0])  # Bodice and skirt
    if doc['scenes'][0]['name'] != scene or [p['name'].split()[1] for p in parts] != expected:
        raise ValueError(f'Garments do not match {code}')
    # Reuse exact header fragments and aligned buffer views across looks.
    start = length + 28
    for i in range(0, start, 384):
        yield raw[i:min(i+384, start)]
    offsets = {start + view.get('byteOffset', 0) for view in doc['bufferViews']}
    bounds = sorted(offsets | {start, len(raw)})
    for a, b in zip(bounds, bounds[1:]):
        yield raw[a:b]


def main(directory, activities):
    looks = [f'D{d}-S{s}' for d, s in product(range(1, 4), repeat=2)]
    looks += [f'T{t}-B{b}-S{s}' for t, b, s in product(range(1, 6), range(1, 6), range(1, 4))]
    shared = {}
    manifest = {}
    data = bytearray()
    digest = sha256()
    for code in sorted(looks + list(ACTIVITIES)):
        folder = activities if code in ACTIVITIES else directory
        raw = (folder / (code+'.glb')).read_bytes()
        digest.update(raw)
        spans = manifest[code] = []
        for piece in pieces(raw, code):
            if piece not in shared:
                shared[piece] = len(data), len(piece)
                data.extend(piece)
            spans.extend(shared[piece])
        if b''.join(data[i:i+n] for i, n in zip(spans[::2], spans[1::2])) != raw:
            raise ValueError(f'GLB round-trip failed for {code}')
    index = json.dumps(manifest, separators=(',', ':')).encode()
    payload = struct.pack('<I', len(index)) + index + data
    packed = b'THO1' + gzip.compress(payload, compresslevel=9, mtime=0)
    OUTPUT.write_bytes(packed)
    print(f'{len(manifest)} exports in code order: {digest.hexdigest()}')
    print(f'{len(packed)} bytes: {sha256(packed).hexdigest()}')


if __name__ == '__main__':
    main(Path(sys.argv[1]), Path(sys.argv[2]))
