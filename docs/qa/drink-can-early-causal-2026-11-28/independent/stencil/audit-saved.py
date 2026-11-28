"""Independent saved-byte audit. No Town import, update, replay or source variant."""
from pathlib import Path
import base64, hashlib, json, math, struct

B = Path('/tmp/can-reference-early-canonical-r1')
OUT = Path(__file__).resolve().parent
sha = lambda data: hashlib.sha256(data).hexdigest()
expected = {
    B/'neutrality.json': 'b7a9d749f2d9d7d4591b7046360c78154bb6ec003f8c0189330315b44280fceb',
    B/'results/control/records.json': '04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a',
    B/'results/observe/records.json': '04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a',
    B/'results/observe/observations.json': '43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48',
    B/'sources/control/tools/animation-audit.mjs': 'a8a064a6e13a0e25712b7ff76c1c5993697f9e65ed7880ebd002a909631a6810',
}
expected[B/'results/control/animation-audit.json'] = sha((B/'results/control/animation-audit.json').read_bytes())
for label in ['before-control','after-control','before-observe','after-observe','before-comparison','after-comparison']:
    p = Path('/tmp/can-reference-early-integrity-r1/receipts')/(label+'.json')
    expected[p] = sha(p.read_bytes())

checks = []
def check(name, condition, **details):
    checks.append({'name': name, 'pass': bool(condition), **details})
    if not condition:
        raise AssertionError(name)

for path, pin in expected.items():
    check('input hash: '+str(path), sha(path.read_bytes()) == pin)
neutrality = json.loads((B/'neutrality.json').read_bytes())
check('closed neutrality gate passes', neutrality['status']=='PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY' and neutrality['error'] is None and all(c['pass'] for c in neutrality['checks']))
outer = [json.loads(p.read_bytes()) for p in expected if p.parent.name=='receipts']
check('all six outer receipts pass', len(outer)==6 and all(r['status']=='PASS_FROZEN_CANONICAL_INPUTS' and len(r['checks'])==3382 and not r['errors'] and r['exception'] is None for r in outer))
check('dependency link literal and target unchanged', all(r['dependencyLink']==outer[0]['dependencyLink'] for r in outer))
recorded = json.loads((B/'results/control/records.json').read_bytes())
report = json.loads((B/'results/control/animation-audit.json').read_bytes())
observed = json.loads((B/'results/observe/observations.json').read_bytes())
check('native-endian encoding is known x64 little-endian fixture', recorded['architecture']=='x64' and struct.pack('=d', 1.0)==struct.pack('<d', 1.0))

JOINTS=['hips','spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR','thighL','kneeL','footL','thighR','kneeR','footR']
FPS=60
T=report['thresholds']
check('original ease thresholds', {k:T[k] for k in ['restSpeed','restFraction','joinTravel','joinPeak','easeEdge','easeStep','easeFrames','easeStepShort']}=={'restSpeed':.15,'restFraction':.1,'joinTravel':.1,'joinPeak':.3,'easeEdge':.5,'easeStep':.5,'easeFrames':8,'easeStepShort':.9})

def decode(p):
    raw=base64.b64decode(p['base64'], validate=True)
    check('typed array hash '+p['sha256'], sha(raw)==p['sha256'] and p['type']=='Float64Array' and len(raw)==p['byteLength']==p['length']*8)
    return struct.unpack('<'+str(p['length'])+'d', raw)

def qmul(a,b):
    return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
def qinv(a): return [-a[0],-a[1],-a[2],a[3]]
def qlog(q):
    x,y,z,w=q
    if w<0: x,y,z,w=-x,-y,-z,-w
    s=math.hypot(x,y,z)
    if s<1e-12:return [2*x,2*y,2*z]
    a=2*math.atan2(s,w)
    return [x/s*a,y/s*a,z/s*a]
def sub(a,b):return [x-y for x,y in zip(a,b)]
def norm(a):return math.hypot(*a)
def av(qs):return [[0.,0.,0.]]+[[x*FPS for x in qlog(qmul(qs[i],qinv(qs[i-1])))] for i in range(1,len(qs))]
def runs(speed,start,end,rest):
    out=[];a=-1
    for i in range(start,end+1):
        on=i<end and speed[i]>rest
        if on and a<0:a=i
        elif not on and a>=0:
            if i-a>=3:out.append((a,i-1))
            a=-1
    return out
