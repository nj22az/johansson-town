"""Curate the one closed v09 failure from saved bytes. No model import or replay."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/workspace/johansson-onsen-clearance')
R = S / 'first-approach-v09-run-01'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())
ledger = load(R / 'inputs-before.json')
integrity = load(R / 'integrity.json')
assert integrity['before'] == integrity['after'] == ledger
assert integrity['inputCount'] == len(ledger) == 434
assert integrity['protectedDeclaredInputs'] == 361
assert integrity['nodeExitCode'] == 1 and integrity['changed'] == []
actual_archives = {str(p.relative_to(R / 'inputs')) for p in (R / 'inputs').rglob('*') if p.is_file()}
assert actual_archives == {str(Path(original).relative_to('/workspace')) for original in ledger}
for original, pin in ledger.items():
    archived = R / 'inputs' / Path(original).relative_to('/workspace')
    assert sha(archived.read_bytes()) == pin, str(archived)

copies = []
def copy(source, target, pin, archived=None):
    actual = archived if archived is not None else source
    raw = actual.read_bytes()
    assert sha(raw) == pin, str(actual)
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
    if target.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing to replace different evidence: ' + str(out)
    else:
        out.write_bytes(stored)
    copies.append({'originalPath': str(source), 'archivedInputPath': str(archived) if archived else None,
                   'originalSha256': pin, 'originalBytes': len(raw), 'storedPath': target,
                   'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                   'storedSha256': sha(stored), 'storedBytes': len(stored)})

output_pins = {
    'first-approach-report.json': 'fafac8cbea478ef0967a165410d63eca3307dc847f29e63d02338a4b6dc8d3c0',
    'first-approach.log': 'be1206b253c12fbd0c5f3179b0e805165e4a1462aa048f8e33f361bad6150a21',
    'inputs-before.json': '568ad3efce9f56ee3f22ade61166b914109d688e0e2bbfc7a7234efd585d24ee',
    'integrity.json': 'c41c8d3d414161d557b7626cf3d0bb3aab2d7401488be699c1cb6caddf3f369a',
}
for name, pin in output_pins.items():
    copy(R / name, 'evidence/' + name + '.gz', pin)
copy(S / 'root-v09-tool-result.json', 'evidence/root-v09-tool-result.json', '9e3ef02062bd61631f84fba25ee47f39dfac61ec7234b3fcfb9f0ebf06f47079')
copy(S / 'FIRST-APPROACH-V09-SAVED-RESULT.md', 'analysis/FIRST-APPROACH-V09-SAVED-RESULT.md',
     '8fab617df5ee3ca330b434d9d314e54145ab1f67b62d6453906f48923bc2385a')
copy(S / 'first-approach-v09-SAVED-ONLY-independent-audit-01.json',
     'analysis/first-approach-v09-SAVED-ONLY-independent-audit-01.json',
     '285b9e64259189043673f8296d0fa7157de8b0d922c1b76e09c8fe6e0b043252')

frozen = []
for original, pin in ledger.items():
    path = Path(original)
    if path.is_relative_to(S):
        rel = path.relative_to(S)
        if 'v09' in str(rel).lower():
            frozen.append((path, rel, pin))
assert len(frozen) == 63
design_names = ['FIRST-APPROACH-V08-BODY-ACTION-PROPOSAL-V01.md',
                'FIRST-APPROACH-V08-BODY-JET-ADDENDUM-V01.md',
                'FIRST-APPROACH-V08-BODY-CONSTRAINT-ADDENDUM-V02.md']
for name in design_names:
    path = S / name
    frozen.append((path, Path(name), ledger[str(path)]))
for path, rel, pin in sorted(frozen):
    assert sha(path.read_bytes()) == pin, 'Frozen live source changed: ' + str(path)
    compress = path.suffix == '.patch' or path.name.endswith('-graph.json') or path.name == 'source-provenance-and-links.json'
    compress = compress or ('checkpoint' in str(rel) and path.suffix == '.mjs')
    copy(path, 'frozen/' + str(rel) + ('.gz' if compress else ''), pin,
         R / 'inputs' / path.relative_to('/workspace'))

report = load(R / 'first-approach-report.json')
assert report['accepted'] is False and report['framesRecorded'] == len(report['rows']) == 63
assert report['framesRequested'] == report['expectedFrames'] == 181
assert report['preparationFramesRecorded'] == 42 and report['preparationReadiness'] is True
assert len(report['approachRows']) == 21
assert report['installation']['accepted'] is True
assert len(report['violations']) == 1
assert report['firstFailure']['frame'] == 62
assert report['firstFailure']['category'] == 'moving ordinary/raw/coupled conformance'
message = report['firstFailure']['message']
assert '+ actual - expected' in message and '-       -0,' in message and '+       0' in message
raw_console = (R / 'first-approach.log').read_text()
parsed, _ = json.JSONDecoder().raw_decode(raw_console)
assert parsed == report
assert '-       -0,\\n' in raw_console and '+       0\\n' in raw_console
assert [row['tick'] for row in report['approachRows']] == list(range(1, 22))
audit = load(S / 'first-approach-v09-SAVED-ONLY-independent-audit-01.json')
assert audit['actualExecution']['actualPreparation'] == 42 and audit['actualExecution']['actualMoving'] == 21
assert audit['actualMetrics']['originalPhysicalGuardViolations'] == []
assert audit['acceptedInitialPrediction']['initialWholeAdmission'] is True
assert audit['acceptedInitialPrediction']['acceptedPredictedSolvedRows'] == 139
assert audit['acceptedInitialPrediction']['A'] == 0.007850717510278493
assert audit['acceptedInitialPrediction']['interval'] == {'lower': 0.007850717510278493, 'upper': 0.00950637562754613}
assert audit['unexecutedEvents']['K'] == 36 and audit['unexecutedEvents']['N'] == 97
assert audit['unexecutedEvents']['stoppedTail'] == 0

prior = B.parent / 'ferry-first-approach-2026-11-28'
externals = {'kind': 'External full input archive and prior immutable failure reference',
             'fullRunDirectory': str(R), 'fullInputArchive': str(R / 'inputs'),
             'fullInputCount': 434, 'protectedPriorDeclaredInputs': 361,
             'all434ArchivedCopiesIndependentlyRehashed': True,
             'copiedFrozenV09Files': 63, 'copiedFrozenDesignFiles': 3,
             'priorV08Archive': {'relativePath': '../ferry-first-approach-2026-11-28/',
                                'copyManifestSha256': sha((prior / 'copy-manifest.json').read_bytes())},
             'savedIndependentReceipt': {'originalPath': str(S / 'first-approach-v09-SAVED-ONLY-independent-audit-01.json'),
                                        'producerAvailability': 'No separately retained original producer was located or supplied; this is a retained saved-only receipt.'},
             'notIncluded': ['The subsequent v10 plain-copy proposal/source preparation is separate and is not part of this failed take.'],
             'reproductionLimit': 'Preserved sources retain absolute paths. Remaining protected source/vendor/prior receipts stay in the external434-input archive.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')
manifest = {'kind': 'Lossless saved-byte curation of ONE failed v09 first-approach take',
            'noModelImportReplayForecastOrNewTrial': True,
            'copies': sorted(copies, key=lambda item: item['storedPath']),
            'savedChecks': {'actualPreparationRows': 42, 'actualMovingRows': 21, 'actualRows': 63,
                            'intendedRows': 181, 'recordedViolationCount': 1,
                            'initialPredictedSolvesPassed': 139,
                            'all434ArchivedInputsMatchBeforeAndAfter': True,
                            'rawConsoleReportEqualsParsedReport': True,
                            'rawAssertionSignedZeroTextRetained': True},
            'limits': ['This case exited1 and is not a pass.',
                       'Zero signs are evidenced by retained assertion text; numeric JSON cannot recover them.',
                       'The later assertions in the same failed conformance callback did not execute on moving tick21.',
                       'K36/N97/tail and subsequent actual-history confirmations were not reached.',
                       'No full approach/C2/skin/visual/turn/gangway/Town integration or publication acceptance.']}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'fullArchiveHashesChecked': 434,
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
