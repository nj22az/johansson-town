"""Offline stage allocation from the exact neutral first-pull capture only."""
from pathlib import Path
import hashlib
import json
import math

BASE = Path('/tmp/can-production-actor-first-release-r1')
OUT = BASE / 'offline-causal'
assert not OUT.exists(), 'Retain previous evidence'
assert json.loads((BASE / 'neutrality-comparison.json').read_text())['status'] == 'PASS_EXACT_FIRST_RELEASE_WINDOW_NEUTRALITY'
eligible = json.loads((BASE / 'trace-eligibility.json').read_text())
assert eligible['status'] == 'PASS_TRACE_CONTENT_WINDOW_ELIGIBILITY'
path = BASE / 'results/observe/observations.json'
assert hashlib.sha256(path.read_bytes()).hexdigest() == eligible['observationsSha256']
trace = json.loads(path.read_text())
norm = lambda v: math.hypot(*v)
sub = lambda a, b: [x-y for x, y in zip(a, b)]
dot = lambda a, b: sum(x*y for x, y in zip(a, b))


def multiply(a, b):
    x, y, z, w = a; u, v, t, s = b
    return [w*u+x*s+y*t-z*v, w*v-x*t+y*s+z*u, w*t+x*v-y*u+z*s, w*s-x*u-y*v-z*t]


def delta(a, b):
    q = multiply(a, [-b[0], -b[1], -b[2], b[3]])
    x, y, z, w = q
    if w < 0:
        x, y, z, w = -x, -y, -z, -w
    s = math.hypot(x, y, z)
    return [2*x, 2*y, 2*z] if s < 1e-12 else [v/s*2*math.atan2(s, w) for v in [x, y, z]]


groups = {}
for event in trace:
    if event['rawClipTime'] is not None and 6.25-1e-9 <= event['rawClipTime'] <= 6.95+1e-9:
        groups.setdefault(event['frame']['tick'], []).append(event)


def first(events, tag, event, fallback=None):
    found = [e for e in events if e['tag'] == tag and e['event'] == event]
    return found[0] if found else fallback


rows = []
for tick, events in sorted(groups.items()):
    native = first(events, 'goals', 'raw-reach')
    main = first(events, 'main-R', 'after')
    soft = first(events, 'wrist', 'after-soft', main)
    before = first(events, 'lip', 'before-contact')
    after = first(events, 'lip', 'after-contact')
    assert before and after
    states = {'native': native, 'main_first_reach': first(events, 'R', 'pose-after-reach'),
              'main_first_world_restore': first(events, 'R', 'pose-after-world-turn'),
              'main_first_twist': first(events, 'R', 'pose-after-twist'), 'main_final': main, 'soft': soft,
              'terminal_first_reach': first(events, 'lip', 'pose-after-reach', soft),
              'terminal_first_world_restore': first(events, 'lip', 'pose-after-world-turn', soft),
              'terminal_first_twist': first(events, 'lip', 'pose-after-twist', soft),
              'terminal_final': after, 'after_animator': first(events, 'actual-adapter', 'after-animator'),
              'after_actor': first(events, 'actual-adapter', 'after-actor')}
    q = {name: {joint: event['nodes'][joint]['quaternion'] for joint in ['shoulderR', 'elbowR', 'handR']} for name, event in states.items()}
    target = first(events, 'lip', 'bring-weighted-point')
    pole = first(events, 'lip', 'bring-pole')
    pole_input = first(events, 'lip', 'bring-pole-input')
    committed = first(events, 'lip', 'before-committed-pose')
    before_matrix, after_matrix = before['prop']['matrixWorld'], after['prop']['matrixWorld']
    row = {'tick': tick, 'actualRawClipTime': before['data']['t'], 'contact': before['data']['contact'],
           'terminalBranchExecuted': target is not None, 'terminalPoint': target['data'] if target else None,
           'pole': pole['data'] if pole else None, 'poleInput': pole_input['data'] if pole_input else None,
           'committed': committed['data'] if committed else None, 'targetData': before['data'],
           'localQ': q,
           'sameFrameTerminalTurn': {j: norm(delta(q['terminal_final'][j], q['soft'][j])) for j in ['shoulderR', 'elbowR', 'handR']},
           'worldCanTranslationChangeMM': norm(sub(after_matrix[12:15], before_matrix[12:15]))*1000,
           'worldCanMatrixMaxComponentChange': max(abs(a-b) for a, b in zip(before_matrix, after_matrix)),
           'actualAdapterArmExact': all(q['terminal_final'][j] == q['after_animator'][j] == q['after_actor'][j] for j in ['shoulderR', 'elbowR', 'handR'])}
    if target:
        data = target['data']; pd = pole['data']; bias = pole_input['data']
        row['weightedPointChangeM'] = norm(sub(data['aim'], data['at']))
        row['weightedPointExactlyUnchanged'] = data['aim'] == data['at']
        row['weightedWristTargetExactlyUnchanged'] = pd['to'] == pd['wrist']
        row['mathematicalDemandM'] = data['w'] * data['d']
        row['unconditionalProjectedBiasMM'] = .003*1.048*bias['authority']*norm(bias['bend'])*1000
        row['unbiasedElbowProjectionMM'] = norm(bias['out'])*1000
        S, E, W, T = pd['shoulder'], pd['elbow'], pd['wrist'], pd['to']
        a, b, r = norm(sub(E, S)), norm(sub(W, E)), norm(sub(T, S))
        row['reachSlackMM'] = (a+b-r)*1000
        row['targetElbowBendDegrees'] = math.degrees(math.acos(max(-1, min(1, (r*r-a*a-b*b)/(2*a*b)))))
    rows.append(row)

