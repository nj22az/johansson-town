"""Saved verification token diagnosis only; frozen parser unchanged, no model/checker rerun."""
from pathlib import Path
from collections import Counter
import hashlib,json,math,sys
sys.path.insert(0,'/tmp/can-reference-dense-execution-r1')
import lexical as L
E=Path('/tmp/can-reference-dense-execution-r1');B=Path('/workspace/johansson-checks/can-reference-dense-export-r1');O=Path('/tmp/can-reference-dense-verify-diagnosis-r1');assert not O.exists();O.mkdir()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
p=json.loads((B/'preflight.json').read_bytes());oldp=Path(p['baseRoot'])/'tests/drink-can.verify.json';newp=Path(p['town'])/'tests/drink-can.verify.json'
paths=[oldp,newp,E/'postcheck/completion.json',E/'lexical.py',E/'postcheck.py',E/'execution-seal.json',B/'logs/native-export.status.json',Path(p['town'])/'tools/blender/drink-can.py']
pins={str(x):sha(x)for x in paths};assert pins[str(E/'postcheck/completion.json')]=='7f0aea721d0690682fc6c029224a4982547fe7a82133b4ec0a33ae5da8e8b453'
failed=json.loads((E/'postcheck/completion.json').read_bytes());assert failed['before']['pass']and failed['after']['pass'];assert [c['name']for c in failed['checks']if not c['pass']]==['EXACTcca reconstruction incl ringWeight/negative-zero lexemes']
assert any(c['name'].startswith('EXACT266')and c['pass']for c in failed['checks'])
a=oldp.read_bytes();b=newp.read_bytes();old,op=L.parse_json(a);new,np=L.parse_json(b)
rowkeys=['times','lipWeight','ringWeight','rim','lip','canUp','hook','ringAt','pocket'];repl={}
for key in rowkeys:
 path=(key,);n=np.nodes[path];assert len(n['value'])==787
 repl[path]=b'['+b','.join(b[np.nodes[path+(2*i,)]['start']:np.nodes[path+(2*i,)]['end']]for i in range(394))+b']'
for side in ['R','L']:
 path=('wrist',side);assert len(np.nodes[path]['value'])==787
 repl[path]=b'['+b','.join(b[np.nodes[path+(2*i,)]['start']:np.nodes[path+(2*i,)]['end']]for i in range(394))+b']'
projected=b
for path,raw in sorted(repl.items(),key=lambda x:np.nodes[x[0]]['start'],reverse=True):n=np.nodes[path];projected=projected[:n['start']]+raw+projected[n['end']:]
projection,pp=L.parse_json(projected);first=next((i for i,(x,y)in enumerate(zip(a,projected))if x!=y),min(len(a),len(projected)))
leafs=[]
for path,node in op.nodes.items():
 if not isinstance(node['value'],(dict,list)):
  other=pp.nodes[path];x=a[node['start']:node['end']];y=projected[other['start']:other['end']]
  if x!=y:
   numeric=type(node['value'])in(int,float)and type(other['value'])in(int,float)
   leafs.append({'path':list(path),'oldToken':x.decode(),'newEvenToken':y.decode(),'oldValue':node['value'],'newEvenValue':other['value'],'numeric':numeric,'numericDelta':other['value']-node['value']if numeric else None,'representationOnly':node['value']==other['value']})
rows=[i for i in range(394)if old['ringAt'][i]!=projection['ringAt'][i]]
assert rows==list(range(76,394))and len(leafs)==954 and all(x['path'][0]=='ringAt'and x['numeric']and not x['representationOnly']for x in leafs)
assert all(old['ringWeight'][i]==projection['ringWeight'][i]==0 for i in rows)
assert old['ringAt'][75]==new['ringAt'][150]and all(old['ringAt'][i]==old['ringAt'][75]for i in rows)
assert new['ringAt'][151]!=new['ringAt'][150]and all(new['ringAt'][j]==new['ringAt'][151]for j in range(152,787))
containing=[(path,n)for path,n in op.nodes.items()if n['start']<=first<n['end']and not isinstance(n['value'],(dict,list))];assert len(containing)==1
context={'offset':first,'oldPath':list(containing[0][0]),'oldByte':a[first],'newProjectedByte':projected[first],
 'oldContext':a[max(0,first-70):first+100].decode(),'newProjectedContext':projected[max(0,first-70):first+100].decode()}
summary={'status':'SAVED_VERIFY_CAUSE_CONFIRMED_NO_REPAIR_APPLIED','inputPins':pins,'producerSha256':sha(__file__),'failedPostcheckRetained':True,'sourceMotionProjectionPassed':True,
 'projectedVerifySha256':hashlib.sha256(projected).hexdigest(),'firstGlobalByteMismatch':context,'oldBytes':len(a),'projectedBytes':len(projected),
 'changedLeafTokens':len(leafs),'changedEvenRows':len(rows),'firstChangedOldSample':76,'firstChangedTime':old['times'][76],'onlyChangedField':'ringAt','representationOnlyDifferences':0,
 'allChangedRingWeightsExactlyZero':True,'oldLastVisibleInteger':{'oldSample':75,'nativeFrame':76,'t':old['times'][75],'point':old['ringAt'][75]},
 'newSameInteger':{'newSample':150,'point':new['ringAt'][150]},'newLastVisibleHalf':{'newSample':151,'nativeFrame':76.5,'t':new['times'][151],'point':new['ringAt'][151]},
 'hiddenOldRowsConstantAtLastVisibleInteger':True,'hiddenNewRowsConstantAtLastVisibleHalf':True,'maxPointDifferenceM':max(math.dist(old['ringAt'][i],projection['ringAt'][i])for i in rows),
 'otherAllProjectedFieldsExact':all(old[k]==projection[k]for k in old if k!='ringAt'),
 'cause':'Hidden held-object cached matrix readout depends on which visible frame was visited last. Export interleaving visits76.5; old30Hz export last visits76. This affects only inactive ringAt verification, not exported motion/scalar/other verification fields.',
 'scopeLimit':'This is saved-byte/source attribution. No native pose, subframe, parser/postchecker rerun, source repair, test or projection waiver.'}
for x,h in pins.items():assert sha(x)==h,x
(O/'token-differences.json').write_text(json.dumps(leafs,indent=2)+'\n');(O/'receipt.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items()if k not in ['inputPins','firstGlobalByteMismatch','cause','scopeLimit']},indent=2));print(json.dumps(context,indent=2));print('receiptSha256',sha(O/'receipt.json'))
