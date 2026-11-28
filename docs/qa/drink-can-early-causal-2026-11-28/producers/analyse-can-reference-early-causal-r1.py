"""Saved canonical bytes/stages only. No product imports, replay or parameter variant."""
from pathlib import Path
from collections import Counter
import array,base64,hashlib,json,math,struct,sys
B=Path('/tmp/can-reference-early-canonical-r1');OUT=Path('/tmp/can-reference-early-causal-r1');assert not OUT.exists();OUT.mkdir()
META=Path('/workspace/nj22az.github.io/johansson-town/docs/qa/drink-can-reference-metadata-2026-11-28/postcheck/referenceFK.raw.json')
TOOL=Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/tools/animation-audit.mjs')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
paths=[B/'neutrality.json',B/'results/control/records.json',B/'results/observe/records.json',B/'results/observe/observations.json',B/'results/control/animation-audit.json',B/'manifest.json',B/'review-seal.json',META,TOOL]+sorted(Path('/tmp/can-reference-early-integrity-r1/receipts').glob('*.json'))
pins={str(p):sha(p)for p in paths};assert pins[str(B/'neutrality.json')]=='b7a9d749f2d9d7d4591b7046360c78154bb6ec003f8c0189330315b44280fceb'
gate=json.loads((B/'neutrality.json').read_bytes());assert gate['status']=='PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY'and gate['error']is None and len(gate['checks'])==10273 and all(c['pass']for c in gate['checks'])
assert pins[str(B/'results/control/records.json')]==pins[str(B/'results/observe/records.json')]=='04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a'
assert pins[str(B/'results/observe/observations.json')]=='43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48'
outer=[json.loads(p.read_bytes())for p in paths if '/receipts/'in str(p)];assert len(outer)==6 and all(r['status']=='PASS_FROZEN_CANONICAL_INPUTS'and len(r['checks'])==3382 and all(c['pass']for c in r['checks'])for r in outer)
assert pins[str(TOOL)]=='a8a064a6e13a0e25712b7ff76c1c5993697f9e65ed7880ebd002a909631a6810'
assert sys.byteorder=='little','Recorded x64 native bytes require explicit little endian'
core=json.loads((B/'results/control/records.json').read_bytes());obs=json.loads((B/'results/observe/observations.json').read_bytes());meta=json.loads(META.read_bytes())
def un(v):
 if isinstance(v,list):return[un(x)for x in v]
 if isinstance(v,dict):
  if v=={'$negativeZero':True}:return -0.0
  if v=={'$undefined':True}:return None
  if v.get('type')in['Quaternion','Vector3']:return[un(x)for x in v['components']]
  if v.get('type')=='Matrix4':return[un(x)for x in v['elements']]
  return{k:un(x)for k,x in v.items()}
 return v
for e in obs['traces']:e['data']=un(e['data']);e['state']=un(e['state'])
records={(r['move'],r['body']):r for r in core['records']}
def raw_array(v):
 raw=base64.b64decode(v['base64']);assert hashlib.sha256(raw).hexdigest()==v['sha256']and len(raw)==v['byteLength']==v['length']*8
 a=array.array('d');a.frombytes(raw);return a
joint_arrays={body:{j:raw_array(v)for j,v in records[('DrinkCan',body)]['joints'].items()}for body in ['Johansson','Sverker']}
by={}
for e in obs['traces']:by.setdefault((e['body'],e['callId']),[]).append(e)
inputs={body:[x for x in obs['eligibleInputs']if x['body']==body]for body in ['Johansson','Sverker']}
return_checks=[]
for body in inputs:
 for index,item in enumerate(inputs[body]):
  i=62+index;events=by[(body,item['callId'])];ends=[e for e in events if e['event']=='can-return'];assert len(ends)==1
  for joint in ['shoulderR','elbowR','handR']:
   q=ends[0]['state']['bones'][joint]['quaternion'];expected=joint_arrays[body][joint][i*4:i*4+4]
   ok=struct.pack('<4d',*q)==struct.pack('<4d',*expected);return_checks.append({'body':body,'rawTime':item['actualRawTime'],'recordIndex':i,'joint':joint,'bitsExact':ok});assert ok,return_checks[-1]
