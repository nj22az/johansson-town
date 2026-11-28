"""Copy sealed saved analysis only. Never runs its producers or imports Town code."""
from pathlib import Path
import gzip
import hashlib
import json
import os

B = Path(__file__).resolve().parents[1]
S = Path('/tmp/can-reference-early-causal-r1')
STENCIL = Path('/tmp/can-reference-early-stencil-independent-r1')
EASE = Path('/tmp/can-reference-early-independent-r1')
N = B.parent / 'drink-can-early-canonical-2026-11-28'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())
copies = {}

def copy(source, target, pin):
    raw = source.read_bytes()
    assert sha(raw) == pin, str(source)
    if str(source) in copies:
        assert copies[str(source)]['storedPath'] == target
        assert copies[str(source)]['originalSha256'] == pin
        return
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
    if target.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing to replace different retained evidence: ' + str(out)
    else:
        out.write_bytes(stored)
    copies[str(source)] = {'storedPath': target, 'originalPath': str(source),
                           'originalSha256': pin, 'originalBytes': len(raw),
                           'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                           'storedSha256': sha(stored), 'storedBytes': len(stored)}

compressed_tables = {'return-record-gate.json', 'physical-stages.json',
                     'actual-pass-order.json', 'stage-geometry.json'}
def target_for(source):
    source = Path(source)
    if source.parent == S:
        return 'analysis/' + source.name + ('.gz' if source.name in compressed_tables else '')
    if source.parent == STENCIL:
        return 'independent/stencil/' + source.name
    if source.parent == EASE:
        return 'independent/ease/' + source.name
    assert source.parent == Path('/tmp') and source.suffix == '.py', source
    return 'producers/' + source.name

analysis_pin = '9e90f1be14546a453742bffd465fc79873a6125b6ecc7d873f5b7f0c849eb7a7'
precision_pin = 'ef5e798645f99857f960c45b7443929fdd9dcbb991d0e82d6b70d06305d6e6a9'
copy(S / 'analysis-seal.json', target_for(S / 'analysis-seal.json'), analysis_pin)
copy(S / 'precision-addendum-seal.json', target_for(S / 'precision-addendum-seal.json'), precision_pin)
analysis = load(S / 'analysis-seal.json')
for original, pin in {**analysis['files'], **analysis['producers']}.items():
    copy(Path(original), target_for(original), pin)
precision = load(S / 'precision-addendum-seal.json')
for original, pin in precision['files'].items():
    copy(Path(original), target_for(original), pin)

receipt = load(S / 'causal-receipt.json')
assert receipt['status'] == 'SAVED_CANONICAL_CAUSAL_RECEIPT_COMPLETE_NO_REPAIR_PROPOSAL'
assert sha((S / 'causal-receipt.json').read_bytes()) == 'e41cc3209ea3fc292e071c81ae69dbf17583edcb7b9e2bf0fe4df7fa801f5f1f'
assert receipt['fullNativeQBundleBitComparisons'] == 560
assert receipt['returnVsRecordQuaternionBitComparisons'] == 168
assert receipt['invariants']['rightHistoryStates'] == [{'a': 0, 'ease': 1, 'va': 0, 've': 0}]
assert receipt['invariants']['actualRightPosesPerFrame'] == 2
assert receipt['invariants']['postMainSoftSteadyContactsElbowBitsUnchanged'] is True
for name in ['physical-stages.json', 'stage-geometry.json', 'actual-pass-order.json']:
    assert len(load(S / name)['rows']) == 56
independent = load(STENCIL / 'receipt.json')
assert independent['status'] == 'PASS_INDEPENDENT_SAVED_STENCIL_REPRODUCTION'
assert len(independent['checks']) == 125 and all(check['pass'] for check in independent['checks'])
byte_gate = load(EASE / 'q-byte-verification.json')
assert byte_gate['status'] == 'PASS_CAN_RETURN_Q_COMPONENT_BYTES_EXACT'
assert byte_gate['componentComparisons'] == 672 and byte_gate['mismatch'] is None
ease = load(EASE / 'ease-receipt.json')
assert ease['status'] == 'OFFLINE_ORIGINAL_EASE_FORMULAS_REPRODUCED_AFTER_EXACT_Q_BYTE_GATE'
assert len(ease['bodies']) == 2
assert all(body['structuredPayloadExactlyReproducedExceptProse'] for body in ease['bodies'])

# Map the exact analysis input bytes to local retained files or an existing
# lossless sibling artifact. Do not duplicate the 30 MB observation or records.
neutral_manifest_pin = 'd5c8cd74a1e3fc1186e32703038e551edfb6427ddd1ffb6a442e3fbf4ccc57f2'
assert sha((N / 'copy-manifest.json').read_bytes()) == neutral_manifest_pin
neutral_manifest = load(N / 'copy-manifest.json')
candidates = []
for item in copies.values():
    candidates.append({'path': B / item['storedPath'], 'encoding': item['encoding'],
                       'originalSha256': item['originalSha256']})
for item in neutral_manifest['copies']:
    candidates.append({'path': N / item['storedPath'], 'encoding': item['encoding'],
                       'originalSha256': item['originalSha256']})
metadata_path = B.parent / 'drink-can-reference-metadata-2026-11-28/postcheck/referenceFK.raw.json'
official_path = B.parent / 'drink-can-reference-contact-2026-11-28/official/reference-animation-audit.json.gz'
candidates += [{'path': metadata_path, 'encoding': 'exact-copy',
                'originalSha256': '8efa0131c39e0b5c093cc0512864edea9525545f9e4b400b9fcebe62c57bdf5c'},
               {'path': official_path, 'encoding': 'gzip-mtime-zero',
                'originalSha256': '037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615'}]

input_paths = [S / name for name in ['summary.json', 'return-record-gate.json', 'physical-stages.json',
                                    'actual-pass-order.json', 'causal-receipt.json']]
input_paths += [STENCIL / 'receipt.json', EASE / 'ease-receipt.json', EASE / 'q-byte-verification.json']
input_pins = {}
for path in input_paths:
    document = load(path)
    for key in ['inputs', 'inputPins', 'input']:
        for original, value in document.get(key, {}).items():
            pin = value['sha256'] if isinstance(value, dict) else value
            assert original not in input_pins or input_pins[original] == pin
            input_pins[original] = pin
assert len(input_pins) == 25
references = []
for original, pin in sorted(input_pins.items()):
    raw = Path(original).read_bytes()
    assert sha(raw) == pin, original
    matching = next(candidate for candidate in candidates if candidate['originalSha256'] == pin)
    stored = matching['path'].read_bytes()
    restored = gzip.decompress(stored) if matching['encoding'] == 'gzip-mtime-zero' else stored
    assert restored == raw, original
    references.append({'originalPath': original, 'originalSha256': pin, 'originalBytes': len(raw),
                       'losslessLocation': {'relativePath': os.path.relpath(matching['path'], B),
                                            'encoding': matching['encoding'],
                                            'storedSha256': sha(stored), 'storedBytes': len(stored)}})
externals = {'kind': 'Exact analysis input mapping; local and sibling lossless locations',
             'neutralArchive': {'relativePath': '../drink-can-early-canonical-2026-11-28/',
                                'copyManifestSha256': neutral_manifest_pin},
             'fullRawObservationDuplicated': False,
             'references': references,
             'reproductionLimit': 'Original producers retain their absolute paths. These copies do not promise a standalone rerunnable package.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')

collection = {'kind': 'Lossless saved-byte curation of accepted canonical early-stage causal evidence',
              'noModelImportReplayOrAnalysisProducerRerun': True,
              'originalAnalysisSealSha256': analysis_pin,
              'separatePrecisionAddendumSealSha256': precision_pin,
              'copies': sorted(copies.values(), key=lambda row: row['storedPath']),
              'savedChecks': {'physicalStageOrderRowsEach': 56, 'nativeQBundleBitComparisonsRecorded': 560,
                              'returnQuaternionBitComparisonsRecorded': 168,
                              'independentReturnComponentComparisonsRecorded': 672,
                              'independentStencilChecksRecorded': 125,
                              'all25OriginalInputsMatchLosslessRetainedLocations': True},
              'scopeLimits': ['Official .594 is rounded; .5937523829407513 is an offline-derived value.',
                              'Intermediate short-window values use final-run rest/peak only as diagnostic context.',
                              'No complete native/intermediate-stage audit, repair proposal or no-bias counterfactual.',
                              'No genuine active-reference resident/player lifecycle, visual, full guard or publication acceptance.']}
(B / 'copy-manifest.json').write_text(json.dumps(collection, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'inputReferences': len(references),
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
