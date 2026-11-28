from pathlib import Path
import hashlib,json,re
R=Path('/workspace/johansson-onsen-clearance');sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();entry=R/'probe-stationary-contact-baseline-v06.mjs';original=R/'probe-real-shore-entry-prefix-supported-v04.mjs'
def calls(text):
 out=[]
 for m in re.finditer(r'\bassert\.\w+\s*\(',text):
  i=m.end();level=1;quote=None
  while level:
   c=text[i]
   if quote:
    if c=='\\':i+=2;continue
    if c==quote:quote=None
   elif c in "'\"`":quote=c
   elif c=='(':level+=1
   elif c==')':level-=1
   i+=1
  out.append(text[m.start():i])
 return out
old,new=calls(original.read_text()),calls(entry.read_text());needles=['dv<=limit+1e-5','gap.L>=-1e-4','Math.min(gap.L,gap.R)<.004','up.distanceTo','Math.abs(l-lengthsAtRest','upper.angleTo(lower)<Math.PI*.85','bend.dot(fwd)>=-1e-7','rad<.3','rad<=.12','b.scale.toArray()'];selected=[]
for needle in needles:
 found=[c for c in old if needle in c];assert len(found)==1,(needle,len(found));selected.append(found[0])
missing=[c for c in selected if c not in new];assert not missing,missing
audit={'scope':'NEW stationary diagnostic; preserves these10 original guard call bodies/formulas, not all route/prefix assertions','originalDriverSha256':sha(original),'entrySha256':sha(entry),'selectedOriginalGuardCalls':selected,'missingOrChanged':missing,'additionalReadinessConditions':['original actual supporting material/full-frame invariance at1e-9 diagnostic precision','actual15-degree extension reserve at fullblend','independent ordinary hipY and private native history','both actual supports at final readiness'],'passive':'guard formulas are unchanged; failures accumulate with firstsnapshot and all bounded rows, finalassertfails. This doesnot replace or weaken originalprefix.'};q=R/'stationary-baseline-v06-guard-audit.json';assert not q.exists();q.write_text(json.dumps(audit,indent=2)+'\n')
base=json.loads((R/'physical-shore-v05b-graph.json').read_text());paths=set(base['sha256']);paths.add(str(entry));pattern=re.compile(r'''\b(?:import|export)\s+(?:[^'";]+?\s+from\s*)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]''');todo=[entry];seen=set();unresolved=[];queries=[]
while todo:
 p=todo.pop().resolve()
 if p in seen:continue
 seen.add(p)
 for m in pattern.finditer(p.read_text()):
  raw=m.group(1)or m.group(2)
  if raw.startswith('node:'):continue
  clean=raw.split('?',1)[0].split('#',1)[0]
  if clean.startswith('/'):dep=Path(clean).resolve()
  elif clean.startswith('.'):dep=(p.parent/clean).resolve()
  else:unresolved.append({'from':str(p),'specifier':raw});continue
  if not dep.exists():unresolved.append({'from':str(p),'specifier':raw,'missing':str(dep)});continue
  paths.add(str(dep))
  if '?'in raw or'#'in raw:queries.append({'from':str(p),'specifier':raw,'physical':str(dep)})
  if dep.suffix in['.js','.mjs']:todo.append(dep)
assert not unresolved,unresolved
for p,h in base['sha256'].items():assert sha(p)==h,p
coverage={'entry':str(entry),'conservativeRegexStaticModules':len(seen),'unresolved':unresolved,'queryImports':queries,'graphPhysicalInputs':len(paths)};q=R/'stationary-baseline-v06-static-import-coverage.json';assert not q.exists();q.write_text(json.dumps(coverage,indent=2)+'\n')
graph={'entry':str(entry),'fileCount':len(paths),'note':'Unchanged05b/fullprefix source superset plus NEW stationary diagnostic; recursively query/hash-stripped physical closure included','sha256':{p:sha(p)for p in sorted(paths)}};q=R/'stationary-baseline-v06-graph.json';assert not q.exists();q.write_text(json.dumps(graph,indent=2)+'\n');print(json.dumps({'graphCount':len(paths),'graphSha256':sha(q),'entrySha256':sha(entry),'guardAuditSha256':sha(R/'stationary-baseline-v06-guard-audit.json'),'coverage':coverage},indent=2))
