"""Saved official reports/actual actor arrays only. No imports, audit or replay."""
from pathlib import Path
import hashlib
import json
import math
import re

BASE = Path('/workspace/johansson-checks/can-terminal-bias-owner-r1')
AB = Path('/tmp/can-terminal-bias-owner-r1')
OUT = BASE / 'native-runtime-validation'
assert not OUT.exists(), 'Preserve any previous comparison'
used = {}
def read(path):
    path = Path(path).resolve(); data = path.read_bytes()
    pin = {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
    assert str(path) not in used or used[str(path)] == pin
    used[str(path)] = pin
    return data
def load(path): return json.loads(read(path))
pre = load(BASE / 'preflight.json')
roots = {'control': Path(pre['closedSelectedRoot']), 'candidate': Path(pre['town'])}
log_roots = {'control': Path(pre['closedSelectedRoot']).parents[1], 'candidate': BASE}
paths = {k: p / 'output/native-can-official-audit/animation-audit.json' for k,p in roots.items()}
reports = {k: load(p) for k,p in paths.items()}
assert used[str(paths['control'].resolve())]['sha256'] == 'b2b652ce6e1b964d6abe0f7daccbc389218d33a74518329ca8bdba9123b9f88d'
assert used[str(paths['candidate'].resolve())]['sha256'] == 'd95fd75646db89379d508af45aafef3329ea9707a604171523f7b61b8d2f35ba'
baseline = load(roots['candidate'] / 'tests/animation-principles.baseline.json')
assert used[str((roots['candidate'] / 'tests/animation-principles.baseline.json').resolve())]['sha256'] == pre['fixedBaselineSha256']
assert read(roots['control'] / 'tests/animation-principles.baseline.json') == read(roots['candidate'] / 'tests/animation-principles.baseline.json')
assert read(roots['control'] / 'tools/animation-audit.mjs') == read(roots['candidate'] / 'tools/animation-audit.mjs')
assert read(roots['control'] / 'src/avatars/motions/drink-can.js') == read(roots['candidate'] / 'src/avatars/motions/drink-can.js')
assert reports['control']['thresholds'] == reports['candidate']['thresholds']
assert reports['control']['excluded'] == reports['candidate']['excluded'] == baseline['excluded']
def rows(r): return {(m,c,b): v for m,x in r['moves'].items() for b,y in x['bodies'].items() for c,v in y['checks'].items()}
all_rows = {k: rows(r) for k,r in reports.items()}
assert set(all_rows['control']) == set(all_rows['candidate']) and len(all_rows['candidate']) == 42
fixed = {(m,c,b) for m,x in baseline['failures'].items() for c,bs in x.items() for b in bs}
assert len(fixed) == 1009
failed = {k: {t for t,v in r.items() if v['result'] == 'fail'} for k,r in all_rows.items()}
def nums(a,b,path=''):
    if isinstance(a,(int,float)) and not isinstance(a,bool) and isinstance(b,(int,float)) and not isinstance(b,bool):
        return [{'path': path, 'control': a, 'candidate': b, 'delta': b-a}] if a != b else []
    if isinstance(a,dict) and isinstance(b,dict):
        return [x for k in sorted(set(a)&set(b)) for x in nums(a[k],b[k],path+'.'+k)]
    if isinstance(a,list) and isinstance(b,list):
        return [x for i,(x,y) in enumerate(zip(a,b)) for x in nums(x,y,path+'['+str(i)+']')]
    return []
def criteria(t,v):
    if t[1] == 'ease': items = v.get('failures', [])
    elif t[1] == 'arcs': items = [x for x in v.get('list', []) if x.get('ok') is False]
    elif t[1] == 'overlap': items = [x for x in v.get('gaps', []) if x.get('ok') is False]
    else:
        assert v['result'] != 'fail', 'Unhandled failing criterion; retain rather than summarize incompletely'
        items = []
    out = {}
    for x in items:
        identity = {k: x[k] for k in ['joint','kind','at','from','to'] if k in x}
        key = json.dumps([list(t),identity],sort_keys=True)
        out[key] = {'tuple': list(t), 'identity': identity, 'payload': x}
    return out
criterion_maps = {k: {} for k in reports}
comparison = []
for t in sorted(all_rows['candidate']):
    a,b = (all_rows[k][t] for k in ['control','candidate'])
    for k,v in [('control',a),('candidate',b)]: criterion_maps[k].update(criteria(t,v))
    comparison.append({'tuple': list(t), 'fixedBaselineFail': t in fixed, 'control': a, 'candidate': b,
                       'statusChanged': a['result'] != b['result'], 'anyPayloadChanged': a != b,
                       'allCommonNumericFieldChanges': nums(a,b),
                       'structureOrListLengthChanged': {k: [len(a[k]),len(b[k])] for k in set(a)&set(b) if isinstance(a[k],list) and isinstance(b[k],list) and len(a[k]) != len(b[k])}})
ca,cb = criterion_maps['control'],criterion_maps['candidate']
criterion_changes = {'removed': [ca[k] for k in sorted(set(ca)-set(cb))],
                     'new': [cb[k] for k in sorted(set(cb)-set(ca))],
                     'retained': [{'control':ca[k],'candidate':cb[k],'metricsChanged':ca[k]!=cb[k]} for k in sorted(set(ca)&set(cb))]}
focused = {}
for role in ['control','candidate']:
    focused[role] = {}
    for suite,count in [('drink-can',9),('drink-handoff',11),('drink-grip',4)]:
        stem = 'candidate-'+suite+'-test'
        s = load(log_roots[role]/'logs'/(stem+'.status.json'))
        text = read(log_roots[role]/'logs'/(stem+'.txt')).decode()
        counts = {k:int(re.findall(r'^(?:ℹ|#)\s+'+k+r'\s+(\d+)\s*$',text,re.M)[-1]) for k in ['tests','pass','fail','skipped','cancelled','todo']}
        assert s.get('exitCode',s.get('exit_code')) == 0 and counts['tests'] == counts['pass'] == count
        assert all(counts[k] == 0 for k in ['fail','skipped','cancelled','todo'])
        maxima = re.search(r'^Measured drink handoff maxima:\s*(\{[^\n]+\})',text,re.M)
        focused[role][suite] = {'status':s,'counts':counts,'reusedNotRerun':role=='control',
                               'rawHandoffMaxima':json.loads(maxima.group(1)) if maxima else None}
    s = load(log_roots[role]/'logs/candidate-native-can-official-audit.status.json')
    assert s.get('exitCode',s.get('exit_code')) == 0
    read(s['log'])
details_path = AB/'offline-comparison/details.json'
details = load(details_path)
assert used[str(details_path.resolve())]['sha256'] == '2f4a700e5c8070c2f8e1b912ad0b405273c6ead78d478abfa673c140194128f3'
raw_slice = {k: [{f:x[f] for f in ['index','tick','playIndex','rawClipTime','gestureTime','levels','cue','wrist','can','rim','lip','lipErrorM','jointMotion','wristAnatomy']} for x in details['perVariant'][k] if x['rawClipTime'] is not None and 7.10 <= x['rawClipTime'] <= 7.267] for k in ['control','candidate']}
comparison_source = read(Path(__file__))
assert all(hashlib.sha256(Path(p).read_bytes()).hexdigest() == pin['sha256'] for p,pin in used.items())
OUT.mkdir()
(OUT/'new-hand-step-saved-actor-history.json').write_text(json.dumps({'status':'SAVED_ACTOR_ROWS_ONLY_NO_REPLAY','sourceSha256':used[str(details_path.resolve())]['sha256'],
    'officialPrecisionLimit':'Official step=.500/by=.40 and elapsed3.967 are rounded; no exact unrounded official ratio or stroke bounds are serialized.',
    'clock':'Official label frame238/60=3.966667; first sampled pose is already+1/60, hence normal raw3.2+239/60≈7.183333. Nearby7.166667 is also retained.',
    'scope':'Actual seed7 standing opened actor; not relabelled as the official phase0 recorder.', 'rows':raw_slice},indent=2)+'\n')
result = {'status':'UNCHANGED_FOCUSED_VALIDATION_AND_SAVED_REPORT_COMPARISON_COMPLETE_NOT_PROMOTION',
          'sourceStable':True,'fixedBaselineSha256':pre['fixedBaselineSha256'],'globalFixedTuples':1009,'statusRows':42,
          'roles':{k:{'fails':sorted(failed[k]),'failCount':len(failed[k]),'fixedAdditions':sorted(failed[k]-fixed),'scopedRemovals':sorted((fixed&set(all_rows[k]))-failed[k])}for k in reports},
          'candidateVsSelectedControl':{'newFailTuples':sorted(failed['candidate']-failed['control']),'removedFailTuples':sorted(failed['control']-failed['candidate'])},
          'criterionChanges':criterion_changes,'all42FullPayloadComparisons':comparison,'focusedTests':focused,
          'newCriterionActualHistory':'new-hand-step-saved-actor-history.json','usedInputs':used,
          'limits':['All official numeric payloads retain their printed precision; no passing missing ratio is invented.',
                    'Every common continuous numeric field and every full check payload is retained, including changed segment lists.',
                    'No audit rerun/actor replay/native bake/source/threshold/baseline change.',
                    'One new opened hand-step criterion remains despite tuple improvement; no opened-ease/full-compliance claim.']}
(OUT/'report.json').write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
(OUT/'analysis-source.py').write_bytes(comparison_source)
print(json.dumps({'report':str(OUT/'report.json'),'sourceStable':True,'roles':result['roles'],'tupleChanges':result['candidateVsSelectedControl'],'criterionChanges':criterion_changes},indent=2))
