#!/usr/bin/env python3
"""Offline derivation from saved real-actor local Qs only; no product import."""
import collections,hashlib,json,math
from pathlib import Path
B=Path('/tmp/can-production-actor-first-release-r1');OUT=Path('/tmp/can-first-pull-local-stage-review-r1')
if OUT.exists():raise RuntimeError('Do not overwrite independent evidence')
OUT.mkdir()
sha=lambda data:hashlib.sha256(data).hexdigest()
inputs={}
def load(rel):
    p=B/rel;data=p.read_bytes();inputs[str(p)]={'sha256':sha(data),'bytes':len(data)};return json.loads(data)
events=load('results/observe/observations.json');core=load('results/observe/core.json')
neutral=load('neutrality-comparison.json');result=load('results/observe/result.json')
eligibility=load('trace-eligibility.json')
if not all(neutral['checks'].values()) or neutral['status']!='PASS_EXACT_FIRST_RELEASE_WINDOW_NEUTRALITY':raise RuntimeError('Neutrality not established')
if eligibility['status']!='PASS_TRACE_CONTENT_WINDOW_ELIGIBILITY' or eligibility['observationsSha256']!=inputs[str(B/'results/observe/observations.json')]['sha256']:
    raise RuntimeError('Trace eligibility not established')
def norm(v):return math.sqrt(sum(x*x for x in v))
def sub(a,b):return [x-y for x,y in zip(a,b)]
def qn(q):
    n=norm(q);return [v/n for v in q]
def qm(a,b):
    x,y,z,w=a;u,v,t,s=b
    return [w*u+x*s+y*t-z*v,w*v-x*t+y*s+z*u,w*t+x*v-y*u+z*s,w*s-x*u-y*v-z*t]
def qi(q):return [-q[0],-q[1],-q[2],q[3]]
def log(q):
    q=qn(q)
    if q[3]<0:q=[-v for v in q]
    s=norm(q[:3]);a=2*math.atan2(s,q[3]);return [v*a/s for v in q[:3]] if s>1e-15 else [0.,0.,0.]
def gap(a,b):return norm(log(qm(qn(a),qi(qn(b)))))
def omega(a,b):return [x*60 for x in log(qm(qn(a),qi(qn(b))))]
def q(e,j):return qn(e['nodes'][j]['quaternion'])
def hand_in_chest(e):return qn(qm(qm(q(e,'shoulderR'),q(e,'elbowR')),q(e,'handR')))
frames=collections.defaultdict(list)
for e in events:
    if e['frame']['phase']=='play' and e['rawClipTime'] is not None and 6.25-1e-8<=e['rawClipTime']<=6.95+1e-8:
        frames[e['frame']['tick']].append(e)
def selected(es,tag,event,last=False):
    found=[e for e in es if e['tag']==tag and e['event']==event]
    if not found:raise RuntimeError('Missing stage '+tag+'/'+event)
    return found[-1] if last else found[0]
def passes(es,tag):
    start=selected(es,tag,'before-committed-pose')['order']
    end=selected(es,tag,'after-committed-pose')['order']
    trial={};committed={}
    for event in ('pose-before-reach','pose-after-reach','pose-after-world-turn','pose-after-twist'):
        trial[event]=selected(es,tag,event)
        eligible=[e for e in es if e['tag']==tag and e['event']==event and start<e['order']<end]
        if len(eligible)!=1:raise RuntimeError('Ambiguous committed subpass')
        committed[event]=eligible[0]
    return trial,committed
