"""UNRUN read/hash/JSON output identity gate. Never imports or executes Town code.

Required bake-status JSON: {exit_code,cwd,argv,environment}, with actual resolved
PATH and relevant inherited/explicit environment retained. Output is fresh-only.
"""
import argparse
import copy
import hashlib
import json
import math
import os
import shlex
import shutil
import struct
import sys
import traceback
from pathlib import Path

BASE = Path('/workspace/johansson-checks/can-reference-metadata-bake-r2')
PREFLIGHT_SHA = '949e7e9a3a571c030fd7fdace9f37ee5a88dd0577f6caf7d1111fbbdc3374e3c'
COVERAGE_SHA = '7b80b06f3f61a955b689f23d7c05f5d8dec7af747f00687924771875239226f9'
MOTION = 'src/avatars/motions/drink-can.js'
VERIFY = 'tests/drink-can.verify.json'
OLD_M_SHA = 'ed4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c'
VERIFY_SHA = 'cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f'
KIT_SHA = '15aec18341606dc939fffd5b55fea4f6273797a9401753cac0c444344cf09951'
BASELINE_SHA = '47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96'
META_PATH = ('props', 'can', 'made', 'referenceFK')
PARENTS = {'root': None, 'hips': 'root', 'spine': 'hips', 'chest': 'spine',
           'neck': 'chest', 'head': 'neck', 'shoulderR': 'chest', 'elbowR': 'shoulderR',
           'handR': 'elbowR', 'shoulderL': 'chest', 'elbowL': 'shoulderL', 'handL': 'elbowL'}
UUID_PATHS = [('materials', 0, 'extras', 'garment', 'texture', 'uuid'),
              ('materials', 0, 'extras', 'garment', 'texture', 'image')]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def file_info(path):
    path = Path(path)
    h, size = hashlib.sha256(), 0
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1048576), b''):
            h.update(block)
            size += len(block)
    return {'path': str(path), 'bytes': size, 'sha256': h.hexdigest()}


class JSONSpans:
    """Strict string-aware BYTE parser; retain number lexemes and member spans.

    No brace regex, float reserialization, JS eval or candidate imports. Duplicate
    decoded keys reject, including escaped aliases of referenceFK.
    """
    def __init__(self, data, offset=0):
        self.data, self.i, self.nodes = data, offset, {}

    def ws(self):
        while self.i < len(self.data) and self.data[self.i] in b' \t\r\n':
            self.i += 1

    def string(self):
        start = self.i
        if self.data[self.i] != 34:
            raise ValueError('Expected JSON string at byte '+str(self.i))
        self.i += 1
        while self.i < len(self.data):
            c = self.data[self.i]
            if c == 34:
                self.i += 1
                return json.loads(self.data[start:self.i].decode('utf-8')), start, self.i
            if c == 92:
                self.i += 2  # JSON decoder validates escaped character/Unicode syntax.
            elif c < 32:
                raise ValueError('Unescaped JSON control character')
            else:
                self.i += 1
        raise ValueError('Unterminated JSON string')

    def value(self, path=()):
        self.ws()
        start = self.i
        if self.i >= len(self.data):
            raise ValueError('Missing JSON value')
        c, members = self.data[self.i], None
        if c == 123:
            self.i += 1
            value, members, previous_comma = {}, [], None
            self.ws()
            if self.i < len(self.data) and self.data[self.i] != 125:
                while True:
                    self.ws()
                    key, key_start, _ = self.string()
                    if key in value:
                        raise ValueError('Duplicate decoded JSON key at '+repr(path+(key,)))
                    self.ws()
                    if self.data[self.i:self.i+1] != b':':
                        raise ValueError('Missing JSON colon')
                    self.i += 1
                    child = self.value(path+(key,))
                    value[key] = child['value']
                    member = {'key': key, 'start': key_start, 'end': child['end'],
                              'previousComma': previous_comma, 'followingComma': None}
                    members.append(member)
                    self.ws()
                    if self.data[self.i:self.i+1] == b',':
                        member['followingComma'] = self.i
                        previous_comma = self.i
                        self.i += 1
                        continue
                    break
            if self.data[self.i:self.i+1] != b'}':
                raise ValueError('Missing JSON object close')
            self.i += 1
        elif c == 91:
            self.i += 1
            value = []
            self.ws()
            if self.data[self.i:self.i+1] != b']':
                while True:
                    value.append(self.value(path+(len(value),))['value'])
                    self.ws()
                    if self.data[self.i:self.i+1] == b',':
                        self.i += 1
                        continue
                    break
            if self.data[self.i:self.i+1] != b']':
                raise ValueError('Missing JSON array close')
            self.i += 1
        elif c == 34:
            value, _, _ = self.string()
        elif c in b'-0123456789':
            if c == 45:
                self.i += 1
            if self.data[self.i:self.i+1] == b'0':
                self.i += 1
            elif self.i < len(self.data) and 49 <= self.data[self.i] <= 57:
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
            else:
                raise ValueError('Invalid JSON integer')
            if self.data[self.i:self.i+1] == b'.':
                self.i += 1
                digits = self.i
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
                if self.i == digits:
                    raise ValueError('Invalid JSON fraction')
            if self.data[self.i:self.i+1] in (b'e', b'E'):
                self.i += 1
                if self.data[self.i:self.i+1] in (b'+', b'-'):
                    self.i += 1
                digits = self.i
                while self.i < len(self.data) and 48 <= self.data[self.i] <= 57:
                    self.i += 1
                if self.i == digits:
                    raise ValueError('Invalid JSON exponent')
            value = json.loads(self.data[start:self.i].decode('ascii'))
            if isinstance(value, float) and not math.isfinite(value):
                raise ValueError('Non-finite JSON number')
        else:
            for token, result in [(b'true', True), (b'false', False), (b'null', None)]:
                if self.data[self.i:self.i+len(token)] == token:
                    self.i += len(token)
                    value = result
                    break
            else:
                raise ValueError('Invalid JSON value at byte '+str(self.i))
        node = {'start': start, 'end': self.i, 'value': value, 'members': members}
        self.nodes[path] = node
        return node


