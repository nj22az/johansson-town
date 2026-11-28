"""Original audit formulas over saved Float64 bytes only. No Town imports/replay."""
import base64
import hashlib
import json
import math
import struct
from decimal import Decimal, localcontext, ROUND_HALF_UP
from pathlib import Path

B=Path('/tmp/can-reference-early-canonical-r1')
OUT=Path('/tmp/can-reference-early-independent-r1')
TOOL=Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/tools/animation-audit.mjs')
CLOSED=Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/output/reference-contact-audit/animation-audit.json')
if (OUT/'ease-receipt.json').exists():raise RuntimeError('Do not overwrite independent evidence')
sha=lambda b:hashlib.sha256(b).hexdigest()
inputs={}
def raw(path):
    path=Path(path);data=path.read_bytes();inputs[str(path)]={'sha256':sha(data),'bytes':len(data)};return data
def load(path):return json.loads(raw(path))
gate=load(OUT/'q-byte-verification.json')
assert gate['status']=='PASS_CAN_RETURN_Q_COMPONENT_BYTES_EXACT' and gate['componentComparisons']==672 and gate['mismatch'] is None
records=load(B/'results/control/records.json')
observations=load(B/'results/observe/observations.json')
neutral=load(B/'neutrality.json')
official=load(B/'results/control/animation-audit.json')
closed=load(CLOSED)
tool=raw(TOOL).decode()
assert inputs[str(TOOL)]['sha256']=='a8a064a6e13a0e25712b7ff76c1c5993697f9e65ed7880ebd002a909631a6810'
assert inputs[str(CLOSED)]['sha256']=='037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615'
assert inputs[str(B/'results/control/records.json')]['sha256']=='04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a'
assert inputs[str(B/'results/observe/observations.json')]['sha256']=='43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48'
assert neutral['status']=='PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY' and len(neutral['checks'])==10273 and all(c['pass'] for c in neutral['checks'])
clean=lambda x:{k:v for k,v in x.items() if k not in ['generated','seconds']}
assert clean(official)==clean(closed)
T=official['thresholds'];FPS=60
JOINTS=['hips','spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR','thighL','kneeL','footL','thighR','kneeR','footR']
def decode(value):
    data=base64.b64decode(value['base64'],validate=True)
    assert value['type']=='Float64Array' and len(data)==value['byteLength']==value['length']*8 and sha(data)==value['sha256']
    return struct.unpack('<'+'d'*value['length'],data)
def q_at(data,i):return data[i*4:i*4+4]
def q_mul(a,b):
    return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
def q_inv(q):return [-q[0],-q[1],-q[2],q[3]]
def q_log(q):
    x,y,z,w=q
    if w<0:x,y,z,w=-x,-y,-z,-w
    s=math.hypot(x,y,z)
    if s<1e-12:return [2*x,2*y,2*z]
    angle=2*math.atan2(s,w)
    return [x/s*angle,y/s*angle,z/s*angle]
def norm(v):return math.hypot(*v)
def subtract(a,b):return [v-b[i] for i,v in enumerate(a)]
def angular_velocity(data,n):
    w=[[0.,0.,0.] for _ in range(n)]
    for i in range(1,n):w[i]=[v*FPS for v in q_log(q_mul(q_at(data,i),q_inv(q_at(data,i-1))))]
    return w
def turn_from(data,n,start):
    q0=q_inv(q_at(data,start))
    return [norm(q_log(q_mul(q_at(data,i),q0))) for i in range(n)]
def moving_runs(speed,start,end,rest,minimum=3):
    runs=[];a=-1
    for i in range(start,end+1):
        on=i<end and speed[i]>rest
        if on and a<0:a=i
        elif not on and a>=0:
            if i-a>=minimum:runs.append((a,i-1))
            a=-1
    return runs
def joint_motion(rec,arrays):
    result={}
    for j in JOINTS:
        w=angular_velocity(arrays[j],rec['n']);speed=[norm(v) for v in w]
        travel=max(turn_from(arrays[j],rec['n'],rec['start']-1)[rec['start']:]);peak=max(speed[rec['start']:])
        rest=max(T['restSpeed'],T['restFraction']*peak)
        result[j]={'w':w,'speed':speed,'peak':peak,'travel':travel,'rest':rest,'moving':travel>=T['joinTravel'] and peak>=T['joinPeak']}
    return result
def fixed(value,digits):
    # Positive audit payloads use JS toFixed. Decimal.from_float retains the
    # underlying binary number; HALF_UP supplies the positive tie direction.
    with localcontext() as ctx:
        ctx.prec=80
        return float(Decimal.from_float(float(value)).quantize(Decimal(1).scaleb(-digits),rounding=ROUND_HALF_UP))
