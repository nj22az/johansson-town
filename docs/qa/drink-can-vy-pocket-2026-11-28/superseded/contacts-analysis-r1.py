"""Saved neutral JSON only: physical hook/tab-ring/pocket geometry; no replay."""
from pathlib import Path
import hashlib,json,math,collections
B=Path('/tmp/can-vy-sealed-pocket-protocol-r1')
OUT=Path('/tmp/can-vy-sealed-pocket-causal-r1')
assert not (OUT/'contacts.json').exists(), 'Preserve previous contact evidence'
inputs={}
def load(path):
    path=Path(path);b=path.read_bytes();inputs[str(path)]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)};return json.loads(b)
core=load(B/'results/control/core.json');events=load(B/'results/observe/observations.json');report=load(OUT/'report.json')
assert report['coreSha256']==inputs[str(B/'results/control/core.json')]['sha256']=='b3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc'
sub=lambda a,b:[x-y for x,y in zip(a,b)]
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
norm=lambda a:math.sqrt(dot(a,a))
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def compose(s):
    if not s['matrixAutoUpdate']:return s['matrix'][:]
    x,y,z,w=s['quaternion'];sx,sy,sz=s['scale'];px,py,pz=s['position']
    xx,xy,xz,yy,yz,zz=2*x*x,2*x*y,2*x*z,2*y*y,2*y*z,2*z*z
    wx,wy,wz=2*w*x,2*w*y,2*w*z
    return [(1-yy-zz)*sx,(xy+wz)*sx,(xz-wy)*sx,0,(xy-wz)*sy,(1-xx-zz)*sy,(yz+wx)*sy,0,(xz+wy)*sz,(yz-wx)*sz,(1-xx-yy)*sz,0,px,py,pz,1]
def mm(a,b):return [sum(a[k*4+r]*b[c*4+k] for k in range(4)) for c in range(4) for r in range(4)]
def point(m,p=(0,0,0)):
    x,y,z=p;w=m[3]*x+m[7]*y+m[11]*z+m[15];assert w
    return [(m[r]*x+m[4+r]*y+m[8+r]*z+m[12+r])/w for r in range(3)]
def inverse_point(m,p):
    a,b,c=[m[i] for i in [0,1,2]],[m[i] for i in [4,5,6]],[m[i] for i in [8,9,10]]
    d=sub(p,m[12:15]);det=dot(a,cross(b,c));assert det
    return [dot(d,cross(b,c))/det,dot(a,cross(d,c))/det,dot(a,cross(b,d))/det]
def fk(row):
    states=row['nodes'];cache={};visiting=set()
    def at(k):
        if k in cache:return cache[k]
        assert k not in visiting;visiting.add(k)
        s=states[k];parent=s['parent'];local=compose(s)
        assert parent is None or parent in states
        cache[k]=mm(at(parent),local) if parent else local;visiting.remove(k);return cache[k]
    for k in states:at(k)
    return cache
by=collections.defaultdict(dict)
for e in events:by[e['frame']['index']][e['event']]=e
play={r['frame']['index']:r for r in core['frames'] if r['frame']['phase']=='play'}
hook_locals=[];roundtrip=[];pockets=[]
for es in by.values():
    if 'pocket-before' in es:
        e=es['pocket-before'];W=fk(e);local=inverse_point(W['bone:handL'],e['data']['hook'])
        hook_locals.append({'playFrame':e['frame']['index'],'local':local})
        roundtrip.append(norm(sub(point(W['bone:handL'],local),e['data']['hook'])))
        pockets.append(e['data']['pocket'])
