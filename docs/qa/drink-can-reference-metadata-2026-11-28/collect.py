"""Copy/hash/gzip saved metadata evidence only; no Town/checker/runtime execution."""
from pathlib import Path
from hashlib import sha256
import copy
import gzip
import json
import struct

BASE = Path('/workspace/johansson-checks/can-reference-metadata-bake-r2')
PROPOSAL = Path('/tmp/can-reference-fk-source-r2')
TOWN = Path('/workspace/nj22az.github.io/johansson-town')
DEST = TOWN / 'docs/qa/drink-can-reference-metadata-2026-11-28'
CHECK = BASE / 'metadata-postcheck-r2'

def digest(data):
    return sha256(data).hexdigest()

def info(path):
    path = Path(path)
    h, size = sha256(), 0
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024*1024), b''):
            h.update(block)
            size += len(block)
    return {'path': str(path), 'bytes': size, 'sha256': h.hexdigest()}

def load(path):
    return json.loads(Path(path).read_text())

if DEST.exists():
    raise RuntimeError('Fresh archive only; preserve prior curation')
completion = load(CHECK / 'completion.json')
assert completion['status'] == 'METADATA_NATIVE_IDENTITY_PASS_PENDING_RUNTIME_GATES'
assert len(completion['checks']) == 12537 and all(row['pass'] is True for row in completion['checks'])
assert completion['blocks'] == [] and completion['firstBlock'] is None
assert completion['allIdentityChecksPass'] and completion['inputsOutputsStableDuringPostcheck']

def verify_completion_pins():
    bad = []
    for path, expected in completion['pins'].items():
        if info(path) != expected:
            bad.append(path)
    assert not bad, bad
    return len(completion['pins'])

checked_pins = verify_completion_pins()
preflight = load(BASE / 'preflight.json')
new_town = Path(preflight['town'])
closed = Path(preflight['closedNativeRoot'])
selected = Path(preflight['closedSelectedBaseRoot'])
new_m_path = new_town / 'src/avatars/motions/drink-can.js'
old_m_path = closed / 'src/avatars/motions/drink-can.js'
new_m, old_m = new_m_path.read_bytes(), old_m_path.read_bytes()
assert digest(new_m) == '26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0'
assert digest(old_m) == 'ed4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c'
span = completion['motionIdentity']['projection']
lo, hi = span['removedByteStart'], span['removedByteEnd']
raw_metadata = (CHECK / 'referenceFK.raw.json').read_bytes()
assert new_m[lo:hi] == b',"referenceFK":' + raw_metadata
assert new_m[:lo] + new_m[hi:] == old_m == (CHECK / 'projected-motion.js').read_bytes()
metadata = json.loads(raw_metadata)
assert metadata == load(CHECK / 'metadata-inspection.json')['metadata']
authored = load(PROPOSAL / 'measurement/results/authored-rest.json')
kit_path = new_town / 'output/drink-can-native/kit.json'
kit = load(kit_path)
assert metadata['k'] == kit['measure']['k'] == authored['k']
assert metadata['lowerLip'] == kit['lip']['lower'] == authored['lowerLip']
for name, node in metadata['bones'].items():
    assert node['parent'] == authored['bones'][name]['parent']
    assert node['position'] == authored['bones'][name]['position']
assert metadata['provenance']['generatorSha256'] == 'a80e157e4bb8d770759446de8aa34e2e2163f02e9a0dcd12c7c77883c87a41a9'
assert metadata['provenance']['kitSha256'] == digest(kit_path.read_bytes()) == '15aec18341606dc939fffd5b55fea4f6273797a9401753cac0c444344cf09951'
new_verify = new_town / 'tests/drink-can.verify.json'
old_verify = closed / 'tests/drink-can.verify.json'
assert new_verify.read_bytes() == old_verify.read_bytes()
assert digest(new_verify.read_bytes()) == 'cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f'

def glb_parts(data):
    magic, version, length = struct.unpack_from('<4sII', data)
    assert magic == b'glTF' and version == 2 and length == len(data)
    at, parts = 12, []
    while at < len(data):
        size, kind = struct.unpack_from('<II', data, at)
        at += 8
        assert size % 4 == 0 and at + size <= len(data)
        parts.append((kind, data[at:at+size]))
        at += size
    assert at == len(data) and parts[0][0] == 0x4e4f534a
    return parts

