#!/usr/bin/env python3
"""Read new1f440 candidate versus REUSED closed0dd official reports; no audit execution."""
import argparse
import hashlib
import json
from pathlib import Path
import re

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--base',default='/workspace/johansson-checks/can-release-key-bake-r1')
ap.add_argument('--out',default='/workspace/johansson-checks/can-release-key-bake-r1/native-runtime-validation/official-audit-comparison.json')
args=ap.parse_args();BASE=Path(args.base).resolve();OUT=Path(args.out).resolve()
CONTROL_BASE=Path('/workspace/johansson-checks/can-native-bake-r1')
CONTROL_AUDIT_SHA='84a8d2a6a9cbbf297304ee52866d7896587c7d4280c79eaa6873f3a37eef7ccc'
if not OUT.is_relative_to(BASE/'native-runtime-validation') and not OUT.is_relative_to(Path('/tmp')):
    raise RuntimeError('Analysis output must be external to both isolated graphs')
if OUT.exists():raise RuntimeError('Do not overwrite a retained audit comparison')
MOVES=('DrinkCan','DrinkCanOpened')
CHECKS=('ease','anticipation','arcs','overlap','twins','squash','volume')
RESULTS={'pass','fail','n/a','excluded'}
FIXED_SHA='47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96'
READ={}
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(path):
    path=Path(path).resolve();data=path.read_bytes();record={'bytes':len(data),'sha256':sha(data)}
    if str(path) in READ and READ[str(path)]!=record:raise RuntimeError('Input changed: '+str(path))
    READ[str(path)]=record;return data
def load(path):return json.loads(read(path))
def tuples(b):return {(move,check,body) for move,checks in b['failures'].items() for check,bodies in checks.items() for body in bodies}
def key(t):return {'move':t[0],'check':t[1],'body':t[2]}
def sorted_keys(values):return [key(t) for t in sorted(values)]
def combined(statuses):
    return 'excluded' if 'excluded' in statuses else 'fail' if 'fail' in statuses else 'pass' if 'pass' in statuses else 'n/a'

pre=load(BASE/'preflight.json');completion=load(BASE/'completion.json')
native_identity=load(CONTROL_BASE/'native-numeric-ab-r1/report.json')
roots={'control':Path(pre['closedControlRoot']).resolve(),'candidate':Path(pre['town']).resolve()}
log_bases={'control':CONTROL_BASE,'candidate':BASE}
paths={role:root/'output/native-can-official-audit/animation-audit.json' for role,root in roots.items()}
if not all(path.is_file() for path in paths.values()):
    raise RuntimeError('Both completed official reports must already exist; no watcher or generation is performed')
reports={role:load(path) for role,path in paths.items()}
if READ[str(paths['control'])]['sha256']!=CONTROL_AUDIT_SHA:
    raise RuntimeError('The reused CLOSED0dd official report changed')
baselines={role:load(root/'tests/animation-principles.baseline.json') for role,root in roots.items()}
for role,root in roots.items():
    if READ[str((root/'tests/animation-principles.baseline.json').resolve())]['sha256']!=FIXED_SHA:
        raise RuntimeError('Original fixed baseline changed: '+role)
    for relative in ('tools/animation-audit.mjs','src/avatars/motions/drink-can.js'):
        path=root/relative;data=read(path)
        expected=(native_identity['used_inputs'][str(path)]['sha256'] if role=='control' else
                  completion['outputs'][relative]['sha256'] if relative=='src/avatars/motions/drink-can.js' else
                  pre['expectedCandidateInputHashes'][relative])
        if sha(data)!=expected:
            raise RuntimeError('Audited source/output differs from measured native graph: '+role+'/'+relative)
