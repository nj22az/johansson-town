#!/usr/bin/env python3
"""Copy/hash saved evidence only; never run an adapter, comparator or guard."""
from pathlib import Path
import gzip
import hashlib
import json

OUT = Path(__file__).resolve().parent
QA = OUT.parent
SRC = Path('/tmp/can-reference-legacy-validation-r1')
CONTACT = Path('/workspace/johansson-checks/can-reference-contact-r1')
SEAL = 'e1b69d4b28bdfefe1102f08b175a4acdd3e02f35a7f26248510c2d2bce1e73cb'
RECEIPT = '00cb803a41a5560c10c1c0851d809bb61ec9109a420eddda15da8a19ebf308ec'
copies, siblings, external, protected = [], [], [], {}

def sha(data): return hashlib.sha256(data).hexdigest()
def read(path, expected=None):
    data = Path(path).read_bytes()
    if expected is not None: assert sha(data) == expected, str(path)
    return data
def load(path, expected=None): return json.loads(read(path, expected))
def protect(path, expected=None):
    data = read(path, expected)
    protected[str(path)] = sha(data)
def emit(rel, data):
    path = OUT / rel
    assert not path.exists(), str(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
def json_emit(rel, data): emit(rel, (json.dumps(data, indent=2) + '\n').encode())
def copy(path, rel, zipped=False):
    raw = read(path)
    data = gzip.compress(raw, compresslevel=9, mtime=0) if zipped else raw
    emit(rel, data)
    assert (gzip.decompress(data) if zipped else data) == raw
    copies.append({'file': rel, 'source': str(path), 'sourceBytes': len(raw),
                   'sourceSha256': sha(raw), 'storedBytes': len(data),
                   'storedSha256': sha(data), 'encoding': 'gzip' if zipped else 'identity'})
    protect(path)
def pin(path):
    data = read(path)
    return {'path': str(path), 'bytes': len(data), 'sha256': sha(data)}
def sibling(rel, zipped=False):
    data = read(QA / rel)
    rec = {'file': '../' + rel, 'bytes': len(data), 'sha256': sha(data)}
    if zipped:
        raw = gzip.decompress(data)
        rec.update(decodedBytes=len(raw), decodedSha256=sha(raw))
    siblings.append(rec)
    protect(QA / rel)
    return gzip.decompress(data) if zipped else data

seal = load(SRC / 'review-seal.json', SEAL)
for path, expected in seal['files'].items(): protect(path, expected)
protect(SRC / 'review-seal.json', SEAL)
pins = load(SRC / 'input-pins.json', 'ed02297db9ee8542e086e30dbd36a538fa9d89f8804b11528fc39748abce97f6')
for path, expected in pins['guardFiles'].items(): protect(path, expected)
receipt = load(SRC / 'comparison.json', RECEIPT)
copy(SRC / 'comparison.json', 'results/comparison.json.gz', True)
copy(SRC / 'input-pins.json', 'protocol/input-pins.json.gz', True)
for name in ['PROTOCOL.md', 'review-seal.json', 'compare-saved-legacy.py']:
    copy(SRC / name, 'protocol/' + name)
for name in ['resident', 'vy', 'comparison']:
    copy(SRC / ('root-' + name + '-tool-result.json'), 'results/' + name + '-tool-result.json')

core_refs = {
 'resident': 'drink-can-terminal-owner-selected-2026-11-28/actual-actor/candidate/core.json.gz',
 'vy': 'drink-can-vy-pocket-2026-11-28/results/core-b3105e2b.json.gz',
}
profiles = {}
for profile in pins['profiles']:
    name = profile['name']
    old, new = Path(profile['oldRoot']), Path(profile['newRoot'])
    old_core_path = old / 'results' / profile['oldMode'] / 'core.json'
    new_core_path = new / 'results' / profile['newMode'] / 'core.json'
    old_core, new_core = read(old_core_path, profile['coreSha256']), read(new_core_path, profile['coreSha256'])
    archive_core = sibling(core_refs[name], True)
    assert old_core == new_core == archive_core
    protect(old_core_path); protect(new_core_path)
    external.extend([pin(old_core_path), pin(new_core_path)])
    result_path = new / 'results' / profile['newMode'] / 'result.json'
    result = load(result_path)
    copy(result_path, 'results/' + name + '-result.json')
    copy(new / 'manifest.json', 'source/' + name + '-manifest.json.gz', True)
    copy(new / profile['recorder'], 'source/' + profile['recorder'])
    copy(new / 'recorder.diff', 'source/' + name + '-recorder-only.diff')
    old_bytes, new_bytes = read(old / profile['recorder']), read(new / profile['recorder'])
    old_sha, new_sha = sha(read(old / 'manifest.json')), sha(read(new / 'manifest.json'))
    assert old_bytes.count(old_sha.encode()) == 1
    assert old_bytes.replace(old_sha.encode(), new_sha.encode()) == new_bytes
    manifest_old, manifest_new = load(old / 'manifest.json'), load(new / 'manifest.json')
    kind = profile['kind']
    deltas = []
    for rel, original in manifest_old['files'].items():
        old_source = old / 'sources' / kind / rel
        new_source = new / 'sources' / kind / rel
        a = read(old_source, original[kind + 'Sha256'])
        b = read(new_source, manifest_new['files'][rel][kind + 'Sha256'])
        protect(old_source); protect(new_source)
        if a != b: deltas.append(rel)
    assert sorted(deltas) == pins['onlyChangedModules']
    profiles[name] = {'coreBytesExact': True, 'coreSha256': profile['coreSha256'],
        'coreBytes': len(new_core), 'siblingCore': '../' + core_refs[name],
        'frames': result['frames'], 'loadedSources': len(result['loadedSources']),
        'random': result.get('hostRandom', result.get('rng')),
        'naturalExpiryPlayFrame': result.get('naturalExpiryPlayFrame'),
        'onlySourceDeltas': deltas, 'recorderOnlyManifestLiteralChanged': True,
        'manifestSha256': new_sha, 'recorderSha256': sha(new_bytes)}
    external.extend([pin(old / 'manifest.json'), pin(old / profile['recorder']), pin(old / 'results' / profile['oldMode'] / 'result.json')])

vy = Path('/tmp/can-reference-legacy-vy-r1')
for name in ['review-input-pins.json', 'context-source-pins.json', 'observer.diff']:
    copy(vy / name, 'source/vy-' + name)
resident = Path('/tmp/can-reference-legacy-resident-r1')
copy(resident / 'contact-reference.json', 'source/resident-contact-reference.json')

# Guard revision is retained as future-contact setup context, not a contact result.
guard_review = load(CONTACT / 'guard-r2-review.json')
for path, expected in guard_review['files'].items(): protect(path, expected)
for name in ['PROTOCOL.md', 'verify-contact-inputs.py', 'verify-contact-inputs-r2.py',
             'guard-r2.diff', 'GUARD-R2-ADDENDUM.md', 'guard-r2-review.json']:
    copy(CONTACT / name, 'future-contact-context/' + name)
copy(CONTACT / 'preflight.json', 'future-contact-context/preflight.json.gz', True)

for rel, zipped in [
 ('drink-can-terminal-owner-selected-2026-11-28/manifest.json', False),
 ('drink-can-vy-pocket-2026-11-28/manifest.json', False),
 ('drink-can-reference-math-2026-11-28/manifest.json', False),
 ('drink-can-reference-math-2026-11-28/source/normalizer-65695918.js', False),
 ('drink-can-reference-metadata-2026-11-28/manifest.json', False),
 ('drink-can-reference-metadata-2026-11-28/source/runtime-fdca2d7f.js.gz', True),
 ('drink-can-release-selected-2026-11-28/native/selected-ed4f-drink-can.js.gz', True),
]: sibling(rel, zipped)

json_emit('saved-record-review.json', {
 'scope': 'Saved bytes/source inspection only; no replay, comparator or guard was rerun.',
 'reviewSealSha256': SEAL, 'receiptSha256': RECEIPT,
 'savedStatus': receipt['status'], 'savedError': receipt['error'],
 'savedCheckCount': len(receipt['checks']),
 'savedFailedChecks': [item for item in receipt['checks'] if item['pass'] is not True],
 'profiles': profiles,
 'contactContextOnly': True,
 'limits': receipt['limits'],
 'sequenceAttribution': 'Root reports sequential sessions29065,86924,22418; tool-result files retain each running response and CLOSED0 completion.'})
json_emit('EXTERNALS.json', {'status': 'SOURCE_GRAPHS_AND_MATCHED_CORES_RETAINED_BY_EXACT_REFERENCE',
 'guardFileCount': len(pins['guardFiles']), 'sourceClosurePins': 'protocol/input-pins.json.gz',
 'matchedCoreAndOriginalEvidence': external, 'siblingReferences': siblings,
 'noDuplicateCoreBlobs': True, 'noContactPassClaim': True})
for path, expected in protected.items(): read(path, expected)
json_emit('manifest.json', {'status': 'EXACT_ABSENT_METADATA_ACTUAL_CALLER_EQUALITY_ONLY',
 'copies': copies, 'siblingReferences': siblings,
 'protectedInputsRehashedBeforeAndAfter': len(protected),
 'sourceEvidenceGuardRecords': len(pins['guardFiles']),
 'exactLegacyReceiptSha256': RECEIPT, 'contactContextOnly': True})
files = sorted(path for path in OUT.rglob('*') if path.is_file() and path.name != 'SHA256SUMS')
emit('SHA256SUMS', ''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(OUT)) + '\n' for path in files).encode())
print(json.dumps({'files': len(files) + 1, 'copies': len(copies), 'protectedInputs': len(protected),
                  'bytes': sum(path.stat().st_size for path in OUT.rglob('*') if path.is_file())}))