(OUT/'return-record-gate.json').write_text(json.dumps({'status':'PASS_EXACT_RETURN_VS_RECORD','checks':return_checks,'count':len(return_checks),'inputPins':pins},indent=2)+'\n')
# All computations below occur only after that endpoint gate.
add=lambda a,b:[x+y for x,y in zip(a,b)];sub=lambda a,b:[x-y for x,y in zip(a,b)];scale=lambda a,s:[x*s for x in a];norm=lambda a:math.hypot(*a);dot=lambda a,b:sum(x*y for x,y in zip(a,b));clip=lambda x: min(1,max(-1,x))
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def angle(a,b):return math.acos(clip(dot(a,b)/(norm(a)*norm(b))))
def qmul(a,b):
 x,y,z,w=a;X,Y,Z,W=b;return[w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]
def qlog(q):
 x,y,z,w=q
 if w<0:x,y,z,w=-x,-y,-z,-w
 s=math.hypot(x,y,z)
 return[2*x,2*y,2*z]if s<1e-12 else scale([x,y,z],2*math.atan2(s,w)/s)
def qdelta(q,p):return qlog(qmul(q,[-p[0],-p[1],-p[2],p[3]]))
def compose(s):
 if s.get('matrixAutoUpdate')is False:return s['matrix'][:]
 x,y,z,w=s['quaternion'];sx,sy,sz=s['scale'];px,py,pz=s['position'];x2,y2,z2=x+x,y+y,z+z
 xx,xy,xz,yy,yz,zz,wx,wy,wz=x*x2,x*y2,x*z2,y*y2,y*z2,z*z2,w*x2,w*y2,w*z2
 return[(1-(yy+zz))*sx,(xy+wz)*sx,(xz-wy)*sx,0,(xy-wz)*sy,(1-(xx+zz))*sy,(yz+wx)*sy,0,(xz+wy)*sz,(yz-wx)*sz,(1-(xx+yy))*sz,0,px,py,pz,1]
def mm(a,b):return[sum(a[k*4+r]*b[c*4+k]for k in range(4))for c in range(4)for r in range(4)]
def point(m,p=(0,0,0)):
 x,y,z=p;w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[r]*x+m[4+r]*y+m[8+r]*z+m[12+r])/w for r in range(3)]
def inv(m):
 a=[[m[c*4+r]for c in range(4)]+[float(r==c)for c in range(4)]for r in range(4)]
 for j in range(4):
  k=max(range(j,4),key=lambda r:abs(a[r][j]));assert a[k][j]!=0;a[j],a[k]=a[k],a[j];v=a[j][j];a[j]=[x/v for x in a[j]]
  for r in range(4):
   if r!=j:
    v=a[r][j];a[r]=[x-v*y for x,y in zip(a[r],a[j])]
 return[a[r][c+4]for c in range(4)for r in range(4)]
def target_fk(e):
 s=e['state'];world={'avatarRoot':compose(s['avatarRoot'])};name=s['avatarRoot']['name'];bones=s['bones']
 def at(n):
  if n not in world:
   b=bones[n];p=b['parentName'];parent='avatarRoot'if p==name else p;assert parent in bones or parent=='avatarRoot',(n,parent)
   world[n]=mm(at(parent),compose(b))
  return world[n]
 for n in bones:at(n)
 if s['prop']:world['prop']=mm(at('handR'),compose(s['prop']))
 return world
reference_errors=[];fk_errors=[]
def source_reference(q):
 world={}
 def at(n):
  if n not in world:
   b=meta['bones'][n];local=compose({'position':b['position'],'quaternion':q.get(n,b['quaternion']),'scale':b['scale']});world[n]=mm(at(b['parent']),local)if b['parent']else local
  return world[n]
 R=point(at('handR'));L=point(at('handL'));ch=inv(at('chest'));head=inv(at('head'));k=meta['k']
 return{'R':scale(point(ch,R),1/k),'L':scale(point(ch,L),1/k),'mouth':scale(sub(point(head,R),meta['lowerLip']),1/k)}
