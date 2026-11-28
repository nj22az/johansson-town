#!/usr/bin/env python3
"""Read numeric normal-generator outputs only; no JS/Blender/player execution."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import struct
import sys

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--base',default='/workspace/johansson-checks/can-release-key-bake-r1')
ap.add_argument('--out',default='/workspace/johansson-checks/can-release-key-bake-r1/native-numeric-ab-r1')
args=ap.parse_args()
BASE=Path(args.base).resolve();OUT=Path(args.out).resolve()
if OUT.exists() and any(OUT.iterdir()):raise RuntimeError('Analysis output must be fresh')
if not OUT.is_relative_to(BASE) and not OUT.is_relative_to(Path('/tmp')):raise RuntimeError('External output required')
OUT.mkdir(parents=True,exist_ok=True)
READ={}
sha=lambda data:hashlib.sha256(data).hexdigest()

def read(path):
    path=Path(path).resolve();data=path.read_bytes();digest=sha(data)
    previous=READ.get(str(path))
    if previous and previous['sha256']!=digest:raise RuntimeError('Input changed during analysis: '+str(path))
    READ[str(path)]={'sha256':digest,'bytes':len(data)}
    return data

def load(path):return json.loads(read(path))
def motion(path):
    data=read(path).decode();token='export default '
    if data.count(token)!=1:raise RuntimeError('Expected one literal motion export')
    raw=data.split(token,1)[1].strip()
    if not raw.endswith(';'):raise RuntimeError('Unexpected motion module suffix')
    return json.loads(raw[:-1])
def write(name,obj):
    path=OUT/name;path.write_text(json.dumps(obj,indent=2,allow_nan=False)+'\n');return str(path)
def norm(v):return math.sqrt(sum(x*x for x in v))
def sub(a,b):return [x-y for x,y in zip(a,b)]
def qn(q):
    n=norm(q)
    if n<.1 or n>2:raise RuntimeError('Invalid quaternion norm')
    return [v/n for v in q]
def qm(a,b):
    x,y,z,w=a;u,v,t,s=b
    return [w*u+x*s+y*t-z*v,w*v-x*t+y*s+z*u,w*t+x*v-y*u+z*s,w*s-x*u-y*v-z*t]
def qi(q):return [-q[0],-q[1],-q[2],q[3]]
def qlog(q):
    q=qn(q)
    if q[3]<0:q=[-v for v in q]
    n=norm(q[:3]);angle=2*math.atan2(n,q[3])
    return [v*angle/n for v in q[:3]] if n>1e-15 else [0.,0.,0.]
def qdelta(a,b):return [0.,0.,0.] if a==b else qlog(qm(qn(a),qi(qn(b))))
def angle(a,b):return norm(qdelta(a,b))
def loc(i):return {'index':i,'source_frame':i+1,'native_time':i/30}
def ranges(indices):
    result=[]
    for i in indices:
        if result and i==result[-1][-1]+1:result[-1][-1]=i
        else:result.append([i,i])
    return [{'first':loc(a),'last':loc(b),'count':b-a+1} for a,b in result]
def support(indices):
    return {'count':len(indices),'indices':indices,'ranges':ranges(indices),
            'early_before_frame253':[i+1 for i in indices if i+1<253],
            'later_after_frame270':[i+1 for i in indices if i+1>270],
            'outside_authored_can_release_boundary':[i+1 for i in indices if not 258<=i+1<=266],
            'outside_observed_release_window':[i+1 for i in indices if not 8.25<=i/30<=8.95]}
def peak(values,indices=None):
    indices=list(range(len(values))) if indices is None else list(indices)
    if not indices:return None
    i=max(indices,key=lambda i:values[i]);return {**loc(i),'value':values[i]}
def summary(values,indices=None):
    indices=list(range(len(values))) if indices is None else list(indices)
    return {'count':len(indices),'min':min((values[i] for i in indices),default=None),
            'mean':sum(values[i] for i in indices)/len(indices) if indices else None,'max':peak(values,indices)}
def vecs(flat,width):return [flat[i:i+width] for i in range(0,len(flat),width)]
def vector_compare(a,b,units):
    if len(a)!=len(b):return {'shape_mismatch':[len(a),len(b)]}
    changed=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y]
    delta=[norm(sub(x,y)) for x,y in zip(a,b)]
    return {'units':units,'exact_equal':not changed,'support':support(changed),'max_delta':peak(delta),
            'release_max_delta':peak(delta,[i for i in range(len(a)) if 250<=i+1<=280])}
def q_compare(a,b):
    changed=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y]
    angles=[angle(x,y) for x,y in zip(a,b)]
    return {'raw_exact_equal':not changed,'raw_support':support(changed),'max_angle_radians':peak(angles),
            'max_component_delta':max((max(abs(u-v) for u,v in zip(x,y)) for x,y in zip(a,b)),default=0),
            'release_max_angle_radians':peak(angles,[i for i in range(len(a)) if 250<=i+1<=280])}

OLD=Path('/workspace/johansson-checks/can-native-bake-r1')
pre=load(BASE/'preflight.json');completion=load(BASE/'completion.json')
old_pre=load(OLD/'native-pair-preflight.json');old_completion=load(OLD/'native-pair-completion.json')
glb_receipt=load(BASE/'glb-input-identity.json')
roots={'control':Path(pre['closedControlRoot']),'candidate':Path(pre['town'])}
objects={role:{'motion':motion(root/'src/avatars/motions/drink-can.js'),'verify':load(root/'tests/drink-can.verify.json')} for role,root in roots.items()}
objects['published_retained']={'motion':motion(OLD/'provenance/control-before-drink-can.js'),'verify':load(OLD/'provenance/control-before-drink-can.verify.json')}
output_pins={'control':old_completion['roles']['control']['outputs'],'candidate':completion['outputs']}
generator_pins={'control':old_pre['roles']['control']['generator'],'candidate':pre['candidateGeneratorSha256']}
inventory_checks={}
for role,root in roots.items():
    for rel,pin in output_pins[role].items():
        data=read(root/rel)
        if sha(data)!=pin['sha256'] or len(data)!=pin['bytes']:raise RuntimeError('Output mismatch '+role+'/'+rel)
    if sha(read(root/'tools/blender/drink-can.py'))!=generator_pins[role]:raise RuntimeError('Generator mismatch '+role)
    if sha(read(root/'tests/animation-principles.baseline.json'))!=pre['fixedBaselineSha256']:raise RuntimeError('Baseline changed '+role)
    mismatches=[]
    for rel,pin in pre['expectedCandidateInputHashes'].items():
        expected=output_pins[role][rel]['sha256'] if rel in output_pins[role] else generator_pins[role] if rel=='tools/blender/drink-can.py' else pin
        if sha(read(root/rel))!=expected:mismatches.append(rel)
    inventory_checks[role]={'files':len(pre['expectedCandidateInputHashes']),'mismatches':mismatches}
    if mismatches:raise RuntimeError('Source input mismatch '+role)
def parse_glb(data):
    magic,version,total=struct.unpack_from('<III',data)
    if (magic,version,total)!=(0x46546c67,2,len(data)):raise RuntimeError('Bad GLB')
    offset=12;doc=None;bins=[]
    while offset<len(data):
        n,kind=struct.unpack_from('<II',data,offset);offset+=8;chunk=data[offset:offset+n];offset+=n
        if len(chunk)!=n:raise RuntimeError('Truncated chunk')
        if kind==0x4e4f534a:doc=json.loads(chunk)
        elif kind==0x004e4942:bins.append(chunk)
        else:raise RuntimeError('Unknown GLB chunk')
    return doc,bins
def deep_differences(a,b,path='$'):
    if type(a)!=type(b):return [{'path':path,'control':a,'candidate':b}]
    if isinstance(a,dict):
        if set(a)!=set(b):return [{'path':path,'keys_control':sorted(a),'keys_candidate':sorted(b)}]
        return sum((deep_differences(a[k],b[k],path+'.'+k) for k in sorted(a)),[])
    if isinstance(a,list):
        if len(a)!=len(b):return [{'path':path,'length_control':len(a),'length_candidate':len(b)}]
        return sum((deep_differences(x,y,path+'['+str(i)+']') for i,(x,y) in enumerate(zip(a,b))),[])
    return [] if a==b else [{'path':path,'control':a,'candidate':b}]
glb_bytes={r:read(root/'output/drink-can-native/body.glb') for r,root in roots.items()}
glbs={r:parse_glb(d) for r,d in glb_bytes.items()}
glb_diffs=deep_differences(glbs['control'][0],glbs['candidate'][0])
allowed={'$.materials[0].extras.garment.texture.image','$.materials[0].extras.garment.texture.uuid'}
uuid_re=re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
bins_equal=glbs['control'][1]==glbs['candidate'][1]
glb_accepted=(set(d['path'] for d in glb_diffs)==allowed and len(glb_diffs)==2 and bins_equal and
              all(uuid_re.fullmatch(d['control']) and uuid_re.fullmatch(d['candidate']) for d in glb_diffs))
kits={r:read(root/'output/drink-can-native/kit.json') for r,root in roots.items()}
if not glb_accepted or kits['control']!=kits['candidate']:raise RuntimeError('Unresolved native input mismatch')
kit=json.loads(kits['control'])

def validate(obj):
    m,v=obj['motion'],obj['verify'];n=len(m['times'])
    if (m['format'],m['version'],m['fps'],n,m['times'][0],m['times'][-1])!=('johansson-motion',2,30,394,0.,13.1):raise RuntimeError('Unexpected native schema/clock')
    if v['times']!=m['times'] or len(v['lipWeight'])!=n or len(v['ringWeight'])!=n:raise RuntimeError('Verify clock mismatch')
    for name,a in m['joints'].items():
        if len(a)!=n*4 or not all(math.isfinite(x) for x in a):raise RuntimeError('Invalid joint track: '+name)
        for q in vecs(a,4):qn(q)
    for group in ('shapes','face','prop','contact'):
        for name,a in m[group].items():
            if len(a)!=n or not all(math.isfinite(x) and -1e-6<=x<=1+1e-6 for x in a):raise RuntimeError('Invalid cue: '+group+'/'+name)
    for field in ('rim','lip','canUp','hook','ringAt','pocket'):
        if len(v[field])!=n or any(len(row)!=3 or not all(math.isfinite(x) for x in row) for row in v[field]):raise RuntimeError('Invalid verify vectors')
    return {'samples':n,'fps':30,'duration':m['times'][-1],'joint_names':sorted(m['joints']),
            'motion_keys':sorted(m),'verify_keys':sorted(v),'recipe':v['name']}

def choreography(a,b):
    x,y=a['motion'],b['motion']
    exact={key:x.get(key)==y.get(key) for key in ('format','version','name','fps','times','shapes','face','prop','contact','fill','events','markers','props','by')}
    exact.update({'joint_names':set(x['joints'])==set(y['joints']),'reach_names':set(x['reach'])==set(y['reach']),
                  'motion_keys':set(x)==set(y),'verify_keys':set(a['verify'])==set(b['verify'])})
    for key in ('name','times','lipWeight','ringWeight'):exact['verify.'+key]=a['verify'].get(key)==b['verify'].get(key)
    return {'all_exact':all(exact.values()),'exact':exact,'events_control':x['events'],'events_candidate':y['events'],
            'markers_control':x['markers'],'markers_candidate':y['markers']}

def comparisons(a,b):
    ma,mb=a['motion'],b['motion'];va,vb=a['verify'],b['verify']
    return {'choreography':choreography(a,b),
            'joints':{name:q_compare(vecs(ma['joints'][name],4),vecs(mb['joints'][name],4)) for name in ma['joints']},
            'reach':{name:vector_compare(vecs(ma['reach'][name],3),vecs(mb['reach'][name],3),'body-size-normalized parent coordinates') for name in ma['reach']},
            'verify':{**{name:vector_compare(va[name],vb[name],'metres' if name!='canUp' else 'direction components') for name in ('rim','lip','canUp','hook','ringAt','pocket')},
                      **{'wrist.'+side:vector_compare(va['wrist'][side],vb['wrist'][side],'raw Blender-game ZYX radians') for side in ('R','L')}}}

release=lambda n:[i for i in range(n) if 250<=i+1<=280]
def angular_metrics(flat):
    qs=[qn(q) for q in vecs(flat,4)];n=len(qs);steps=[0.]+[angle(qs[i],qs[i-1]) for i in range(1,n)]
    omega=[[0.,0.,0.]]+[[x*30 for x in qdelta(qs[i],qs[i-1])] for i in range(1,n)]
    scalar_change=[0.,0.]+[abs(steps[i]-steps[i-1]) for i in range(2,n)]
    vector_change=[0.,0.]+[norm(sub(omega[i],omega[i-1])) for i in range(2,n)]
    metric={'turn_radians_per_native_frame':steps,'angular_speed_radians_per_second':[v*30 for v in steps],
            'scalar_turn_step_change_radians':scalar_change,'local_spatial_omega_step_change_radians_per_second':vector_change}
    return {**{name:{'all':peak(values,range(1 if name.startswith(('turn','angular_speed')) else 2,n)),
                             'release':peak(values,release(n))} for name,values in metric.items()},
            'basis':'Quaternion-relative left/spatial increments in the parent-local coordinate chart, NOT world rotation and NOT summed across parents.',
            'release_rows':[{**loc(i),'normalized_q_xyzw':qs[i],'turn_radians':steps[i],'omega_parent_local':omega[i],
                             'scalar_turn_step_change':scalar_change[i],'omega_vector_step_change':vector_change[i]} for i in release(n)]}

def linear_metrics(vectors):
    n=len(vectors);steps=[0.]+[norm(sub(vectors[i],vectors[i-1])) for i in range(1,n)]
    velocity=[[0.,0.,0.]]+[[x*30 for x in sub(vectors[i],vectors[i-1])] for i in range(1,n)]
    acceleration=[0.,0.]+[norm(sub(velocity[i],velocity[i-1]))*30 for i in range(2,n)]
    return {'step_metres_per_native_frame':{'all':peak(steps,range(1,n)),'release':peak(steps,release(n))},
            'speed_metres_per_second':{'all':peak([x*30 for x in steps],range(1,n)),'release':peak([x*30 for x in steps],release(n))},
            'vector_acceleration_estimate_metres_per_second_squared':{'all':peak(acceleration,range(2,n)),'release':peak(acceleration,release(n))}}

def role_metrics(obj):
    m,v=obj['motion'],obj['verify'];n=len(m['times']);window=release(n)
    lip=[norm(sub(x,y)) for x,y in zip(v['rim'],v['lip'])]
    ring=[norm(sub(x,y)) for x,y in zip(v['hook'],v['ringAt'])]
    pocket=[norm(sub(x,y)) for x,y in zip(v['hook'],v['pocket'])]
    masks={'full_lip':[i for i,w in enumerate(v['lipWeight']) if w>.99],
           'partial_lip':[i for i,w in enumerate(v['lipWeight']) if 0<w<.99],
           'full_ring':[i for i,w in enumerate(v['ringWeight']) if w>.99],
           'full_pocket':[i for i,w in enumerate(m['contact']['pocket']) if w>.99]}
    contacts={'rim_lip_full':summary(lip,masks['full_lip']),'rim_lip_partial':summary(lip,masks['partial_lip']),
              'rim_lip_release':summary(lip,window),'ring_full':summary(ring,masks['full_ring']),
              'pocket_full':summary(pocket,masks['full_pocket'])}
    bounds=[[-.35,.5],[-.45,.45],[-1.1,1.25]];wrists={}
    for side in ('R','L'):
        normalized=[[q[0],q[1] if side=='R' else -q[1],q[2] if side=='R' else -q[2]] for q in v['wrist'][side]]
        excess=[max([0.]+[max(lo-q[j],q[j]-hi) for j,(lo,hi) in enumerate(bounds)]) for q in normalized]
        wrists[side]={'mirrored_game_xyz_bounds':bounds,'max_excess':peak(excess),'release_excess':peak(excess,window),
                      'axis_ranges':[[min(q[j] for q in normalized),max(q[j] for q in normalized)] for j in range(3)],
                      'below_existing_0_05_runtime_reference':max(excess)<.05,
                      'limitation':'Native rounded bake evidence only; this does not execute or pass a runtime anatomical test.'}
    return {'local_joint_angular':{j:angular_metrics(a) for j,a in m['joints'].items()},
            'verify_world_linear':{j:linear_metrics(v[j]) for j in ('rim','lip','hook','ringAt','pocket')},
            'contacts':contacts,'wrists':wrists,
            'release_rows':[{**loc(i),'lipWeight':v['lipWeight'][i],'mouthWeight':m['contact']['mouth'][i],
                             'rim':v['rim'][i],'lip':v['lip'][i],'rim_minus_lip':sub(v['rim'][i],v['lip'][i]),
                             'rim_lip_distance':lip[i],'canUp':v['canUp'][i],
                             'wrist_R_raw':v['wrist']['R'][i],'wrist_L_raw':v['wrist']['L'][i]} for i in window]}

schemas={role:validate(obj) for role,obj in objects.items()}
ab=comparisons(objects['control'],objects['candidate']);historical=comparisons(objects['published_retained'],objects['control'])
if not ab['choreography']['all_exact']:raise RuntimeError('Candidate changed choreography/schema')
metrics={role:role_metrics(obj) for role,obj in objects.items()}
details={'control_to_candidate':ab,'published_retained_to_fresh_control':historical,'metrics':metrics}
details_path=write('native-details.json',details)
changed_joints={j:r['raw_support']['ranges'] for j,r in ab['joints'].items() if not r['raw_exact_equal']}
def brief_comparison(c):
    return {'choreography':c['choreography'],
            'joints':{j:{k:r[k] for k in ('raw_exact_equal','max_angle_radians','release_max_angle_radians')}|
                       {'changed_ranges':r['raw_support']['ranges']} for j,r in c['joints'].items()},
            'reach':{j:{k:r[k] for k in ('exact_equal','max_delta','release_max_delta')}|{'changed_ranges':r['support']['ranges']} for j,r in c['reach'].items()},
            'verify':{j:{k:r[k] for k in ('exact_equal','max_delta','release_max_delta')}|{'changed_ranges':r['support']['ranges']} for j,r in c['verify'].items()}}
write('release-stencil.json',{r:{'local_joint_rows':{j:v['release_rows'] for j,v in m['local_joint_angular'].items()},'verify_rows':m['release_rows']} for r,m in metrics.items()})
(OUT/'analysis-source.py').write_bytes(read(__file__))
stable=all(sha(Path(path).read_bytes())==record['sha256'] for path,record in READ.items())
if not stable:raise RuntimeError('A used numerical/source input changed')
report={'status':'EXPLICIT_CANKEYS_NATIVE_NUMERIC_AB_NOT_RUNTIME_ACCEPTANCE','source_stable':stable,'schemas':schemas,
        'input_identity':{'declared_source_checks':inventory_checks,'preflight_status':pre['status'],'completion_status':completion['status'],
                          'kit_byte_identical':kits['control']==kits['candidate'],'kit_sha256':sha(kits['control']),
                          'glb_byte_identical':glb_bytes['control']==glb_bytes['candidate'],'glb_json_differences':glb_diffs,
                          'glb_binary_chunks_identical':bins_equal,'glb_binary_chunk_bytes':[len(b) for b in glbs['control'][1]],
                          'fixed_baseline_sha256':pre['fixedBaselineSha256'],'native_generator_sources':generator_pins},
        'control_to_candidate':brief_comparison(ab),'published_retained_to_fresh_control':brief_comparison(historical),
        'native_metrics':{r:{'contacts':m['contacts'],'wrists':m['wrists'],'release_local_joint_peaks':{j:{k:v for k,v in a.items() if k not in ('release_rows','basis')} for j,a in m['local_joint_angular'].items()}} for r,m in metrics.items()},
        'pole_dependency':{'newCanKeyNominal':8.7,'existingRegularSample':87*.1,'sameBlenderFrame':round(8.7*30)+1,
                           'distinctNominalFloats':8.7!=87*.1,'normalGeneratorHelperUnchanged':True,
                           'derivedBlendPoleChannels':'PENDING separate read-only saved blend channel extraction; do not infer from motion joints or assume R-only effect.'},
        'details':details_path,'used_inputs':READ,
        'analysis_logic_reference':{'path':'/tmp/analyse-native-can-ab.py','sha256':'c098fb8e0d865ef6efb99df8a3623a9e080f3561eec74adc9e2e08661b7ea052'},
        'limitations':['Saved numeric reads only; no Node/player/actor/audit/render execution.',
                       'Retained73945 to fresh0dd control differences are separate from the candidate.',
                       'Only final rounded30Hz arrays are measured; no C2 or runtime acceptance claim.',
                       'All native joint/reach/verify differences including outside the authored interval are retained.',
                       'The extra same-frame pole-settle sample is declared; derived pole history still needs direct native blend evidence.',
                       'Local angular increments are parent-chart quantities, never added across parents.',
                       'Native contacts/anatomy are not the runtime2mm/all-body tests. Fixed baseline unchanged.']}
write('report.json',report);write('used-inputs.json',READ)
print(json.dumps({'report':str(OUT/'report.json'),'sourceStable':stable,'choreographyExact':ab['choreography']['all_exact'],'changedJoints':changed_joints,
                  'nativeContacts':{r:m['contacts'] for r,m in metrics.items()}},allow_nan=False))