by_stage=collections.defaultdict(list);rows=[]
for tick,es in sorted(frames.items()):
    rfirst,rfinal=passes(es,'R')
    authored=selected(es,'goals','raw-reach');adjusted=selected(es,'goals','size-adjusted')
    before=selected(es,'main-R','before');after=selected(es,'main-R','after')
    physical=selected(es,'lip','physical-target');contact=selected(es,'lip','before-contact');done=selected(es,'lip','after-contact')
    actor=selected(es,'actual-adapter','after-actor');anim=selected(es,'actual-adapter','after-animator')
    lip_executed=any(e['tag']=='lip' and e['event']=='pose-after-reach' for e in es)
    if lip_executed:
        lfirst,lfinal=passes(es,'lip')
    else:
        if contact['data']['contact']!=0 or any(physical['nodes'][j]['quaternion']!=done['nodes'][j]['quaternion'] for j in ('shoulderR','elbowR','handR')):
            raise RuntimeError('Inactive terminal is not an observed exact no-op')
        # This is NOT a synthetic reach: the actual zero-weight return has no subpass.
        # Dense checkpoint arrays alias its observed after-contact no-op and label that fact.
        lfirst=lfinal={event:done for event in ('pose-before-reach','pose-after-reach','pose-after-world-turn','pose-after-twist')}
    stages={'authored_pose':authored,'size_adjusted_pose':adjusted,'main_before':before,
      'main_first_reach':rfirst['pose-after-reach'],'main_first_world_turn':rfirst['pose-after-world-turn'],
      'main_first_twist':rfirst['pose-after-twist'],'main_committed_reach':rfinal['pose-after-reach'],
      'main_committed_world_turn':rfinal['pose-after-world-turn'],'main_committed_twist':rfinal['pose-after-twist'],
      'main_after':after,'before_terminal':physical,
      'lip_first_reach':lfirst['pose-after-reach'],'lip_first_world_turn':lfirst['pose-after-world-turn'],
      'lip_first_twist':lfirst['pose-after-twist'],'lip_committed_reach':lfinal['pose-after-reach'],
      'lip_committed_world_turn':lfinal['pose-after-world-turn'],'lip_committed_twist':lfinal['pose-after-twist'],
      'after_terminal':done,'after_animator':anim,'after_real_actor':actor}
    row={'tick':tick,'play_frame':authored['frame']['index'],'rawClipTime':authored['rawClipTime'],
         'weights':contact['data'],'play':selected(es,'play','begin')['data'],
         'terminal_subpasses_executed':lip_executed,
         'inactive_checkpoint_policy':None if lip_executed else 'Observed exact after-contact no-op aliases; no reach/world-turn/twist executed.',
         'main_chosen':selected(es,'R','before-committed-pose')['data'],
         'lip_chosen':selected(es,'lip','before-committed-pose')['data'] if lip_executed else None,
         'main_input':selected(es,'R','bring-input')['data'],'lip_input':selected(es,'lip','bring-input')['data'],
         'main_pole_input':selected(es,'R','bring-pole-input')['data'],
         'main_pole':selected(es,'R','bring-pole')['data'],'lip_pole':selected(es,'lip','bring-pole')['data'] if lip_executed else None,
         'first_to_committed':{j:{'main_angle':gap(q(rfirst['pose-after-twist'],j),q(rfinal['pose-after-twist'],j)),
                                  'lip_angle':gap(q(lfirst['pose-after-twist'],j),q(lfinal['pose-after-twist'],j))} for j in ('shoulderR','elbowR','handR')},
         'terminal_hand_in_chest_angle':gap(hand_in_chest(physical),hand_in_chest(done)),
         'after_terminal_to_real_actor_q_exact':all(done['nodes'][j]['quaternion']==actor['nodes'][j]['quaternion'] for j in ('shoulderR','elbowR','handR')),
         'stages':{}}
    for name,e in stages.items():
        qs={j:q(e,j) for j in ('shoulderR','elbowR','handR')};qs['hand_in_chest']=hand_in_chest(e)
        entry={'tick':tick,'rawClipTime':e['rawClipTime'],'qs':qs};by_stage[name].append(entry)
        row['stages'][name]={'order':e['order'],'qs':qs,
                            'checkpoint_subpass_executed':lip_executed if name.startswith(('lip_first','lip_committed')) else True}
    rows.append(row)