if baselines['control']!=baselines['candidate']:raise RuntimeError('Isolated baselines differ')
baseline=baselines['control'];fixed=tuples(baseline)
if len(fixed)!=1009:raise RuntimeError('Unexpected fixed global tuple count')
bodies=baseline['bodies']
scope={(move,check,body) for move in MOVES for check in CHECKS for body in bodies}
if len(scope)!=42:raise RuntimeError('Expected two moves, three default bodies and seven checks')
for role,r in reports.items():
    if r['bodies']!=bodies or r['fps']!=baseline['fps'] or r['fps']!=60:raise RuntimeError('Body order/FPS changed: '+role)
    if r['excluded']!=baseline['excluded']:raise RuntimeError('Exclusions differ from fixed baseline: '+role)
    if set(r['moves'])!=set(MOVES):raise RuntimeError('Targeted move population changed: '+role)
    for move in MOVES:
        row=r['moves'][move]
        if set(row['bodies'])!=set(bodies) or set(row['checks'])!=set(CHECKS):raise RuntimeError('Missing body/combined check')
        for body in bodies:
            checks=row['bodies'][body]['checks']
            if set(checks)!=set(CHECKS):raise RuntimeError('Missing body check: '+role+'/'+move+'/'+body)
            if any(value.get('result') not in RESULTS for value in checks.values()):raise RuntimeError('Unknown result status')
        for check in CHECKS:
            statuses=[row['bodies'][body]['checks'][check]['result'] for body in bodies]
            if row['checks'][check]!=combined(statuses):raise RuntimeError('Move rollup does not match body payloads')
if reports['control']['thresholds']!=reports['candidate']['thresholds']:raise RuntimeError('A/B thresholds changed')
if read(roots['control']/'tools/animation-audit.mjs')!=read(roots['candidate']/'tools/animation-audit.mjs'):
    raise RuntimeError('Official recorder/analyzer source differs between graphs')

def check(role,t):return reports[role]['moves'][t[0]]['bodies'][t[2]]['checks'][t[1]]
failed={role:{t for t in scope if check(role,t)['result']=='fail'} for role in reports}
scoped=fixed&scope
rows=[]
for t in sorted(scope):
    a,b=check('control',t),check('candidate',t)
    rows.append({**key(t),'fixed_baseline_fail':t in fixed,
                 'control':a,'candidate':b,'status_changed':a['result']!=b['result'],
                 'full_diagnostic_payload_changed':a!=b,
                 'primary':{role:reports[role]['moves'][t[0]]['bodies'][t[2]].get('primary') for role in reports},
                 'register':{role:reports[role]['moves'][t[0]].get('register') for role in reports}})

def role_sets(role):
    f=failed[role]
    return {'observed_fail_count':len(f),'observed_fails':sorted_keys(f),
            'fixed_baseline_inherited_fails':sorted_keys(f&fixed),
            'fixed_baseline_additions':sorted_keys(f-fixed),
            'fixed_baseline_no_longer_fail':[dict(**key(t),actual_status=check(role,t)['result'],diagnostics=check(role,t)) for t in sorted(scoped-f)],
            'no_fixed_baseline_additions':not(f-fixed)}

focused={}
for role,root in roots.items():
    focused[role]={}
    for suite,expected_count in (('drink-can',9),('drink-handoff',11),('drink-grip',4)):
        status_path=log_bases[role]/'logs'/(role+'-'+suite+'-test.status.json')
        log_path=log_bases[role]/'logs'/(role+'-'+suite+'-test.txt')
        if not status_path.is_file() or not log_path.is_file():raise RuntimeError('Focused test evidence is not yet complete')
        status=load(status_path);text=read(log_path).decode()
        expected_argv=['node','--test','--test-concurrency=1','tests/'+suite+'.test.mjs']
        if status['argv']!=expected_argv:raise RuntimeError('Unexpected focused test argv')
        if status.get('cwd') is not None and Path(status['cwd']).resolve()!=root:raise RuntimeError('Unexpected focused test cwd')
        if Path(status['log']).resolve()!=log_path:raise RuntimeError('Focused status points to another log')
        counts={}
        for label in ('tests','pass','fail','cancelled','skipped','todo'):
            found=re.findall(r'^(?:ℹ|#)\s+'+label+r'\s+(\d+)\s*$',text,re.M)
            counts[label]=int(found[-1]) if found else None
        maxima=None
        found=re.search(r'^Measured drink handoff maxima:\s*(\{[^\n]+\})\s*$',text,re.M)
        if found:maxima=json.loads(found.group(1))
        diagnostics=[line for line in text.splitlines() if line.startswith('ℹ ') and
                     any(token in line for token in ('Maximum','maximum','full-ownership'))]
        focused[role][suite]={'status':status,'summary_counts':counts,'expected_tests':expected_count,
            'reused_closed_control_not_rerun':role=='control',
            'all_pass':status['exit_code']==0 and counts['tests']==expected_count and counts['pass']==expected_count and
                       all(counts[label]==0 for label in ('fail','cancelled','skipped','todo')),
            'shared_motionCheck_observed_maxima_exact_JSON':maxima,
            'printed_diagnostics_retained_as_rounded_strings':diagnostics,
            'cwd_recorded_in_status':'cwd' in status,
            'provenance_limit':'A missing status cwd is retained as missing, not filled from the expected graph. Printed decimal0.000mm is not literal zero error.'}

