"""Collect the closed bounded v11 pass from saved bytes, never a model replay."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/workspace/johansson-onsen-clearance')
R = S / 'first-approach-v11-run-01'
PRIOR = B.parent / 'ferry-first-approach-handoff-2026-11-28'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())

# The saved-analysis author must freeze these originals before curation runs.
analysis_pins = {
    'audit-first-approach-v11-saved.py': 'd4095292fd897d52d3a603c3df1c0aaa80be83ed782fe593e403eb0490d1a9dc',
    'first-approach-v11-saved-audit.json': '517652acb23e6087d1779ca2218ebb6a21ed4efe95eed3404125fcaa1802002a',
    'FIRST-APPROACH-V11-SAVED-RESULT.md': 'b7e888e9fd9b2bcff3028f9230182019c96da17d983468db9313db965f4813b3',
    'first-approach-v11-SAVED-ONLY-independent-audit-01.json': '0b11a66c9e28cdbb9d17e62b25de099be72151bc424fed61468e222ccc82c871',
    'audit-first-approach-v11-SAVED-ONLY-01.py': '637fe50ee81f12ac4ef89ff3ea56c1b58e2e19175f9b17ac38c35ff84f96f08f',
    'first-approach-v11-SAVED-ONLY-audit-provenance-01.json': '09ecfa76c5e1dd609e227a34ef283c9f6c5cc1a3e4fc646e012f5f46a02a18eb',
}
assert analysis_pins and all(len(pin) == 64 for pin in analysis_pins.values()), 'Saved analysis not frozen'

ledger = load(R / 'inputs-before.json')
integrity = load(R / 'integrity.json')
assert integrity['before'] == integrity['after'] == ledger
assert integrity['inputCount'] == len(ledger) == 516
assert integrity['protectedDeclaredInputs'] == 476
assert integrity['nodeExitCode'] == 0 and integrity['changed'] == []
archive_set = {str(path.relative_to(R / 'inputs')) for path in (R / 'inputs').rglob('*') if path.is_file()}
assert archive_set == {str(Path(original).relative_to('/workspace')) for original in ledger}
for original, pin in ledger.items():
    archived = R / 'inputs' / Path(original).relative_to('/workspace')
    assert sha(archived.read_bytes()) == pin, str(archived)

copies = []
def copy(source, target, pin, archived=None):
    raw = (archived if archived is not None else source).read_bytes()
    assert sha(raw) == pin, str(source)
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        stored = out.read_bytes()
        restored = gzip.decompress(stored) if target.endswith('.gz') else stored
        assert restored == raw, 'Refusing differing retained evidence: ' + str(out)
        if target.endswith('.gz'):
            assert stored[4:8] == bytes(4)
    else:
        stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
        if target.endswith('.gz'):
            assert gzip.decompress(stored) == raw
        out.write_bytes(stored)
    copies.append({'originalPath': str(source), 'archivedInputPath': str(archived) if archived else None,
                   'originalSha256': pin, 'originalBytes': len(raw), 'storedPath': target,
                   'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                   'storedSha256': sha(stored), 'storedBytes': len(stored)})

output_pins = {
    'first-approach-report.json': '017478c2cc7165ae43c27edf0bc607a638737da070e6e946bb3a43795bef35ad',
    'first-approach.log': 'f2b1bdc6cc57bcb1c3f1429cfb69c993aa7d991805c1a49570886799b61e8fa4',
    'inputs-before.json': 'cc56d2f4ab78e04a648e2cc1a9ba3a40408ba71684c5e6e4781013cc64b83f0c',
    'integrity.json': 'b797bb5f6eaea379e9f6f99f950d9e3019fa116535f0d67ab7ba2865603e0a81',
}
for name, pin in output_pins.items():
    copy(R / name, 'evidence/' + name + '.gz', pin)
copy(S / 'root-v11-tool-result.json', 'evidence/root-v11-tool-result.json',
     '44e7a1db8178b4cf1d0ffad7b7619005ac646f5e770a831c9418ff66f248eb37')
for name, pin in analysis_pins.items():
    copy(S / name, 'analysis/' + name, pin)

frozen = []
for original, pin in ledger.items():
    path = Path(original)
    if path.is_relative_to(S):
        rel = path.relative_to(S)
        if 'v11' in str(rel).lower():
            frozen.append((path, rel, pin))
assert len(frozen) == 30
for path, rel, pin in sorted(frozen):
    assert sha(path.read_bytes()) == pin, 'Frozen V11 source changed: ' + str(path)
    compress = path.suffix == '.patch' or path.name.endswith('-graph.json') or path.name == 'source-provenance-and-links.json'
    compress = compress or ('checkpoint' in str(rel) and path.suffix == '.mjs')
    copy(path, 'frozen/' + str(rel) + ('.gz' if compress else ''), pin,
         R / 'inputs' / path.relative_to('/workspace'))

report = load(R / 'first-approach-report.json')
assert report['accepted'] is True and report['framesRecorded'] == len(report['rows']) == 181
assert report['framesRequested'] == report['expectedFrames'] == 181
assert report['preparationFramesRecorded'] == 42 and report['preparationReadiness'] is True
assert len(report['approachRows']) == 139
assert [row['tick'] for row in report['approachRows']] == list(range(1, 140))
assert report['violations'] == [] and report['firstFailure'] is None
assert report['stoppedTail'] == 42 and report['finalReadiness'] is True
assert report['approachCompleteReadyForNextAction'] is True
assert report['wholeFerryDone'] is False
assert report['controllerActive'] is True
assert [event['tick'] for event in report['admissionEvents']] == [0, 36, 97]
audit = load(S / 'first-approach-v11-saved-audit.json')
assert audit['actual']['nativeZeroIdentityRows'] == 181
assert audit['endpoint']['bodyOffset'] == 0
assert [entry['tick'] for entry in audit['actual']['frozenConfirmations']] == [36, 97]
assert all(entry['sameAmplitudeEntryBudgetClockAndOffsets'] and entry['remainingFailures'] == []
           for entry in audit['actual']['frozenConfirmations'])
independent = load(S / 'first-approach-v11-SAVED-ONLY-independent-audit-01.json')
assert independent['auditChecksAllTrue'] is True
assert independent['actualScope']['partialOrExceptionRows'] == 0
assert independent['nativeZeroEvidence']['actualReferenceForecastZeroPathBitsMatchAll181'] is True
assert independent['actualContacts']['KActual3History']['threeRowsAndExactTickTimePhaseNativeJSONValues'] is True
assert independent['actualContacts']['NActual3History']['threeRowsAndExactTickTimePhaseNativeJSONValues'] is True
assert all(value == 0 for value in independent['actualContacts']['KActual3History']['maximumRecordedErrors'].values())
assert all(value == 0 for value in independent['actualContacts']['NActual3History']['maximumRecordedErrors'].values())
raw_console = (R / 'first-approach.log').read_text()
parsed, _ = json.JSONDecoder().raw_decode(raw_console)
assert parsed == report

prior_pin = 'eb9a4eaccef6ccb7a28c88c0f054f0fcf18b33b140f7cfd5ac1b89ac9e6371a0'
assert sha((PRIOR / 'copy-manifest.json').read_bytes()) == prior_pin
prior_manifest = load(PRIOR / 'copy-manifest.json')
prior_map = {row['originalPath']: row for row in prior_manifest['copies']}
prior_ledger = load(S / 'first-approach-v10-run-01/inputs-before.json')
assert len(prior_ledger) == 476 and all(ledger[path] == pin for path, pin in prior_ledger.items())
new_names = sorted(set(ledger) - set(prior_ledger))
already_copied = {str(path) for path, rel, pin in frozen}
prior_references = []
for original in new_names:
    if original in already_copied:
        continue
    row = prior_map[original]
    assert row['originalSha256'] == ledger[original]
    stored = (PRIOR / row['storedPath']).read_bytes()
    raw = gzip.decompress(stored) if row['encoding'] == 'gzip-mtime-zero' else stored
    assert sha(raw) == ledger[original] and raw == Path(original).read_bytes()
    prior_references.append({'originalPath': original, 'originalSha256': ledger[original],
                             'losslessPriorLocation': '../' + PRIOR.name + '/' + row['storedPath'],
                             'encoding': row['encoding'], 'storedSha256': sha(stored)})
assert len(prior_references) == 10
externals = {'kind': 'Full516-input archive and exact prior-V10 aliases; prior large logs not duplicated',
             'fullRunDirectory': str(R), 'fullInputArchive': str(R / 'inputs'),
             'inputCount': 516, 'protectedPriorDeclaredInputs': 476,
             'all516ArchiveCopiesIndependentlyRehashed': True, 'copiedFrozenV11Files': 30,
             'priorV10Archive': {'relativePath': '../' + PRIOR.name + '/', 'copyManifestSha256': prior_pin},
             'priorAliases': prior_references,
             'savedAnalysisProvenance': {
                 'primaryProducer': 'Created and hashed before sole saved-only file execution, toolchunkc123f3, as recorded in the result note.',
                 'independentProducer': 'Retained before execution with its expected SHA256 supplied; source/input before-after hashes are retained in its provenance.',
                 'incidentalLocatorDisclosure': 'Independent receipt discloses one prior live-harness text locator read that was not an audit input or calculation.'},
             'reproductionLimit': 'Original absolute paths and remaining protected dependencies stay external.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')
manifest = {'kind': 'Lossless saved-byte curation of one bounded cold-Thuan/static-Minato first-approach pass',
            'noModelImportReplayForecastTestOrNewTrialByCurator': True,
            'copies': sorted(copies, key=lambda item: item['storedPath']),
            'savedChecks': {'actualRows': 181, 'preparationRows': 42, 'actualApproachAndTailRows': 139,
                            'actualStoppedTailRows': 42, 'violations': 0, 'firstFailure': None,
                            'finalReadiness': True, 'wholeFerryDone': False,
                            'all516ArchiveCopiesMatchBeforeAndAfter': True,
                            'rawConsoleReportMatchesParsedReport': True},
            'limits': ['PASS only for this bounded cold Thuan/static Minato L/R first approach plus42 stopped-tail rows.',
                       'No supported turn, gangway traversal, complete ferry lifecycle or all-caller/Town integration proof.',
                       'No unknown pre-cold-entry/global C2, anatomy/skin/visual acceptance or publication.']}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'fullArchiveHashesChecked': 516, 'priorLosslessAliases': len(prior_references),
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