old_glb_path = closed / 'output/drink-can-native/body.glb'
new_glb_path = new_town / 'output/drink-can-native/body.glb'
old_parts = glb_parts(old_glb_path.read_bytes())
new_parts = glb_parts(new_glb_path.read_bytes())
assert len(old_parts) == len(new_parts) == 2 and old_parts[1:] == new_parts[1:]
old_json_bytes, new_json_bytes = old_parts[0][1], new_parts[0][1]
old_json, new_json = json.loads(old_json_bytes), json.loads(new_json_bytes)
old_texture = old_json['materials'][0]['extras']['garment']['texture']
new_texture = new_json['materials'][0]['extras']['garment']['texture']
uuid_changes = []
projected_json = new_json_bytes
old_without, new_without = copy.deepcopy(old_json), copy.deepcopy(new_json)
for key in ['uuid', 'image']:
    old_value, new_value = old_texture[key], new_texture[key]
    assert old_value != new_value
    old_token, new_token = json.dumps(old_value).encode(), json.dumps(new_value).encode()
    assert old_json_bytes.count(old_token) == new_json_bytes.count(new_token) == 1
    projected_json = projected_json.replace(new_token, old_token)
    del old_without['materials'][0]['extras']['garment']['texture'][key]
    del new_without['materials'][0]['extras']['garment']['texture'][key]
    uuid_changes.append({'path': ['materials', 0, 'extras', 'garment', 'texture', key], 'before': old_value, 'after': new_value})
assert old_without == new_without and projected_json == old_json_bytes
assert len(new_parts[1][1]) == 12065420
assert digest(new_parts[1][1]) == 'eeda1f13b3d6a05cc28d68eb8669a40cfac29463fc3a1ada94f1850885cffecd'

first = load(BASE / 'logs/candidate-native.status.json')
second = load(BASE / 'logs/candidate-native-attempt2.status.json')
assert first['exit_code'] == 1 and second['exit_code'] == 0
assert first['argv'] == second['argv'] == completion['bakeStatus']['argv']
assert second == completion['bakeStatus']
assert first['logSha256'] == digest(Path(first['log']).read_bytes())
assert second['logSha256'] == digest(Path(second['log']).read_bytes())
assert first['inputPinsBefore']['allStable'] and first['nonOutputPinsAfter']['allStable']
assert second['inputPinsBefore']['allStable'] and second['nonOutputPinsAfter']['allStable']

peer = {'status': 'SAVED_DATA_IDENTITY_AUDIT_ONLY_NO_EXECUTION',
    'storedCheckerStatus': completion['status'], 'storedPassingChecks': len(completion['checks']),
    'independentlyRehashedCompletionPins': checked_pins,
    'newMotion': info(new_m_path), 'oldMotion': info(old_m_path),
    'independentWholeFileRemoval': {'span': [lo, hi], 'removedBytes': hi-lo,
        'exactAddedMemberBytes': True, 'wholeProjectedJSEqualsClosedSelected': True,
        'newMetadataEqualsRawInspectionAndActualAuthoredRest': True},
    'verifyByteExact': info(new_verify), 'kitByteExact': info(kit_path),
    'independentGLBIdentity': {'onlyTwoChangedJSONValues': uuid_changes,
        'allOtherJSONLiteralBytesExact': True, 'allNonJSONChunksExact': True,
        'binBytes': len(new_parts[1][1]), 'binSha256': digest(new_parts[1][1]),
        'old': info(old_glb_path), 'new': info(new_glb_path)},
    'rootReportedSessions': {'failedNativeLogger': 53391, 'correctedNativeLogger': 31679, 'postchecker': 74141},
    'sessionAttribution': 'Coordinator-reported tool sessions, cross-checked against saved process/status/completion files; curator did not observe or rerun those processes.',
    'limits': ['No checker, Town/runtime/normalizer import, actor replay, Blender read/bake, tests, audit, renderer or publication was performed by this curation.',
        'The first effective-child-cwd/PWD cause remains unproven; only its retained failure and corrected launch context are observed.',
        'Metadata-only identity is not source-FK, legacy, invalid-schema, contacts, full motion or visual acceptance.']}