for i, row in enumerate(rows):
    if i:
        previous = rows[i-1]
        row['omega'] = {stage: {joint: [x*60 for x in delta(q[joint], previous['localQ'][stage][joint])]
                               for joint in ['shoulderR', 'elbowR', 'handR']} for stage, q in row['localQ'].items()}
    if i > 1:
        row['vectorVelocityChange'] = {stage: {joint: norm(sub(w[joint], rows[i-1]['omega'][stage][joint]))
                                             for joint in ['shoulderR', 'elbowR', 'handR']} for stage, w in row['omega'].items()}
OUT.mkdir()
report = {'status': 'EXACT_NEUTRAL_ACTOR_FIRST_PULL_SAVED_STAGE_DECOMPOSITION',
          'traceSha256': eligible['observationsSha256'], 'sourceMotion': 'unchanged73945',
          'rows': rows, 'all43AdapterArmsUnchanged': all(r['actualAdapterArmExact'] for r in rows),
          'limits': ['Saved JSON only; no replay, source import, alternate solver or curve.',
                     'First reach/restoration samples are real original trial stages; absent zero-contact stages use the actual preterminal pose.',
                     'No new implementation; selected1f440/ed4 remains the future repair base.']}
(OUT / 'stage-decomposition.json').write_text(json.dumps(report, indent=2)+'\n')
for row in rows:
    if 6.59 < row['actualRawClipTime'] < 6.67:
        print(json.dumps({'raw': row['actualRawClipTime'], 'contact': row['contact'], 'branch': row['terminalBranchExecuted'],
                          'pointDemandM': row.get('mathematicalDemandM'), 'pointExactlyUnchanged': row.get('weightedPointExactlyUnchanged'),
                          'poleBiasMM': row.get('unconditionalProjectedBiasMM'), 'projectionMM': row.get('unbiasedElbowProjectionMM'),
                          'terminalHandTurn': row['sameFrameTerminalTurn']['handR'],
                          'handVectorSteps': {stage: value['handR'] for stage, value in row.get('vectorVelocityChange', {}).items()}}, separators=(',', ':')))
