"""Saved official JSON comparison only. No imports of product code or runtime replay."""
from pathlib import Path
from collections import Counter
import hashlib,json
OLD=Path('/workspace/johansson-checks/can-terminal-bias-owner-r1/candidate-office/johansson-town/output/native-can-official-audit/animation-audit.json')
NEW=Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/output/reference-contact-audit/animation-audit.json')
BASELINE=NEW.parents[2]/'tests/animation-principles.baseline.json'
OUT=Path('/tmp/can-reference-contact-analysis-r1');assert not OUT.exists();OUT.mkdir()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
inputs={str(p):sha(p)for p in [OLD,NEW,BASELINE,Path('/tmp/can-reference-opened-overlap-independent-r1.json')]}
assert inputs[str(OLD)]=='d95fd75646db89379d508af45aafef3329ea9707a604171523f7b61b8d2f35ba'
assert inputs[str(NEW)]=='037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615'
assert inputs[str(BASELINE)]=='47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96'
a=json.loads(OLD.read_bytes());b=json.loads(NEW.read_bytes());bl=json.loads(BASELINE.read_bytes())
for key in ['bodies','fps','thresholds','excluded']:assert a[key]==b[key],key
assert list(a['moves'])==list(b['moves'])
rows=[];numeric=[];all_changes=[]
def leaves(v,path=''):
 if isinstance(v,dict):
  out={}
  for k,x in v.items():out.update(leaves(x,path+'/'+str(k)))
  return out
 if isinstance(v,list):
  out={path+'/#length':len(v)}
  for i,x in enumerate(v):out.update(leaves(x,path+'/'+str(i)))
  return out
 return {path:v}
def criteria(check,payload):
 if payload['result']!='fail':return []
 if check=='ease':
  out=[]
  for x in payload['failures']:
   marker=x.get('at') if x['kind']=='steps' else x.get('to') if x['kind']=='ends' else x.get('from')
   out.append({'id':[x['joint'],x['kind'],marker],'payload':x})
  return out
 if check=='arcs':return [{'id':['stroke',x['from'],x['to']],'payload':x}for x in payload['list']if not x['ok']]
 if check=='overlap':return [{'id':[x['from'],x['to']],'payload':x}for x in payload['gaps']if not x['ok']]
 return [{'id':[check],'payload':payload}]
for move,old in a['moves'].items():
 new=b['moves'][move];assert old['register']==new['register'];assert list(old['bodies'])==list(new['bodies'])
 for body,bd in old['bodies'].items():
  nd=new['bodies'][body];assert bd['primary']==nd['primary'];assert list(bd['checks'])==list(nd['checks'])
  for check,x in bd['checks'].items():
   y=nd['checks'][check];lx=leaves(x);ly=leaves(y);changes=[];numbers=[]
   for key in sorted(set(lx)|set(ly)):
    present_x=key in lx;present_y=key in ly;v=lx.get(key);w=ly.get(key)
    if present_x!=present_y or v!=w:
     change={'path':key,'oldPresent':present_x,'newPresent':present_y,'old':v,'new':w}
     changes.append(change);all_changes.append({'move':move,'body':body,'check':check,**change})
     if present_x and present_y and type(v)in(int,float)and type(w)in(int,float):
      number={'move':move,'body':body,'check':check,'path':key,'old':v,'new':w,'delta':w-v};numbers.append(number);numeric.append(number)
   cx=criteria(check,x);cy=criteria(check,y);ix={json.dumps(z['id']):z for z in cx};iy={json.dumps(z['id']):z for z in cy}
   rows.append({'move':move,'body':body,'check':check,'oldStatus':x['result'],'newStatus':y['result'],'payloadExactlyEqual':x==y,'oldPayload':x,'newPayload':y,'allChangedLeaves':changes,'allChangedNumericLeaves':numbers,'oldCriteria':cx,'newCriteria':cy,'clearedCriteria':[ix[z]for z in ix if z not in iy],'addedCriteria':[iy[z]for z in iy if z not in ix]})