copies = [
    ('protocol/ORIGINAL-PROTOCOL.md', BASE/'PROTOCOL.md', False),
    ('protocol/BASELINE-CHECKER-ADDENDUM.md', BASE/'BASELINE-CHECKER-ADDENDUM.md', False),
    ('protocol/LAUNCH-CONTEXT-ATTEMPT2.md', BASE/'LAUNCH-CONTEXT-ATTEMPT2.md', False),
    ('protocol/postchecker-baseline-r2b.diff', BASE/'postchecker-baseline-r2b.diff', False),
    ('protocol/launch-context-attempt2.diff', BASE/'launch-context-attempt2.diff', False),
    ('protocol/review-input-pins.json', BASE/'review-input-pins.json', False),
    ('protocol/review-input-pins-baseline-r2b.json', BASE/'review-input-pins-baseline-r2b.json', False),
    ('protocol/review-input-pins-launch-attempt2.json', BASE/'review-input-pins-launch-attempt2.json', False),
    ('first-attempt/logger.py', Path('/tmp/run-can-reference-metadata-export-r2.py'), False),
    ('first-attempt/native-status.json', BASE/'logs/candidate-native.status.json', False),
    ('first-attempt/native.txt', BASE/'logs/candidate-native.txt', False),
    ('first-attempt/closure.json', BASE/'first-native-failure-closure.json', False),
    ('corrected-export/logger.py', Path('/tmp/run-can-reference-metadata-export-r2-attempt2.py'), False),
    ('corrected-export/native-status.json', BASE/'logs/candidate-native-attempt2.status.json', False),
    ('corrected-export/native.txt', BASE/'logs/candidate-native-attempt2.txt', False),
    ('postcheck/checker-r2b.py', CHECK/'postcheck-source.py', False),
    ('postcheck/completion.json.gz', CHECK/'completion.json', True),
    ('postcheck/metadata-inspection.json', CHECK/'metadata-inspection.json', False),
    ('postcheck/referenceFK.raw.json', CHECK/'referenceFK.raw.json', False),
    ('generated/metadata-motion-26609cea.js.gz', new_m_path, True),
    ('generated/kit-15aec183.json.gz', kit_path, True),
    ('provenance/preflight.json.gz', BASE/'preflight.json', True),
    ('provenance/receipt-coverage.json', BASE/'receipt-coverage.json', False),
    ('provenance/dependency-manifest.json.gz', BASE/'dependencies/manifest.json', True),
    ('source/ORIGINAL-PREPARED-README.md', PROPOSAL/'README.md', False),
    ('source/source-pins-r2.json', PROPOSAL/'source-pins.json', False),
    ('source/generator-a80e157e.py.gz', PROPOSAL/'candidate/tools/blender/drink-can.py', True),
    ('source/runtime-fdca2d7f.js.gz', PROPOSAL/'candidate/src/avatars/drink-can.js', True),
    ('source/normalizer-89884868.js.gz', PROPOSAL/'candidate/src/avatars/motion.js', True),
    ('source/generator.diff', PROPOSAL/'generator.diff', False),
    ('source/runtime.diff', PROPOSAL/'runtime.diff', False),
    ('source/schema.diff', PROPOSAL/'schema.diff', False),
    ('rest-context/ORIGINAL-PROTOCOL.md', PROPOSAL/'measurement/PROTOCOL.md', False),
    ('rest-context/read-authored-rest.py', PROPOSAL/'measurement/read-authored-rest.py', False),
    ('rest-context/read-runtime-rest.mjs', PROPOSAL/'measurement/read-runtime-rest.mjs', False),
    ('rest-context/compare-rest.py', PROPOSAL/'measurement/compare-rest.py', False),
    ('rest-context/root-observed-closure.json', PROPOSAL/'measurement/root-observed-closure.json', False),
    ('rest-context/authored-rest.json.gz', PROPOSAL/'measurement/results/authored-rest.json', True),
    ('rest-context/runtime-rest.json.gz', PROPOSAL/'measurement/results/runtime-rest.json', True),
    ('rest-context/rest-comparison.json', PROPOSAL/'measurement/results/rest-comparison.json', False),
    ('collect.py', Path(__file__), False),
]
shared = [
    '../drink-can-release-selected-2026-11-28/native/selected-ed4f-drink-can.js.gz',
    '../drink-can-release-selected-2026-11-28/native/selected-cca730-drink-can.verify.json.gz',
    '../drink-can-terminal-owner-selected-2026-11-28/source/runtime-7936-drink-can.js.gz',
    '../drink-can-terminal-owner-selected-2026-11-28/provenance/selection.json',
]
external_paths = [old_glb_path, new_glb_path,
    closed/'output/drink-can-native/drink-can.blend', new_town/'output/drink-can-native/drink-can.blend',
    old_m_path, CHECK/'projected-motion.js', old_verify, Path('/tmp/can-reference-metadata-bake-postcheck-r2.py')]
