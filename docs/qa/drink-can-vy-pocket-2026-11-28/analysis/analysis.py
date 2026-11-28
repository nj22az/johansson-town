"""Saved-data-only analysis. No Town/model imports, replay, variant or rendering."""
from pathlib import Path
import collections, hashlib, json, math

B=Path('/tmp/can-vy-sealed-pocket-protocol-r1')
OUT=Path('/tmp/can-vy-sealed-pocket-causal-r1')
if OUT.exists(): raise RuntimeError('Preserve every previous analysis')
OUT.mkdir()
sha=lambda b:hashlib.sha256(b).hexdigest()
inputs={}
def load(path):
    path=Path(path); data=path.read_bytes(); inputs[str(path)]={'sha256':sha(data),'bytes':len(data)}
    return json.loads(data)
neutral=load(B/'results/neutrality.json')
control=load(B/'results/control/result.json'); observed=load(B/'results/observe/result.json')
core=load(B/'results/control/core.json'); other=load(B/'results/observe/core.json')
events=load(B/'results/observe/observations.json')
old=load('/tmp/vy-pocket-runtime-stage-analysis.json')
old_frame=load('/tmp/vy-pocket-frame-decomposition.json')
assert neutral['status']=='DECLARED_RECORD_NEUTRAL_NOT_ANIMATION_ACCEPTANCE' and not neutral['errors']
assert core==other and control['coreSha256']==observed['coreSha256']==neutral['coreSha256']=='b3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc'
assert inputs[str(B/'results/control/core.json')]['sha256']==control['coreSha256']
assert inputs[str(B/'results/observe/core.json')]['sha256']==control['coreSha256']
assert len(events)==464 and len(core['frames'])==810
add=lambda a,b:[x+y for x,y in zip(a,b)]
sub=lambda a,b:[x-y for x,y in zip(a,b)]
mul=lambda a,s:[x*s for x in a]
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
norm=lambda a:math.sqrt(dot(a,a))
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def rotate(v,q):
    # THREE.Vector3.applyQuaternion's unit-quaternion formula. No mutation/alias.
    u=q[:3]; uv=cross(u,v); uuv=cross(u,uv)
    return add(v,add(mul(uv,2*q[3]),mul(uuv,2)))
def compose(s):
    if not s['matrixAutoUpdate']: return s['matrix'][:]
    x,y,z,w=s['quaternion']; sx,sy,sz=s['scale']; px,py,pz=s['position']
    xx,xy,xz,yy,yz,zz=x*x*2,x*y*2,x*z*2,y*y*2,y*z*2,z*z*2
    wx,wy,wz=w*x*2,w*y*2,w*z*2
    return [(1-yy-zz)*sx,(xy+wz)*sx,(xz-wy)*sx,0,
            (xy-wz)*sy,(1-xx-zz)*sy,(yz+wx)*sy,0,
            (xz+wy)*sz,(yz-wx)*sz,(1-xx-yy)*sz,0,px,py,pz,1]
def mm(a,b): return [sum(a[k*4+r]*b[c*4+k] for k in range(4)) for c in range(4) for r in range(4)]
def point(m,p=(0,0,0)):
    x,y,z=p; w=m[3]*x+m[7]*y+m[11]*z+m[15]
    assert w!=0
    return [(m[r]*x+m[4+r]*y+m[8+r]*z+m[12+r])/w for r in range(3)]
def fk(row):
    states=row['nodes']; cache={}; visiting=set()
    def at(key):
        if key in cache:return cache[key]
        assert key not in visiting, 'Cyclic saved hierarchy'
        visiting.add(key); s=states[key]; local=compose(s); parent=s['parent']
        assert parent is None or parent in states, 'Unrecorded ancestor'
        cache[key]=mm(at(parent),local) if parent else local
        visiting.remove(key); return cache[key]
    for key in states:at(key)
    return cache
