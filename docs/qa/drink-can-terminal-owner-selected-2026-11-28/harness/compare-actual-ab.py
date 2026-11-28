"""PREPARED ONLY: offline saved-JSON A/B diagnosis; never imports Town or replays it.

Run only after the separately reviewed control/candidate actor takes are closed.
All physical positions below are reconstructed from recorded locals; copied world
matrices are cache diagnostics, not a refreshed geometry oracle. This script adds
no acceptance thresholds and cannot replace the fixed audit/24 tests/visuals.
"""
import argparse
import hashlib
import json
import math
import sys
import traceback
from pathlib import Path
from urllib.parse import unquote, urlparse

BASE = Path(__file__).resolve().parent
SELF = Path(__file__).resolve()
MANIFEST_SHA = '6457d686e1c7f25626f2b01d9bc7c2f79bc989cad4faff9890d2e9c8d0db798c'
RECORDER_SHA = '9338e2bb41ab943827164dcf19780779dced146126ca7431db319e8a4a0abed2'
PROTOCOL_SHA = '144d5d2b8bd330d7cd2807923369e2879c7bb9fb41d12d5ae12ee701aff0b88f'
DT = 1 / 60
RIGHT = {'shoulderR', 'elbowR', 'handR'}
WRIST = ((-.35, .5), (-.45, .45), (-1.1, 1.25))
STRICT = {'wristStepM': .03, 'canStepM': .03, 'jointTurnRad': .3,
          'scalarTurnStepChangeRad': .06, 'wristExcessRad': .05,
          'lipErrorM': .002, 'headRestM': 1e-8, 'segmentLengthM': 1e-8}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def file_pin(path):
    path = Path(path)
    data = path.read_bytes()
    return {'path': str(path), 'bytes': len(data), 'sha256': sha(data)}


def sub(a, b):
    return [x - y for x, y in zip(a, b)]


def norm(a):
    return math.hypot(*a)


def clamp(v, lo=-1, hi=1):
    return max(lo, min(hi, v))


def qnorm(q):
    n = norm(q)
    if not n or not math.isfinite(n):
        raise ValueError('Invalid recorded quaternion')
    return [v / n for v in q]


def qmul(a, b):
    x, y, z, w = a
    X, Y, Z, W = b
    return [w*X+x*W+y*Z-z*Y, w*Y+y*W+z*X-x*Z,
            w*Z+z*W+x*Y-y*X, w*W-x*X-y*Y-z*Z]


def qlog_delta(current, previous):
    """Shortest, sign-consistent LEFT relative log in the joint-parent chart."""
    a, b = qnorm(current), qnorm(previous)
    if sum(x*y for x, y in zip(a, b)) < 0:
        a = [-v for v in a]
    q = qnorm(qmul(a, [-b[0], -b[1], -b[2], b[3]]))
    if q[3] < 0:
        q = [-v for v in q]
    s = norm(q[:3])
    factor = 2 * math.atan2(s, q[3]) / s if s > 1e-15 else 2
    return [v * factor for v in q[:3]]


def qdiff(a, b):
    # Retain both actual component difference and equivalent-rotation difference.
    sign = -1 if sum(x*y for x, y in zip(a, b)) < 0 else 1
    return {'exactComponentsEqual': a == b,
            'hemisphereComponentMax': max(abs(x-sign*y) for x, y in zip(a, b)),
            'angleRad': norm(qlog_delta(b, a))}


def compose(s):
    if s['matrixAutoUpdate'] is False:
        return list(s['matrix'])  # Actual displayed manual can socket.
    x, y, z, w = s['quaternion']
    sx, sy, sz = s['scale']
    px, py, pz = s['position']
    x2, y2, z2 = 2*x, 2*y, 2*z
    xx, xy, xz, yy, yz, zz = x*x2, x*y2, x*z2, y*y2, y*z2, z*z2
    wx, wy, wz = w*x2, w*y2, w*z2
    return [(1-yy-zz)*sx, (xy+wz)*sx, (xz-wy)*sx, 0,
            (xy-wz)*sy, (1-xx-zz)*sy, (yz+wx)*sy, 0,
            (xz+wy)*sz, (yz-wx)*sz, (1-xx-yy)*sz, 0,
            px, py, pz, 1]