for key in ['town', 'closedNativeRoot', 'closedSelectedBaseRoot']:
    external_paths.append(Path(preflight[key])/'tests/animation-principles.baseline.json')
before = {str(path): info(path) for _, path, _ in copies}
before.update({str(path): info(path) for path in external_paths})
DEST.mkdir(parents=True)
artifacts = []
for rel, source, compress in copies:
    raw = source.read_bytes()
    expected = before[str(source)]
    assert len(raw) == expected['bytes'] and digest(raw) == expected['sha256']
    stored = gzip.compress(raw, mtime=0) if compress else raw
    target = DEST/rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(stored)
    assert (gzip.decompress(stored) if compress else stored) == raw
    artifacts.append({'path': rel, 'encoding': 'gzip lossless mtime=0' if compress else 'exact copy',
        'storedBytes': len(stored), 'storedSha256': digest(stored),
        'original': {'source': str(source), 'bytes': len(raw), 'sha256': digest(raw)},
        'verifiedDecompressedOrCopiedBytesExact': True})

shared_records = []
for rel in shared:
    path = DEST/rel
    raw = path.read_bytes()
    decoded = gzip.decompress(raw) if rel.endswith('.gz') else raw
    shared_records.append({'path': rel, 'storedBytes': len(raw), 'storedSha256': digest(raw),
        'decodedBytes': len(decoded), 'decodedSha256': digest(decoded), 'verifiedStoredAndDecoded': True})
assert shared_records[0]['decodedSha256'] == digest(old_m)
assert shared_records[1]['decodedSha256'] == digest(new_verify.read_bytes())
assert shared_records[2]['decodedSha256'] == '7936aa292cf2d6238726947b58f49d9c4bd689f878bde612b72df42e81c5f308'
external = {'status': 'LARGE_NATIVE_FILES_RETAINED_EXTERNALLY_NOT_COPIED',
    'files': [before[str(path)] for path in external_paths],
    'limits': 'Hashes retain exact external bytes; no blend/GLB file was imported or rendered by this curation.'}
(DEST/'EXTERNALS.json').write_text(json.dumps(external, indent=2)+'\n')
(DEST/'peer-audit.json').write_text(json.dumps(peer, indent=2)+'\n')

