"""Saved-byte curation only: never runs a replay, guard, test, audit or product code."""
from pathlib import Path
import gzip,hashlib,json,re,shutil
BASE=Path('/workspace/johansson-checks/can-reference-contact-r1')
TOWN=BASE/'candidate-office/johansson-town'
LIVE=Path('/workspace/nj22az.github.io/johansson-town')
OUT=LIVE/'docs/qa/drink-can-reference-contact-2026-11-28'
AN=Path('/tmp/can-reference-contact-analysis-r1')
assert not OUT.exists();OUT.mkdir(parents=True)
sha=lambda data:hashlib.sha256(data).hexdigest()
file_sha=lambda p:sha(Path(p).read_bytes())
pf=json.loads((BASE/'preflight.json').read_bytes());assert file_sha(BASE/'preflight.json')=='ce44e781892c2fe082d8e019e93f07c52748747629c7ecc6bf23396aa60900d2'
source_checks=0

def check_inputs():
 global source_checks
 count=0
 def check(p,h):
  nonlocal count
  assert file_sha(p)==h,str(p);count+=1
 for rel,h in pf['expectedSourceHashes'].items():check(TOWN/rel,h)
 for rel,h in pf['selectedBaseHashes'].items():check(Path(pf['selectedBaseRoot'])/rel,h)
 check(TOWN/'tests/animation-principles.baseline.json',pf['fixedBaselineSha256'])
 check(BASE/'dependencies/manifest.json',pf['dependencyManifestSha256'])
 assert (TOWN/'node_modules').is_symlink() and (TOWN/'node_modules').resolve(strict=True)==(BASE/'dependencies/node_modules').resolve(strict=True)
 for rel,pin in json.loads((BASE/'dependencies/manifest.json').read_bytes()).items():
  assert pin['kind']=='file';check(BASE/'dependencies/node_modules'/rel,pin['sha256'])
 for pin in pf['metadataNativeOutputs'].values():check(pin['path'],pin['sha256'])
 check(pf['metadataIdentityReceipt'],pf['metadataIdentityReceiptSha256'])
 for p,h in pf['priorFormatMathReferences'].items():check(p,h)
 source_checks=count
check_inputs()
entries=[]
def copy(src,dest,compressed=False):
 src=Path(src);raw=src.read_bytes();p=OUT/dest;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_bytes(gzip.compress(raw,mtime=0)if compressed else raw)
 assert (gzip.decompress(p.read_bytes())if compressed else p.read_bytes())==raw
 entries.append({'path':dest,'source':str(src),'sourceSha256':sha(raw),'storedSha256':file_sha(p),'sourceBytes':len(raw),'storedBytes':p.stat().st_size,'losslessGzip':compressed})
 return p
copy(AN/'summary.json','summary.json')
copy(AN/'all-42-payload-comparison.json','comparison/all-42-payload-comparison.json.gz',True)
copy('/tmp/analyse-can-reference-contact-saved-r1.py','comparison/analyse-saved.py')
copy('/tmp/can-reference-opened-overlap-independent-r1.json','comparison/independent-overlap.json')
copy('/tmp/check-reference-opened-overlap-independent.py','comparison/independent-overlap.py')
copy(TOWN/'output/reference-contact-audit/animation-audit.json','official/reference-animation-audit.json.gz',True)
closure=[]
labels=[('drink-can',9),('drink-handoff',11),('drink-grip',4),('audit',None)]
for index,(label,cases) in enumerate(labels):
 f=BASE/('root-'+label+'-tool-result.json');d=json.loads(f.read_bytes());events=d['actualToolResults'];assert events[-1]['exit_code']==0
 sessions={x['session_id']for x in events if 'session_id'in x};assert len(sessions)==1
 output=''.join(x.get('output','')for x in events)
 row={'label':label,'session':next(iter(sessions)),'exitCode':events[-1]['exit_code'],'argvFromPreparedPreflight':pf['commands'][index],'cwdFromPreparedPreflight':str(TOWN),'toolReceiptContainsArgvCwd':False,'cases':cases}
 if cases is not None:
  assert re.search(r'ℹ tests '+str(cases)+r'\b',output) and 'ℹ fail 0' in output
  row['testDurationMs']=float(re.search(r'ℹ duration_ms ([0-9.]+)',output).group(1))
 copy(f,'commands/'+f.name)
 g=BASE/('root-after-'+('can'if label=='drink-can'else'handoff'if label=='drink-handoff'else'grip'if label=='drink-grip'else'audit')+'-guard-tool-result.json');gd=json.loads(g.read_bytes());assert gd['exit_code']==0;body=json.loads(gd['output']);assert body['status']=='CONTACT_INPUTS_AND_LEGACY_GATE_EXACT'and body['checks']==2234 and body['legacyReceiptSha256']=='00cb803a41a5560c10c1c0851d809bb61ec9109a420eddda15da8a19ebf308ec'
 row['afterGuardChecks']=body['checks'];row['afterGuardExitCode']=gd['exit_code'];copy(g,'commands/'+g.name);closure.append(row)