def parse_json(data):
    p = JSONSpans(data)
    node = p.value()
    p.ws()
    if p.i != len(data):
        raise ValueError('Trailing JSON content')
    return node['value'], p


def parse_motion(data):
    starts, at = [], 0
    for line in data.splitlines(keepends=True):
        if line.startswith(b'export default '):
            starts.append(at+len(b'export default '))
        at += len(line)
    if len(starts) != 1:
        raise ValueError('Expected exactly one generated export-default line')
    p = JSONSpans(data, starts[0])
    node = p.value()
    if data[p.i:] != b';\n':
        raise ValueError('Unexpected generated motion suffix')
    return node['value'], p


def remove_member(data, parser, path):
    parent = parser.nodes[path[:-1]]
    matches = [m for m in parent['members'] if m['key'] == path[-1]]
    if len(matches) != 1:
        raise ValueError('Expected exactly one metadata member')
    m = matches[0]
    if m['previousComma'] is not None:
        lo, hi = m['previousComma'], m['end']
    elif m['followingComma'] is not None:
        lo, hi = m['start'], m['followingComma']+1
    else:
        lo, hi = m['start'], m['end']
    return data[:lo]+data[hi:], {'removedByteStart': lo, 'removedByteEnd': hi,
                               'member': m, 'removedSha256': sha(data[lo:hi])}


def differences(a, b, path=(), out=None, limit=100):
    out = [] if out is None else out
    if len(out) >= limit:
        return out
    if type(a) is not type(b):
        out.append({'path': list(path), 'beforeType': type(a).__name__, 'afterType': type(b).__name__})
    elif isinstance(a, dict):
        if list(a) != list(b):
            out.append({'path': list(path), 'beforeKeys': list(a), 'afterKeys': list(b)})
        for key in a.keys() & b.keys():
            differences(a[key], b[key], path+(key,), out, limit)
    elif isinstance(a, list):
        if len(a) != len(b):
            out.append({'path': list(path), 'beforeLength': len(a), 'afterLength': len(b)})
        for i, (x, y) in enumerate(zip(a, b)):
            differences(x, y, path+(i,), out, limit)
    elif a != b:
        out.append({'path': list(path), 'before': a, 'after': b})
    return out


def glb_parts(data):
    if len(data) < 12:
        raise ValueError('Truncated GLB')
    magic, version, length = struct.unpack_from('<4sII', data)
    if magic != b'glTF' or version != 2 or length != len(data):
        raise ValueError('Invalid GLB header')
    parts, at = [], 12
    while at < len(data):
        if at+8 > len(data):
            raise ValueError('Truncated GLB chunk header')
        size, kind = struct.unpack_from('<II', data, at)
        at += 8
        if size % 4 or at+size > len(data):
            raise ValueError('Invalid GLB chunk length')
        parts.append((kind, data[at:at+size]))
        at += size
    if not parts or parts[0][0] != 0x4E4F534A or sum(kind == 0x4E4F534A for kind, _ in parts) != 1:
        raise ValueError('GLB requires exactly one first JSON chunk')
    return parts