assert len(rows)==42
as_set=lambda rows,key:{(r['move'],r['check'],r['body'])for r in rows if r[key]=='fail'}
old_fail=as_set(rows,'oldStatus');new_fail=as_set(rows,'newStatus')
baseline={(m,c,body)for m,d in bl['failures'].items()if m in a['moves']for c,bs in d.items()for body in bs}
assert len(baseline)==10
scoped=lambda s:{'additions':[list(x)for x in sorted(s-baseline)],'removals':[list(x)for x in sorted(baseline-s)],'present':[list(x)for x in sorted(s&baseline)]}
changes=[{k:r[k]for k in ['move','body','check','oldStatus','newStatus']}for r in rows if r['oldStatus']!=r['newStatus']]
criterion_changes=[{'move':r['move'],'body':r['body'],'check':r['check'],'cleared':r['clearedCriteria'],'added':r['addedCriteria']}for r in rows if r['clearedCriteria']or r['addedCriteria']]
report={'status':'SAVED_OFFICIAL_PAYLOAD_COMPARISON_COMPLETE_NOT_MOTION_ACCEPTANCE','inputs':inputs,'scriptSha256':sha(__file__),'sameBodiesFpsThresholdsExclusions':True,'rowCount':len(rows),'oldStatusCounts':dict(Counter(r['oldStatus']for r in rows)),'newStatusCounts':dict(Counter(r['newStatus']for r in rows)),'statusChanges':changes,'newFailTuples':[list(x)for x in sorted(new_fail-old_fail)],'removedFailTuples':[list(x)for x in sorted(old_fail-new_fail)],'fixedBaselineScope':{'baselineTupleCount':len(baseline),'old':scoped(old_fail),'new':scoped(new_fail)},'criterionIdentityRule':'For ease compare joint/kind/reported at or terminal to/from; retain complete payloads when stroke starts/metrics change. Arcs compare reported from/to, overlap compare hierarchy pair. This classifies saved criteria only; no raw unrounded metric is invented.','criterionChanges':criterion_changes,'all42Rows':rows,'allChangedNumericLeaves':numeric,'allChangedLeaves':all_changes,'precisionLimits':['Official payload is rounded; matching a displayed number does not establish equality of hidden raw samples.','A passing worstStep summary can exceed the nominal ratio threshold where the actual analyser uses other stroke criteria; failures[] remains authoritative.','No actor/player active-metadata replay, source curve causality, full audit/guard, visual or publication acceptance follows.']}
for r in rows:
 if r['check']=='overlap'and r['move']=='DrinkCanOpened':assert r['payloadExactlyEqual'] and r['newStatus']=='fail'
for p,v in inputs.items():assert sha(p)==v,p
summary={k:v for k,v in report.items()if k not in ['all42Rows','allChangedNumericLeaves','allChangedLeaves']}
summary['changedPayloadRows']=sum(not r['payloadExactlyEqual']for r in rows);summary['changedNumericLeaves']=len(numeric);summary['changedLeaves']=len(all_changes)
summary['remainingFailures']=[{'move':r['move'],'body':r['body'],'check':r['check'],'payload':r['newPayload']}for r in rows if r['newStatus']=='fail']
summary['allSixEaseRows']=[{'move':r['move'],'body':r['body'],'old':r['oldPayload'],'new':r['newPayload']}for r in rows if r['check']=='ease']
for name,value in [('all-42-payload-comparison.json',report),('summary.json',summary)]: (OUT/name).write_text(json.dumps(value,indent=2)+'\n')
print(json.dumps({'output':str(OUT),'rowCount':42,'statusCounts':[report['oldStatusCounts'],report['newStatusCounts']],'newFailTuples':report['newFailTuples'],'removedFailTuples':report['removedFailTuples'],'criterionChanges':criterion_changes,'changedPayloadRows':summary['changedPayloadRows'],'changedNumericLeaves':len(numeric),'changedLeaves':len(all_changes),'summarySha256':sha(OUT/'summary.json'),'allPayloadSha256':sha(OUT/'all-42-payload-comparison.json')},indent=2))
