"""Retain unchanged evidence from the completed compiled stock trip.

Run with python3 collect.py. Videos stay in the raw run, with their hashes here.
JSON is compressed losslessly with a fixed gzip timestamp. No game assets change.
"""
from pathlib import Path
import gzip
import hashlib
import json

RAW = Path('/workspace/johansson-checks/gull-raid-runtime-2026-11-28T10-20-00-311Z')
DEST = Path(__file__).resolve().parent

def digest(data):
    return hashlib.sha256(data).hexdigest()

report = json.loads((RAW / 'report.json').read_text())
assert report['passed'] and report['localRuntimePassed'] and report['sourceStable'] and report['harnessStable'] and report['assetStable']
assert report['head'] == '48e44ec47316fb365bc1b5ede3e18b56d24e5f8c'
assert report['sourceIdentity']['currentSourceSha256'] == 'c71e5997909185b7a7c6baa946818fa8973673b32e8f42d51dfa097b2cf701c8'
assert digest(Path('/workspace/gull-raid-runtime-look.mjs').read_bytes()) == report['harness']['sha256'] == '4c6043f0713e3e72f1bd5c0bdebd8fa75462a603a4087b0b37c4bb38d95c4ebb'
assert digest(Path('/workspace/GULL-RAID-RUNTIME-PROTOCOL.md').read_bytes()) == '811b39007bd1bc0444218614591af19fd1da62e3992d1892075681dba076111d'
assert [case['id'] for case in report['cases']] == ['desktop', 'phone']
assert all(case['passed'] and not case['errors'] for case in report['cases'])

originals = {}
def retain(source, target, compressed=False):
    source, target = Path(source), DEST / target
    data = source.read_bytes()
    originals[str(source)] = {'bytes': len(data), 'sha256': digest(data)}
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(gzip.compress(data, compresslevel=9, mtime=0) if compressed else data)

retain('/workspace/gull-raid-runtime-look.mjs', 'capture.mjs')
retain('/workspace/GULL-RAID-RUNTIME-PROTOCOL.md', 'ORIGINAL-PROTOCOL.md')
retain('/workspace/gull-raid-runtime-look-r4.log', 'capture.log')
retain(RAW / 'report.json', 'report.json.gz', True)
for case in ['desktop', 'phone']:
    for filename in ['draw-time-physical-counts.json', 'saved-before.json', 'saved-after.json', 'console.json', 'network.json']:
        retain(RAW / case / filename, case + '/' + filename + '.gz', True)
    for filename in ['fixed-source-slot-before.png', 'fixed-source-slot-after.png', 'roof-drop-eye-pov.png', 'posed-roof-drop-same-card-package.png']:
        retain(RAW / case / filename, case + '/' + filename)
for filename in ['natural-exact-pickup-pov.png', 'natural-retreat-pov.png', 'posed-before-contact-bird-card.png', 'posed-carry-bird-card.png']:
    retain(RAW / 'desktop' / filename, 'desktop/' + filename)
for filename in ['phone-exact-pickup-pov.png', 'phone-peck-0450ms-preparation-side.png', 'phone-peck-2001ms-contact-side.png', 'phone-peck-2001ms-contact-three-quarter.png']:
    retain(RAW / 'phone' / filename, 'phone/' + filename)

videos = []
for relative in ['desktop/full-finalized-playwright.webm', 'desktop/natural-peck-retreat-unpaused.webm', 'phone/full-finalized-playwright.webm']:
    source = RAW / relative
    data = source.read_bytes()
    videos.append({'file': str(source), 'bytes': len(data), 'sha256': digest(data), 'copied': False})
(DEST / 'VIDEOS.json').write_text(json.dumps(videos, indent=2) + '\n')
(DEST / 'ORIGINALS.json').write_text(json.dumps(originals, indent=2, sort_keys=True) + '\n')
files = {}
for path in sorted(DEST.rglob('*')):
    if path.is_file() and path.name != 'FILES.sha256':
        files[str(path.relative_to(DEST))] = digest(path.read_bytes())
(DEST / 'FILES.sha256').write_text(''.join(f'{sha}  {name}\n' for name, sha in files.items()))
print(f'Retained {len(files)} files; raw videos remain unchanged at {RAW}')
