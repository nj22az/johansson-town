#!/usr/bin/env python3
"""Curate saved bytes only. Never import Town, rerun a gate or evaluate FK."""
from pathlib import Path
import difflib
import gzip
import hashlib
import json

OUT = Path(__file__).resolve().parent
QA = OUT.parent
SOURCE = Path('/tmp/can-reference-validation-source-r1')
OLD = Path('/tmp/can-reference-validation-unrun-898-r1')
SEAL = '9bea6b6a772ec5f2708bb9fcde0c0f1e8a2e4ae6f44f6814b9aec60463265b1f'
MANIFEST = '8243755efcebd8773f5377077c1d950a1c98518acd3c5c7b8fa5162cbde32bea'
OLD_MANIFEST = 'dce03ad1d098ce7d9961f0dcdbab59625accaf89215b19181d0123cb220e662a'
copies = []
external = []
sibling = []

def digest(data):
    return hashlib.sha256(data).hexdigest()

def read(path, want=None):
    data = Path(path).read_bytes()
    if want is not None:
        assert digest(data) == want, str(path)
    return data

def parsed(path, want=None):
    return json.loads(read(path, want))

def emit(rel, data):
    path = OUT / rel
    assert not path.exists(), str(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)

def record(path):
    data = read(path)
    return {'path': str(path), 'bytes': len(data), 'sha256': digest(data)}

def copy(path, rel, compress=False):
    raw = read(path)
    data = gzip.compress(raw, compresslevel=9, mtime=0) if compress else raw
    emit(rel, data)
    assert (gzip.decompress(data) if compress else data) == raw
    copies.append({'file': rel, 'source': str(path), 'sourceBytes': len(raw),
                   'sourceSha256': digest(raw), 'storedBytes': len(data),
                   'storedSha256': digest(data), 'encoding': 'gzip' if compress else 'identity'})

def json_emit(rel, value):
    emit(rel, (json.dumps(value, indent=2, ensure_ascii=False) + '\n').encode())

seal = parsed(SOURCE / 'review-input-pins.json', SEAL)
manifest = parsed(SOURCE / 'manifest.json', MANIFEST)
old_manifest = parsed(OLD / 'manifest.json', OLD_MANIFEST)
root = Path(manifest['root'])

# Saved receipts and all source bytes remain immutable throughout curation.
protected = {}
def protect(path, want=None):
    data = read(path, want)
    protected[str(path)] = digest(data)

for path, pin in seal['files'].items():
    protect(path, pin['sha256'])
protect(SOURCE / 'review-input-pins.json', SEAL)
for rel, pin in manifest['files'].items():
    protect(SOURCE / 'sources/raw' / rel, pin['rawSha256'])
    protect(SOURCE / 'sources/exposed' / rel, pin['servedSha256'])
    protect(root / rel, pin['diskInputSha256'])
for rel, pin in old_manifest['files'].items():
    protect(OLD / 'sources/raw' / rel, pin['rawSha256'])
    protect(OLD / 'sources/exposed' / rel, pin['servedSha256'])
for name, pin in manifest['originals'].items():
    protect(SOURCE / 'originals' / name, pin['sha256'])
    protect(pin['source'], pin['sha256'])
for path, sha in manifest['nativeSourceOutputs'].items():
    protect(path, sha)
for key in ['postcheckReceipt', 'sourceProposalPins']:
    protect(manifest[key], manifest[key + 'Sha256'])
revision = manifest['normalizerRevision']
protect(revision['path'], revision['sha256'])
protect(revision['originalFrozenSource'], revision['originalSha256'])
raw = read(SOURCE / 'sources/raw/src/avatars/drink-can.js')
assert read(SOURCE / 'sources/exposed/src/avatars/drink-can.js') == raw + manifest['runtimeExportSuffix'].encode()

for name in ['PROTOCOL.md', 'review-input-pins.json', 'private-exports.diff']:
    copy(SOURCE / name, 'protocol/' + name)
copy(SOURCE / 'manifest.json', 'protocol/source-manifest.json.gz', True)
for name in ['fixture.mjs', 'format-legacy.test.mjs', 'reference-math.test.mjs', 'oracle.mjs', 'ORACLE-NOTES.md']:
    copy(SOURCE / name, 'proof/' + name)
copy(Path(revision['path']), 'source/normalizer-65695918.js')
copy(SOURCE / 'normalizer-signed-zero-r1/normalizer.diff', 'source/signed-zero-only.diff')
copy(OLD / 'manifest.json', 'prior-unrun-898/manifest.json.gz', True)
for name in ['fixture.mjs', 'format-legacy.test.mjs', 'reference-math.test.mjs']:
    copy(OLD / name, 'prior-unrun-898/' + name)
    prior, current = read(OLD / name).decode(), read(SOURCE / name).decode()
    diff = ''.join(difflib.unified_diff(prior.splitlines(True), current.splitlines(True),
                   fromfile='prior-unrun-898/' + name, tofile='final-executed/' + name))
    emit('prior-unrun-898/' + name + '.diff', diff.encode())
for path in sorted(OLD.glob('*')):
    if path.is_file():
        external.append(record(path))

for gate, result in [('format-legacy', 'root-format-tool-result.json'), ('reference-math', 'root-math-tool-result.json')]:
    copy(SOURCE / result, 'results/' + gate + '/tool-result.json')
    protect(SOURCE / result)
    for name in ['review-input-pins.json', 'provenance.json']:
        path = SOURCE / 'results' / gate / name
        protect(path)
        copy(path, 'results/' + gate + '/' + name)
    assert read(SOURCE / 'results' / gate / 'review-input-pins.json') == read(SOURCE / 'review-input-pins.json')
