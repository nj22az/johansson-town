"""Complete the existing partial source isolate; no checkout/patch replay/model execution."""
from pathlib import Path
import hashlib,json,shutil,subprocess,os,difflib
BASE=Path('/workspace/johansson-checks/can-reference-dense-export-r1');TOWN=BASE/'candidate-office/johansson-town';SITE=TOWN.parent
CONTACT=Path('/workspace/johansson-checks/can-reference-contact-r1');PROPOSAL=Path('/tmp/can-reference-dense-export-proposal-r1')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
assert BASE.exists()and not(BASE/'preflight.json').exists()and not(BASE/'dependencies').exists()
pf=json.loads((CONTACT/'preflight.json').read_bytes());SOURCE=Path(pf['town']);base=dict(pf['expectedSourceHashes']);assert len(base)==1022
original_setup=Path('/tmp/prepare-can-reference-dense-export-r1.py');failure={'status':'SOURCE_SETUP_BOOKKEEPING_FAILURE_RETAINED_NO_MODEL_RUN','actualSession':10280,'finalChunk':'79ee33','exitCode':1,'setupHelper':str(original_setup),'setupHelperSha256':sha(original_setup),'error':'KeyError tests/drink-can.test.mjs: inherited1022 source inventory excludes the separately pinned fidelity test','completedSteps':['office-checkout','town-checkout','apply-generator.diff','apply-verification-index.diff'],'stoppedBefore':'dependency copy','noImportsGenerationSamplingTestsOrBake':True}
(BASE/'setup-failure.json').write_text(json.dumps(failure,indent=2)+'\n')
proposal=json.loads((PROPOSAL/'review-seal.json').read_bytes());assert sha(PROPOSAL/'review-seal.json')=='e8f2cd6bd69c8070eb9b8742a92e27515679dc7d58c819d5185169455ac5e767'
for p,h in proposal['files'].items():assert sha(p)==h,p
for rel,h in base.items():assert sha(SOURCE/rel)==h,rel
base['tests/drink-can.test.mjs']=sha(SOURCE/'tests/drink-can.test.mjs');assert len(base)==1023
expected=dict(base)
for rel,diff in [('tools/blender/drink-can.py','generator.diff'),('tests/drink-can.test.mjs','verification-index.diff')]:
 actual=''.join(difflib.unified_diff((SOURCE/rel).read_text().splitlines(True),(TOWN/rel).read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 assert actual==(PROPOSAL/diff).read_text(),rel
 expected[rel]=sha(TOWN/rel)
assert {rel for rel in expected if expected[rel]!=base[rel]}=={'tools/blender/drink-can.py','tests/drink-can.test.mjs'}
for rel,h in expected.items():assert sha(TOWN/rel)==h,rel
meta=json.loads(Path('/workspace/johansson-checks/can-reference-metadata-bake-r2/preflight.json').read_bytes())
for p,h in meta['executablePins'].items():assert sha(p)==h,p
assert shutil.which('node')==meta['nodePathResolution']
dep=CONTACT/'dependencies/manifest.json';assert sha(dep)=='40893852887513f637610820fc18a19063a4801fa53f412c840072d05bec709e';deps=json.loads(dep.read_bytes())
for rel,pin in deps.items():assert pin['kind']=='file'and sha(CONTACT/'dependencies/node_modules'/rel)==pin['sha256']
(BASE/'dependencies').mkdir();shutil.copytree(CONTACT/'dependencies/node_modules',BASE/'dependencies/node_modules',symlinks=True);shutil.copyfile(dep,BASE/'dependencies/manifest.json')
for rel,pin in deps.items():assert sha(BASE/'dependencies/node_modules'/rel)==pin['sha256']
assert not(TOWN/'node_modules').exists()and not(TOWN/'node_modules').is_symlink();(TOWN/'node_modules').symlink_to(BASE/'dependencies/node_modules',target_is_directory=True)
assert(TOWN/'node_modules').is_symlink()and(TOWN/'node_modules').resolve(strict=True)==(BASE/'dependencies/node_modules').resolve(strict=True)
protected={str(SOURCE/rel):h for rel,h in base.items()}
for rel,h in pf['selectedBaseHashes'].items():protected[str(Path(pf['selectedBaseRoot'])/rel)]=h
for p in pf['metadataNativeOutputs'].values():protected[p['path']]=p['sha256']
for p in [CONTACT/'preflight.json',PROPOSAL/'review-seal.json']+[Path(q)for q in proposal['files']]:protected[str(p)]=sha(p)
for p,h in protected.items():assert sha(p)==h,p
for rel,h in expected.items():assert sha(TOWN/rel)==h,rel
tracked=subprocess.check_output(['git','-C',str(TOWN),'diff','--name-only'],text=True).splitlines();office_clean=subprocess.check_output(['git','-C',str(SITE),'status','--porcelain','--untracked-files=no'],text=True)
assert tracked==['src/avatars/drink-can.js','src/avatars/motion.js','src/avatars/motions/drink-can.js','tests/drink-can.test.mjs','tests/drink-can.verify.json','tools/blender/drink-can.py'];assert not office_clean,office_clean
assert subprocess.check_output(['git','-C',str(SITE),'rev-parse','HEAD'],text=True).strip()==pf['officePin']
assert subprocess.check_output(['git','-C',str(TOWN),'rev-parse','HEAD'],text=True).strip()==pf['townPin']
assert not(TOWN/'output/drink-can-native').exists()
pre={'status':'SOURCE_ONLY_DENSE_EXPORT_ISOLATE_COMPLETE_NO_IMPORT_OR_GENERATION','town':str(TOWN),'office':str(SITE),'officePin':pf['officePin'],'townPin':pf['townPin'],'officeTrackedStatusClean':True,'expectedSourceHashes':expected,'originalSourceAndVerifyRecords':1022,'explicitFidelityTestRecords':1,'totalPinnedCandidateRecords':1023,'baseRoot':str(SOURCE),'baseHashes':base,'onlyTwoSourceChanges':{rel:{'baseSha256':base[rel],'candidateSha256':expected[rel]}for rel in ['tools/blender/drink-can.py','tests/drink-can.test.mjs']},'other1021RecordsExact':True,'proposalRoot':str(PROPOSAL),'proposalSealSha256':sha(PROPOSAL/'review-seal.json'),'protectedOriginals':protected,'closedNativeOutputs':pf['metadataNativeOutputs'],'dependencyManifestSha256':sha(BASE/'dependencies/manifest.json'),'dependencyRecords':len(deps),'dependencySymlink':{'path':str(TOWN/'node_modules'),'literal':os.readlink(TOWN/'node_modules'),'resolved':str((TOWN/'node_modules').resolve(strict=True))},'executablePins':meta['executablePins'],'nodePathResolution':meta['nodePathResolution'],'fixedBaselineSha256':pf['fixedBaselineSha256'],'expectedOnlyGeneratedTrackedWrites':['src/avatars/motions/drink-can.js','tests/drink-can.verify.json'],'expectedSampleCount':787,'expectedExportFPS':60,'unchangedAuthoringFPS':30,'futureNormalCommand':['/usr/bin/blender','--background','--factory-startup','--python-exit-code','1','--python','tools/blender/drink-can.py','--','--root','.','--name','Johansson','--out','output/drink-can-native'],'futureExplicitEnvironment':{'PYTHONDONTWRITEBYTECODE':'1','TOWN_CHROMIUM_PATH':'/usr/bin/chromium'},'requiredLauncherCwdAndPWD':str(TOWN),'freshNativeOutput':str(TOWN/'output/drink-can-native'),'trackedChangesFromTownPin':tracked,'setupFirstFailure':failure,'completionHelperSha256':sha(__file__),'noBlenderNodeImportsTestsSamplesOrBakeRun':True}
(BASE/'preflight.json').write_text(json.dumps(pre,indent=2)+'\n');print(json.dumps({'status':pre['status'],'preflightSha256':sha(BASE/'preflight.json'),'originalSourceRecords':1022,'explicitFidelityTest':1,'totalRecords':1023,'protectedOriginals':len(protected),'changedSources':pre['onlyTwoSourceChanges'],'dependencies':len(deps)},indent=2))
