"""Fresh r2 source layout only: exact selected base plus existing cadence and one ring readout fix."""
from pathlib import Path
import hashlib,json,shutil,subprocess,os
B=Path('/workspace/johansson-checks/can-reference-dense-export-r2');assert not B.exists()
C=Path('/workspace/johansson-checks/can-reference-contact-r1');R1=Path('/workspace/johansson-checks/can-reference-dense-export-r1');E1=Path('/tmp/can-reference-dense-execution-r1');S=Path('/tmp/can-reference-hidden-ring-readout-source-r2');OFFICE=Path('/workspace/nj22az.github.io');LIVE=OFFICE/'johansson-town'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();cp=json.loads((C/'preflight.json').read_bytes());rp=json.loads((R1/'preflight.json').read_bytes());source=Path(cp['town']);base=dict(cp['expectedSourceHashes']);base['tests/drink-can.test.mjs']=sha(source/'tests/drink-can.test.mjs');assert len(base)==1023
for rel,h in base.items():assert sha(source/rel)==h,rel
assert sha(E1/'postcheck/completion.json')=='7f0aea721d0690682fc6c029224a4982547fe7a82133b4ec0a33ae5da8e8b453'
native=json.loads((R1/'logs/native-export.status.json').read_bytes());assert native['nativeExitCode']==0 and native['before']['pass']and native['after']['pass']
r1expected=dict(rp['expectedSourceHashes'])
for rel in ['src/avatars/motions/drink-can.js','tests/drink-can.verify.json']:r1expected[rel]=native['outputs'][rel]['sha256']
protected={str(source/rel):h for rel,h in base.items()}
for rel,h in cp['selectedBaseHashes'].items():protected[str(Path(cp['selectedBaseRoot'])/rel)]=h
for p in cp['metadataNativeOutputs'].values():protected[p['path']]=p['sha256']
for rel,h in r1expected.items():protected[str(Path(rp['town'])/rel)]=h
for p in native['outputs'].values():protected[p['path']]=p['sha256']
for directory in [S,E1]:
 for p in directory.iterdir():
  if p.is_file():protected[str(p)]=sha(p)
for p in [R1/'preflight.json',R1/'review-seal-r2.json',R1/'baseline-pins.json',R1/'logs/native-export.status.json',R1/'logs/native-export.reserve.json',R1/'logs/native-export.log',E1/'postcheck/completion.json']:protected[str(p)]=sha(p)
for p,h in protected.items():assert sha(p)==h,p
for p,h in rp['executablePins'].items():assert sha(p)==h,p
assert shutil.which('node')==rp['nodePathResolution']
newgen=S/'drink-can.py';assert sha(newgen)==json.loads((S/'source-pins.json').read_bytes())['newGeneratorSha256'];test=Path(rp['town'])/'tests/drink-can.test.mjs';assert sha(test)=='a232fad23c26886d9a61b57dbc9969f53e2ccf5326b4cc1c0d712da73d85f206'
B.mkdir(parents=True);(B/'logs').mkdir();site=B/'candidate-office';town=site/'johansson-town';steps=[]
for repo,dest,rev,label in [(OFFICE,site,cp['officePin'],'office'),(LIVE,town,cp['townPin'],'town')]:
 argv=['git','-C',str(repo),'worktree','add','--detach',str(dest),rev];r=subprocess.run(argv,text=True,capture_output=True);(B/'logs'/(label+'-checkout.txt')).write_text(r.stdout+r.stderr);steps.append({'argv':argv,'exitCode':r.returncode});print(json.dumps({'step':label,'exitCode':r.returncode}),flush=True);r.check_returncode()
for rel,h in base.items():
 p=town/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((source/rel).read_bytes());assert sha(p)==h