copy(SOURCE / 'results/reference-math/source-reference-grid.json', 'results/reference-math/source-reference-grid.json.gz', True)
copy(SOURCE / 'results/reference-math/invalid-before-mutation.json', 'results/reference-math/invalid-before-mutation.json')
protect(SOURCE / 'results/reference-math/source-reference-grid.json')
protect(SOURCE / 'results/reference-math/invalid-before-mutation.json')

# These are archive references, not duplicate native/runtime assets.
refs = [
 ('drink-can-reference-metadata-2026-11-28/manifest.json', False),
 ('drink-can-reference-metadata-2026-11-28/source/source-pins-r2.json', False),
 ('drink-can-reference-metadata-2026-11-28/source/runtime-fdca2d7f.js.gz', True),
 ('drink-can-reference-metadata-2026-11-28/source/normalizer-89884868.js.gz', True),
 ('drink-can-reference-metadata-2026-11-28/generated/metadata-motion-26609cea.js.gz', True),
 ('drink-can-reference-metadata-2026-11-28/postcheck/referenceFK.raw.json', False),
 ('drink-can-reference-metadata-2026-11-28/postcheck/completion.json.gz', True),
 ('drink-can-reference-rest-2026-11-28/manifest.json', False),
 ('drink-can-release-selected-2026-11-28/manifest.json', False),
 ('drink-can-release-selected-2026-11-28/native/selected-ed4f-drink-can.js.gz', True),
 ('drink-can-release-selected-2026-11-28/native/selected-cca730-drink-can.verify.json.gz', True),
]
for rel, zipped in refs:
    path = QA / rel
    data = read(path)
    item = {'file': '../' + rel, 'bytes': len(data), 'sha256': digest(data)}
    if zipped:
        decoded = gzip.decompress(data)
        item.update(decodedBytes=len(decoded), decodedSha256=digest(decoded))
    sibling.append(item)
    protect(path)

format_prov = parsed(SOURCE / 'results/format-legacy/provenance.json')
math_prov = parsed(SOURCE / 'results/reference-math/provenance.json')
grid = parsed(SOURCE / 'results/reference-math/source-reference-grid.json')
reject = parsed(SOURCE / 'results/reference-math/invalid-before-mutation.json')
certificates = [cert for row in grid['cases'] for point in row['points'].values() for cert in point.values()]
observed = {
 'scope': 'Saved-record inspection only; no oracle, test, runtime or checker was rerun.',
 'initialSealSha256': SEAL, 'manifestSha256': MANIFEST,
 'format': {'loadedSourceRecords': len(format_prov['loadedSources']), 'sourceStable': format_prov['sourceStable'], 'error': format_prov['error']},
 'math': {'loadedSourceRecords': len(math_prov['loadedSources']), 'sourceStable': math_prov['sourceStable'], 'error': math_prov['error'],
          'status': grid['status'], 'savedSummary': grid['summary'], 'savedCaseRows': len(grid['cases']),
          'savedCertificates': len(certificates), 'maximumSavedCondition': max(c['condition'] for c in certificates),
          'savedBudget': grid['budget'], 'rejectionStatus': reject['status'], 'savedRejectionCases': len(reject['cases'])},
 'priorUnrun898': {'root': str(OLD), 'manifestSha256': OLD_MANIFEST, 'rawAndExposedGraphRecords': len(old_manifest['files']),
                  'claim': 'Preserved source-only draft, not a failed gate; signed-zero defect predicted before launch.'},
 'externalGraphRecords': len(manifest['files']),
 'sequence': 'Root reports format first, stable zero exit, then math session23989; independent tool-result files do not encode the entire scheduling history.',
 'limitations': ['No actual caller/body/contact performance', 'No restCan valid animated trajectory',
                 'No whole legacy runtime equality', 'No full principles, guard, visual or publication acceptance']}
json_emit('saved-record-review.json', observed)
json_emit('EXTERNALS.json', {
 'status': 'EXACT_EXTERNAL_AND_SIBLING_REFERENCES_NOT_DUPLICATE_SOURCE_GRAPH',
 'externalSourceGraph': {'root': str(SOURCE), 'manifest': record(SOURCE / 'manifest.json'),
                         'records': len(manifest['files']), 'copyPolicies': 'Full raw/exposed source graph and actual-disk pin per record remain external; local manifest gzip retains every exact pin.'},
 'priorUnrunSourceGraph': {'root': str(OLD), 'manifest': record(OLD / 'manifest.json'), 'records': len(old_manifest['files'])},
 'priorUnrunTopLevelFiles': external, 'siblingReferences': sibling,
 'nativeFiles': [record(path) for path in manifest['nativeSourceOutputs']],
 'legacyOriginals': [record(SOURCE / 'originals' / name) for name in manifest['originals']],
 'limits': 'Hashing never loads native files into Blender or Three.js; source references do not establish motion acceptance.'})

for path, want in protected.items():
    read(path, want)
json_emit('manifest.json', {'status': 'SAVED_FORMAT_AND_PURE_REFERENCE_GATES_ONLY', 'copies': copies,
                           'protectedInputsRehashedBeforeAndAfter': len(protected),
                           'siblingReferences': sibling,
                           'externalGraphRecords': len(manifest['files']),
                           'priorUnrunGraphRecords': len(old_manifest['files'])})
files = sorted(path for path in OUT.rglob('*') if path.is_file() and path.name != 'SHA256SUMS')
emit('SHA256SUMS', ''.join(digest(path.read_bytes()) + '  ' + str(path.relative_to(OUT)) + '\n' for path in files).encode())
print(json.dumps({'files': len(files) + 1, 'bytes': sum(path.stat().st_size for path in OUT.rglob('*') if path.is_file()),
                  'copiedFiles': len(copies), 'protectedInputs': len(protected), 'savedCases': len(grid['cases'])}))
