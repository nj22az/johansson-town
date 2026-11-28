"""Curate an already closed Action-only inspection. Never imports or runs Blender."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/tmp/can-reference-baked-curve-inspection-r2')
R1 = Path('/tmp/can-reference-baked-curve-inspection-r1')
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())
copies = []

def file_sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()

def copy(source, target, pin):
    raw = source.read_bytes()
    assert sha(raw) == pin, str(source)
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
    if target.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing to replace different evidence: ' + str(out)
    else:
        out.write_bytes(stored)
    copies.append({'originalPath': str(source), 'originalSha256': pin, 'originalBytes': len(raw),
                   'storedPath': target, 'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                   'storedSha256': sha(stored), 'storedBytes': len(stored)})

seal_pin = 'b821d23a291c2194eed549e1b1190d22bcfe2694075cabea79ecef9cce9b4113'
copy(S / 'review-seal.json', 'executed-r2/review-seal.json', seal_pin)
seal = load(S / 'review-seal.json')
for original, pin in seal['files'].items():
    copy(Path(original), 'executed-r2/' + Path(original).name, pin)
copy(S / 'result.json', 'evidence/result.json.gz', '09c82eb73f60155167f99c7b89eb5af821f607aba5ecfb6c9d575aed311ce474')
copy(S / 'root-tool-result.json', 'evidence/root-tool-result.json', '45cfbaf5ed8e137085baefb3c0016090b06d4027a62ed4bc77d509f53511238f')
copy(S / 'root-postcheck.json', 'evidence/root-postcheck.json', 'cbea8c00b05cc1ff8d0eeaa60db6729d0970d27c02f669a4b837d9d8bda858c9')

r1_reference = seal['preservedUnrunR1Seal']
assert Path(r1_reference['path']) == R1 / 'review-seal.json'
copy(R1 / 'review-seal.json', 'unrun-r1/review-seal.json', r1_reference['sha256'])
r1_seal = load(R1 / 'review-seal.json')
assert r1_seal['status'] == 'SOURCE_PREPARED_UNRUN'
assert not (R1 / 'result.json').exists()
for original, pin in r1_seal['files'].items():
    copy(Path(original), 'unrun-r1/' + Path(original).name, pin)
assert r1_seal['originalInputs'] == seal['originalInputs']

result = load(S / 'result.json')
assert result['status'] == 'PASS_STORED_BAKED_CURVE_INSPECTION' and result['error'] is None
assert len(result['checks']) == 22 and all(check['pass'] for check in result['checks'])
assert sum(check['stage'] == 'before' for check in result['checks']) == 11
assert sum(check['stage'] == 'after' for check in result['checks']) == 11
stored = result['stored']
counts = {'objects': 3, 'meshes': 1, 'scenes': 1, 'armatures': 0}
assert stored['modelDatablockCountsBefore'] == stored['modelDatablockCountsAfter'] == counts
assert stored['selectedActionCurveCount'] == 104 and stored['selectedActionStoredKeyCount'] == 17406
assert stored['sourceBakeFPS'] == 30
assert stored['storedFrameWindow'] == [13.0, 35.5]
assert stored['loadOptions']['requestedDatablocks'] == ['actions']
targets = stored['targetQuaternionCurves']
assert len(targets) == 12
for curve in targets.values():
    assert curve['allKeyCount'] == 394 and len(curve['keys']) == 25
    assert curve['autoSmoothing'] == 'CONT_ACCEL' and curve['modifierTypes'] == []
    assert all(key['interpolation'] == 'BEZIER' and key['handleLeftType'] == key['handleRightType'] == 'AUTO_CLAMPED' for key in curve['keys'])
    original_summary = next(item for item in stored['allActiveCurveSummaries']
                            if item['dataPath'] == curve['dataPath'] and item['arrayIndex'] == curve['arrayIndex'])
    assert original_summary['interpolationCounts'] == {'BEZIER': 394}
    assert original_summary['leftHandleCounts'] == original_summary['rightHandleCounts'] == {'AUTO_CLAMPED': 394}
assert not any(curve['modifierTypes'] for curve in stored['allActiveCurveSummaries'])
post = load(S / 'root-postcheck.json')
assert post['status'] == 'PASS' and len(post['checks']) == 12 and all(check['pass'] for check in post['checks'])
assert post['inspectionResultSha256'] == sha((S / 'result.json').read_bytes())

references = []
for original, pin in seal['originalInputs'].items():
    source = Path(original)
    assert file_sha(source) == pin, original
    references.append({'originalPath': original, 'sha256': pin, 'bytes': source.stat().st_size,
                       'copiedIntoThisArchive': False})
metadata_qa = B.parent / 'drink-can-reference-metadata-2026-11-28'
externals = {'kind': 'Pinned native blend, executable and selected-base inputs; not duplicated',
             'originalInputCount': len(references), 'references': references,
             'metadataExportEvidence': {'relativePath': '../drink-can-reference-metadata-2026-11-28/',
                                        'manifestSha256': file_sha(metadata_qa / 'manifest.json')},
             'curationCurrentOriginalInputHashesMatch': True,
             'unrunR1': {'originalPath': str(R1), 'sealSha256': r1_reference['sha256'],
                         'storedDirectory': 'unrun-r1/', 'noResultExists': True},
             'reproductionLimit': 'Absolute paths remain in preserved scripts. Large original inputs and Blender stay external.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')

manifest = {'kind': 'Lossless saved-byte curation of one completed Action-only native data inspection',
            'noBlenderInvocationOrInspectionRerunByCurator': True,
            'executedR2SealSha256': seal_pin,
            'copies': sorted(copies, key=lambda item: item['storedPath']),
            'savedChecks': {'originalInspectionChecks': 22, 'additionalRootClosureChecks': 12,
                            'modelDatablockCountsBeforeAndAfter': counts,
                            'selectedActionCurves': 104, 'selectedActionStoredKeys': 17406,
                            'targetQuaternionChannels': 12, 'storedKeysPerTargetChannel': 394,
                            'retainedWindowAndBracketingKeysPerChannel': 25,
                            'nativeSceneFPSRead': False},
            'limits': ['Only native Action datablocks were loaded during the original inspection.',
                       'FPS30 is pinned source/provenance evidence, not a native-scene observation.',
                       'No pose/subframe/contact/velocity/FCurve evaluation, bake, save, export, render or repair proof.',
                       'The earlier open-mainfile r1 was source preparation only and remains unrun.']}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'externalOriginalInputs': len(references),
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