official_statuses={}
for role,root in roots.items():
    path=log_bases[role]/'logs'/(role+'-native-can-official-audit.status.json')
    status=load(path)
    if status['argv']!=['node','tools/animation-audit.mjs','--moves','DrinkCan,DrinkCanOpened','--out','output/native-can-official-audit','--quiet']:
        raise RuntimeError('Unexpected official audit argv')
    if Path(status['cwd']).resolve()!=root or status['exit_code']!=0:raise RuntimeError('Audit did not close normally in the expected isolated graph')
    read(Path(status['log']))
    official_statuses[role]={'status':status,'reused_closed_control_not_rerun':role=='control'}

stable=all(sha(Path(path).read_bytes())==record['sha256'] for path,record in READ.items())
if not stable:raise RuntimeError('An input report/source/baseline changed during extraction')
OUT.parent.mkdir(parents=True,exist_ok=True)
source=Path(__file__).read_bytes();(OUT.parent/'official-audit-comparison-source.py').write_bytes(source)
result={'kind':'Read-only NEW1f440 candidate versus REUSED closed0dd official targeted reports; not an audit execution',
        'reused_control':{'base':str(CONTROL_BASE),'audit_sha256':CONTROL_AUDIT_SHA,'test_and_audit_processes_not_rerun':True},
        'source_stable':stable,'moves':list(MOVES),'bodies':bodies,'checks':list(CHECKS),'status_rows':len(rows),
        'fixed_baseline':{'sha256':FIXED_SHA,'global_tuple_count':len(fixed),
                          'scoped_tuple_count':len(scoped),'scoped_tuples':sorted_keys(scoped)},
        'roles':{role:role_sets(role) for role in reports},
        'candidate_vs_control':{
            'new_failures':sorted_keys(failed['candidate']-failed['control']),
            'removed_failures':[dict(**key(t),actual_candidate_status=check('candidate',t)['result']) for t in sorted(failed['control']-failed['candidate'])],
            'unchanged_failures':sorted_keys(failed['control']&failed['candidate']),
            'all_status_transitions':[{**key((row['move'],row['check'],row['body'])),'control':row['control']['result'],'candidate':row['candidate']['result']} for row in rows if row['status_changed']]},
        'rows':rows,'report_metadata':{role:{k:r.get(k) for k in ('generated','seconds','fps','bodies','thresholds','excluded')} for role,r in reports.items()},
        'focused_tests':focused,'all_focused_tests_pass':all(case['all_pass'] for suites in focused.values() for case in suites.values()),
        'official_statuses':official_statuses,
        'used_inputs':READ,'analysis_source_sha256':sha(source),
        'limitations':['Only two moves/three default bodies; no full-suite or whole-game acceptance.',
                       'Official recorder/caller order remains unchanged; no actor-fitter transform was substituted.',
                       'No pass is inferred from missing results: all42 result payloads are required.',
                       'A cleared baseline FAIL may now be pass/n-a/excluded; its actual status is retained.',
                       'Native control regeneration differences and actual held-boundary suites remain separate evidence.',
                       'No thresholds, exclusions, source graph, official report or baseline was edited.']}
OUT.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
(OUT.parent/'official-audit-comparison.sha256').write_text(sha(OUT.read_bytes())+'  '+OUT.name+'\n')
print(json.dumps({'report':str(OUT),'sourceStable':stable,'control':result['roles']['control'],
                  'candidate':result['roles']['candidate'],'candidateVsControl':result['candidate_vs_control']},allow_nan=False))