oldlog=Path('/workspace/johansson-checks/can-terminal-bias-owner-r1/logs/candidate-drink-handoff-test.txt')
old_metrics=json.loads(re.search(r'Measured drink handoff maxima: (.*)',oldlog.read_text()).group(1))
newlog=json.loads((BASE/'root-drink-handoff-tool-result.json').read_bytes());new_metrics=json.loads(re.search(r'Measured drink handoff maxima: (.*)',''.join(x.get('output','')for x in newlog['actualToolResults'])).group(1))
assert new_metrics['angularStepChange']<.06 and new_metrics['wristExcess']<.05 and new_metrics['headTranslation']==0
(OUT/'commands/closure-summary.json').write_text(json.dumps({'status':'FOUR_ROOT_OBSERVED_COMMANDS_CLOSED0_FOCUSED_ONLY','closures':closure,'oldSelectedHandoffMaxima':old_metrics,'newReferenceHandoffMaxima':new_metrics,'handoffMaximaDelta':{k:new_metrics[k]-old_metrics[k]for k in old_metrics},'guardSourceSha256':file_sha(BASE/'verify-contact-inputs-r2.py'),'preflightSha256':file_sha(BASE/'preflight.json'),'curationHashChecksBeforeAndAfter':source_checks,'noReexecutionByCurator':True},indent=2)+'\n')
# Reuse existing durable provenance; do not duplicate full source graphs/native files.
siblings=[('selectedOfficial',LIVE/'docs/qa/drink-can-terminal-owner-selected-2026-11-28/focused-validation/candidate-animation-audit.json.gz','d95fd75646db89379d508af45aafef3329ea9707a604171523f7b61b8d2f35ba'),('metadataMotion',LIVE/'docs/qa/drink-can-reference-metadata-2026-11-28/generated/metadata-motion-26609cea.js.gz','26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0')]
refs=[]
for label,p,decoded in siblings:
 raw=gzip.decompress(p.read_bytes());assert sha(raw)==decoded
 refs.append({'label':label,'siblingPath':str(p.relative_to(OUT.parent)),'storedSha256':file_sha(p),'decodedSha256':decoded,'decodedBytes':len(raw)})
for label,sub in [('metadata','drink-can-reference-metadata-2026-11-28'),('math','drink-can-reference-math-2026-11-28'),('legacy','drink-can-reference-legacy-2026-11-28')]:
 for name in ['README.md','manifest.json','SHA256SUMS']:
  p=OUT.parent/sub/name;refs.append({'label':label,'siblingPath':str(p.relative_to(OUT.parent)),'storedSha256':file_sha(p)})