(town/'tools/blender/drink-can.py').write_bytes(newgen.read_bytes());(town/'tests/drink-can.test.mjs').write_bytes(test.read_bytes());expected=dict(base)
for rel in ['tools/blender/drink-can.py','tests/drink-can.test.mjs']:expected[rel]=sha(town/rel)
assert {rel for rel in expected if expected[rel]!=base[rel]}=={'tools/blender/drink-can.py','tests/drink-can.test.mjs'}
for rel,h in expected.items():assert sha(town/rel)==h
(B/'dependencies').mkdir();shutil.copytree(R1/'dependencies/node_modules',B/'dependencies/node_modules',symlinks=True);shutil.copyfile(R1/'dependencies/manifest.json',B/'dependencies/manifest.json');assert sha(B/'dependencies/manifest.json')==rp['dependencyManifestSha256']
deps=json.loads((B/'dependencies/manifest.json').read_bytes())
for rel,p in deps.items():assert p['kind']=='file'and sha(B/'dependencies/node_modules'/rel)==p['sha256']
assert not(town/'node_modules').exists()and not(town/'node_modules').is_symlink();(town/'node_modules').symlink_to(B/'dependencies/node_modules',target_is_directory=True);assert(town/'node_modules').resolve(strict=True)==(B/'dependencies/node_modules').resolve(strict=True)
assert not(town/'output/drink-can-native').exists();tracked=subprocess.check_output(['git','-C',str(town),'diff','--name-only'],text=True).splitlines();assert tracked==rp['trackedChangesFromTownPin'];assert not subprocess.check_output(['git','-C',str(site),'status','--porcelain','--untracked-files=no'],text=True)
for p,h in protected.items():assert sha(p)==h,p
baselines=[town/'tests/animation-principles.baseline.json',Path(cp['town'])/'tests/animation-principles.baseline.json',Path(cp['metadataNativeRoot'])/'tests/animation-principles.baseline.json',Path(cp['selectedBaseRoot'])/'tests/animation-principles.baseline.json',Path(rp['town'])/'tests/animation-principles.baseline.json']
for p in baselines:assert sha(p)==rp['fixedBaselineSha256']
(B/'baseline-pins.json').write_text(json.dumps({'files':{str(p):sha(p)for p in baselines},'requireDirectBeforeAndAfter':True},indent=2)+'\n')
pre={'status':'R2_SOURCE_ONLY_READOUT_FIX_NO_GENERATION','town':str(town),'office':str(site),'officePin':cp['officePin'],'townPin':cp['townPin'],'expectedSourceHashes':expected,'totalPinnedCandidateRecords':1023,'baseRoot':str(source),'baseHashes':base,'readoutSourceRoot':str(S),'readoutOnlyVsR1Generator':{'old':rp['expectedSourceHashes']['tools/blender/drink-can.py'],'new':sha(newgen),'diff':sha(S/'readout-only.diff')},'r1NativeOutputs':native['outputs'],'r1Root':str(R1),'r1FailedPostcheck':str(E1/'postcheck/completion.json'),'r1FailedPostcheckSha256':sha(E1/'postcheck/completion.json'),'protectedOriginals':protected,'closedNativeOutputs':cp['metadataNativeOutputs'],'dependencyManifestSha256':sha(B/'dependencies/manifest.json'),'dependencyRecords':len(deps),'dependencySymlink':{'path':str(town/'node_modules'),'literal':os.readlink(town/'node_modules'),'resolved':str((town/'node_modules').resolve(strict=True))},'executablePins':rp['executablePins'],'nodePathResolution':rp['nodePathResolution'],'fixedBaselineSha256':rp['fixedBaselineSha256'],'expectedOnlyGeneratedTrackedWrites':rp['expectedOnlyGeneratedTrackedWrites'],'futureNormalCommand':rp['futureNormalCommand'],'futureExplicitEnvironment':rp['futureExplicitEnvironment'],'requiredLauncherCwdAndPWD':str(town),'freshNativeOutput':str(town/'output/drink-can-native'),'trackedChangesFromTownPin':tracked,'steps':steps,'setupHelperSha256':sha(__file__),'noModelHelperTestOrSamplingRun':True}
(B/'preflight.json').write_text(json.dumps(pre,indent=2)+'\n');print(json.dumps({'status':pre['status'],'preflightSha256':sha(B/'preflight.json'),'baselinePinsSha256':sha(B/'baseline-pins.json'),'generatorSha256':sha(newgen),'protected':len(protected),'sources':len(expected),'dependencies':len(deps)},indent=2))