def only(events,event,side=None,tag=None):
 a=[e for e in events if e['event']==event and(side is None or e['data'].get('side')==side)and(tag is None or e['data'].get('tag')==tag)];assert len(a)==1,(event,side,tag,len(a));return a[0]
def q(e,j='elbowR'):return e['state']['bones'][j]['quaternion']
rows=[]
for body in inputs:
 for index,item in enumerate(inputs[body]):
  events=by[(body,item['callId'])];begin=only(events,'can-input');weights=only(events,'can-weights');native=only(events,'raw-chest-goal','R');before_size=only(events,'goals-before-size');after_size=only(events,'goals-after-size');main=only(events,'main-before','R');after=only(events,'main-after','R');geom=only(events,'bring-geometry',tag='R');pole=only(events,'bring-pole',tag='R');history=only(events,'bring-history',tag='R');final=only(events,'bring-final-pose',tag='R');soft=only(events,'soft-after');end=only(events,'can-return')
  reaches=[e for e in events if e['event']=='pose-after-reach'and e['data']['tag']=='R'and e['order']<final['order']];turns=[e for e in events if e['event']=='pose-after-turn'and e['data']['tag']=='R'and e['order']<final['order']];twists=[e for e in events if e['event']=='pose-after-twist'and e['data']['tag']=='R'and e['order']<final['order']]
  stages={'native':native,'mainBefore':main,'firstReach':reaches[0],'finalReach':reaches[-1],'finalTurn':turns[-1],'finalTwist':twists[-1],'mainAfter':after,'softAfter':soft,'return':end}
  fresh=target_fk(geom);g=geom['data'];r=pole['data'];f=final['data'];S,E,W,target=g['shoulder'],g['elbow'],g['wrist'],g['to']
  fk_errors +=[norm(sub(point(fresh[n]),v))for n,v in [('shoulderR',S),('elbowR',E),('handR',W)]]
  source=source_reference(begin['data']['sampled']);reference_errors +=[norm(sub(source[n],begin['data']['reference'][n]))for n in source]
  a,b,d=norm(sub(E,S)),norm(sub(W,E)),norm(sub(target,S));native_d=norm(sub(W,S));clamped=max(abs(a-b)+.0001,min(a+b-.0001,d));out=g['out']
  nf=target_fk(native);mf=target_fk(main);af=target_fk(after);ef=target_fk(end)
  row={'body':body,'recordIndex':62+index,'actualRawTime':item['actualRawTime'],'canonicalAnalysisTime':(32+index)/60,
   'weights':weights['data'],'cues':begin['data']['cues'],'goals':{'rawChest':native['data']['goal'],'preSizeDeltaR':before_size['data']['goals']['R'],'postSizeDeltaR':after_size['data']['goals']['R'],'mainTarget':main['data']['goal']},
   'nativeWrist':point(nf['handR']),'mainAfterWrist':point(af['handR']),'returnWrist':point(ef['handR']),
   'nativeToMainTargetM':norm(sub(point(nf['handR']),main['data']['goal'])),'sizeAdjustmentRM':norm(sub(before_size['data']['goals']['R'],after_size['data']['goals']['R'])),
   'geometry':{'upperM':a,'foreM':b,'nativeReachM':native_d,'targetReachM':d,'targetClampUsed':clamped!=d,'nativeBendRad':math.acos(clip((native_d*native_d-a*a-b*b)/(2*a*b))),'targetBendRad':math.acos(clip((clamped*clamped-a*a-b*b)/(2*a*b))),'reachSlackM':a+b-d,'unbiasedPoleProjectionM':norm(out),'nativeLineCrossM':norm(cross(sub(E,S),g['line'])),'biasPlaneTurnRad':angle(out,r['pole']),'targetCorrectionM':norm(sub(target,W))},
   'pole':{'last':history['data']['last'],'final':f,'rawGeometry':g,'rawPole':r,'poseCount':len(reaches),'candidateAngles':[e['data']['a']for e in reaches]},
   'stageQ':{n:q(e)for n,e in stages.items()},'sampledElbowR':begin['data']['sampled']['elbowR'],
   'withinFrameLocalDeltasRad':{n:norm(qdelta(q(e),q(native)))for n,e in stages.items()},'returnFix':end['data']['fix'],'eventCounts':dict(Counter(e['event']for e in events)),
   'manualCanMatrixUsed':end['state']['prop']['matrixAutoUpdate']is False}
  assert struct.pack('<4d',*row['sampledElbowR'])==struct.pack('<4d',*row['stageQ']['native'])
  row['subsequentElbowQBitsExact']=all(struct.pack('<4d',*row['stageQ'][n])==struct.pack('<4d',*row['stageQ']['mainAfter'])for n in ['softAfter','return'])
  rows.append(row)