def fixed_text(value,digits):return f'{fixed(value,digits):.{digits}f}'
def check_ease(rec,J):
    worst={'edge':0.,'step':0.};failures=[];segments=0;details={}
    for joint in JOINTS:
        M=J[joint]
        if not M['moving']:continue
        ref=[M['peak']]*rec['n'];allow=[T['easeStep']]*rec['n'];runs=[]
        for a,b in moving_runs(M['speed'],rec['start'],rec['n'],M['rest']):
            peak=max(M['speed'][a:b+1]);L=b-a+1;short=L<T['easeFrames'];wobble=peak<3*M['rest']
            run={'fromIndex':a,'toIndex':b,'lengthFrames':L,'peak':peak,'short':short,'wobble':wobble}
            runs.append(run)
            if wobble:continue
            for i in range(max(0,a-1),min(rec['n']-1,b+1)+1):ref[i]=peak;allow[i]=T['easeStepShort'] if short else T['easeStep']
            if b>=rec['n']-2 or short:continue
            segments+=1
            start_speed=max(0.,M['speed'][a]-M['rest'])/(peak-M['rest']);end_speed=max(0.,M['speed'][b]-M['rest'])/(peak-M['rest'])
            run.update({'startRatio':start_speed,'endRatio':end_speed,'edgeDenominator':peak-M['rest']})
            if max(start_speed,end_speed)>worst['edge']:
                worst.update({'edge':max(start_speed,end_speed),'edgeJoint':joint,'edgeAt':(a if start_speed>=end_speed else b)-rec['start']})
            if start_speed>T['easeEdge'] or end_speed>T['easeEdge']:
                failures.append({'joint':joint,'kind':'starts' if start_speed>T['easeEdge'] else 'ends',
                                 'from':fixed((a-rec['start'])/FPS,3),'to':fixed((b-rec['start'])/FPS,3),
                                 'startSpeed':fixed(start_speed,3),'endSpeed':fixed(end_speed,3),'peak':fixed(peak,2)})
        step=0.;at=0;over=0.;deltas=[]
        for i in range(max(1,rec['start']),rec['n']):
            delta=norm(subtract(M['w'][i],M['w'][i-1]));d=delta/ref[i]
            if d>step:step=d;at=i
            if d/allow[i]>over:over=d/allow[i]
            deltas.append((i,delta,d,allow[i]))
        if step>worst['step']:worst.update({'step':step,'stepJoint':joint,'stepAt':at-rec['start']})
        if over>1:failures.append({'joint':joint,'kind':'steps','at':fixed((at-rec['start'])/FPS,3),'step':fixed(step,3),'by':fixed(norm(subtract(M['w'][at],M['w'][at-1])),2)})
        details[joint]={'runs':runs,'ref':ref,'allow':allow,'worstStep':{'index':at,'ratio':step,'deltaOmega':norm(subtract(M['w'][at],M['w'][at-1])),'maxRatioOverAllowed':over}}
    if not segments and not failures:return {'result':'n/a','why':'no joint turns as far as '+str(T['joinTravel'])+' rad from one rest to another'},details
    reasons=[]
    for f in failures:
        suffix=(' by '+fixed_text(f['step']*100,0)+'% of its top speed in a frame at '+str(f['at'])+' s') if f['kind']=='steps' else (' at '+fixed_text(max(f['startSpeed'],f['endSpeed'])*100,0)+'% of its top speed ('+str(f['from'])+'-'+str(f['to'])+' s)')
        reason=f['joint']+' '+f['kind']+suffix
        if reason not in reasons:reasons.append(reason)
    output={'result':'fail' if failures else 'pass','segments':segments,'failing':len(failures),
            'worstEdge':fixed(worst['edge'],3),'worstEdgeJoint':worst.get('edgeJoint'),'worstEdgeAt':fixed(worst.get('edgeAt',0)/FPS,3),
            'worstStep':fixed(worst['step'],3),'worstStepJoint':worst.get('stepJoint'),'worstStepAt':fixed(worst.get('stepAt',0)/FPS,3),
            'why':'; '.join(reasons[:4]) if failures else '', 'failures':failures[:10]}
    return output,details