hook=hook_locals[0]['local'][:];pocket=pockets[0][:]
assert all(p==pocket for p in pockets)
local_spread=max(norm(sub(r['local'],hook)) for r in hook_locals)
assert local_spread<1e-12
rows=[]
for index,es in sorted(by.items()):
    row={'playFrame':index,'actualRawTime':es['play-begin']['actualRawTime'],'stages':{}}
    for label,event in [('sampled','raw-left-guide'),('main','main-left-after'),('steady','main-left-after-steady'),('terminal','pocket-after'),('end','play-end')]:
        if event not in es:continue
        e=es[event];W=fk(e);h=point(W['bone:handL'],hook);target=point(W['bone:chest'],pocket)
        ring=point(W['tab'],e['can']['sealed']['ring'])
        row['stages'][label]={'hook':h,'pocketTarget':target,'hookToPocket':norm(sub(h,target)),
            'tabRing':ring,'hookToActualTabRing':norm(sub(h,ring)),
            'tabParent':e['nodes']['tab']['parent'],'tabOff':e['can']['sealed']['off'],'tabDone':e['can']['sealed']['done']}
    cues=es['play-begin']['data']['cues'];row['cues']={k:cues[k] for k in ['ring','pocket','hookL','tab','lip','mouth']}
    row['terminalExecuted']='pocket-before' in es
    if row['terminalExecuted']:
        e=es['pocket-before'];W=fk(e)
        row['sourceExistingHookBefore']=e['data']['hook'];row['sourceFix']=es['pocket-after']['data']['fix']
        row['beforeHookReconstructionResidual']=norm(sub(point(W['bone:handL'],hook),e['data']['hook']))
        row['linearRemainingDistanceExpected']=(1-cues['pocket'])*row['stages']['steady']['hookToPocket']
        row['terminalDistanceMinusLinearExpected']=row['stages']['terminal']['hookToPocket']-row['linearRemainingDistanceExpected']
    rows.append(row)
tail=[]
for index in [99,100,149,150,151,604,605,606,720]:
    e=play[index];W=fk(e);h=point(W['bone:handL'],hook);target=point(W['bone:chest'],pocket)
    S=e['can']['sealed']
    tail.append({'playFrame':index,'nominalElapsed':e['frame']['nominalElapsedFromRepeatedAdd'],
        'clockScope':'Independent repeated dt; outside the observer window, not a direct private clock sample.',
        'public':e['public'],'canParent':e['nodes']['can']['parent'],'tabParent':e['nodes']['tab']['parent'],
        'off':S['off'],'done':S['done'],'hookToPocket':norm(sub(h,target)),
        'hookToTabRing':norm(sub(h,point(W['tab'],S['ring']))) if e['nodes']['tab']['parent'] else None})
checks={'hookLocalInverseSpread':local_spread,'hookLocalInverseRoundtrip':max(roundtrip),
    'existingHookWorldReconstruction':max(r.get('beforeHookReconstructionResidual',0) for r in rows),
    'tabRingHookGapMin':min(s['hookToActualTabRing'] for r in rows for s in r['stages'].values()),
    'tabRingHookGapMax':max(s['hookToActualTabRing'] for r in rows for s in r['stages'].values()),
    'terminalWeightedDistanceResidualMax':max(abs(r.get('terminalDistanceMinusLinearExpected',0)) for r in rows)}
out={'status':'SAVED_PHYSICAL_CONTACT_GEOMETRY_NOT_MESH_CLEARANCE_ACCEPTANCE','inputs':inputs,'hookLocalRecoveredFromActualSourceHook':hook,
    'hookRecovery':'Invert only the saved physical hand world matrix at each existing pocket-before source hook; all recovered local markers agree. Reuse that fixed data-derived marker in the other saved frames. No model helper or source replay.',
    'pocketLocalActual':pocket,'checks':checks,'rows':rows,'lifecycleFocus':tail,
    'limits':['Ring cue is exactly zero throughout the narrow window; the real torn tab remains rigidly parented to handL until its normal later pocket event. The size ring-near tail is a separate retained socket correction, not active ring contact.',
        'Distances are reconstructed physical marker geometry, not a mesh/finger/pocket clearance or grasp-quality verdict.',
        'Outside-window public event/disposal frame bookkeeping is not labelled as direct private-clock observation.']}
assert all(hashlib.sha256(Path(p).read_bytes()).hexdigest()==pin['sha256'] for p,pin in inputs.items())
out['inputsStable']=True
(OUT/'contacts.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n')
(OUT/'contacts-analysis.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'checks':checks,'hookLocal':hook,'focus':[r for r in rows if r['playFrame'] in [116,128,134,143,146,147]],'lifecycle':tail},allow_nan=False))
