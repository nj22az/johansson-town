"""Curate the closed canonical neutrality pair; saved bytes only, no model import."""
from pathlib import Path
import base64
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/tmp/can-reference-early-canonical-r1')
O = Path('/tmp/can-reference-early-integrity-r1')
sha = lambda data: hashlib.sha256(data).hexdigest()
load = lambda path: json.loads(path.read_bytes())
copies = []

def copy(source, target, expected):
    raw = source.read_bytes()
    assert sha(raw) == expected, str(source)
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
    if target.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing differing retained evidence: ' + str(out)
    else:
        out.write_bytes(stored)
    copies.append({'storedPath': target, 'originalPath': str(source),
                   'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                   'originalBytes': len(raw), 'originalSha256': expected,
                   'storedBytes': len(stored), 'storedSha256': sha(stored)})

seal_pin = '1566818a361d1540903eb24f262c8fe20f02229df8677d7f08d6b6f06b711f4e'
outer_seal_pin = 'd79a93dba5f035599623b47678a34a431f1d7ccacc01ba6c7bf8667b759bf387'
copy(S / 'review-seal.json', 'protocol/review-seal.json', seal_pin)
copy(O / 'review-seal.json', 'outer/review-seal.json', outer_seal_pin)
seal = load(S / 'review-seal.json')
for original, pin in seal['files'].items():
    name = Path(original).name
    copy(Path(original), 'protocol/' + name + ('.gz' if name in ['manifest.json', 'review-input-pins.json'] else ''), pin)
outer_seal = load(O / 'review-seal.json')
for original, pin in outer_seal['files'].items():
    if original == str(S / 'review-seal.json'):
        assert pin == seal_pin
    else:
        copy(Path(original), 'outer/' + Path(original).name, pin)

fixed = {
    'neutrality.json': 'b7a9d749f2d9d7d4591b7046360c78154bb6ec003f8c0189330315b44280fceb',
    'root-control-tool-result.json': 'dbeaeadc6730d4c6b94d81104e18ad73687536d98d490f8b2b2963316136d27b',
    'root-observe-tool-result.json': '6ecd2dacd48b4df1eb0466e770c0915e0ee46dba7fbcfdb88b1a6b130158cd44',
    'root-compare-tool-result.json': '8b0508cfddbd82bbd90fac4c3c0c77ca7329d65385280b73d89ac1a9fe6eb15d',
    'results/control/animation-audit.json': '4408e45b5287b10a4c1ed8a2e221170e6c6a42c3cbb6abf79539a4bb435e7c6e',
    'results/observe/animation-audit.json': 'd23aca2c210ce4a6046c29c764327da1a86f972d6e666e194ac3826115f898a2',
    'results/control/result.json': '00cf628ddc177c6c4e0c5938c7a3b3182d44f63006e93970f0ccffa355c5960e',
    'results/observe/result.json': 'e6330401540abc623c6871491c1611dcc77f321c9c65002f60a099e93a98e5a3',
    'results/observe/observations.json': '43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48',
}
for name, pin in fixed.items():
    target = 'evidence/' + name
    if name == 'neutrality.json' or name.endswith(('result.json', 'observations.json')) and name.startswith('results/'):
        target += '.gz'
    copy(S / name, target, pin)

record_pin = '04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a'
control = S / 'results/control/records.json'
observed = S / 'results/observe/records.json'
assert control.read_bytes() == observed.read_bytes()
assert sha(observed.read_bytes()) == record_pin
copy(control, 'evidence/shared-records.json.gz', record_pin)
aliases = {'kind': 'Two exact original files represented by one lossless stored payload',
           'storedPath': 'evidence/shared-records.json.gz',
           'originalAliases': [{'originalPath': str(path), 'originalSha256': record_pin,
                                'originalBytes': path.stat().st_size} for path in [control, observed]],
           'byteEqualityIndependentlyChecked': True}
(B / 'record-aliases.json').write_text(json.dumps(aliases, indent=2) + '\n')

receipt_pins = {
    'before-control': 'c1547401a632f35ea92f8a2ca5e6790b956c87778db76b1527dcb2cb874d4061',
    'after-control': '68e9222f2b357127ec8c7a027c6a5a077b022ea7c873bb34355767f4a4df5cbe',
    'before-observe': 'ec04ac59c81e5736741470543265351c7df41961365a8a8e9e1126e1f29fef0a',
    'after-observe': 'ea0433f7fef935630888a36b4c92f96939be83395fe9916769921f5da1cff7a0',
    'before-comparison': 'cb0799dd27a43587c204441fd7487028a54358e6b002a6b906445a1043c4d3af',
    'after-comparison': '3aa81de08f1b964fd821cef33de8d4d3ead1a299d7b1daf977df5b3069897e20',
}
for label, pin in receipt_pins.items():
    path = O / 'receipts' / (label + '.json')
    copy(path, 'outer/receipts/' + label + '.json.gz', pin)
    receipt = load(path)
    assert receipt['status'] == 'PASS_FROZEN_CANONICAL_INPUTS'
    assert len(receipt['checks']) == 3382 and all(x['pass'] for x in receipt['checks'])
    assert receipt['errors'] == [] and receipt['exception'] is None
    assert receipt['dependencyLink']['isSymlink'] is True
    assert receipt['dependencyLink']['resolvedTarget'] == receipt['dependencyLink']['expectedPrivateTarget']

