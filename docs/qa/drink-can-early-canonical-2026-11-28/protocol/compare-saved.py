"""Saved canonical pair comparison only; no product import or recomputation."""
from pathlib import Path
import base64,hashlib,json,math,sys
B=Path(__file__).resolve().parent
PINS_SHA='595d531e8744b763b5c3d14cd700bdee37ed7eda1494d6febe44382ac8ce9f55'
OUT=B/'neutrality.json';checks=[];error=None
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def check(name,ok):
 checks.append({'name':name,'pass':bool(ok)})
 if not ok:raise AssertionError(name)
def same_report(a,b):
 def clean(x):return{k:v for k,v in x.items()if k not in ['generated','seconds']}
 return clean(a)==clean(b)
def validate_arrays(value,path):
 if isinstance(value,list):
  for i,v in enumerate(value):validate_arrays(v,path+'/'+str(i))
 elif isinstance(value,dict):
  if set(value)=={'type','length','byteLength','sha256','base64'}:
   raw=base64.b64decode(value['base64'],validate=True)
   check(path+': original Float64 dtype',value['type']=='Float64Array')
   check(path+': raw size/length',len(raw)==value['byteLength']==value['length']*8)
   check(path+': raw byte hash',hashlib.sha256(raw).hexdigest()==value['sha256'])
  else:
   for k,v in value.items():validate_arrays(v,path+'/'+k)
def guards(pins,stage):
 for p,h in pins['guardFiles'].items():check(stage+': '+p,sha(p)==h)
if len(sys.argv)!=1:raise SystemExit('No arguments; exact fixed package only')
if OUT.exists():raise SystemExit('Fresh output required; retain prior result')
result={}
try:
 check('review pins unchanged',sha(B/'review-input-pins.json')==PINS_SHA)
 pins=json.loads((B/'review-input-pins.json').read_bytes());guards(pins,'before')
 manifest=json.loads((B/'manifest.json').read_bytes());expected=json.loads(Path(manifest['expectedReport']).read_bytes())
 runs={}
 for mode in ['control','observe']:
  root=B/'results'/mode;r=json.loads((root/'result.json').read_bytes());raw=(root/'records.json').read_bytes();records=json.loads(raw);report=json.loads((root/'animation-audit.json').read_bytes());runs[mode]=(r,raw,records,report)
  check(mode+': no runtime error',r['error'] is None and r['status']=='CANONICAL_SOURCE_TAKE_FINISHED_NEUTRALITY_UNCHECKED')
  check(mode+': exact source/harness identity',r['manifestSha256']==pins['manifestSha256'] and r['scriptSha256']==pins['recordScriptSha256'])
  check(mode+': exact original body/move metadata',r['caseMetadata']==pins['caseMetadata'])
  check(mode+': record bytes hash',hashlib.sha256(raw).hexdigest()==r['recordsSha256'])
  check(mode+': report bytes hash',sha(root/'animation-audit.json')==r['reportSha256'])
  check(mode+': all42 official payloads equal CLOSED037cb',same_report(report,expected))
  check(mode+': six full records',len(records['records'])==6)
  validate_arrays(records,'/'+mode)
 a,ar,ap,areport=runs['control'];b,br,bp,breport=runs['observe']
 check('complete canonical record bytes equal',ar==br)
 check('complete canonical report payloads equal',same_report(areport,breport))
 check('canonical case input policy exact',a['inputPolicy']==b['inputPolicy'])
 check('control has no observer/events',a['observerInstalled'] is False and a['traceEvents']==a['eligibleInputs']==0)
 check('observed callback enabled',b['observerInstalled'] is True)
 check('actual import resolution edges/order unchanged',a['importEdges']==b['importEdges'])
 left=a['loadedSources'];right=b['loadedSources'];check('loaded module count equal',len(left)==len(right));changed=[]
 for i,(x,y)in enumerate(zip(left,right)):
  path=x['path'];fp=manifest['files'][path]
  check('loaded '+str(i)+': canonical URL/path/order',x['url']==y['url'] and x['path']==y['path'])
  check('loaded '+str(i)+': raw source exact',x['rawSha256']==y['rawSha256']==fp['controlSha256'])
  check('loaded '+str(i)+': evaluated source exact',x['servedSha256']==fp['controlSha256'] and y['servedSha256']==fp['observeSha256'])
  if x!=y:changed.append(path)
 check('only declared runtime observer changes',changed==manifest['observerChangedModules'])
 observations=json.loads((B/'results/observe/observations.json').read_bytes());events=observations['traces'];inputs=observations['eligibleInputs']
 check('reported event count',len(events)==b['traceEvents'] and len(inputs)==b['eligibleInputs']==56)
 t=0.;wanted=[]
 for play_frame in range(1,61):
  t+=1/60;bin=math.floor(t*1e12+.5)/1e12
  if .55<=bin<=1:wanted.append((t,bin,30+play_frame-1))
 check('original repeated-add clock yields28 source frames',len(wanted)==28)
 for body in ['Johansson','Sverker']:
  actual=[x for x in inputs if x['body']==body]
  check(body+': exact original actual raw clock',[(x['actualRawTime'],x['eligibilityBin'])for x in actual]==[(t,bin)for t,bin,i in wanted])
  for x in actual:
   same=[e for e in events if e['callId']==x['callId']]
   check(body+' '+str(x['actualRawTime'])+': complete enclosing call',same and same[0]['event']=='can-input' and same[-1]['event']=='can-return')
   for required in ['can-weights','goals-before-size','goals-after-size','placed-before-contacts']:
    check(body+' '+str(x['actualRawTime'])+': '+required,sum(e['event']==required for e in same)==1)
   for stage in ['main-before','main-after']:
    check(body+' '+str(x['actualRawTime'])+': '+stage+'R',sum(e['event']==stage and e['data'].get('side')=='R'for e in same)==1)
 for i,e in enumerate(events):
  check('trace '+str(i)+': exact order/window/caller',e['order']==i and e['body']in['Johansson','Sverker']and e['move']=='DrinkCan'and .55<=e['eligibilityBin']<=1)
  call=next(x for x in inputs if x['callId']==e['callId'])
  check('trace '+str(i)+': exact enclosing source time',e['actualRawTime']==call['actualRawTime']and e['eligibilityBin']==call['eligibilityBin']and e['body']==call['body'])
 guards(pins,'after')
 result={'fullRecordSha256':hashlib.sha256(ar).hexdigest(),'records':6,'statusRows':42,'loadedModules':len(left),'traceEvents':len(events),'eligibleCanCalls':len(inputs),'originalRawFrameIndicesPerTargetBody':[i for t,bin,i in wanted],'observationsSha256':sha(B/'results/observe/observations.json'),'onlyDeclaredIgnoredReportFields':['generated','seconds']}
except Exception as e:error={'name':type(e).__name__,'message':str(e)}
receipt={'status':'PASS_FULL_CANONICAL_RECORD_AND_42PAYLOAD_NEUTRALITY'if error is None else'FAILED_RETAINED','reviewPinsSha256':PINS_SHA,'comparatorSha256':sha(__file__),'checks':checks,'result':result,'error':error,'limits':['Canonical direct animator only; no actual resident/player active-reference acceptance.','No causal reading before this exact gate passes.','Passive stages clone existing locals/cached fields; no stale matrix is repaired.']}
OUT.write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps({'status':receipt['status'],'checks':len(checks),'result':result,'error':error}))
if error is not None:raise SystemExit(1)