def arc(rows,name):
    pts=[r['paths'][name] for r in rows]; A,Bp=pts[0],pts[-1]; chord=norm(sub(Bp,A)); u=mul(sub(Bp,A),1/chord)
    dev=[norm(sub(sub(p,A),mul(u,dot(sub(p,A),u)))) for p in pts]
    i=max(range(len(dev)),key=lambda i:dev[i])
    return {'point':name,'fromPlayFrame':rows[0]['playFrame'],'toPlayFrame':rows[-1]['playFrame'],
        'fromActualTime':rows[0]['actualRawTime'],'toActualTime':rows[-1]['actualRawTime'],
        'chord':chord,'deviation':dev[i],'share':dev[i]/chord,
        'path':sum(norm(sub(b,a)) for a,b in zip(pts,pts[1:])),
        'peakPlayFrame':rows[i]['playFrame'],'peakActualTime':rows[i]['actualRawTime'],
        'A':A,'B':Bp,'peakPoint':pts[i]}
by=collections.defaultdict(dict)
for e in events:
    assert e['event'] not in by[e['frame']['index']]
    by[e['frame']['index']][e['event']]=e
play={f['frame']['index']:f for f in core['frames'] if f['frame']['phase']=='play'}
# Full physical FK for every saved core frame (including detached tab/can tail),
# then every source checkpoint. Do not read cached matrixWorld as fresh FK.
full_fk={f['frame']['tick']:fk(f) for f in core['frames']}
event_fk={e['order']:fk(e) for e in events}
middle=core['handMiddleDefinition']['local'][:]
rows=[]; residuals=collections.defaultdict(list)
for index,es in sorted(by.items()):
    raw=es['raw-left-guide']; sized=es['sized-left-guide']; size=es['size-begin']['data']
    final=play[index]; F=full_fk[final['frame']['tick']]
    P=event_fk[es['play-end']['order']]
    translation=sub(point(F['bone:root']),point(P['bone:root']))
    for bone in ['root','hips','spine','chest','shoulderL','elbowL','handL','shoulderR','elbowR','handR']:
        residuals['end_to_final_common_translation'].append(norm(sub(sub(point(F['bone:'+bone]),point(P['bone:'+bone])),translation)))
    native={}; paths={}; stages={}
    for name,event in [('sampled','raw-left-guide'),('main_before','main-left-before'),('main','main-left-after'),('steady','main-left-after-steady'),('end','play-end')]:
        E=es[event]; W=event_fk[E['order']]
        wrist=point(W['bone:handL']); mid=point(W['bone:handL'],middle)
        native[name+'_wrist']=wrist; native[name+'_middle']=mid
        paths[name+'_wrist']=add(wrist,translation); paths[name+'_middle']=add(mid,translation)
        stages[name]={'event':event,'order':E['order'],'handLocalQuaternion':E['nodes']['bone:handL']['quaternion'],
            'worldMiddleOffset':sub(mid,wrist),'manualCanMatrix':not E['nodes']['can']['matrixAutoUpdate']}
    if 'pocket-after' in es:
        W=event_fk[es['pocket-after']['order']]
        for kind,p in [('wrist',(0,0,0)),('middle',middle)]:
            native['terminal_'+kind]=point(W['bone:handL'],p);paths['terminal_'+kind]=add(native['terminal_'+kind],translation)
    else:
        # An observed skipped terminal branch, not an alternate execution.
        for kind in ['wrist','middle']:
            native['terminal_'+kind]=native['steady_'+kind][:];paths['terminal_'+kind]=paths['steady_'+kind][:]
    for kind,p in [('wrist',(0,0,0)),('middle',middle)]:
        paths['final_'+kind]=point(F['bone:handL'],p)
        paths['cached_final_'+kind]=point(final['nodes']['bone:handL']['matrixWorld'],p)
        residuals['cached_final_'+kind+'_to_physical'].append(norm(sub(paths['cached_final_'+kind],paths['final_'+kind])))
    wrist=raw['data']['leftWrist'][:]
    residuals['source_raw_wrist_to_physical'].append(norm(sub(wrist,native['sampled_wrist'])))
    goals={'raw':raw['data']['goals']['L'][:],'hook':None,'ring':None,'pocket':None,'sized':sized['data']['goals']['L'][:]}
    terms={}; current=goals['raw'][:]
    for name in ['hook','ring','own-pocket']:
        before,after=es.get(name+'-before'),es.get(name+'-after')
        if before:
            a,b=before['data'],after['data']; delta=sub(b['goalL'],a['goalL'])
            assert a['goalL']==current
            if name=='hook':predicted=mul(a['hook'],-max(a['ring'],a['pocket']))
            elif name=='ring':predicted=mul(rotate(a['ringLocal'],a['handR']),a['ring']) if a['addPresent'] else [0,0,0]
            else:predicted=mul(rotate(sub(a['own'],mul(a['madePocket'],a['f'])),a['chest']),a['pocket'])
            residuals[name+'_source_algebra'].append(norm(sub(delta,predicted)))
            terms[name]={'executed':True,'before':a['goalL'],'after':b['goalL'],'deltaWorld':delta,'norm':norm(delta),
                'predictedFromOriginalLocals':predicted,'algebraResidual':norm(sub(delta,predicted)),
                'originalLocals':{k:v for k,v in a.items() if k!='goalL'}}
            current=b['goalL'][:]
        else:terms[name]={'executed':False,'deltaWorld':[0,0,0],'norm':0,'reason':'Original conditional branch not executed'}
        goals['pocket' if name=='own-pocket' else name]=current[:]
    residuals['sum_terms_to_original_sized_goal'].append(norm(sub(current,goals['sized'])))
    for name,g in goals.items(): paths['guide_'+name+'_wrist']=add(add(wrist,g),translation)
    residuals['main_goal_to_sized_absolute'].append(norm(sub(es['main-left-before']['data']['goal'],add(wrist,goals['sized']))))
    residuals['main_solved_wrist_to_actual_goal'].append(norm(sub(native['main_wrist'],es['main-left-before']['data']['goal'])))
    hookW=event_fk[es['hook-before']['order']] if 'hook-before' in es else None
    contact={'actualCues':es['play-begin']['data']['cues'],'sizeRingNear':size['ring'],'sizePocketNear':size['pocket'],
        'mainRingNear':es['main-left-before']['data']['near'],'firm':es['main-left-before']['data']['firm'],
        'sealed':es['play-begin']['can']['sealed'],'terminalExecuted':'pocket-before' in es}
    if 'pocket-before' in es:
        e=es['pocket-before']; target=point(event_fk[e['order']]['bone:chest'],e['data']['pocket'])
        contact.update(pocketTargetNative=target,existingHookNative=e['data']['hook'],
            existingHookToTargetBefore=norm(sub(e['data']['hook'],target)),fix=es['pocket-after']['data']['fix'])
        # Recover actual hook local ONCE from the original raw hook/local relation
        # is unnecessary: pocket-after contains bone FK, source hook is only pre-solve.
    rows.append({'playFrame':index,'oldAuditFrame':index-1,'actualRawTime':raw['actualRawTime'],
        'sourceInterpolation':{k:size[k] for k in ['x','i','j','u','f']},'registrationTranslation':translation,
        'goals':goals,'terms':terms,'paths':paths,'nativePhysicalPaths':native,'stages':stages,'contact':contact})
