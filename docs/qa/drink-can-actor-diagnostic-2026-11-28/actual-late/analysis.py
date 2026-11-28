"""Offline saved-vector/FK analysis only; no Node/product import/replay/audit."""
from pathlib import Path
import hashlib
import json
import math

B = Path('/tmp/can-production-actor-causal-r1')
OUT = B / 'offline-causal'
assert not OUT.exists(), 'Retain previous analysis instead of overwriting'
gate = json.loads((B / 'neutrality-comparison.json').read_text())
assert gate['status'] == 'PASS_EXACT_REAL_ACTOR_OBSERVER_NEUTRALITY'
trace_path = B / 'results/observe/observations.json'
core_path = B / 'results/observe/core.json'
trace = json.loads(trace_path.read_text())
core = json.loads(core_path.read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
sub = lambda a, b: [x-y for x, y in zip(a, b)]
add = lambda a, b: [x+y for x, y in zip(a, b)]
mulv = lambda a, s: [x*s for x in a]
norm = lambda a: math.hypot(*a)
dot = lambda a, b: sum(x*y for x, y in zip(a, b))
clamp = lambda x, lo, hi: max(lo, min(hi, x))


def compose(s):
    if not s['matrixAutoUpdate']:
        return s['matrix'][:]  # Actual manual can socket, never identity-like p/q.
    x, y, z, w = s['quaternion']; sx, sy, sz = s['scale']; px, py, pz = s['position']
    x2, y2, z2 = x+x, y+y, z+z
    xx, xy, xz, yy, yz, zz, wx, wy, wz = x*x2, x*y2, x*z2, y*y2, y*z2, z*z2, w*x2, w*y2, w*z2
    return [(1-(yy+zz))*sx, (xy+wz)*sx, (xz-wy)*sx, 0,
            (xy-wz)*sy, (1-(xx+zz))*sy, (yz+wx)*sy, 0,
            (xz+wy)*sz, (yz-wx)*sz, (1-(xx+yy))*sz, 0,
            px, py, pz, 1]


def matmul(a, b):
    return [sum(a[k*4+r]*b[c*4+k] for k in range(4)) for c in range(4) for r in range(4)]


def point(m, p=(0, 0, 0)):
    x, y, z = p
    w = m[3]*x+m[7]*y+m[11]*z+m[15]
    return [(m[r]*x+m[4+r]*y+m[8+r]*z+m[12+r])/w for r in range(3)]


parents = {x['key']: x['parent'] for x in core['structure']}
frames = {f['frame']['tick']: f for f in core['frames']}
cache_errors = []


def fk(event):
    # Captured stage upper-body locals override the same actual frame's remaining
    # hierarchy. Validate the resulting chest against the copied original cache.
    states = dict(frames[event['frame']['tick']]['nodes'])
    for name, state in event['nodes'].items():
        states['bone:'+name] = state
    states['avatar.root'] = event['root']
    states['heldProp'] = event['prop']
    world = {}

    def at(key):
        if key not in world:
            local = compose(states[key]); parent = parents[key]
            world[key] = matmul(at(parent), local) if parent else local
        return world[key]
    for key in states:
        at(key)
    cache_errors.append(max(abs(a-b) for a, b in zip(world['bone:chest'], event['nodes']['chest']['matrixWorld'])))
    return world


by = {}
for e in trace:
    if e['rawClipTime'] is not None and 8.25-1e-9 <= e['rawClipTime'] <= 8.95+1e-9:
        by.setdefault(e['frame']['tick'], []).append(e)


def only(events, tag, event):
    found = [e for e in events if e['tag'] == tag and e['event'] == event]
    assert len(found) == 1, (tag, event, len(found))
    return found[0]


def conditioning(data):
    S, E, W, target = data['shoulder'], data['elbow'], data['wrist'], data['to']
    a, b, r = norm(sub(E, S)), norm(sub(W, E)), norm(sub(target, S))
    d = clamp(r, abs(a-b)+.0001, a+b-.0001)
    along = (a*a-b*b+d*d)/(2*d)
    return {'upperM': a, 'foreM': b, 'distanceM': r, 'slackMM': (a+b-r)*1000,
            'clamped': d != r, 'bendDegrees': math.degrees(math.acos(clamp((d*d-a*a-b*b)/(2*a*b), -1, 1))),
            'elbowHeightMM': math.sqrt(max(0, a*a-along*along))*1000}


rows = []
for tick, events in sorted(by.items()):
    begin = only(events, 'play', 'begin')
    raw = only(events, 'goals', 'raw-reach')
    size = only(events, 'goals', 'size-adjusted')
    physical = only(events, 'lip', 'physical-target')
    target = only(events, 'lip', 'before-contact')
    weighted = only(events, 'lip', 'bring-weighted-point')
    main_after = only(events, 'main-R', 'after')
    final = only(events, 'lip', 'after-contact')
    main_world, final_world = fk(main_after), fk(final)
    geometry = frames[tick]['propGeometry']
    rim_local = [0, geometry['rimHeight']-.003, geometry['radius']*.91]
    lip_local = raw['data']['lip']
    rim_after = point(final_world['heldProp'], rim_local)
    lip_after = point(final_world['bone:head'], lip_local)
    at, aim = weighted['data']['at'], weighted['data']['aim']
    L, P, G = physical['data']['lip'], physical['data']['rim'], target['data']['lip']
    c = target['data']['contact']
    correction, difference = sub(aim, at), sub(G, at)
    assert norm(sub(correction, mulv(difference, c))) < 1e-14
    w_main = point(main_world['bone:handR'])
    w_final = point(final_world['bone:handR'])
    row = {'tick': tick, 'rawClipTime': begin['data']['t'], 'elapsedIndex': begin['frame']['index'],
           'weights': {'incomingUnder': begin['data']['under'], 'levelWeights': raw['data']['lw'],
                       'mainInput': only(events, 'main-R', 'before')['data'], 'terminal': target['data']},
           'physicalLip': L, 'rimBeforeTerminal': P, 'actualTerminalTarget': G,
           'terminalDifference': difference, 'contact': c, 'weightedCorrection': correction,
           'rimDepartureBefore': sub(P, L), 'rimDepartureAfter': sub(rim_after, lip_after),
           'actualRimAfter': rim_after, 'actualLipAfter': lip_after,
           'actualRimVsWeightedAimMM': norm(sub(rim_after, aim))*1000,
           'mainWrist': w_main, 'finalWrist': w_final,
           'actualWristVsTranslatedTargetMM': norm(sub(w_final, add(w_main, correction)))*1000,
           'sizeAdaptationDifferenceMM': norm(sub(size['data']['goals']['R'], raw['data']['goals']['R']))*1000,
           'mainInputCorrectionMM': only(events, 'R', 'bring-output')['data']['d']*1000,
           'physicalDepartureBeforeMM': norm(sub(P, L))*1000,
           'physicalDepartureAfterMM': norm(sub(rim_after, lip_after))*1000,
           'terminalCorrectionMM': norm(correction)*1000,
           'poleAndOwnership': {tag: {'search': only(events, tag, 'search-input')['data'],
                                     'committed': only(events, tag, 'before-committed-pose')['data'],
                                     'poleInput': only(events, tag, 'bring-pole-input')['data'],
                                     'conditioning': conditioning(only(events, tag, 'bring-pole')['data'])}
                                for tag in ['R', 'lip']},
           'adapterEvents': [e['event'] for e in events if e['tag'] == 'actual-adapter']}
    on = target['data']['on']
    if 1-on > 1e-10:
        row['recoveredAuthoredRimOffset'] = mulv(sub(G, L), 1/(1-on))
    rows.append(row)

for i, row in enumerate(rows):
    if not i:
        continue
    prev = rows[i-1]
    row['velocities'] = {key: mulv(sub(row[key], prev[key]), 60) for key in
                         ['mainWrist', 'finalWrist', 'physicalLip', 'rimDepartureBefore', 'rimDepartureAfter', 'weightedCorrection']}
    c_mid = (row['contact']+prev['contact'])/2
    D_mid = mulv(add(row['terminalDifference'], prev['terminalDifference']), .5)
    target_term = mulv(sub(row['terminalDifference'], prev['terminalDifference']), 60*c_mid)
    weight_term = mulv(D_mid, 60*(row['contact']-prev['contact']))
    assert norm(sub(add(target_term, weight_term), row['velocities']['weightedCorrection'])) < 1e-13
    row['correctionVelocityProductTerms'] = {'targetDifferenceChange': target_term, 'contactWeightChange': weight_term}
    if i > 1:
        row['vectorVelocitySteps'] = {key: sub(value, prev['velocities'][key]) for key, value in row['velocities'].items()}
        row['correctionVelocityStepProductTerms'] = {key: sub(value, prev['correctionVelocityProductTerms'][key])
                                                    for key, value in row['correctionVelocityProductTerms'].items()}

OUT.mkdir()
report = {'status': 'OFFLINE_TARGET_GEOMETRY_EXTRACTION_NOT_MOTION_ACCEPTANCE',
          'provenance': {str(p): sha(p) for p in [Path(__file__), trace_path, core_path, B/'neutrality-comparison.json']},
          'fixture': 'Normal actual Johansson Opened resident; lively=true, actual initialTime1.2221629038556305',
          'offlineFKChestVersusOriginalCachedMaxElementError': max(cache_errors),
          'manualPropMatrixRespected': True,
          'physicalRimVsExistingWeightedAimMaxMM': max(r['actualRimVsWeightedAimMM'] for r in rows),
          'physicalWristVsExistingTranslatedTargetMaxMM': max(r['actualWristVsTranslatedTargetMM'] for r in rows),
          'bodySocketAdaptationMaxMM': max(r['sizeAdaptationDifferenceMM'] for r in rows),
          'rows': rows,
          'limits': ['Saved JSON only. No simulation cache refresh or product import.',
                     'Stage FK uses recorded locals and manual prop matrix, gated by original chest cache agreement.',
                     'No extrapolation to sealed player, Vy or full motion acceptance.',
                     'Exact vector-product decomposition identifies contributions, not an approved curve change.']}
assert max(cache_errors) < 1e-11
assert report['physicalRimVsExistingWeightedAimMaxMM'] < .00001
assert report['physicalWristVsExistingTranslatedTargetMaxMM'] < .00001
(OUT/'target-geometry.json').write_text(json.dumps(report, indent=2)+'\n')
print(json.dumps({k: v for k, v in report.items() if k not in ['rows', 'provenance', 'limits']}, indent=2))
for row in rows:
    if 8.49 < row['rawClipTime'] < 8.59:
        print(json.dumps({'raw': row['rawClipTime'], 'on': row['contact'],
                          'departureMM': row['physicalDepartureBeforeMM'], 'correctionMM': row['terminalCorrectionMM'],
                          'rimAfterMM': row['physicalDepartureAfterMM'],
                          'wristSpeed': {k: norm(v) for k, v in row.get('velocities', {}).items() if 'Wrist' in k},
                          'correctionVelocityTerms': row.get('correctionVelocityProductTerms'),
                          'correctionStepTerms': row.get('correctionVelocityStepProductTerms')}, separators=(',', ':')))