def finite_number(v):
    return type(v) in (int, float) and math.isfinite(v)


def vector(v, n):
    return isinstance(v, list) and len(v) == n and all(finite_number(x) for x in v)


def uuid_text(value):
    if not isinstance(value, str):
        return False
    pieces = value.split('-')
    return list(map(len, pieces)) == [8, 4, 4, 4, 12] and all(c in '0123456789abcdef' for c in ''.join(pieces))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--bake-status', type=Path, required=True)
    ap.add_argument('--out', type=Path, default=BASE / 'metadata-postcheck-r2')
    args = ap.parse_args()
    out = args.out.resolve()
    if out.exists():
        raise RuntimeError('Fresh completion directory required; preserve prior output')
    script_bytes = Path(__file__).read_bytes()
    out.mkdir(parents=True)
    pins, checks, blocks = {}, [], []
    report = {'status': 'BLOCKED_INCOMPLETE_METADATA_IDENTITY', 'checks': checks, 'blocks': blocks,
              'noTownImportOrGeneratorNodeBlenderTestInvocation': True}

    def check(name, ok, detail=None):
        row = {'name': name, 'pass': bool(ok)}
        if detail is not None:
            row['detail'] = detail
        checks.append(row)
        if not ok:
            blocks.append(row)
        return bool(ok)

    def pin(path, expected=None, expected_bytes=None):
        path = Path(path)
        current = file_info(path)
        old = pins.get(str(path))
        if old is None:
            pins[str(path)] = current
        else:
            check('repeat input unchanged '+str(path), old == current)
        if expected is not None:
            check('exact hash '+str(path), current['sha256'] == expected,
                  None if current['sha256'] == expected else {'expected': expected, 'actual': current['sha256']})
        if expected_bytes is not None:
            check('exact bytes '+str(path), current['bytes'] == expected_bytes)
        return current

    def load(path, expected=None):
        before = pin(path, expected)
        data = Path(path).read_bytes()
        if not check('parsed bytes bound to pinned file '+str(path), sha(data) == before['sha256'] and len(data) == before['bytes']):
            raise ValueError('File changed between pin and JSON read: '+str(path))
        return parse_json(data)[0]

    try:
        pin(Path(__file__), sha(script_bytes))
        pf = load(BASE / 'preflight.json', PREFLIGHT_SHA)
        coverage = load(BASE / 'receipt-coverage.json', COVERAGE_SHA)
        town, closed, selected = (Path(pf[k]) for k in ['town', 'closedNativeRoot', 'closedSelectedBaseRoot'])
        # Pin the actual three baseline files, separately from preflight's claimed hash.
        for baseline_root in [town, closed, selected]:
            pin(baseline_root / 'tests/animation-principles.baseline.json', BASELINE_SHA)
        check('coverage binds exact preflight', coverage['preflightSha256'] == PREFLIGHT_SHA)
        check('fixed baseline unchanged', pf['fixedBaselineSha256'] == BASELINE_SHA)
        check('setup declares1022 source/verify records', pf['sourceAndVerifyRecords'] == len(pf['expectedSourceHashes']) == 1022)
        check('expected sole motion field', pf['expectedOnlyMNewField'] == 'props.can.made.referenceFK; every pre-existing field/array/contact/cue/event/key/verify must stay exact')
        for rel, expected in pf['expectedSourceHashes'].items():
            if rel != MOTION:
                pin(town / rel, expected)
        for rel, expected in pf['closedSelectedOriginalHashes'].items():
            pin(selected / rel, expected)
        for rel, row in pf['closedNativeOutputs'].items():
            pin(closed / rel, row['sha256'], row['bytes'])
        for expected_map in [pf['protectedInputHashes'], pf['executablePins'], coverage['additionalProtectedInputs']]:
            for path, expected in expected_map.items():
                pin(path, expected)  # Never overwrite a conflicting expected pin.
        check('checker node PATH resolves to exact pinned executable',
              shutil.which('node') is not None and Path(shutil.which('node')).resolve() == Path(pf['nodePathResolution']).resolve())
        receipt = load(coverage['receipt'], coverage['receiptSha256'])
        original = receipt['evidence']['declared_inputs']
        check('exact original1021 receipt coverage', len(original) == coverage['originalDeclaredFiles'] == 1021)
        snapshot = Path(coverage['originalSnapshotRoot'])
        overlay_paths = {'tools/blender/drink-can.py', 'src/avatars/drink-can.js', 'src/avatars/motion.js', MOTION}
        check('only four named original-source overlays', set(coverage['overlays']) == overlay_paths)
        check('verify is explicit sole inventory extra', set(pf['expectedSourceHashes']) == set(original) | {VERIFY} and VERIFY not in original)
        for rel, row in original.items():
            check('receipt source exists '+rel, row['exists'] is True)
            pin(snapshot / rel, row['sha256'], row['bytes'])
            want = coverage['overlays'][rel]['candidateInputSha256'] if rel in overlay_paths else row['sha256']
            check('input overlay map '+rel, pf['expectedSourceHashes'][rel] == want)
            if rel in overlay_paths:
                check('overlay original receipt hash '+rel, coverage['overlays'][rel]['originalReceiptSha256'] == row['sha256'])
        dep_manifest_path = BASE / 'dependencies/manifest.json'
        deps = load(dep_manifest_path, pf['dependencyManifestSha256'])
        dep_root = BASE / 'dependencies/node_modules'
        check('exact168 dependencies', len(deps) == pf['dependencyRecords'] == 168)
        check('Town node_modules exact owned symlink', (town / 'node_modules').is_symlink() and
              (town / 'node_modules').resolve() == dep_root.resolve())
        for rel, row in deps.items():
            path = dep_root / rel
            check('dependency kind '+rel, row['kind'] == 'file' and path.is_file() and not path.is_symlink())
            pin(path, row['sha256'], row['bytes'])
        status = load(args.bake_status)
        tokens = shlex.split(pf['futureNormalCommand'])
        explicit, argv = {}, list(tokens)
        while argv and '=' in argv[0] and not argv[0].startswith('/'):
            key, value = argv.pop(0).split('=', 1)
            explicit[key] = value
        check('actual normal bake exit0', status['exit_code'] == 0)
        check('actual normal argv/cwd', status['argv'] == argv and Path(status['cwd']).resolve() == town.resolve())
        env = status['environment']
        check('explicit future environment', explicit == coverage['explicitFutureEnvironment'] and all(env.get(k) == v for k, v in explicit.items()))
        check('retained relevant inherited environment', all(k in env and env[k] == v for k, v in coverage['relevantInheritedEnvironment'].items()))
        bake_node = shutil.which('node', path=env.get('PATH', ''))
        check('actual bake PATH node binding', 'PATH' in env and bake_node is not None and Path(bake_node).resolve() == Path(pf['nodePathResolution']).resolve())
        report['bakeStatus'] = status
        report['integrityCounts'] = {'candidateSourceAndVerify': len(pf['expectedSourceHashes']),
            'candidatePinnedExceptGeneratedM': len(pf['expectedSourceHashes'])-1,
            'closedSelected': len(pf['closedSelectedOriginalHashes']), 'protected': len(pf['protectedInputHashes']),
            'originalSnapshot': len(original), 'dependencies': len(deps)}
        if blocks:
            raise ValueError('Input/command integrity blocked; do not interpret untrusted output as acceptance')

        new_m_path, old_m_path = town / MOTION, closed / MOTION
        pin(old_m_path, OLD_M_SHA)
        pin(town / VERIFY, VERIFY_SHA)
        pin(closed / VERIFY, VERIFY_SHA)
        new_m_pin = pin(new_m_path)
        new_m_bytes, old_m_bytes = new_m_path.read_bytes(), old_m_path.read_bytes()
        check('candidate M parsed byte binding', sha(new_m_bytes) == new_m_pin['sha256'])
        check('closed M parsed byte binding', sha(old_m_bytes) == OLD_M_SHA)
        old_m, old_parser = parse_motion(old_m_bytes)
        new_m, new_parser = parse_motion(new_m_bytes)
        check('old selected motion contains no reference metadata', META_PATH not in old_parser.nodes)
        if META_PATH not in new_parser.nodes:
            raise ValueError('Generated motion is missing the sole required new referenceFK member')
        meta_node, meta = new_parser.nodes[META_PATH], new_parser.nodes[META_PATH]['value']
        projected, span = remove_member(new_m_bytes, new_parser, META_PATH)
        pruned = copy.deepcopy(new_m)
        del pruned['props']['can']['made']['referenceFK']
        old_diffs = differences(old_m, pruned)
        check('complete old M structural identity', not old_diffs, old_diffs)
        check('entire old JS bytes after sole-member projection', projected == old_m_bytes,
              {'projectedSha256': sha(projected), 'oldSha256': sha(old_m_bytes), **span})
        (out / 'projected-motion.js').write_bytes(projected)
        (out / 'referenceFK.raw.json').write_bytes(new_m_bytes[meta_node['start']:meta_node['end']])
        report['motionIdentity'] = {'onlyAllowedPath': list(META_PATH), 'projection': span,
            'oldFieldDifferencesFirst100': old_diffs, 'newMotion': file_info(new_m_path),
            'projectedSha256': sha(projected), 'closedMotionSha256': OLD_M_SHA,
            'verifyWholeFileSha256Required': VERIFY_SHA}

        exact_keys = lambda value, keys: isinstance(value, dict) and set(value) == set(keys)
        valid_meta = exact_keys(meta, ['version', 'frame', 'units', 'k', 'bones', 'lowerLip', 'provenance'])
        check('metadata exact top-level schema', valid_meta)
        if not valid_meta:
            raise ValueError('Malformed new metadata object')
        check('metadata version/frame/units', type(meta['version']) is int and meta['version'] == 1 and
              meta['frame'] == 'johansson-game-y-up-z-forward' and meta['units'] == 'metres')
        check('metadata source k finite positive reciprocal', finite_number(meta['k']) and meta['k'] > 0 and math.isfinite(1/meta['k']))
        check('metadata lower lip finite', vector(meta['lowerLip'], 3))
        check('metadata complete exact source graph', exact_keys(meta['bones'], PARENTS))
        authored_path = Path(pf['sourceProposalRoot']) / 'measurement/results/authored-rest.json'
        authored = load(authored_path)
        kit_path = town / 'output/drink-can-native/kit.json'
        kit = load(kit_path, KIT_SHA)
        check('metadata source k matches actual pinned kit', meta['k'] == kit['measure']['k'] == authored['k'])
        check('metadata physical lip exact original kit/readout', meta['lowerLip'] == kit['lip']['lower'] == authored['lowerLip'])
        for name, parent in PARENTS.items():
            node = meta['bones'][name]
            valid = exact_keys(node, ['parent', 'position', 'quaternion', 'scale']) and vector(node['position'], 3)
            check('metadata bone schema '+name, valid)
            if not valid:
                raise ValueError('Malformed metadata bone '+name)
            check('metadata actual parent '+name, node['parent'] == parent == authored['bones'][name]['parent'])
            check('metadata rest transforms '+name, vector(node['quaternion'], 4) and node['quaternion'] == [0, 0, 0, 1] and
                  vector(node['scale'], 3) and node['scale'] == [1, 1, 1])
            check('metadata actual authored rest offset '+name, node['position'] == authored['bones'][name]['position'])
        prov = meta['provenance']
        check('metadata provenance exact schema', exact_keys(prov, ['bodyName', 'generatorSha256', 'kitSha256', 'restOrigin']))
        check('metadata actual provenance', prov['bodyName'] == 'Johansson' and
              prov['generatorSha256'] == pf['expectedSourceHashes']['tools/blender/drink-can.py'] and
              prov['kitSha256'] == KIT_SHA and prov['restOrigin'] == 'actual-armature-data-matrix_local-game-axes')
        (out / 'metadata-inspection.json').write_text(json.dumps({'metadata': meta,
            'scope': 'Independent data/schema/rest/provenance inspection, no pending normalizer import or pose math'}, indent=2, allow_nan=False)+'\n')

        old_glb_path, new_glb_path = (r / 'output/drink-can-native/body.glb' for r in [closed, town])
        pin(old_glb_path, pf['closedNativeOutputs']['output/drink-can-native/body.glb']['sha256'])
        new_glb_pin = pin(new_glb_path)
        old_glb, new_glb = old_glb_path.read_bytes(), new_glb_path.read_bytes()
        check('old GLB parsed byte binding', sha(old_glb) == pf['closedNativeOutputs']['output/drink-can-native/body.glb']['sha256'])
        check('new GLB parsed byte binding', sha(new_glb) == new_glb_pin['sha256'])
        old_parts, new_parts = glb_parts(old_glb), glb_parts(new_glb)
        old_json_bytes, new_json_bytes = old_parts[0][1], new_parts[0][1]
        old_json, old_jp = parse_json(old_json_bytes)
        new_json, new_jp = parse_json(new_json_bytes)
        glb_diffs = differences(old_json, new_json)
        check('GLB only exact two declared JSON paths', all(tuple(row['path']) in UUID_PATHS for row in glb_diffs), glb_diffs)
        replacements = []
        for path in UUID_PATHS:
            a, b = old_jp.nodes[path], new_jp.nodes[path]
            check('GLB extras remain canonical UUID strings '+repr(path), uuid_text(a['value']) and uuid_text(b['value']))
            replacements.append((b['start'], b['end'], old_json_bytes[a['start']:a['end']]))
        projected_glb_json = new_json_bytes
        for lo, hi, old_token in sorted(replacements, reverse=True):
            projected_glb_json = projected_glb_json[:lo]+old_token+projected_glb_json[hi:]
        check('all other GLB JSON literal bytes exact', projected_glb_json == old_json_bytes)
        check('all non-JSON GLB chunks exact', new_parts[1:] == old_parts[1:])
        report['glbIdentity'] = {'literalBytesEqual': old_glb == new_glb, 'jsonDifferencesFirst100': glb_diffs,
            'onlyTwoDeclaredUUIDPathsPermitted': [list(p) for p in UUID_PATHS],
            'allNonJSONChunksExact': new_parts[1:] == old_parts[1:],
            'nonJSONChunks': [{'type': kind, 'bytes': len(data), 'sha256': sha(data)} for kind, data in new_parts[1:]],
            'old': file_info(old_glb_path), 'new': file_info(new_glb_path)}
        blend = pin(town / 'output/drink-can-native/drink-can.blend')
        check('new blend exists and is nonempty', blend['bytes'] > 0)
        report['newOutputs'] = {MOTION: file_info(new_m_path), VERIFY: file_info(town / VERIFY),
            'output/drink-can-native/kit.json': file_info(kit_path),
            'output/drink-can-native/body.glb': file_info(new_glb_path),
            'output/drink-can-native/drink-can.blend': blend}
        report['sourceCANKEYIdentityScope'] = 'Exact reviewed a80 generator/diff is pinned. No new native FCurve query or blend-byte/key-pose equivalence is claimed.'
        report['limits'] = [
            'Metadata-only native output identity is not reference-FK, sampled-Q, legacy, invalid-schema, contact or actor acceptance.',
            'Normal export helpers may import fdca/898 while input ed4 lacks metadata; FK branch inactive is not legacy-equivalence proof.',
            'No candidate normalizer/runtime import, generator, Blender, Node, tests, audit or render was invoked by this checker.',
            'No blend literal identity claim; new blend hash retained externally.',
            pf['limitedSystemProvenance'],
            'No rerun, generated-data repair, source exemption, threshold/baseline rewrite or publication follows.']
        report['status'] = 'BLOCKED_REGENERATION_OR_COUPLING_DIFFERENCE' if blocks else 'METADATA_NATIVE_IDENTITY_PASS_PENDING_RUNTIME_GATES'
    except Exception as error:
        blocks.append({'name': 'first fatal postcheck error', 'pass': False, 'type': type(error).__name__,
                       'message': str(error), 'traceback': traceback.format_exc()})
    finally:
        stable = True
        for path, before in list(pins.items()):
            try:
                after = file_info(path)
                same = before == after
            except Exception as error:
                after, same = {'error': str(error)}, False
            stable = check('input/output stable through postcheck '+path, same,
                           None if same else {'before': before, 'after': after}) and stable
        report['inputsOutputsStableDuringPostcheck'] = stable
        report['pins'] = pins
        report['firstBlock'] = blocks[0] if blocks else None
        report['allIdentityChecksPass'] = not blocks
        if blocks and report['status'] == 'METADATA_NATIVE_IDENTITY_PASS_PENDING_RUNTIME_GATES':
            report['status'] = 'BLOCKED_POSTCHECK_INTEGRITY'
        (out / 'postcheck-source.py').write_bytes(script_bytes)
        (out / 'completion.json').write_text(json.dumps(report, indent=2, allow_nan=False)+'\n')
        print(json.dumps({'status': report['status'], 'blocks': len(blocks), 'completion': str(out / 'completion.json')}))
    return 1 if blocks else 0


if __name__ == '__main__':
    sys.exit(main())