fixed=[r for r in rows if 116<=r['playFrame']<=143]
assert len(fixed)==28
arcs={name:arc(fixed,name) for name in fixed[0]['paths']}
last_positive=max((r for r in rows if r['contact']['sizeRingNear']>0),key=lambda r:r['playFrame'])
first_exact_zero=next(r for r in rows if r['playFrame']>last_positive['playFrame'] and r['contact']['sizeRingNear']==0)
first_main_zero=next(r for r in rows if r['contact']['mainRingNear']==0)
first_pocket=next(r for r in rows if r['contact']['terminalExecuted'])
full_physical=[]
for index,row in sorted(play.items()):
    F=full_fk[row['frame']['tick']]
    full_physical.append({'playFrame':index,'nominalElapsed':row['frame']['nominalElapsedFromRepeatedAdd'],
        'wrist':point(F['bone:handL']),'middle':point(F['bone:handL'],middle),
        'canParent':row['nodes']['can']['parent'],'tabParent':row['nodes']['tab']['parent'],
        'canOrigin':point(F['can']),'tabOrigin':point(F['tab'])})
focus=[r for r in rows if r['playFrame'] in [114,116,127,128,129,133,134,143,146,147]]
report={'status':'SAVED_NEUTRAL_DATA_DECOMPOSED_NOT_ANIMATION_ACCEPTANCE','inputs':inputs,
    'scope':'Genuine standing Vy-recipe PLAYER/body bought-can Shikuwasa fixture. No new import/replay/model/source variant/tuning/render/test.',
    'coreSha256':control['coreSha256'],'neutrality':neutral,
    'fixedStroke':{'oldAuditFrames':[115,142],'newPlayFrames':[116,143],'frameCount':28,
        'fromActualTime':fixed[0]['actualRawTime'],'toActualTime':fixed[-1]['actualRawTime'],
        'policy':'Same inherited start/end and all 28 samples; no resegmentation, no replacement three-sample audit.'},
    'pointDefinition':core['handMiddleDefinition'],'historicalMarkerLocal':old_frame['measure']['handMid'],
    'historicalMarkerDifference':sub(middle,old_frame['measure']['handMid']),
    'fk':'Every saved local transform and per-frame parent, with stored manual matrix when matrixAutoUpdate=false; no world-cache refresh/model import. Cache points separately labelled.',
    'arcRegistration':'Each pre-grounding path receives that frame final-root minus play-end-root translation; residual check below. Final/cached final paths are directly recorded/reconstructed.',
    'residualMaxima':{k:max(v,default=0) for k,v in residuals.items()},
    'arcs':arcs,'boundary':{'lastStrictlyPositiveSizeRing':last_positive['playFrame'],'lastStrictlyPositiveSizeRingActualTime':last_positive['actualRawTime'],
        'lastStrictlyPositiveSizeRingValue':last_positive['contact']['sizeRingNear'],'lastStrictlyPositiveRingTermNorm':last_positive['terms']['ring']['norm'],
        'firstExactlyZeroSizeRing':first_exact_zero['playFrame'],'firstExactlyZeroSizeRingActualTime':first_exact_zero['actualRawTime'],
        'firstExactlyZeroMainRing':first_main_zero['playFrame'],'firstExactlyZeroMainRingActualTime':first_main_zero['actualRawTime'],
        'firstTerminalPocket':first_pocket['playFrame'],'firstTerminalPocketActualTime':first_pocket['actualRawTime']},
    'focusRows':focus,'rows':rows,'fullPlayPhysicalFK':full_physical,
    'limits':['Observed source-stage paths, not counterfactual solves with terms removed.',
        'Guide paths target the WRIST; physical hand-middle includes actual recorded orientation/scale offset.',
        'Same fixed inherited stroke, not a fresh canonical audit result or threshold/acceptance verdict.',
        'Cached matrixWorld points are separately labelled; no new reference-FK candidate is activated.',
        'No mesh clearance or missing hand-skin data is inferred from these bone/prop snapshots.']}
assert all(sha(Path(path).read_bytes())==p['sha256'] for path,p in inputs.items()), 'Saved input changed'
report['inputsStable']=True
(OUT/'report.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
(OUT/'analysis.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'status':report['status'],'report':str(OUT/'report.json'),'arcs':{k:{z:v[z] for z in ['chord','deviation','share','peakPlayFrame']} for k,v in arcs.items()},'residuals':report['residualMaxima'],'boundary':report['boundary'],'focus':[{k:r[k] for k in ['playFrame','actualRawTime','terms']} for r in focus]},allow_nan=False))