manifest = load(S / 'manifest.json')
for mode in ['control', 'observe']:
    rel = 'src/avatars/drink-can.js'
    copy(S / 'sources' / mode / rel, 'source/' + mode + '-drink-can.js', manifest['files'][rel][mode + 'Sha256'])
rel = 'tools/animation-audit.mjs'
assert manifest['files'][rel]['controlSha256'] == manifest['files'][rel]['observeSha256']
copy(S / 'sources/control' / rel, 'source/animation-audit.mjs', manifest['files'][rel]['controlSha256'])

neutral = load(S / 'neutrality.json')
assert neutral['status'] == 'PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY'
assert len(neutral['checks']) == 10273 and all(x['pass'] for x in neutral['checks'])
assert neutral['error'] is None
assert neutral['result']['fullRecordSha256'] == record_pin
assert neutral['result']['records'] == 6 and neutral['result']['statusRows'] == 42
assert neutral['result']['loadedModules'] == 186 and neutral['result']['traceEvents'] == 2256
assert neutral['result']['eligibleCanCalls'] == 56
clean = lambda report: {key: value for key, value in report.items() if key not in ['generated', 'seconds']}
expected = load(Path(manifest['expectedReport']))
assert sha(Path(manifest['expectedReport']).read_bytes()) == manifest['expectedReportSha256']
for mode in ['control', 'observe']:
    assert clean(load(S / 'results' / mode / 'animation-audit.json')) == clean(expected)

records = load(control)
array_count = 0
array_bytes = 0
def validate_arrays(value):
    global array_count, array_bytes
    if isinstance(value, list):
        for item in value:
            validate_arrays(item)
    elif isinstance(value, dict):
        if set(value) == {'type', 'length', 'byteLength', 'sha256', 'base64'}:
            raw = base64.b64decode(value['base64'], validate=True)
            assert value['type'] == 'Float64Array'
            assert len(raw) == value['byteLength'] == value['length'] * 8
            assert sha(raw) == value['sha256']
            array_count += 1
            array_bytes += len(raw)
        else:
            for item in value.values():
                validate_arrays(item)
validate_arrays(records)
assert array_count == 324 and array_bytes == 3421488

externals = {'kind': 'Pinned references, not duplicated artifacts',
             'fullCanonicalSourceDirectory': str(S / 'sources'),
             'declaredModuleInventoryCount': 195,
             'originalGuardFiles': 1420,
             'activeBaseRoot': manifest['root'],
             'activeBasePreflight': {'path': manifest['sourcePreflight'], 'sha256': manifest['sourcePreflightSha256']},
             'closedOfficialReport': {'path': manifest['expectedReport'], 'sha256': manifest['expectedReportSha256']},
             'fixedBaseline': {'path': manifest['baseline'], 'sha256': manifest['fixedBaselineSha256']},
             'selectedOverlays': [], 'siblingArchives': []}
for rel in ['tools/blender/drink-can.py', 'src/avatars/drink-can.js', 'src/avatars/motion.js',
            'src/avatars/motions/drink-can.js']:
    path = Path(manifest['root']) / rel
    pin = manifest['expectedSourceHashes'][rel]
    assert sha(path.read_bytes()) == pin
    externals['selectedOverlays'].append({'path': str(path), 'sha256': pin})
verify_rel = 'tests/drink-can.verify.json'
verify_path = Path(manifest['root']) / verify_rel
verify_pin = manifest['expectedSourceHashes'][verify_rel]
assert sha(verify_path.read_bytes()) == verify_pin
externals['selectedVerification'] = {'path': str(verify_path), 'sha256': verify_pin}
for name in ['drink-can-reference-metadata-2026-11-28', 'drink-can-reference-math-2026-11-28',
             'drink-can-reference-legacy-2026-11-28', 'drink-can-reference-contact-2026-11-28']:
    sibling = B.parent / name
    externals['siblingArchives'].append({'path': '../' + name + '/',
                                       'manifestPath': 'manifest.json',
                                       'manifestSha256': sha((sibling / 'manifest.json').read_bytes()),
                                       'readmeSha256': sha((sibling / 'README.md').read_bytes())})
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')

collection = {'kind': 'Lossless saved-byte curation of canonical control/observer neutrality',
              'noModelImportReplayOrNewTrial': True,
              'copies': sorted(copies, key=lambda item: item['storedPath']),
              'commonRecords': aliases,
              'curatorSavedChecks': {'typedArrays': array_count, 'rawTypedArrayBytes': array_bytes,
                                     'sixWholeRecordsByteEqual': True,
                                     'bothReportPayloadsEqualClosed037cb': True,
                                     'allSixOuterReceipts3382Pass': True,
                                     'savedNeutralityReceipt10273Pass': True},
              'scope': 'Neutral trace/provenance only; no causal repair, model execution, full active caller or rendered acceptance.'}
(B / 'copy-manifest.json').write_text(json.dumps(collection, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path.name != 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'additionalOriginalRecordAlias': 1,
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