for body in inputs:
 b=[x for x in rows if x['body']==body]
 for i,r in enumerate(b):
  if i:
   p=b[i-1];r['stageAuditAngularVelocity']={n:scale(qdelta(Q,p['stageQ'][n]),60)for n,Q in r['stageQ'].items()};r['stageAuditSpeed']={n:norm(v)for n,v in r['stageAuditAngularVelocity'].items()}
  if i>1:r['stageAuditVectorSpeedStep']={n:norm(sub(v,b[i-1]['stageAuditAngularVelocity'][n]))for n,v in r['stageAuditAngularVelocity'].items()}
assert max(reference_errors)<1e-10 and max(fk_errors)<1e-10,'Previously fixed FP identity sanity cap, not contact tolerance'
summary={'status':'SAVED_CANONICAL_EARLY_STAGE_EXTRACTION_NOT_A_REPAIR_PROPOSAL','returnVsRecordBitChecks':len(return_checks),'nativeSampleEqualsNativeTargetElbowBits':True,'maxSourceReferenceReconstructionErrorM':max(reference_errors),'maxPhysicalFKVersusOriginalFreshGeometryM':max(fk_errors),'allWeightsOne':all(r['weights']['w']==1 and r['weights']['lw']==[1,1,1]and r['weights']['under']is False for r in rows),'maxRightSizeAdjustmentM':max(r['sizeAdjustmentRM']for r in rows),'maxNativeToMainTargetM':max(r['nativeToMainTargetM']for r in rows),'anyTargetReachClamp':any(r['geometry']['targetClampUsed']for r in rows),'rightCandidateValues':sorted({a for r in rows for a in r['pole']['candidateAngles']}),'allSubsequentElbowQBitsExact':all(r['subsequentElbowQBitsExact']for r in rows),'minimumPoleProjectionM':min(r['geometry']['unbiasedPoleProjectionM']for r in rows),'minimumReachSlackM':min(r['geometry']['reachSlackM']for r in rows),'bodyRanges':{body:{key:{'min':min(r['geometry'][key]for r in rows if r['body']==body),'max':max(r['geometry'][key]for r in rows if r['body']==body)}for key in ['nativeBendRad','targetBendRad','biasPlaneTurnRad','unbiasedPoleProjectionM','reachSlackM']}for body in inputs},'inputPins':pins,'scriptSha256':sha(__file__),'limits':['Pure saved math only. No new runtime replay, source/curve/tolerance variant or proposal.','Per-stage angular velocities are compared at matching original frames, not assigned to search trials.','Intermediate stage global-stroke rest/peak baselines are unavailable outside this window; no stage-wide principles pass/fail claim.']}
for p,h in pins.items():assert sha(p)==h,p
(OUT/'stage-geometry.json').write_text(json.dumps({'summary':summary,'rows':rows},indent=2)+'\n')
(OUT/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items()if k not in ['inputPins','limits']},indent=2))
print('STENCIL')
for r in rows:
 if .74<=r['actualRawTime']<=.86:print(json.dumps({'body':r['body'],'raw':r['actualRawTime'],'index':r['recordIndex'],'speed':r.get('stageAuditSpeed'),'vectorStep':r.get('stageAuditVectorSpeedStep'),'plane':r['geometry']['biasPlaneTurnRad'],'correctionM':r['nativeToMainTargetM']}))