def matmul(a, b):
    return [sum(a[k*4+r] * b[c*4+k] for k in range(4))
            for c in range(4) for r in range(4)]


def point(m, p=(0, 0, 0)):
    x, y, z = p
    w = m[3]*x + m[7]*y + m[11]*z + m[15]
    if not w:
        raise ValueError('Zero homogeneous coordinate')
    return [(m[r]*x + m[4+r]*y + m[8+r]*z + m[12+r]) / w for r in range(3)]


def matrix_delta(a, b):
    return {'exactEqual': a == b, 'maxElement': max(abs(x-y) for x, y in zip(a, b))}


def fk(frame, parents):
    states, world, visiting = frame['nodes'], {}, set()

    def at(key):
        if key in world:
            return world[key]
        if key in visiting:
            raise ValueError('Cyclic recorded hierarchy: ' + key)
        visiting.add(key)
        local = compose(states[key])
        parent = parents[key]
        world[key] = matmul(at(parent), local) if parent else local
        visiting.remove(key)
        return world[key]
    for key in states:
        at(key)
    return world


def wrist_euler(q):
    # Exact THREE.Euler XYZ branch convention; do not reinterpret as Blender ZYX.
    x, y, z, w = q
    m11, m12, m13 = 1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)
    m22, m23, m32, m33 = 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(y*z+x*w), 1-2*(x*x+y*y)
    ey = math.asin(clamp(m13))
    if abs(m13) < .9999999:
        return [math.atan2(-m23, m33), ey, math.atan2(-m12, m11)]
    return [math.atan2(m32, m22), ey, 0]


def wrist_excess(q, side):
    e = wrist_euler(q)
    values = [e[0], e[1] if side == 'R' else -e[1], e[2] if side == 'R' else -e[2]]
    return {'xyz': e, 'mirroredXYZ': values,
            'excessRad': sum(max(0, lo-v, v-hi) for v, (lo, hi) in zip(values, WRIST))}


def smooth(x):
    x = clamp(x, 0, 1)
    return x*x*(3-2*x)


def levels(t, duration):
    # Frozen drink-can.js APART=.1, IN=.25, IN_HANDS=.32, OUT=.45, APART_OUT=.1.
    return [smooth((t-l*.1)/(.32 if l == 2 else .25)) *
            smooth((duration-t-(2-l)*.1)/.45) for l in range(3)]


def nonfix(value):
    if isinstance(value, dict):
        return {k: nonfix(v) for k, v in value.items() if k != 'fix'}
    if isinstance(value, list):
        return [nonfix(v) for v in value]
    return value


def finite_array(value, length):
    return isinstance(value, list) and len(value) == length and all(
        isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in value)


def in_raw_window(row, lo, hi):
    # Bin semantic endpoints despite accumulated clock representation. Actual raw
    # values and all derivative inputs remain untouched; this is not a motion bound.
    raw = row['rawClipTime']
    return raw is not None and lo <= round(raw, 12) <= hi