body_results=[]
for body in ['Johansson','Sverker']:
    rec=next(r for r in records['records'] if r['body']==body and r['move']=='DrinkCan')
    arrays={j:decode(rec['joints'][j]) for j in JOINTS}
    J=joint_motion(rec,arrays);derived,details=check_ease(rec,J)
    source_payload=official['moves']['DrinkCan']['bodies'][body]['checks']['ease']
    # Exact rounded structured payload gate, with prose separately retained:
    # Python/JS spelling of integral floats in prose is not numeric evidence.
    numeric_payload=lambda p:{k:v for k,v in p.items() if k!='why'}
    assert numeric_payload(derived)==numeric_payload(source_payload),(body,derived,source_payload)
    observed={62+i:e for i,e in enumerate(e for e in observations['traces'] if e['body']==body and e['move']=='DrinkCan' and e['event']=='can-return')}
    raw_times={};clock=0.
    for i in range(rec['start'],rec['n']):clock+=1/FPS;raw_times[i]=clock
    assert all(struct.pack('<d',raw_times[i])==struct.pack('<d',e['actualRawTime']) for i,e in observed.items())
    def stencil(i):
        M=J['elbowR'];D=details['elbowR'];v=subtract(M['w'][i],M['w'][i-1]);d=norm(v)
        return {'recordIndex':i,'auditLabelSeconds':(i-rec['start'])/FPS,'canonicalStateTimeSeconds':(i-rec['start']+1)/FPS,
                'actualRepeatedAddRawTime':raw_times.get(i),'actualObservedRawTime':observed[i]['actualRawTime'] if i in observed else None,
                'elbowRQuaternion':list(q_at(arrays['elbowR'],i)),
                'angularVelocity':M['w'][i],'speed':M['speed'][i],'previousAngularVelocity':M['w'][i-1],
                'deltaOmegaVector':v,'deltaOmegaNorm':d,'stepReferencePeak':D['ref'][i],
                'stepRatio':d/D['ref'][i],'stepAllowed':D['allow'][i],'rest':M['rest']}
    focus_runs=[r for r in details['elbowR']['runs'] if r['fromIndex']<=89 and r['toIndex']>=62]
    endpoint_indices=sorted({i for r in focus_runs for at in [r['fromIndex'],r['toIndex']] for i in range(max(rec['start'],at-2),min(rec['n']-1,at+2)+1)})
    early_step=max(range(62,90),key=lambda i:norm(subtract(J['elbowR']['w'][i],J['elbowR']['w'][i-1]))/details['elbowR']['ref'][i])
    body_results.append({'body':body,'move':'DrinkCan','n':rec['n'],'start':rec['start'],'end':rec['end'],
                         'officialEasePayload':source_payload,'derivedRoundedEasePayload':derived,'structuredPayloadExactlyReproducedExceptProse':True,
                         'elbowMotion':{k:J['elbowR'][k] for k in ['peak','travel','rest','moving']},
                         'elbowAllRuns':details['elbowR']['runs'],'focusRuns':focus_runs,
                         'elbowGlobalWorstStep':details['elbowR']['worstStep'],
                         'focusStepMaximum':stencil(early_step),'focusRows':[stencil(i) for i in range(62,90)],
                         'focusEndpointStencils':[stencil(i) for i in endpoint_indices]})
for path,pin in inputs.items():assert sha(Path(path).read_bytes())==pin['sha256'],path
def signed(value):
    if isinstance(value,float):
        assert math.isfinite(value)
        return {'$negativeZero':True} if value==0 and math.copysign(1.,value)<0 else value
    if isinstance(value,list):return [signed(v) for v in value]
    if isinstance(value,dict):return {k:signed(v) for k,v in value.items()}
    return value
result={'status':'OFFLINE_ORIGINAL_EASE_FORMULAS_REPRODUCED_AFTER_EXACT_Q_BYTE_GATE','inputs':inputs,
        'byteGate':'q-byte-verification.json','allInputsStable':True,'bodies':body_results,
        'clockContract':'recordMove labels first played index start as0; actual sealed gesture already advanced1/60, using repeated binary64 additions; 62..89 observed clocks verified bit-exact.',
        'formulaContract':'Literal qMul/conjugate qInv/qLog including1e-12 branch; NO Q normalization; original full-clip peak/rest, movingRuns, ref/allow overwrite and checkEase step-index semantics.',
        'precisionLimit':'Independent Python binary64/libm reproduction of original mathematical formulas; Math.hypot/atan2 may differ at final bits from JS/V8. All rounded structured original ease payload fields match exactly; raw source Q identity is separately bit-proved. Prose spelling of integral floats is not an equality gate.',
        'noReplayTestImportSourceTuningOrProposal':True}
(OUT/'ease-receipt.json').write_text(json.dumps(signed(result),indent=2,allow_nan=False)+'\n')
(OUT/'ease-analysis-source.py').write_bytes(Path(__file__).read_bytes())
start=tool.index('const qAt=');end=tool.index('\n// ---- Anticipation',start)
(OUT/'original-audit-measures.js.txt').write_text(tool[start:end])
print(json.dumps({'output':str(OUT/'ease-receipt.json'),'inputsStable':True,
                  'bodies':[{'body':r['body'],'officialEasePayload':r['officialEasePayload'],
                             'elbowMotion':r['elbowMotion'],'focusRuns':r['focusRuns'],
                             'elbowGlobalWorstStep':r['elbowGlobalWorstStep'],'focusStepMaximum':r['focusStepMaximum']} for r in body_results]},indent=2))
