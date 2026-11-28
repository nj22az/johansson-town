"""Extend saved causal extraction with physical stage points; no product import/replay."""
from pathlib import Path
import hashlib,json,math
B=Path('/tmp/can-reference-early-canonical-r1');O=Path('/tmp/can-reference-early-causal-r1')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
files=[B/'results/observe/observations.json',O/'return-record-gate.json',O/'stage-geometry.json',O/'summary.json',Path('/tmp/can-reference-early-stencil-independent-r1/receipt.json'),Path('/tmp/can-reference-early-independent-r1/ease-receipt.json')]
pins={str(p):sha(p)for p in files};assert pins[str(files[0])]=='43441076c1e4337f182352b4bc7f5b3c52ba06be1ec1d7e7f2eefb6f23c6eb48'
assert json.loads(files[1].read_bytes())['status']=='PASS_EXACT_RETURN_VS_RECORD'
stage=json.loads(files[2].read_bytes());ind=json.loads(files[4].read_bytes());assert ind['status']=='PASS_INDEPENDENT_SAVED_STENCIL_REPRODUCTION'
obs=json.loads(files[0].read_bytes())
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
def compose(s):
 if s.get('matrixAutoUpdate')is False:return s['matrix'][:]
 x,y,z,w=s['quaternion'];sx,sy,sz=s['scale'];px,py,pz=s['position'];x2,y2,z2=x+x,y+y,z+z
 xx,xy,xz,yy,yz,zz,wx,wy,wz=x*x2,x*y2,x*z2,y*y2,y*z2,z*z2,w*x2,w*y2,w*z2
 return[(1-(yy+zz))*sx,(xy+wz)*sx,(xz-wy)*sx,0,(xy-wz)*sy,(1-(xx+zz))*sy,(yz+wx)*sy,0,(xz+wy)*sz,(yz-wx)*sz,(1-(xx+yy))*sz,0,px,py,pz,1]
def mm(a,b):return[sum(a[k*4+r]*b[c*4+k]for k in range(4))for c in range(4)for r in range(4)]
def point(m):return[m[12],m[13],m[14]]
def fk(e):
 s=e['state'];world={'avatarRoot':compose(s['avatarRoot'])};name=s['avatarRoot']['name'];bones=s['bones']
 def at(n):
  if n not in world:
   b=bones[n];p=b['parentName'];world[n]=mm(at('avatarRoot'if p==name else p),compose(b))
  return world[n]
 return{n:point(at(n))for n in ['shoulderR','elbowR','handR']}
norm=lambda v:math.hypot(*v)
sub=lambda a,b:[x-y for x,y in zip(a,b)]
by={}
for e in obs['traces']:by.setdefault((e['body'],e['callId']),[]).append(e)
def only(es,event,side=None,tag=None):
 a=[e for e in es if e['event']==event and(side is None or e['data'].get('side')==side)and(tag is None or e['data'].get('tag')==tag)];assert len(a)==1;return a[0]
rows=[]
for body in ['Johansson','Sverker']:
 eligible=[x for x in obs['eligibleInputs']if x['body']==body]
 for index,item in enumerate(eligible):
  es=by[(body,item['callId'])];final=only(es,'bring-final-pose',tag='R')
  poses={n:[e for e in es if e['event']==event and e['data'].get('tag')=='R'and e['order']<final['order']]for n,event in [('reach','pose-after-reach'),('turn','pose-after-turn'),('twist','pose-after-twist')]}
  ev={'native':only(es,'raw-chest-goal','R'),'firstReach':poses['reach'][0],'finalReach':poses['reach'][-1],'finalTurn':poses['turn'][-1],'finalTwist':poses['twist'][-1],'mainAfter':only(es,'main-after','R'),'softAfter':only(es,'soft-after'),'return':only(es,'can-return')}
  physical={n:fk(e)for n,e in ev.items()};native=physical['native'];goal=only(es,'main-before','R')['data']['goal']
  row={'body':body,'recordIndex':62+index,'rawTime':item['actualRawTime'],'physical':physical,'nativeSegmentM':{'upper':norm(sub(native['elbowR'],native['shoulderR'])),'fore':norm(sub(native['handR'],native['elbowR']))},'stages':{}}
  for name,p in physical.items():row['stages'][name]={'elbowDisplacementFromNativeM':norm(sub(p['elbowR'],native['elbowR'])),'wristDisplacementFromNativeM':norm(sub(p['handR'],native['handR'])),'wristErrorToMainGoalM':norm(sub(p['handR'],goal)),'upperSegmentM':norm(sub(p['elbowR'],p['shoulderR'])),'foreSegmentM':norm(sub(p['handR'],p['elbowR']))}
  rows.append(row)
physical_summary={body:{key:{'min':min(x['stages'][name][key]for x in rows if x['body']==body),'max':max(x['stages'][name][key]for x in rows if x['body']==body)}for key,name in [('firstReachElbowM','firstReach')]}for body in []}
# Native and intermediate stage clocks stay window-scoped; no new audit threshold.
context={}
for body,peak,rest in [('Johansson',1.7849040384469614,.5143113337714958),('Sverker',1.914399231876384,None)]:
 old=next(r for r in stage['rows']if r['body']==body and r['recordIndex']==77);jump=next(r for r in stage['rows']if r['body']==body and r['recordIndex']==78)
 context[body]={'recordIndex77':{'rawTime':old['actualRawTime'],'stageSpeeds':old['stageAuditSpeed']},'recordIndex78':{'rawTime':jump['actualRawTime'],'stageVectorSteps':jump['stageAuditVectorSpeedStep']},'actualFinalStrokePeak':peak,'nativeStepAgainstActualFinalPeak':jump['stageAuditVectorSpeedStep']['native']/peak,'firstReachStepAgainstActualFinalPeak':jump['stageAuditVectorSpeedStep']['firstReach']/peak,'finalStepAgainstActualFinalPeak':jump['stageAuditVectorSpeedStep']['return']/peak}
 if rest is not None:context[body].update(actualFinalRestCut=rest,nativeEndShareAgainstActualFinalRun=(old['stageAuditSpeed']['native']-rest)/(peak-rest),finalEndShareAgainstActualFinalRun=(old['stageAuditSpeed']['return']-rest)/(peak-rest))
summary={body:{'firstReachElbowDisplacementRangeM':[min(r['stages']['firstReach']['elbowDisplacementFromNativeM']for r in rows if r['body']==body),max(r['stages']['firstReach']['elbowDisplacementFromNativeM']for r in rows if r['body']==body)],'finalElbowDisplacementRangeM':[min(r['stages']['return']['elbowDisplacementFromNativeM']for r in rows if r['body']==body),max(r['stages']['return']['elbowDisplacementFromNativeM']for r in rows if r['body']==body)],'maxFinalWristErrorM':max(r['stages']['return']['wristErrorToMainGoalM']for r in rows if r['body']==body)}for body in ['Johansson','Sverker']}
for p,h in pins.items():assert sha(p)==h,p
out=O/'physical-stages.json';assert not out.exists();out.write_text(json.dumps({'status':'SAVED_PHYSICAL_STAGE_POINTS_NOT_A_VARIANT','inputs':pins,'scriptSha256':sha(__file__),'summary':summary,'stencilContext':context,'rows':rows,'limits':['Intermediate stages are not separately full-clip audited; ratios against the actual final run are diagnostic context only.','Physical matrices use raw local quaternions and manual prop semantics, with no cached matrix refresh.','No numerical tuning or repair proposal.']},indent=2)+'\n');print(json.dumps({'out':str(out),'sha256':sha(out),'summary':summary,'stencilContext':context},indent=2))