def main():
    script_bytes = SELF.read_bytes()
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path, default=BASE / 'offline-comparison')
    args = ap.parse_args()
    out = args.out.resolve()
    if out.exists():
        raise RuntimeError('Fresh output directory required; preserve previous reports')
    out.mkdir(parents=True)
    pins, failures, gates = {}, [], []
    report = {'status': 'INCOMPLETE_DIAGNOSTIC_RETAINED', 'failures': failures,
              'gates': gates, 'strictExistingBounds': STRICT,
              'scope': 'One actual Johansson standing opened A/B; diagnostic only, no broad acceptance',
              'noExecutionOfTownBlenderNodeTestsOrAudit': True}
    details = {'perVariant': {}, 'pairFrames': [], 'stencils': {}}

    def check(name, passed, observed=None):
        row = {'name': name, 'pass': bool(passed)}
        if observed is not None:
            row['observed'] = observed
        gates.append(row)
        if not passed:
            failures.append(row)
        return bool(passed)

    def pin(path, expected=None):
        path = Path(path)
        current = file_pin(path)
        old = pins.get(str(path))
        if old is not None and old != current:
            check('repeated input unchanged: ' + str(path), False, {'before': old, 'after': current})
        else:
            pins[str(path)] = current
        if expected is not None:
            check('exact pin: ' + str(path), current['sha256'] == expected,
                  {'expected': expected, 'actual': current['sha256']})
        return current

    def load(path, expected=None):
        pin(path, expected)
        return json.loads(Path(path).read_text())

    def peak(rows, field):
        values = [r for r in rows if r.get(field) is not None]
        return max(values, key=lambda r: r[field]) if values else None

    try:
        self_pin = pin(SELF, sha(script_bytes))
        manifest_path = BASE / 'manifest.json'
        manifest = load(manifest_path, MANIFEST_SHA)
        pin(BASE / 'record-actual-actor.mjs', RECORDER_SHA)
        pin(BASE / 'PROTOCOL.md', PROTOCOL_SHA)
        ref = load(BASE / 'contact-reference.json', manifest['contactReferenceSha256'])
        if not check('finite pinned physical lip', finite_array(ref['headLocalPhysicalLip'], 3)):
            raise ValueError('Invalid physical lip reference')
        pin(BASE / 'candidate.diff', manifest['candidateDiffSha256'])
        root, selected = Path(manifest['root']), Path(manifest['selectedRoot'])
        changed = []
        check('exact194 source graph', len(manifest['files']) == 194)
        check('retained487 static import edges', len(manifest['oldLiteralImportEdges']) == 487)
        check('selected ed4f motion in both variants', all(manifest['files']['src/avatars/motions/drink-can.js'][v+'Sha256'] ==
              'ed4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c' for v in ['control', 'candidate']))
        for rel, row in manifest['files'].items():
            for variant in ['control', 'candidate']:
                pin(BASE / 'sources' / variant / rel, row[variant+'Sha256'])
            pin(root / rel, row['productionSha256'])
            pin(selected / rel, row['controlSha256'])
            if row['controlSha256'] != row['candidateSha256']:
                changed.append(rel)
        check('only drink-can.js differs in evaluated source', changed == ['src/avatars/drink-can.js'], changed)
        check('exact declared execution change', manifest['executionChanges'] == changed)
        for rel, row in manifest['selectedIdentity'].items():
            pin(BASE / 'selected-identity' / rel, row['sha256'])
            pin(row['source'], row['sha256'])
        for rel, expected in manifest['protectedProduction'].items():
            pin(root / rel, expected)
        motion_path = BASE / 'sources/control/src/avatars/motions/drink-can.js'
        motion_text = motion_path.read_text()
        motion = json.loads(motion_text.split('export default ', 1)[1].strip().removesuffix(';'))
        keyed = list(motion['joints'])
        raw_start, raw_end = motion['markers']['drink'], motion['markers']['drinkEnd']
        duration = raw_end - raw_start
        report['motionClock'] = {'rawStart': raw_start, 'rawEnd': raw_end, 'duration': duration,
                                 'levelConstants': {'apart': .1, 'in': .25, 'inHands': .32, 'out': .45, 'apartOut': .1}}
        result, core = {}, {}
        for variant in ['control', 'candidate']:
            result[variant] = load(BASE / 'results' / variant / 'result.json')
            core_path = BASE / 'results' / variant / 'core.json'
            core[variant] = load(core_path)
            r = result[variant]
            check(variant+' no product error', r['error'] is None, r['error'])
            check(variant+' run completed', r['status'] == 'ACTUAL_ACTOR_AB_RUN_FINISHED_NOT_YET_COMPARED')
            check(variant+' correct variant', r['variant'] == variant)
            check(variant+' manifest pin', r['manifestSha256'] == MANIFEST_SHA)
            check(variant+' recorder pin', r['scriptSha256'] == RECORDER_SHA)
            check(variant+' core file pin', file_pin(core_path)['sha256'] == r['coreSha256'])
            check(variant+' no observer callbacks', r['observerCallbacksInstalled'] is False)
            check(variant+' exactly570 frames', r['frames'] == len(core[variant]['frames']) == 570)
            rng = core[variant]['randomValues']
            # JS JSON number spelling differs from Python: do not recompute that JS
            # JSON hash with json.dumps. Entire numeric arrays AND result hash agree A/B.
            check(variant+' RNG count', len(rng) == r['hostRandom']['draws'])
            seed, expected_rng = 7, []
            for _ in rng:
                seed = seed*16807 % 2147483647
                expected_rng.append(seed/2147483647)
            check(variant+' complete seed7 Park-Miller numeric sequence', rng == expected_rng)
            check(variant+' RNG finite numeric array', finite_array(rng, len(rng)))
            served = []
            check(variant+' exact193 actual loaded URLs', len(r['loadedSources']) == 193, len(r['loadedSources']))
            for entry in r['loadedSources']:
                rel = entry['path']
                check(variant+' listed loaded module '+rel, rel in manifest['files'])
                if rel not in manifest['files']:
                    continue
                row = manifest['files'][rel]
                parsed_url = urlparse(entry['url'])
                check(variant+' actual source URL resolves to declared path '+entry['url'],
                      parsed_url.scheme == 'file' and Path(unquote(parsed_url.path)).resolve() == (root / rel).resolve())
                check(variant+' actual served bytes '+entry['url'], entry['servedSha256'] == row[variant+'Sha256'])
                check(variant+' production identity '+entry['url'], entry['productionSha256'] == row['productionSha256'])
                served.append([entry['url'], rel, entry['productionSha256']])
            report.setdefault('loadedGraphs', {})[variant] = served
        check('same schedule metadata', result['control']['schedule'] == result['candidate']['schedule'])
        expected_schedule = {'warmFrames': 90, 'playFrames': 480, 'dt': DT,
                             'explicitActorNow': 'tick*1000/60', 'gesture': 'DrinkCanOpened',
                             'heldPortion': 1, 'rawStart': raw_start, 'rawEnd': raw_end}
        check('exact requested schedule', result['control']['schedule'] == expected_schedule)
        check('loaded URL/path/order/raw identities match', report['loadedGraphs']['control'] == report['loadedGraphs']['candidate'])
        check('entire RNG arrays identical', core['control']['randomValues'] == core['candidate']['randomValues'])
        check('RNG metadata/hash identical', result['control']['hostRandom'] == result['candidate']['hostRandom'])
        check('structure and parent links exact', core['control']['structure'] == core['candidate']['structure'])
        parents = {row['key']: row['parent'] for row in core['control']['structure']}
        check('held prop parent is actual right hand', parents.get('heldProp') == 'bone:handR', parents.get('heldProp'))
        check('warm core exact including caches and cues', core['control']['frames'][:90] == core['candidate']['frames'][:90])
        frames_a, frames_b = core['control']['frames'], core['candidate']['frames']
        if len(frames_a) != 570 or len(frames_b) != 570:
            raise ValueError('Incomplete570-frame records retained; do not manufacture missing samples')

        # Repeated dt addition follows the actual JS gesture clock, not tick*dt.
        clock, expired, expiry_play_index = 0.0, False, None
        expected_clocks = []
        for play_index in range(1, 481):
            if not expired:
                clock += DT
                if clock >= duration:
                    expired, expiry_play_index = True, play_index
            expected_clocks.append(None if expired else clock)
        report['expectedExpiryPlayIndexFromRepeatedAdd'] = expiry_play_index
        check('derived expiry is play413', expiry_play_index == 413, expiry_play_index)
        references = {}
        for variant in ['control', 'candidate']:
            first = core[variant]['frames'][0]['nodes']
            for key, state in first.items():
                valid = all(finite_array(state.get(field), n) for field, n in
                            [('position', 3), ('quaternion', 4), ('scale', 3), ('matrix', 16), ('matrixWorld', 16)])
                if not check(variant+' finite warm reference '+key, valid):
                    raise ValueError('Invalid first-warm transform before reference metrics: '+variant+'/'+key)
            references[variant] = {'head': first['bone:head']['position'],
                'segments': {j: norm(first['bone:'+j]['position']) for j in ['elbowR', 'handR', 'elbowL', 'handL']},
                'manualSocket': compose(first['heldProp'])}
        full_contact_indices, full_owner_indices = [], []
        per_variant = {'control': [], 'candidate': []}
        details['perVariant'] = per_variant  # Retain computed prefix on any later schema/FK exception.
        previous_turns = {'control': {}, 'candidate': {}}
        previous_omegas = {'control': {}, 'candidate': {}}
        previous_world = {'control': None, 'candidate': None}
        for i, (a, b) in enumerate(zip(frames_a, frames_b)):
            is_warm = i < 90
            play_i = None if is_warm else i-89
            expected_frame = {'phase': 'warm' if is_warm else 'play',
                'index': i if is_warm else play_i, 'tick': i+1, 'dt': DT, 'now': (i+1)*1000/60}
            expected_t = None if is_warm else expected_clocks[play_i-1]
            expected_gesture = None if expected_t is None else 'DrinkCanOpened'
            actual_control_t = a['gestureTime'] if a['gesture'] == 'DrinkCanOpened' else None
            raw_t = raw_start + actual_control_t if actual_control_t is not None else None
            lv = levels(actual_control_t, duration) if actual_control_t is not None else None
            pair = {'index': i, 'tick': i+1, 'playIndex': play_i, 'rawClipTime': raw_t,
                    'levelWeights': lv, 'joints': {}}
            cue = a['canCue']
            full_contact = cue is not None and cue.get('w') == 1 and cue.get('lip') == 1
            full_owner = lv is not None and all(v == 1 for v in lv)
            pair.update(fullContact=full_contact, fullOwnership=full_owner)
            if full_contact:
                full_contact_indices.append(i)
            if full_owner:
                full_owner_indices.append(i)
            check('frame keys identical '+str(i), list(a['nodes']) == list(b['nodes']))
            for variant, frame in [('control', a), ('candidate', b)]:
                check(variant+' frame nodekeys equal retained hierarchy '+str(i), set(frame['nodes']) == set(parents))
                for key, state in frame['nodes'].items():
                    valid = all(finite_array(state.get(field), n) for field, n in
                                [('position', 3), ('quaternion', 4), ('scale', 3), ('matrix', 16), ('matrixWorld', 16)])
                    if not check(variant+' finite numeric transforms '+key+' '+str(i), valid):
                        raise ValueError('Null/missing/non-finite recorded transform; no FK or zero substitution: '+variant+'/'+str(i)+'/'+key)
            check('non-geometric cue tracks exact '+str(i), nonfix(a['canCue']) == nonfix(b['canCue']) and nonfix(a['beerCue']) == nonfix(b['beerCue']))
            for variant, frame in [('control', a), ('candidate', b)]:
                actual_t = frame['gestureTime'] if frame['gesture'] == 'DrinkCanOpened' else None
                actual_raw_t = raw_start + actual_t if actual_t is not None else None
                actual_lv = levels(actual_t, duration) if actual_t is not None else None
                check(variant+' exact frameclock '+str(i), frame['frame'] == expected_frame, frame['frame'])
                check(variant+' actual gesture clock '+str(i), frame['gesture'] == expected_gesture and frame['gestureTime'] == (expected_t or 0),
                      {'gesture': frame['gesture'], 'time': frame['gestureTime'], 'expected': expected_t})
                if not is_warm and expected_t is None:
                    check(variant+' ordinary expiry/tail '+str(i), frame['gesture'] is None and frame['canCue'] is None)
                check(variant+' natural opened context '+str(i), frame['heldKind'] == 'can' and frame['portion'] == 1 and frame['heldPortion'] == 1 and
                      frame['propGeometry'] is not None and frame['propGeometry']['sealed'] is False)
                if actual_t is not None:
                    check(variant+' actual hand level '+str(i), frame['canCue'] is not None and frame['canCue']['w'] == actual_lv[2])
                world = fk(frame, parents)
                geometry = frame['propGeometry']
                h = geometry['rimHeight'] if geometry['rimHeight'] is not None else .124
                r = geometry['radius'] if geometry['radius'] is not None else .033
                rim = point(world['heldProp'], [0, h-.003, r*.91])
                lip = point(world['bone:head'], ref['headLocalPhysicalLip'])
                current = {'index': i, 'tick': i+1, 'playIndex': play_i, 'rawClipTime': actual_raw_t,
                    'gesture': frame['gesture'], 'gestureTime': frame['gestureTime'], 'levels': actual_lv,
                    'cue': frame['canCue'], 'wrist': point(world['bone:handR']), 'can': point(world['heldProp']),
                    'rim': rim, 'lip': lip, 'lipErrorM': norm(sub(rim, lip)),
                    'headLocalRestErrorM': norm(sub(frame['nodes']['bone:head']['position'], references[variant]['head'])),
                    'segmentLengthErrorsM': {j: abs(norm(frame['nodes']['bone:'+j]['position'])-length) for j, length in references[variant]['segments'].items()},
                    'socketVsWarm': matrix_delta(compose(frame['nodes']['heldProp']), references[variant]['manualSocket']),
                    'wristAnatomy': {side: wrist_excess(frame['nodes']['bone:hand'+side]['quaternion'], side) for side in ['R', 'L']},
                    'jointMotion': {}}
                current['maxSegmentLengthErrorM'] = max(current['segmentLengthErrorsM'].values())
                current['maxWristExcessRad'] = max(v['excessRad'] for v in current['wristAnatomy'].values())
                current['manualSocketErrorMaxElement'] = current['socketVsWarm']['maxElement']
                check(variant+' head measured rest '+str(i), current['headLocalRestErrorM'] < STRICT['headRestM'], current['headLocalRestErrorM'])
                check(variant+' unchanged actual segment lengths '+str(i), max(current['segmentLengthErrorsM'].values()) < STRICT['segmentLengthM'], current['segmentLengthErrorsM'])
                check(variant+' manual displayed socket exact '+str(i), current['socketVsWarm']['exactEqual'], current['socketVsWarm'])
                for side in ['R', 'L']:
                    excess = current['wristAnatomy'][side]['excessRad']
                    check(variant+' strict wrist '+side+' '+str(i), excess < STRICT['wristExcessRad'], excess)
                if frame['canCue'] and frame['canCue']['w'] > .99 and frame['canCue']['lip'] > .99:
                    check(variant+' strict high-weight lip contact '+str(i), current['lipErrorM'] < STRICT['lipErrorM'], current['lipErrorM'])
                if i:
                    previous = core[variant]['frames'][i-1]
                    for j in keyed:
                        q = frame['nodes']['bone:'+j]['quaternion']
                        p = previous['nodes']['bone:'+j]['quaternion']
                        vector = qlog_delta(q, p)
                        turn = norm(vector)
                        omega = [v/DT for v in vector]
                        old_turn, old_omega = previous_turns[variant].get(j), previous_omegas[variant].get(j)
                        row = {'turnRad': turn, 'logVectorRad': vector, 'omegaParentChartRadS': omega,
                               'scalarTurnStepChangeRad': abs(turn-old_turn) if old_turn is not None else None,
                               'deltaOmegaVectorRadS': sub(omega, old_omega) if old_omega is not None else None,
                               'deltaOmegaNormRadS': norm(sub(omega, old_omega)) if old_omega is not None else None}
                        current['jointMotion'][j] = row
                        check(variant+' joint step '+j+' '+str(i), turn < STRICT['jointTurnRad'], turn)
                        if old_turn is not None:
                            check(variant+' scalar turn-step change '+j+' '+str(i), row['scalarTurnStepChangeRad'] < STRICT['scalarTurnStepChangeRad'], row['scalarTurnStepChangeRad'])
                        previous_turns[variant][j], previous_omegas[variant][j] = turn, omega
                    old_world = previous_world[variant]
                    current['wristStepM'] = norm(sub(current['wrist'], point(old_world['bone:handR'])))
                    current['canStepM'] = norm(sub(current['can'], point(old_world['heldProp'])))
                    check(variant+' wrist spatial step '+str(i), current['wristStepM'] < STRICT['wristStepM'], current['wristStepM'])
                    check(variant+' can spatial step '+str(i), current['canStepM'] < STRICT['canStepM'], current['canStepM'])
                previous_world[variant] = world
                current['worldMatrices'] = {key: world[key] for key in ['heldProp'] + ['bone:'+j for j in keyed]}
                per_variant[variant].append(current)
            check('prop geometry unchanged '+str(i), a['propGeometry'] == b['propGeometry'])
            for key in a['nodes']:
                na, nb = a['nodes'][key], b['nodes'][key]
                check('local position/scale unchanged '+key+' '+str(i), na['position'] == nb['position'] and na['scale'] == nb['scale'])
                if key not in {'bone:'+j for j in RIGHT}:
                    check('non-R local quaternion exact '+key+' '+str(i), na['quaternion'] == nb['quaternion'])
            for j in keyed:
                na, nb = a['nodes']['bone:'+j], b['nodes']['bone:'+j]
                qa, qb = per_variant['control'][-1]['worldMatrices']['bone:'+j], per_variant['candidate'][-1]['worldMatrices']['bone:'+j]
                pair['joints'][j] = {**qdiff(na['quaternion'], nb['quaternion']),
                    'localPositionM': norm(sub(na['position'], nb['position'])),
                    'worldPositionM': norm(sub(point(qa), point(qb))), 'worldMatrix': matrix_delta(qa, qb)}
            wa, wb = per_variant['control'][-1], per_variant['candidate'][-1]
            pair['prop'] = {'positionM': norm(sub(wa['can'], wb['can'])),
                'worldMatrix': matrix_delta(wa['worldMatrices']['heldProp'], wb['worldMatrices']['heldProp']),
                'localManualMatrix': matrix_delta(compose(a['nodes']['heldProp']), compose(b['nodes']['heldProp'])),
                'rimM': norm(sub(wa['rim'], wb['rim'])), 'lipM': norm(sub(wa['lip'], wb['lip']))}
            details['pairFrames'].append(pair)
        check('actual full-contact samples exercised', bool(full_contact_indices), len(full_contact_indices))
        check('actual all-level ownership samples exercised', bool(full_owner_indices), len(full_owner_indices))
        contact_neighbors = sorted({j for i in range(1, 570)
            if (i in full_contact_indices) != (i-1 in full_contact_indices)
            for j in [i-1, i]})
        report['poseEqualityMeasuredNotAssumed'] = {}
        report['fullContactSelection'] = 'Control cue.w===1 and cue.lip===1; exact non-fix cue equality to candidate is a mandatory separate gate.'
        for label, indices in [('fullContact', full_contact_indices), ('fullOwnership', full_owner_indices),
                               ('contactTransitionsBothChronologicalSides', contact_neighbors)]:
            rows = [details['pairFrames'][i] for i in indices]
            report['poseEqualityMeasuredNotAssumed'][label] = {
                'indices': indices, 'samples': len(rows),
                'allKeyedLocalQComponentsExact': all(v['exactComponentsEqual'] for row in rows for v in row['joints'].values()),
                'maxJointAngleRad': max((v['angleRad'] for row in rows for v in row['joints'].values()), default=None),
                'perJointWorst': {j: max(({'index': row['index'], 'rawClipTime': row['rawClipTime'], **row['joints'][j]}
                                         for row in rows), key=lambda v: v['angleRad'], default=None) for j in keyed},
                'maxPropPositionM': max((row['prop']['positionM'] for row in rows), default=None),
                'maxPropWorldMatrix': max((row['prop']['worldMatrix']['maxElement'] for row in rows), default=None),
                'perFrameData': 'details.json/pairFrames; all chronological contact-one frames and both transition neighbors retained'}
        details['perVariant'] = per_variant
        report['windows'] = {}
        for label, pred in [
            ('whole570', lambda r: True),
            ('firstPull6.25to6.95', lambda r: in_raw_window(r, 6.25, 6.95)),
            ('selectedRelease8.25to8.95', lambda r: in_raw_window(r, 8.25, 8.95)),
            ('entryWarmBoundaryThroughOwnership', lambda r: r['index'] == 89 or (r['playIndex'] is not None and r['playIndex'] <= 40)),
            ('expiryWithPrecedingFramesAndTail', lambda r: r['playIndex'] is not None and r['playIndex'] >= expiry_play_index-2)]:
            report['windows'][label] = {}
            for variant, rows in per_variant.items():
                selected_rows = [r for r in rows if pred(r)]
                joints = {}
                for j in keyed:
                    joints[j] = {}
                    for metric in ['turnRad', 'scalarTurnStepChangeRad', 'deltaOmegaNormRadS']:
                        available = [{'index': r['index'], 'rawClipTime': r['rawClipTime'], **r['jointMotion'][j]}
                                     for r in selected_rows if j in r['jointMotion']]
                        joints[j][metric] = peak(available, metric)
                report['windows'][label][variant] = {'samples': len(selected_rows), 'indices': [r['index'] for r in selected_rows],
                    'jointPeaks': joints, 'wristStepPeak': peak(selected_rows, 'wristStepM'),
                    'canStepPeak': peak(selected_rows, 'canStepM'), 'allSamplesLipErrorPeak': peak(selected_rows, 'lipErrorM'),
                    'highWeightContactLipErrorPeak': peak([r for r in selected_rows if r['cue'] and r['cue']['w'] > .99 and r['cue']['lip'] > .99], 'lipErrorM'),
                    'headRestPeak': peak(selected_rows, 'headLocalRestErrorM'),
                    'armLengthPeak': peak(selected_rows, 'maxSegmentLengthErrorM'),
                    'wristExcessPeak': peak(selected_rows, 'maxWristExcessRad'),
                    'manualSocketPeak': peak(selected_rows, 'manualSocketErrorMaxElement')}
        # Stencils are slices of already computed full chronological derivatives;
        # no artificial endpoint, reset, refit, or re-zeroed local clock is created.
        for label, lo, hi in [('firstPull6.58to6.68', 6.58, 6.68), ('selectedRelease8.25to8.95', 8.25, 8.95)]:
            details['stencils'][label] = {variant: [r for r in rows if in_raw_window(r, lo, hi)]
                                         for variant, rows in per_variant.items()}
        report['limits'] = [
            'No broad acceptance, official principles/24-test replay or visual signoff; diagnostic branch cause only.',
            'All full-contact/full-ownership differences are measured through real history, never assumed bit-exact.',
            'Vector delta-omega has no newly invented pass threshold; .06 applies only to scalar turn-step change.',
            'Local rotation logs use parent charts; vectors are not summed across joints or different parents.',
            'Head rest/segment/socket references are actual first-warm displayed locals, not an independent construction oracle.',
            'Manual socket equality/constancy is measured; independent public canSocket and finger contact require existing suites.',
            'Pinned physical lip is canonical Johansson only; no new geometry/mesh clearance or other-body inference.',
            'world matrices are reconstructed off-object; copied matrixWorld caches are never refreshed or trusted as physical truth.',
            'Recorder retains one final parent structure; fixed historical hierarchy relies on the pinned ordinary actor source, not a per-frame parent observation.',
            'Selected ed4f control is used; prior unchanged73945 actor results are not an A/B control.',
            'Named-window inclusion rounds raw time to12 decimals only for endpoint binning; retained values/derivatives are unrounded.',
        ]
        report['status'] = 'OFFLINE_AB_DIAGNOSIS_COMPLETE_WITH_FAILURES' if failures else 'OFFLINE_AB_DIAGNOSIS_COMPLETE_EXISTING_GATES_PASS_NOT_BROAD_ACCEPTANCE'
    except Exception as error:
        failures.append({'name': 'incomplete comparison exception', 'pass': False,
                         'exception': type(error).__name__, 'message': str(error), 'traceback': traceback.format_exc()})
    finally:
        # Check against ORIGINAL pins without replacing a before-state on repeats.
        stable = True
        for path, before in list(pins.items()):
            try:
                after = file_pin(path)
                same = before == after
            except Exception as error:
                after, same = {'error': str(error)}, False
            stable = check('input stable after analysis '+path, same, None if same else {'before': before, 'after': after}) and stable
        report['inputsStable'] = stable
        report['inputs'] = pins
        report['comparisonScriptSha256'] = pins.get(str(SELF), {}).get('sha256')
        report['allExistingGatesPass'] = not failures
        if failures and report['status'] != 'INCOMPLETE_DIAGNOSTIC_RETAINED':
            report['status'] = 'OFFLINE_AB_DIAGNOSIS_COMPLETE_WITH_FAILURES'
        (out / 'analysis-source.py').write_bytes(script_bytes)
        (out / 'details.json').write_text(json.dumps(details, indent=2, allow_nan=False) + '\n')
        (out / 'report.json').write_text(json.dumps(report, indent=2, allow_nan=False) + '\n')
        print(json.dumps({'status': report['status'], 'failures': len(failures), 'inputsStable': stable,
                          'report': str(out / 'report.json'), 'details': str(out / 'details.json')}))
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