def fixed(x,n):return float(format(x,'.'+str(n)+'f'))
def qcomponents(v):
    return [-0. if isinstance(x,dict) and x.get('$negativeZero') else x for x in v['components']]

results={}
for rec in recorded['records'][1:3]:
    body=rec['body'];n=rec['n'];start=rec['start'];motion={};allruns=[];failures=[];segments=0;worst={'edge':0.,'step':0.}
    for j in JOINTS:
        a=decode(rec['joints'][j]);qs=[a[i*4:i*4+4] for i in range(n)];w=av(qs);speed=[norm(v) for v in w]
        peak=max(speed[start:]);q0=qinv(qs[start-1]);travel=max(norm(qlog(qmul(qs[i],q0))) for i in range(start,n));rest=max(T['restSpeed'],T['restFraction']*peak)
        m={'q':qs,'w':w,'speed':speed,'peak':peak,'travel':travel,'rest':rest,'moving':travel>=T['joinTravel'] and peak>=T['joinPeak']}
        motion[j]=m
        if not m['moving']:continue
        ref=[peak]*n;allow=[T['easeStep']]*n;jruns=[]
        for a,b in runs(speed,start,n,rest):
            p=max(speed[a:b+1])
            if p<3*rest:continue
            length=b-a+1;short=length<T['easeFrames']
            for i in range(max(0,a-1),min(n-1,b+1)+1):ref[i]=p;allow[i]=T['easeStepShort'] if short else T['easeStep']
            full={'joint':j,'a':a,'b':b,'length':length,'short':short,'peak':p,'rest':rest,'peakIndex':max(range(a,b+1),key=lambda i:speed[i]),'analysisFrom':(a-start)/FPS,'analysisTo':(b-start)/FPS}
            jruns.append(full);allruns.append(full)
            if b>=n-2 or short:continue
            segments+=1
            ss=max(0,speed[a]-rest)/(p-rest);es=max(0,speed[b]-rest)/(p-rest)
            full.update(startSpeed=ss,endSpeed=es)
            if max(ss,es)>worst['edge']:worst.update(edge=max(ss,es),edgeJoint=j,edgeAt=(a if ss>=es else b)-start)
            if ss>T['easeEdge'] or es>T['easeEdge']:failures.append({'joint':j,'kind':'starts' if ss>T['easeEdge'] else 'ends','from':fixed((a-start)/FPS,3),'to':fixed((b-start)/FPS,3),'startSpeed':fixed(ss,3),'endSpeed':fixed(es,3),'peak':fixed(p,2)})
        step=0.;at=0;over=0.
        for i in range(max(1,start),n):
            d=norm(sub(w[i],w[i-1]))/ref[i]
            if d>step:step=d;at=i
            if d/allow[i]>over:over=d/allow[i]
        m.update(ref=ref,allow=allow,runs=jruns,step=step,stepAt=at,over=over)
        if step>worst['step']:worst.update(step=step,stepJoint=j,stepAt=at-start)
        if over>1:failures.append({'joint':j,'kind':'steps','at':fixed((at-start)/FPS,3),'step':fixed(step,3),'by':fixed(norm(sub(w[at],w[at-1])),2)})
    ease={'result':'fail' if failures else 'pass','segments':segments,'failing':len(failures),'worstEdge':fixed(worst['edge'],3),'worstEdgeJoint':worst.get('edgeJoint'),'worstEdgeAt':fixed(worst.get('edgeAt',0)/FPS,3),'worstStep':fixed(worst['step'],3),'worstStepJoint':worst.get('stepJoint'),'worstStepAt':fixed(worst.get('stepAt',0)/FPS,3),'failures':failures[:10]}
    wanted=report['moves']['DrinkCan']['bodies'][body]['checks']['ease']
    check(body+' all published ease numeric/status fields reproduced',ease=={k:v for k,v in wanted.items() if k!='why'},reproduced=ease)
    inputs=[e for e in observed['traces'] if e['body']==body and e['event']=='can-input']
    returns=[e for e in observed['traces'] if e['body']==body and e['event']=='can-return']
    check(body+' 28 source calls',len(inputs)==len(returns)==28)
    time_map={};raw=0.
    for play in range(1,61):raw+=1/60;time_map[raw]=start+play-1
    rows=[];maxdiff=0.;bitwise=True;nativeqs=[]
    for ip,ret in zip(inputs,returns):
        check(body+' enclosing return matches input',ip['callId']==ret['callId'] and ip['actualRawTime']==ret['actualRawTime'])
        idx=time_map[ip['actualRawTime']];native=qcomponents(ip['data']['sampled']['elbowR']);nativeqs.append(native)
        for j in ['shoulderR','elbowR','handR']:
            q=qcomponents(ret['state']['bones'][j]['quaternion']);original=motion[j]['q'][idx];diff=max(abs(x-y) for x,y in zip(q,original));maxdiff=max(maxdiff,diff);bitwise=bitwise and struct.pack('<4d',*q)==struct.pack('<4d',*original)
        m=motion['elbowR'];rows.append({'recordIndex':idx,'analysisTime':(idx-start)/FPS,'actualRawTime':ip['actualRawTime'],'callId':ip['callId'],'nativeSampledQ':native,'returnQ':qcomponents(ret['state']['bones']['elbowR']['quaternion']),'recordedQ':list(m['q'][idx]),'recordedAngularVelocity':m['w'][idx],'recordedSpeed':m['speed'][idx],'recordedVelocityStep':norm(sub(m['w'][idx],m['w'][idx-1])),'stepReference':m['ref'][idx],'stepRatio':norm(sub(m['w'][idx],m['w'][idx-1]))/m['ref'][idx],'stepAllowance':m['allow'][idx]})
    check(body+' all traced right arm return components bit-identical to final recording',bitwise and maxdiff==0.,maxAbsoluteDifference=maxdiff)
    nativew=av(nativeqs)
    for i,row in enumerate(rows):
        row['nativeSampledAngularVelocity']=nativew[i] if i else None
        row['nativeSampledSpeed']=norm(nativew[i]) if i else None
        row['nativeSampledVelocityStep']=norm(sub(nativew[i],nativew[i-1])) if i>1 else None
    early_runs=[r for r in motion['elbowR']['runs'] if r['a']<90]
    results[body]={'publishedEase':wanted,'reproducedEase':ease,'elbowGlobalPeak':motion['elbowR']['peak'],'elbowGlobalRest':motion['elbowR']['rest'],'earlyElbowRuns':early_runs,'elbowMaximumStep':{'index':motion['elbowR']['stepAt'],'ratio':motion['elbowR']['step'],'overAllowance':motion['elbowR']['over']},'returnVsRecordedMaxDifference':maxdiff,'returnVsRecordedBitExact':bitwise,'traceRows':rows}

for path,pin in expected.items():check('stable after: '+str(path),sha(path.read_bytes())==pin)
receipt={'status':'PASS_INDEPENDENT_SAVED_STENCIL_REPRODUCTION','producerSha256':sha(Path(__file__).read_bytes()),'inputs':{str(p):h for p,h in expected.items()},'checks':checks,'results':results,'limits':['Python offline implementation of the original saved-record equations; no original JS code imported or executed.','Math.hypot/atan2 can differ at floating-point ulps across runtimes; published rounded numeric/status fields match exactly.','Authored sampled quaternions are separate from the recorded final retargeted quaternions.','No stage causality, new source variant, repair feasibility, genuine active caller or visual acceptance.']}
(OUT/'receipt.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps({'status':receipt['status'],'checks':len(checks),'inputs':len(expected),'receiptSha256':sha((OUT/'receipt.json').read_bytes()),'summary':{k:{'earlyElbowRuns':v['earlyElbowRuns'],'elbowMaximumStep':v['elbowMaximumStep'],'returnVsRecordedBitExact':v['returnVsRecordedBitExact']}for k,v in results.items()}}))
