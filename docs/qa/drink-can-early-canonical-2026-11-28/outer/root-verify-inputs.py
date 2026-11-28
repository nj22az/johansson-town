"""Outer saved-file verifier; no Town/Node/model import or process launch."""
from pathlib import Path
import hashlib,json,os,re,sys,time,traceback
HERE=Path(__file__).resolve().parent
B=Path('/tmp/can-reference-early-canonical-r1')
CONTACT=Path('/workspace/johansson-checks/can-reference-contact-r1')
ORIGINAL_SEAL='1566818a361d1540903eb24f262c8fe20f02229df8677d7f08d6b6f06b711f4e'
SIX={'manifest.json':'9d43dc4cab6bb400da0dc1215befad658cc83114562e30737906abb7b51a3af9','record-canonical.mjs':'966968c1bbecc1f8e7bc5a7f1007d2635604891b44e80760c21327f230cc6cc8','runtime-observer.diff':'21f6f91e4be1da25ba4389d30588adcde7173fc32c38c3041422b36618d83cf0','PROTOCOL.md':'1528a27bb7a9d41939c3f780de7bd9f32cae8c7576abeee6dc58da6651dcbf10','review-input-pins.json':'595d531e8744b763b5c3d14cd700bdee37ed7eda1494d6febe44382ac8ce9f55','compare-saved.py':'c7b33a8a6e7fdb1d31e9b4703821b5432eeb31d3b3403ea767539d279685433b'}
checks=[];errors=[];exception=None;link={};categories={}
sha=lambda raw:hashlib.sha256(raw).hexdigest()
def check(name,passed,**detail):
 checks.append({'name':name,'pass':bool(passed),**detail})
 if not passed:errors.append(name)
def file_check(path,expected):
 path=Path(path)
 try:
  raw=path.read_bytes();actual=sha(raw);check(str(path),actual==expected,expected=expected,actual=actual);return raw if actual==expected else None
 except Exception as exc:
  check(str(path),False,expected=expected,error=type(exc).__name__+': '+str(exc));return None
def fixed_json(path,expected):
 raw=file_check(path,expected)
 if raw is None:return None
 try:return json.loads(raw)
 except Exception as exc:check('parse '+str(path),False,error=type(exc).__name__+': '+str(exc));return None
requested=sys.argv[1]if len(sys.argv)==2 else None
label=requested if isinstance(requested,str)and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,100}',requested)else'invalid-label-'+str(os.getpid())+'-'+str(time.time_ns())
receipts=HERE/'receipts';target=receipts/(label+'.json')
try:
 receipts.mkdir(parents=True,exist_ok=True)
 check('one unique safe output label',label==requested)
 if target.exists():
  check('requested receipt is fresh',False,path=str(target));target=receipts/('rejected-existing-'+str(os.getpid())+'-'+str(time.time_ns())+'.json')
 seal=fixed_json(B/'review-seal.json',ORIGINAL_SEAL)
 raw_six={name:file_check(B/name,h)for name,h in SIX.items()}
 if seal is not None:check('original six seal members unchanged',seal.get('files')=={str(B/name):h for name,h in SIX.items()})
 pins=fixed_json(B/'review-input-pins.json',SIX['review-input-pins.json'])
 if pins is not None and isinstance(pins.get('guardFiles'),dict):
  check('original guard inventory count',len(pins['guardFiles'])==1420)
  for path,h in pins['guardFiles'].items():file_check(path,h)
  categories['originalGuardFiles']=len(pins['guardFiles'])
 else:check('original guard inventory available',False)
 manifest=fixed_json(B/'manifest.json',SIX['manifest.json'])
 if manifest is not None:
  root=Path(manifest['root'])
  for rel,h in manifest['expectedSourceHashes'].items():file_check(root/rel,h)
  for rel,pin in manifest['files'].items():
   file_check(root/rel,pin['sha256'])
   for mode in ['control','observe']:file_check(B/'sources'/mode/rel,pin[mode+'Sha256'])
  file_check(manifest['sourcePreflight'],manifest['sourcePreflightSha256'])
  file_check(manifest['expectedReport'],manifest['expectedReportSha256'])
  file_check(manifest['baseline'],manifest['fixedBaselineSha256'])
  categories.update(activeBaseSources=len(manifest['expectedSourceHashes']),declaredRawModules=len(manifest['files']),copiedModuleGraphs=2)
  dependency_link=root/'node_modules';expected=CONTACT/'dependencies/node_modules'
  link={'path':str(dependency_link),'expectedPrivateTarget':str(expected),'isSymlink':dependency_link.is_symlink()}
  try:link['literalTarget']=os.readlink(dependency_link)
  except Exception as exc:link['literalTargetError']=type(exc).__name__+': '+str(exc)
  try:link['resolvedTarget']=str(dependency_link.resolve(strict=True));link['resolvedExpectedTarget']=str(expected.resolve(strict=True))
  except Exception as exc:link['resolveError']=type(exc).__name__+': '+str(exc)
  check('candidate dependency link is symlink',link['isSymlink'],link=link)
  check('candidate dependency link reaches pinned private directory',bool(link.get('resolvedTarget'))and link.get('resolvedTarget')==link.get('resolvedExpectedTarget'),link=link)
 else:check('manifest available for explicit source/dependency route checks',False)
 deps=fixed_json(CONTACT/'dependencies/manifest.json','40893852887513f637610820fc18a19063a4801fa53f412c840072d05bec709e')
 if deps is not None:
  check('private dependency inventory count',len(deps)==168)
  for rel,pin in deps.items():
   check('dependency is ordinary file: '+rel,pin.get('kind')=='file');file_check(CONTACT/'dependencies/node_modules'/rel,pin['sha256'])
  categories['privateDependencyFiles']=len(deps)
 else:check('private dependency inventory available',False)
except Exception as exc:
 exception={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()};errors.append('outer verifier exception')
receipt={'status':'PASS_FROZEN_CANONICAL_INPUTS'if not errors else'FAILED_RETAINED','requestedLabel':requested,'receipt':str(target),'argv':sys.argv,'cwd':os.getcwd(),'scriptSha256':sha(Path(__file__).read_bytes()),'originalSealSha256':ORIGINAL_SEAL,'checks':checks,'categories':categories,'dependencyLink':link,'errors':errors,'exception':exception,'noModelImportOrProcessLaunch':True}
# Exclusive creation preserves every earlier receipt. A rejected label gets its
# own fresh failure receipt; no malformed input/exception bypasses this closure.
with target.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
print(json.dumps({'status':receipt['status'],'receipt':str(target),'sha256':sha(target.read_bytes()),'checks':len(checks),'categories':categories,'errors':errors,'exception':exception}))
if errors:raise SystemExit(1)
