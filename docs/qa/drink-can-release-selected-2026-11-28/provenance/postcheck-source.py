"""Read/hash/classify completed normal native outputs only; never rerun generator."""
from pathlib import Path
import hashlib
import json
import struct

B = Path('/workspace/johansson-checks/can-release-key-bake-r1')
pre = json.loads((B / 'preflight.json').read_text())
town = Path(pre['town'])
root = Path('/workspace/nj22az.github.io/johansson-town')
control = Path(pre['closedControlRoot'])
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
motion = 'src/avatars/motions/drink-can.js'
verify = 'tests/drink-can.verify.json'
changed_sources = {}
for rel, expected in pre['expectedCandidateInputHashes'].items():
    actual = sha(town / rel)
    if actual != expected:
        assert rel == motion, rel
        changed_sources[rel] = {'before': expected, 'sha256': actual, 'bytes': (town / rel).stat().st_size}
assert set(changed_sources) == {motion}, changed_sources
# Verify is an independently pinned generator output, not a member of the
# 1,021 source-input inventory. Do not silently omit it or require that membership.
verify_after = sha(town / verify)
assert verify_after != pre['verifyInputSha256']
changed_sources[verify] = {'before': pre['verifyInputSha256'], 'sha256': verify_after, 'bytes': (town / verify).stat().st_size}
assert sha(town / 'tests/animation-principles.baseline.json') == pre['fixedBaselineSha256']
assert sha(B / 'dependencies/manifest.json') == pre['dependencyManifestSha256']
for rel, entry in json.loads((B / 'dependencies/manifest.json').read_text()).items():
    assert entry['kind'] == 'file' and sha(B / 'dependencies/node_modules' / rel) == entry['sha256'], rel
for rel, entry in pre['closedControlOutputs'].items():
    assert sha(control / rel) == entry['sha256'], ('closed control', rel)
for rel, expected in pre['liveOutputsBefore'].items():
    assert sha(root / rel) == expected, ('live', rel)
assert sha(root / 'tools/blender/drink-can.py') == '0dd9d2db7e933752c534a5ca42bde4c43ab58d57cf4121f3a574c3d55cb59da2'
outputs = {rel: {'sha256': sha(town / rel), 'bytes': (town / rel).stat().st_size} for rel in
           [motion, verify, 'output/drink-can-native/body.glb', 'output/drink-can-native/kit.json', 'output/drink-can-native/drink-can.blend']}


def glb(path):
    data = path.read_bytes()
    magic, version, total = struct.unpack_from('<4sII', data, 0)
    assert magic == b'glTF' and version == 2 and total == len(data)
    chunks = []
    i = 12
    while i < len(data):
        size, kind = struct.unpack_from('<II', data, i)
        i += 8
        chunks.append((kind, data[i:i+size]))
        i += size
    assert i == len(data)
    return json.loads(next(raw for kind, raw in chunks if kind == 0x4e4f534a)), [(kind, raw) for kind, raw in chunks if kind != 0x4e4f534a]


def differences(a, b, path='$'):
    if type(a) != type(b):
        return [{'path': path, 'control': a, 'candidate': b}]
    if isinstance(a, dict):
        if set(a) != set(b):
            return [{'path': path, 'controlKeys': list(a), 'candidateKeys': list(b)}]
        return [d for key in a for d in differences(a[key], b[key], path+'.'+key)]
    if isinstance(a, list):
        if len(a) != len(b):
            return [{'path': path, 'controlLength': len(a), 'candidateLength': len(b)}]
        return [d for i, (x, y) in enumerate(zip(a, b)) for d in differences(x, y, path+'['+str(i)+']')]
    return [] if a == b else [{'path': path, 'control': a, 'candidate': b}]


a, binary_a = glb(control / 'output/drink-can-native/body.glb')
c, binary_c = glb(town / 'output/drink-can-native/body.glb')
diff = differences(a, c)
accepted = {'$.materials[0].extras.garment.texture.image', '$.materials[0].extras.garment.texture.uuid'}
kit_same = (control / 'output/drink-can-native/kit.json').read_bytes() == (town / 'output/drink-can-native/kit.json').read_bytes()
classification = {'literalGlbBytesEqual': (control / 'output/drink-can-native/body.glb').read_bytes() == (town / 'output/drink-can-native/body.glb').read_bytes(),
                  'jsonDifferences': diff, 'nonJsonChunksEqual': binary_a == binary_c,
                  'nonJsonChunks': [{'type': kind, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()} for kind, data in binary_a],
                  'kitBytesEqual': kit_same,
                  'onlyPreviouslyClassifiedNonMotionUuidExtras': {d['path'] for d in diff} <= accepted and binary_a == binary_c and kit_same}
(B / 'glb-input-identity.json').write_text(json.dumps(classification, indent=2)+'\n')
report = {'status': 'NORMAL_CANDIDATE_EXIT0_POSTCHECK_STABLE_PENDING_NATIVE_REVIEW',
          'actualSession': 14702, 'exitCode': 0, 'candidateGeneratorSha256': sha(town / 'tools/blender/drink-can.py'),
          'expectedOnlyGeneratedSourceChanges': changed_sources, 'outputs': outputs,
          'allOtherDeclaredSourceInputsStable': True, 'dependenciesStable': True,
          'closedControlOutputsStable': True, 'liveOutputsGeneratorBaselineStable': True,
          'glbKitIdentity': classification, 'noTestsAuditOrRenderRun': True,
          'readerNote': 'Initial metadata reader incorrectly required verify membership in source-input loop; corrected separate verify-pin check, no generator/test rerun.'}
(B / 'completion.json').write_text(json.dumps(report, indent=2)+'\n')
print(json.dumps({'status': report['status'], 'outputs': outputs, 'glbKitIdentity': classification}, indent=2))
assert classification['onlyPreviouslyClassifiedNonMotionUuidExtras'], 'Fresh GLB/kit requires review before attribution'