context={'activeSourceOverlays':pf['fourNamedOverlays'],'activeMotionReferenceFKSha256':pf['expectedSourceHashes']['src/avatars/motions/drink-can.js'],'verifySha256':pf['expectedSourceHashes']['tests/drink-can.verify.json'],'fixedBaselineSha256':pf['fixedBaselineSha256'],'dependenciesSha256':pf['dependencyManifestSha256'],'activeSourceAndVerifyCount':1022,'unchangedOtherSourceRecords':1018,'closedSelectedSourceRecords':1022,'dependencies':168,'preflightExternal':str(BASE/'preflight.json'),'preflightSha256':file_sha(BASE/'preflight.json'),'legacyReceiptExternal':'/tmp/can-reference-legacy-validation-r1/comparison.json','legacyReceiptSha256':'00cb803a41a5560c10c1c0851d809bb61ec9109a420eddda15da8a19ebf308ec','siblingEvidence':refs,'largeExternalOutputs':pf['metadataNativeOutputs'],'preparationAndGuardContext':'Exact preflight/protocol/guard revisions are in sibling legacy archive future-contact-context; metadata generator/runtime source and signed-zero normalizer are in sibling rest/math archives.'}
(OUT/'EXTERNALS.json').write_text(json.dumps(context,indent=2)+'\n')
copy(Path(__file__),'collect.py')
README='''# Reference-FK contact gate — focused evidence only

The unchanged can, handoff and grip suites pass **9/9 +11/11 +4/4**, and the targeted official two-move report closes with exit0. Each subsequent guard closes0 with **2,234 stable checks**, including actual dependency-symlink routing. This is focused evidence, not overall animation acceptance. No replay, test, audit, guard, native tool or product import was rerun by this curator.

Across all **42** official body/check rows, FAIL decreases **7→6** (PASS29→30; six remain n/a). **No new FAIL tuple appears.** Johansson’s opened-can ease clears. Sverker’s sealed-can elbow-end criterion also clears while its separate early step still fails. The fixed1,009 baseline remains byte-exact47fd: this two-move scope improves **+3/−6 → +2/−6**, with the remaining additions sealed Vy arcs and sealed Johansson ease. The baseline is unchanged and still blocks promotion.

| Remaining failure | Saved new criterion | Old→new context |
| --- | --- | --- |
| Sealed Vy arcs | handL deviation62.4%,1.933–2.367s |62.3→62.4%; path.341→.342m |
| Sealed Johansson ease | elbowR end.594, .567–.783s |.653→.594; still above.5 |
| Sealed Sverker ease | elbowR step.531 at.800s, by1.02 |.682→.531, by1.32→1.02; old end.524 cleared (new edge.454) |
| Opened Vy overlap | stop gap−49frames | entire payload unchanged |
| Opened Johansson overlap | stop gap−53frames | entire payload unchanged |
| Opened Sverker overlap | stop gap−50frames | entire payload unchanged |

The three opened overlap failures are **inherited**, including exact start/stop levels and required5–10frame gap; they are already in the fixed baseline. All opened ease rows now pass. Johansson’s reported hand step at3.967s changes.500/by.40 to.499 with no failing entry; these are rounded official fields, not invented raw precision. Passing metrics can worsen: opened Sverker worstEdge.380→.426, opened Johansson.368→.373. Segment counts change sealed Sverker47→45, opened Johansson32→31 and opened Sverker35→34. Full payloads preserve those segmentation changes.

`comparison/all-42-payload-comparison.json.gz` retains old/new payloads for every row, all76 changed leaves and52 changed numeric leaves;18 payload rows change. No numeric direction is automatically called better. `summary.json` retains all six ease payloads, remaining failures, exact criterion changes and baseline sets. The independent overlap check agrees. The old official report d95fd756 is a verified lossless sibling reference; new report037cb40f is retained under `official/`.

The handoff measurements are angularStepChange **.05538696650826541** (<unchanged.06), wristExcess **.03943244399466317** (<unchanged.05), jointTurn **.2283599420581606**, wristStep **.02744193327434053**, headTranslation0 and clavicleStep0. The selected old maxima are retained alongside exact deltas; jointTurn slightly increases from.2283298164166466. These scopes do not establish every actual active-metadata caller/body trajectory.

## Exact source and command scope

The fresh nested Office/Town isolate preserves1,022 source/verify records, changing exactly the four declared overlays: a80 generator, fdca runtime,656 signed-zero normalizer and normally exported266 metadata motion. The other1,018 records, verifycca,168 private dependencies and baseline47fd are exact. Normal native export identity, pure Float32 source-reference math and absent-metadata real caller equality remain separately bounded sibling evidence. Their existing archives retain exact inputs/protocols/sources; `EXTERNALS.json` pins those links without duplicating source graphs, cores or large native files.

Exact root tool receipts retain sessions52040(can),61517(handoff),38142(grip),9161(targeted official audit), final exit0 and original output. `commands/closure-summary.json` extracts the observed IDs and test counts; prepared argv/cwd are explicitly labelled as coming from the frozen preflight because the tool receipt itself does not encode them. Four exact after-command guard receipts retain2234checks each. Historical prepared protocol/guard documents in the sibling legacy archive remain verbatim UNRUN; these later receipts establish completed outcomes.

No full principles/full-audit ratchet, actual active-metadata resident/player replay, visual cycle review, full guard or publication acceptance is asserted. No baseline, product, generated source, tests, thresholds, other QA archive or brief was edited by this curation. Nothing was staged, committed or published.
'''
(OUT/'README.md').write_text(README)
check_inputs()
for e in entries:
 p=OUT/e['path'];assert file_sha(p)==e['storedSha256'];raw=gzip.decompress(p.read_bytes())if e['losslessGzip']else p.read_bytes();assert sha(raw)==e['sourceSha256']==file_sha(e['source'])
manifest={'status':'SAVED_CONTACT_QA_CURATED_NOT_ACCEPTED_OR_PUBLISHED','entries':entries,'sourceChecksPerBeforeAfter':source_checks,'noReplayOrImport':True,'analysisReportSha256':file_sha(AN/'all-42-payload-comparison.json'),'oldReportSha256':'d95fd75646db89379d508af45aafef3329ea9707a604171523f7b61b8d2f35ba','newReportSha256':'037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615'}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
files=sorted(p for p in OUT.rglob('*')if p.is_file());(OUT/'SHA256SUMS').write_text(''.join(file_sha(p)+'  '+str(p.relative_to(OUT))+'\n'for p in files))
print(json.dumps({'out':str(OUT),'files':len(files)+1,'exactOriginalCopies':len(entries),'bytes':sum(p.stat().st_size for p in OUT.rglob('*')if p.is_file()),'manifestSha256':file_sha(OUT/'manifest.json'),'checksumSha256':file_sha(OUT/'SHA256SUMS'),'analysisSummarySha256':file_sha(AN/'summary.json'),'sourceChecksBeforeAndAfter':source_checks},indent=2))
