"""Curate a closed v10 failure using saved bytes only. No model import or replay."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/workspace/johansson-onsen-clearance')
R = S / 'first-approach-v10-run-01'
PRIOR = B.parent / 'ferry-first-approach-data-copy-2026-11-28'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())

# Exact saved-analysis artifacts frozen after the sole take. Retaining the
# original inline producer body does not execute it as a standalone source.
analysis_pins = {
    'FIRST-APPROACH-V10-K36-SAVED-RESULT.md': 'bf8cbc13a879ec4cb694a4f1f2e6c9522e12a0f08b946a3b13a9408a74543a8e',
    'first-approach-v10-k36-saved-comparison.json': '50a454bd216bb579ce7298bbe4e2dd6f18e57dee22bc18d3dfed09ef1bf98e02',
    'first-approach-v10-SAVED-ONLY-independent-audit-01.json': 'f038f9030663b0c675080f6d01bd9f002c93052d5a6e2ebb12a0b7da16d1be6c',
    'produce-first-approach-v10-k36-saved-comparison.py': 'de827e615405f4eaecdbab571c2c8e70debd1eb68f636d56b4a568ac384effc1',
    'V10-K36-COMPARISON-PRODUCER-PROVENANCE.md': 'd102920dfa5625d3d544a1f2aeea259b45eb5928c6f2355f30b7946a92118adc',
}
assert all(len(pin) == 64 for pin in analysis_pins.values()), 'Saved analysis is not frozen yet'

ledger = load(R / 'inputs-before.json')
integrity = load(R / 'integrity.json')
assert integrity['before'] == integrity['after'] == ledger
assert integrity['inputCount'] == len(ledger) == 476
assert integrity['protectedDeclaredInputs'] == 434
assert integrity['nodeExitCode'] == 1 and integrity['changed'] == []
archive_set = {str(path.relative_to(R / 'inputs')) for path in (R / 'inputs').rglob('*') if path.is_file()}
assert archive_set == {str(Path(original).relative_to('/workspace')) for original in ledger}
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
    'first-approach-report.json': 'adab12f117621c5debde92966143167e0ef0dbd7a7525a32158b8682e4c78240',
    'first-approach.log': '72040e904626feca706d00c2ac53e0e58ef2cc539855ba2cebd1ecbd46c3aec1',
    'inputs-before.json': 'ab609c81c052fbc27e259b27755ca819582a9fc1afc4d8d838b8257d781ea1f3',
    'integrity.json': 'acbf4674588b6210bf9b5579c47fccd1ccca5cca727a3796ca377b49fdb8df47',
}
for name, pin in output_pins.items():
    copy(R / name, 'evidence/' + name + '.gz', pin)
copy(S / 'root-v10-tool-result.json', 'evidence/root-v10-tool-result.json',
     'c494afa9bacd6b2a5c1ca4dae3d412c4540e7bb3d94945a05455ab6b92f6f184')
for name, pin in analysis_pins.items():
    copy(S / name, 'analysis/' + name, pin)

frozen = []
for original, pin in ledger.items():
    path = Path(original)
    if path.is_relative_to(S):
        rel = path.relative_to(S)
        if 'v10' in str(rel).lower() or 'plain-copy' in str(rel).lower():
            frozen.append((path, rel, pin))
assert len(frozen) == 36
for path, rel, pin in sorted(frozen):
    assert sha(path.read_bytes()) == pin, 'Frozen source changed: ' + str(path)
    compress = path.suffix == '.patch' or path.name.endswith('-graph.json') or path.name == 'source-provenance-and-links.json'
    compress = compress or ('checkpoint' in str(rel) and path.suffix == '.mjs')
    copy(path, 'frozen/' + str(rel) + ('.gz' if compress else ''), pin,
         R / 'inputs' / path.relative_to('/workspace'))

report = load(R / 'first-approach-report.json')
assert report['accepted'] is False and report['framesRecorded'] == len(report['rows']) == 78
assert report['framesRequested'] == report['expectedFrames'] == 181
assert report['preparationFramesRecorded'] == 42 and report['preparationReadiness'] is True
assert len(report['approachRows']) == 35
assert [row['tick'] for row in report['approachRows']] == list(range(1, 36))
assert report['violations'] == []
assert report['firstFailure']['category'] == 'approach update exception'
assert report['firstFailure']['frame'] == 77
assert report['firstFailure']['message'] == 'Actual contacts/native history refused frozen body action'
assert report['rows'][-1]['tick'] == 36 and 'partial/current caches' in report['rows'][-1]['stage']
assert report['stoppedTail'] == 0 and report['wholeFerryDone'] is False
assert report['approachCompleteReadyForNextAction'] is False
raw_console = (R / 'first-approach.log').read_text()
parsed, _ = json.JSONDecoder().raw_decode(raw_console)
assert parsed == report
pure = load(S / 'root-v10-pure-tool-result.json')
pure_results = pure['actualToolResults']
assert pure_results[-1]['exit_code'] == 0
pure_payload = json.loads(pure_results[-1]['output'])
assert pure_payload['accepted'] is True and pure_payload['caseCount'] == 8
assert pure_payload['getterCalls'] == 0 and pure_payload['motionAcceptance'] is False
audit = load(S / 'first-approach-v10-SAVED-ONLY-independent-audit-01.json')
assert audit['executionScope']['completedPreparationRows'] == 42
assert audit['executionScope']['completedMovingGuardRows'] == 35
assert audit['executionScope']['partialActualUpdateSnapshots'] == 1
assert audit['zeroWitnessEvidence']['completedRows'] == 77
assert audit['zeroWitnessEvidence']['actualReferenceStoredForecastZeroPathBitsEqualEveryCompletedRow'] is True
comparison = load(S / 'first-approach-v10-k36-saved-comparison.json')
assert comparison['actualScope']['partialTick'] == 36
assert comparison['distanceExcessM'] == 7.950307079340746e-13
assert comparison['exactJSONComparisons']['actualKZeroBitPathCount'] == 44
assert comparison['exactJSONComparisons']['actualKZeroBitPathsEqualUncommitted'] is True

prior_pin = 'c4d9917aa23ab5ef390a2a7a6bf3354c357485cc87c268700bded75dba8e6dd2'
assert sha((PRIOR / 'copy-manifest.json').read_bytes()) == prior_pin
prior_manifest = load(PRIOR / 'copy-manifest.json')
prior_map = {row['originalPath']: row for row in prior_manifest['copies']}
prior_ledger = load(S / 'first-approach-v09-run-01/inputs-before.json')
assert len(prior_ledger) == 434 and all(ledger[path] == pin for path, pin in prior_ledger.items())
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
assert len(prior_references) == 6
externals = {'kind': 'Full476-input archive and exact prior-V09 aliases; no prior raw data duplicated',
             'fullRunDirectory': str(R), 'fullInputArchive': str(R / 'inputs'),
             'fullInputCount': 476, 'protectedPriorInputs': 434,
             'all476ArchiveCopiesIndependentlyRehashed': True,
             'copiedFrozenV10Files': 36,
             'priorV09Archive': {'relativePath': '../' + PRIOR.name + '/', 'copyManifestSha256': prior_pin},
             'priorAliases': prior_references,
             'analysisProducerProvenance': {
                 'comparisonOriginalExecution': 'Inline Python in toolchunk78440b; retained source file was written later and not executed standalone.',
                 'independentAuditProducer': 'No separate original producer file was supplied; retained JSON is a saved-only receipt.'},
             'reproductionLimit': 'Absolute paths and remaining protected source/vendor dependencies stay external.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')
manifest = {'kind': 'Lossless saved-byte curation of ONE failed v10 first-approach handoff take',
            'noModelImportReplayForecastPureTestOrNewTrialByCurator': True,
            'copies': sorted(copies, key=lambda item: item['storedPath']),
            'savedChecks': {'preparationRows': 42, 'completeMovingRows': 35, 'partialExceptionRows': 1,
                            'recordedRows': 78, 'intendedRows': 181, 'harnessViolations': 0,
                            'failedUpdateGlobalFrame': 77, 'failedMovingTick': 36,
                            'all476ArchiveCopiesMatchBeforeAndAfter': True,
                            'rawConsoleReportMatchesParsedReport': True,
                            'pureCopierCasesRecorded': 8, 'pureGetterCallsRecorded': 0,
                            'pureReceiptMotionAcceptance': False},
            'limits': ['Exit1 is a failure even though no harness violation was recorded.',
                       'Moving tick36 is an update-exception snapshot, not a completed guarded frame.',
                       'Partial/current caches and mutations are retained; no automatic rollback or safe-abort proof.',
                       'No successful K handoff/R-history confirmation, N terminal, stopped tail or full ferry acceptance.']}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'fullArchiveHashesChecked': 476, 'priorLosslessAliases': len(prior_references),
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
