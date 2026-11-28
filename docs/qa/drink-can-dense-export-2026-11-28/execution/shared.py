"""Frozen local integrity utility; only filesystem/JSON/Git, never imports Town."""
from pathlib import Path
import hashlib,json,os,subprocess
HERE=Path(__file__).resolve().parent
BASE=Path('/workspace/johansson-checks/can-reference-dense-export-r1')
PREFLIGHT_SHA='0268f5ba05ad44e3b9028031e855665328324831b4acbb009fd19cb1223051f2'
BASELINES_SHA='457e1b220315d7e9769aa41e51db0f30526111228e394ba490d690d61bf607d8'
MOTION='src/avatars/motions/drink-can.js';VERIFY='tests/drink-can.verify.json'
ALLOW={MOTION,VERIFY}
def digest(raw):return hashlib.sha256(raw).hexdigest()
def sha(path):return digest(Path(path).read_bytes())
def read_json(path):return json.loads(Path(path).read_bytes())
def preflight():
 assert sha(BASE/'preflight.json')==PREFLIGHT_SHA,'Immutable preflight changed'
 return read_json(BASE/'preflight.json')
def file_info(path):
 p=Path(path);raw=p.read_bytes();return{'path':str(p),'bytes':len(raw),'sha256':digest(raw)}
def integrity(after=False):
 checks=[];error=None;route={};generated={};seal_sha=None
 def check(name,ok,**detail):checks.append({'name':name,'pass':bool(ok),**detail})
 def pin(path,expected):
  try:actual=sha(path);check(str(path),actual==expected,expected=expected,actual=actual)
  except Exception as exc:check(str(path),False,expected=expected,error=type(exc).__name__+': '+str(exc))
 try:
  pin(BASE/'preflight.json',PREFLIGHT_SHA);p=preflight();town=Path(p['town'])
  pin(BASE/'baseline-pins.json',BASELINES_SHA)
  assert sha(BASE/'baseline-pins.json')==BASELINES_SHA,'Actual baseline map changed'
  for path,h in read_json(BASE/'baseline-pins.json')['files'].items():pin(path,h)
  for rel,h in p['expectedSourceHashes'].items():
   if after and rel in ALLOW:
    try:generated[rel]=file_info(town/rel)
    except Exception as exc:generated[rel]={'error':type(exc).__name__+': '+str(exc)}
   else:pin(town/rel,h)
  for path,h in p['protectedOriginals'].items():pin(path,h)
  for path,h in p['executablePins'].items():pin(path,h)
  pin(BASE/'dependencies/manifest.json',p['dependencyManifestSha256'])
  assert sha(BASE/'dependencies/manifest.json')==p['dependencyManifestSha256'],'Dependency manifest changed'
  deps=read_json(BASE/'dependencies/manifest.json');check('168 dependency records',len(deps)==168)
  for rel,v in deps.items():
   check('ordinary dependency '+rel,v['kind']=='file');pin(BASE/'dependencies/node_modules'/rel,v['sha256'])
  link=town/'node_modules';target=BASE/'dependencies/node_modules';route={'path':str(link),'isSymlink':link.is_symlink()}
  try:route.update(literal=os.readlink(link),resolved=str(link.resolve(strict=True)),expected=str(target.resolve(strict=True)))
  except Exception as exc:route['error']=type(exc).__name__+': '+str(exc)
  route['expectedLiteral']=p['dependencySymlink']['literal']
  check('literal private dependency link unchanged',route.get('literal')==route['expectedLiteral'],route=route)
  check('actual private dependency routing',route['isSymlink']and route.get('resolved')==route.get('expected')and bool(route.get('resolved')),route=route)
  for repo,want in [(Path(p['office']),p['officePin']),(town,p['townPin'])]:
   actual=subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip();check('HEAD '+str(repo),actual==want,actual=actual,expected=want)
  office_status=subprocess.check_output(['git','-C',p['office'],'status','--porcelain','--untracked-files=no'],text=True);check('Office tracked files unchanged',not office_status,status=office_status)
  changed=subprocess.check_output(['git','-C',str(town),'diff','--name-only'],text=True).splitlines();check('no extra tracked Town changes',changed==p['trackedChangesFromTownPin'],actual=changed)
  seal_raw=(HERE/'execution-seal.json').read_bytes();seal_sha=digest(seal_raw);seal=json.loads(seal_raw)
  for path,h in seal['files'].items():pin(path,h)
  check('execution seal stable during guard',sha(HERE/'execution-seal.json')==seal_sha)
 except Exception as exc:error={'name':type(exc).__name__,'message':str(exc)}
 return{'pass':error is None and all(x['pass']for x in checks),'phase':'after-native'if after else'before-native','checks':checks,'error':error,'dependencyRoute':route,'allowedGeneratedPaths':sorted(ALLOW),'generated':generated,'executionSealSha256':seal_sha}
def actual_outputs(p):
 town=Path(p['town']);return{rel:file_info(town/rel)for rel in [MOTION,VERIFY,'output/drink-can-native/body.glb','output/drink-can-native/kit.json','output/drink-can-native/drink-can.blend']}
def successful_native():
 path=BASE/'logs/native-export.status.json';r=read_json(path)
 assert r['nativeExitCode']==0 and r['error']is None and r['before']['pass']and r['after']['pass'],'No successful immutable native closure'
 for v in r['outputs'].values():assert sha(v['path'])==v['sha256'],'Native output changed: '+v['path']
 return r