for name,a in by_stage.items():
    for i,e in enumerate(a):
        target=rows[i]['stages'][name]
        target['motion']={}
        for j in e['qs']:
            w=omega(e['qs'][j],a[i-1]['qs'][j]) if i else None
            previous=omega(a[i-1]['qs'][j],a[i-2]['qs'][j]) if i>1 else None
            target['motion'][j]={'omega':w,'speed':norm(w) if w else None,
              'delta_omega':sub(w,previous) if previous else None,'delta_omega_norm':norm(sub(w,previous)) if previous else None}
summaries={}
for name in by_stage:
    summaries[name]={}
    for j in ('handR','elbowR','hand_in_chest'):
        eligible=[r for r in rows if r['stages'][name]['motion'][j]['delta_omega_norm'] is not None and 6.3<=r['rawClipTime']<=6.9]
        p=max(eligible,key=lambda r:r['stages'][name]['motion'][j]['delta_omega_norm'])
        summaries[name][j]={'peak_raw_time':p['rawClipTime'],'peak_delta_omega':p['stages'][name]['motion'][j]['delta_omega_norm'],
                           'speed_at_peak':p['stages'][name]['motion'][j]['speed']}
focus=[r for r in rows if any(abs(r['rawClipTime']-t)<1e-8 for t in (6.583333333333333,6.6,6.616666666666667,6.633333333333333,6.65,6.666666666666667,6.683333333333333))]
fitter_events=[{'frame':e['frame'],'rawClipTime':e['rawClipTime'],'event':e['event']} for e in events if e['tag']=='actual-adapter' and 'fitter' in e['event']]
stable=all(sha(Path(path).read_bytes())==record['sha256'] for path,record in inputs.items())
if not stable:raise RuntimeError('Saved input changed')
out={'kind':'Independent offline FIRST-PULL local-Q first-trial/committed real-actor stage decomposition',
 'inputs':inputs,'inputs_stable':stable,'constructor':result['constructorObservations'],
 'core_sha256':result['coreSha256'],'manifest_sha256':result['manifestSha256'],'harness_sha256':result['scriptSha256'],
 'neutrality_checks':len(neutral['checks']),'all_neutral':all(neutral['checks'].values()),
 'peaks':summaries,'focus_rows':focus,'rows':rows,
 'terminal_hand_in_chest_angle_max':max(r['terminal_hand_in_chest_angle'] for r in rows),
 'post_terminal_actor_arm_exact_all':all(r['after_terminal_to_real_actor_q_exact'] for r in rows),
 'fitter_events':fitter_events,
 'limits':['Only saved438-frame natural Johansson opened-can take; no replay or new assertion.',
  'Joint omega uses parent-local spatial chart; hand_in_chest uses product of three local rotations. Neither is labelled world omega.',
  'Same-frame hand-in-chest orientation invariance implies parent-fixed world orientation invariance; cached matrices were not used.',
  'No wrist/lip/can world-position reconstruction or actual mesh clearance is performed here.',
  'No global weighting/bias/single-target variant or new threshold is evaluated.',
  'Inactive terminal subpass checkpoints alias the observed exact no-op output and are explicitly labelled; they are not invented executed poses.',
  'Any future repair must preserve selected1f440/ed4 release candidate as its implementation base.']}
(OUT/'report.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n')
(OUT/'analysis.py').write_bytes(Path(__file__).read_bytes())
key=next(r for r in rows if abs(r['rawClipTime']-6.65)<1e-8)
print(json.dumps({'report':str(OUT/'report.json'),'frames':len(rows),'stable':stable,
 'terminalHandInChestAngleMax':out['terminal_hand_in_chest_angle_max'],'postActorExact':out['post_terminal_actor_arm_exact_all'],
 'fitterEvents':fitter_events,'at6_65':{name:{j:{field:state['motion'][j][field] for field in ('speed','delta_omega_norm')} for j in ('handR','elbowR','hand_in_chest')} for name,state in key['stages'].items()},
 'firstToCommittedAt6_65':key['first_to_committed']},allow_nan=False))