readme = '''# Reference metadata export — native identity only

The corrected normal export writes **26609cea** with exactly one added `props.can.made.referenceFK` member. The saved postchecker passes **12,537 checks**, with zero blocks. An independent saved-data audit rehashed all **3,484** completion inputs/outputs, removed the recorded added-member bytes and recovered the entire selected **ed4f** JS file exactly. Every previous array, numeric lexeme, field order and comment remains unchanged. Whole verification is byte-exact **cca730**, and fresh kit bytes remain **15aec183**.

This is **metadata-only native identity**, not reference-FK activation or motion acceptance. Pending runtime/normalizer code was not executed by this curation. The normal exporter can initialize the new helper modules while its input ed4f lacks metadata; an inactive branch is not a legacy-equivalence test. Runtime sampling/invalid-data/contacts/actor/audit/visual/guard and publication gates remain separate.

## Preserve both launch outcomes

The first native attempt exited **1** before opening the generator: Blender could not open `/workspace/tools/blender/drink-can.py`. Its logger requested the Town cwd but launched from `/workspace`; it did not directly measure the effective child cwd. The inherited-PWD explanation remains an **unproven hypothesis**. Its exact logger, status, error and closure are under `first-attempt/`. Motion/verify remained ed4f/cca730 and no native output directory existed at that closure.

The separately reviewed correction required the logger's own measured cwd to be the prepared Town, used that same cwd for the child and synchronized its copied child PWD. Native argv and generator sources stayed unchanged; fresh attempt2 names retained the first failure. The corrected export exited **0** from the proper Office/Town layout. Root reports tool sessions **53391** (first attempt), **31679** (corrected export) and **74141** (postchecker); those session IDs are coordinator attribution, cross-checked against the saved process/status/completion files, not new curator observations.

The input preflight is **949e7e9a**, receipt coverage **7b80b06f** and executed checker **46eb25a0**. The source overlays are generator **a80e157e**, runtime **fdca2d7f** and normalizer **89884868**. Source/preparation documents retain their historical UNRUN/pending wording verbatim; the saved statuses and this README describe the later results. The original unexecuted checker remains external and pinned; the narrow baseline addendum pins the actual candidate, closed-native and selected-clone baselines to **47fd**.

## Exact native and rest scope

The new GLB differs at exactly the two predeclared garment texture UUID/image values. Independently replacing only those two unique string tokens restores the old JSON bytes; every other JSON byte and every non-JSON chunk is exact. The BIN is **12,065,420 bytes**, SHA256 **eeda1f13…ffecd**. Literal old/new GLB hashes differ and are retained in `EXTERNALS.json`. The large GLB and blend files stay outside the repository; the new blend is hash-pinned without a byte-identity or complete native-FCurve claim. No GLB/blend was loaded by this curation.

Generated metadata matches the separately measured actual authored rest origins, original physical kit lip and source k. The prior rest readout records nonzero authored-versus-runtime differences: hips offset **1.44640998e-7 m**, lower lip **2.78939385e-6 m**. These are not relabelled exact equality. Root/hips source-code defaults remain separate from current raw saved RNA rotation/channel/driver readouts; rest equality alone would not establish sampled-FK or pose equality.

`postcheck/completion.json.gz` preserves every original gate and pin, `generated/metadata-motion-26609cea.js.gz` preserves the exact new module, and `postcheck/referenceFK.raw.json` preserves the exact added value. The selected old motion and unchanged verify are verified sibling references rather than duplicate copies. The normal generator's printed native contact residuals are retained in its log; they are not runtime 2 mm contact acceptance.

## Curation and remaining work

`collect.py` only reads saved files, parses saved JSON/GLB data, hashes, copies and losslessly compresses bytes. It imports no Town module and invokes no checker, logger, Blender, Node, test, audit or renderer. All copied/gzip bytes were compared with their originals and all completion inputs were rehashed before and after curation. `manifest.json` maps exact copies and sibling references; `SHA256SUMS` covers the bundle. No generated asset, test, baseline, other brief or product source was edited, and nothing was committed, staged or published by the curator.

The selected **1f440/ed4f/7936** increment still has the previously retained can-principles failures. This metadata export removes none of them by itself. No full-motion, rendered, physical-device, full-guard or live acceptance follows from the native identity result.
'''
(DEST/'README.md').write_text(readme)
verify_completion_pins()
after = {path: info(path) for path in before}
assert before == after
for entry in artifacts:
    raw = (DEST/entry['path']).read_bytes()
    decoded = gzip.decompress(raw) if entry['encoding'].startswith('gzip') else raw
    assert digest(raw) == entry['storedSha256'] and digest(decoded) == entry['original']['sha256']
manifest = {'schema': 1, 'status': 'CURATED_METADATA_NATIVE_IDENTITY_NOT_RUNTIME_ACCEPTANCE',
    'rootReportedSessionAttribution': peer['rootReportedSessions'],
    'checkerStoredPassCount': 12537, 'independentlyRehashedCompletionPins': checked_pins,
    'selectedMotionSha256': digest(old_m), 'newMetadataMotionSha256': digest(new_m),
    'unchangedVerifySha256': digest(new_verify.read_bytes()),
    'artifacts': artifacts, 'sharedReferences': shared_records,
    'authoredEvidenceFiles': ['README.md', 'peer-audit.json', 'EXTERNALS.json'],
    'inputPinsBeforeAndAfter': before, 'allOriginalInputsStableThroughCuration': True,
    'historicalUnrunDocsPreservedVerbatim': True,
    'curationLimits': peer['limits']}
(DEST/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n')
files = sorted(path for path in DEST.rglob('*') if path.is_file())
(DEST/'SHA256SUMS').write_text(''.join(digest(path.read_bytes())+'  '+path.relative_to(DEST).as_posix()+'\n' for path in files))
files = sorted(path for path in DEST.rglob('*') if path.is_file())
print(json.dumps({'archive': str(DEST), 'files': len(files), 'bytes': sum(p.stat().st_size for p in files),
    'exactArtifacts': len(artifacts), 'sharedReferences': len(shared_records),
    'gzipArtifacts': sum(a['encoding'].startswith('gzip') for a in artifacts),
    'manifestSha256': digest((DEST/'manifest.json').read_bytes()),
    'status': 'COPY_HASH_GZIP_DATA_AUDIT_ONLY_NO_PRODUCT_EXECUTION'}))
