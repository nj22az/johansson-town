"""Collect the closed v08 failure from saved bytes only. Never imports Town code."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
S = Path('/workspace/johansson-onsen-clearance')
R = S / 'first-approach-v08-run-01'
sha = lambda data: hashlib.sha256(data).hexdigest()
read_json = lambda path: json.loads(path.read_bytes())
ledger = read_json(R / 'inputs-before.json')
integrity = read_json(R / 'integrity.json')
assert integrity['before'] == integrity['after'] == ledger
assert integrity['inputCount'] == len(ledger) == 361
assert integrity['protectedDeclaredInputs'] == 313
assert integrity['nodeExitCode'] == 1 and integrity['changed'] == []
archive_files = {str(p.relative_to(R / 'inputs')) for p in (R / 'inputs').rglob('*') if p.is_file()}
assert archive_files == {str(Path(p).relative_to('/workspace')) for p in ledger}
for path, pin in ledger.items():
    archived = R / 'inputs' / Path(path).relative_to('/workspace')
    assert sha(archived.read_bytes()) == pin, path

report = read_json(R / 'first-approach-report.json')
assert report['accepted'] is False
assert len(report['rows']) == report['preparationFramesRecorded'] == 42
assert report['violations'] == [] and report['preparationReadiness'] is True
assert report['approachRows'] == [] and report['admissionEvents'] == []
failure = report['rejectedOrPartialApproachAdmission']['failure']
assert failure['tick'] == 42 and failure['side'] == 'R'
assert failure['reason'] == 'first flight would require reach projection'
assert failure['distance'] == 0.44408207130383537
assert failure['guard'] == 0.4424096232588085

direct_pins = {
    'root-v08-tool-result.json': '0ee7dea840fcc357efc5df59d9a9bc1daa6f702dbab2328a284511820aefb9d9',
    'first-approach-v08-saved-audit.json': '4d284a3660f303b82640642a7853c5c03bf54734960646a61d0cc03646381130',
    'audit-first-approach-v08-saved.py': '35e2e1275e466d0215fd95cf8ce5fb46ca8a6b09d84a10b774f95bc90909c764',
    'first-approach-v08-SAVED-ONLY-independent-audit-01.json': 'dc8cc151759529707e1dc5a70b87c7eb9f2333e3af733e92062da505191982c6',
}
output_pins = {
    'first-approach-report.json': '8a101654ef55d317ebc7032a2d494335c02dd323c473510baaf0939e7bc55fbf',
    'first-approach.log': '8252f86c5eac963b7bb690db57bc366327a240656b431a9b275ef9287fbffb44',
    'inputs-before.json': '6fa5384b51ac033d78f1ebb739fe865a1dfa5b41523fa572c35ec986b17031e7',
    'integrity.json': '0478f20d1db8d614add3ed05ebe5d511bd01b8f23254cca7650099f25d643b60',
}
copies = []

def copy_bytes(source, destination, pin, archive=None):
    actual = archive if archive is not None else source
    raw = actual.read_bytes()
    assert sha(raw) == pin, str(actual)
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if destination.endswith('.gz') else raw
    if destination.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / destination
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing to replace differing evidence: ' + str(out)
    else:
        out.write_bytes(stored)
    copies.append({'storedPath': destination, 'originalPath': str(source),
                   'archivePath': str(archive) if archive else None,
                   'encoding': 'gzip-mtime-zero' if destination.endswith('.gz') else 'exact-copy',
                   'originalBytes': len(raw), 'originalSha256': pin,
                   'storedBytes': len(stored), 'storedSha256': sha(stored)})

def frozen(name, destination):
    source = S / name
    pin = ledger[str(source)]
    # A snapshot is read from the actual pre-run archive; also detect later live changes.
    assert sha(source.read_bytes()) == pin, 'Frozen external source changed: ' + name
    copy_bytes(source, destination, pin, R / 'inputs' / source.relative_to('/workspace'))

for name, pin in output_pins.items():
    copy_bytes(R / name, 'evidence/' + name + '.gz', pin)
copy_bytes(S / 'root-v08-tool-result.json', 'evidence/root-v08-tool-result.json', direct_pins['root-v08-tool-result.json'])
for name in ['first-approach-v08-saved-audit.json', 'audit-first-approach-v08-saved.py',
             'first-approach-v08-SAVED-ONLY-independent-audit-01.json']:
    copy_bytes(S / name, 'analysis/' + name, direct_pins[name])

protocol_names = ['FIRST-APPROACH-V08-PROTOCOL.md', 'probe-stationary-to-first-approach-v08.mjs',
                  'run-first-approach-v08.py', 'freeze-first-approach-v08.py',
                  'first-approach-v08-final-pins.json', 'first-approach-v08-graph.json',
                  'first-approach-v08-guard-audit.json', 'first-approach-v08-source-provenance.json',
                  'first-approach-v08-static-import-coverage.json']
for name in protocol_names:
    frozen(name, 'protocol/' + name + ('.gz' if name.endswith('-graph.json') else ''))

core_pins = read_json(S / 'first-approach-v08-core-pins.json')
for name in core_pins:
    frozen(name, 'source/' + name + ('.gz' if name.endswith('.patch') else ''))
frozen('first-approach-v08-core-pins.json', 'source/first-approach-v08-core-pins.json')
for name in ['pins.json', 'provenance.json', 'core.patch']:
    frozen('first-approach-v08-core-checkpoint-01/' + name,
           'source/checkpoint-01/' + name + ('.gz' if name.endswith('.patch') else ''))
for name in ['pins.json', 'syntax-only.json', 'delta-from-checkpoint-01.patch',
             'surface-first-approach-v08-runtime.mjs']:
    frozen('first-approach-v08-core-checkpoint-02/' + name,
           'source/checkpoint-02/' + name + ('.gz' if name.endswith(('.patch', '.mjs')) else ''))

manifest = {
    'kind': 'Saved-byte curation of one rejected first shore approach v08 take',
    'noModelImportReplayOrNewTrial': True,
    'externalRunDirectory': str(R),
    'fullArchivedInputDirectory': str(R / 'inputs'),
    'archiveFilesIndependentlyRehashed': 361,
    'protectedPriorDeclaredInputs': 313,
    'originalFrozenSourcesUnchanged': True,
    'actualPreparationRows': 42,
    'actualMovingRows': 0,
    'originalNodeExitCode': 1,
    'copies': sorted(copies, key=lambda x: x['storedPath']),
    'scopeLimits': ['No moving frame was executed or consume acknowledged.',
                    'The stored tick42 reach refusal is a predicted initial-admission failure.',
                    'No C2, anatomy, visual, gangway, Town caller integration or whole-ferry acceptance.',
                    'Not a standalone reproduction package: absolute paths and remaining external dependencies are preserved.'],
}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(p for p in B.rglob('*') if p.is_file() and p.name != 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(p.read_bytes()) + '  ' + str(p.relative_to(B)) + '\n' for p in paths))
for record in copies:
    payload = (B / record['storedPath']).read_bytes()
    raw = gzip.decompress(payload) if record['encoding'] == 'gzip-mtime-zero' else payload
    assert sha(raw) == record['originalSha256']
print(json.dumps({'storedFiles': len(paths) + 1, 'originalCopies': len(copies),
                  'totalStoredBytes': sum(p.stat().st_size for p in B.rglob('*') if p.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes()),
                  'allOriginalCopiesAnd361ArchiveHashesMatch': True}))
