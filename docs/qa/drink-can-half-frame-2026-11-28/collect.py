"""I/O-only archive of CLOSED HELD dense-export r2; no model/helper replay."""
from pathlib import Path
import gzip,hashlib,json
TOWN=Path('/workspace/nj22az.github.io/johansson-town');OUT=TOWN/'docs/qa/drink-can-half-frame-2026-11-28'
BASE=Path('/workspace/johansson-checks/can-reference-dense-export-r2');NATIVE=BASE/'candidate-office/johansson-town'
EXEC=Path('/tmp/can-reference-dense-execution-r2');PROPOSAL=Path('/tmp/can-reference-hidden-ring-readout-proposal-r1')
SOURCE=Path('/tmp/can-reference-hidden-ring-readout-source-r2');R1=TOWN/'docs/qa/drink-can-dense-export-2026-11-28'
SELF=Path(__file__).resolve();SELF_BYTES=SELF.read_bytes();sha=lambda b:hashlib.sha256(b).hexdigest()
def fsha(path):
 h=hashlib.sha256()
 with Path(path).open('rb')as stream:
  for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
 return h.hexdigest()
assert not OUT.exists(),'Fresh QA directory required'
watched={};artifacts=[];spec=[];external=[];aliases=[]
def watch(path,expected=None):
 path=Path(path);actual=fsha(path)
 if expected is not None:assert actual==expected,'Pinned source changed: '+str(path)
 watched[str(path)]=actual
 return {'path':str(path),'bytes':path.stat().st_size,'sha256':actual}
def add(path,dest,gz=False,expected=None):spec.append((Path(path),dest,gz,expected))
for file in ['PROPOSAL.md','review-seal.json']:add(PROPOSAL/file,'readout-proposal/'+file)
for file in ['source-pins.json']:add(SOURCE/file,'readout-source/'+file)
add(SOURCE/'readout-only.diff','readout-source/readout-only.diff.gz',True,'1d93203b2209dacf56029f68602a6e2cb8a580f38fa8ee72575e373ca88c971a')
add(NATIVE/'tools/blender/drink-can.py','readout-source/generator-a4449a34.py.gz',True,'a4449a341272f92380ba22ff27b98335b523a8547e181e1671f583a9d3f190e9')
add(BASE/'preflight.json','isolate/preflight.json.gz',True,'55870d009e3ba91b86ac91bb33c85039e7e98901b71b43b9aa4e00b444ea4e5c')
for file in ['baseline-pins.json','review-seal-r1.json']:add(BASE/file,'isolate/'+file)
add('/tmp/prepare-can-reference-dense-export-r2.py','isolate/prepare.py')
for file in ['office-checkout.txt','town-checkout.txt']:add(BASE/'logs'/file,'isolate/'+file)
for file in ['shared.py','readout-delta-check.py','PROTOCOL.md','peer-review.json','execution-seal.json']:
 add(EXEC/file,'execution/'+file)
add(EXEC/'shared-routing-only.diff','execution/shared-routing-only.diff.gz',True)
for file in ['root-native-tool-result.json','root-postcheck-tool-result.json','root-delta-tool-result.json','root-curves-tool-result.json']:
 add(EXEC/file,'execution/'+file)
add(BASE/'logs/native-export.status.json','native/native-export.status.json.gz',True,'9266894c0c2bb954adc9ddbd1131f89ac48d5d15508552e82330bfbe09ad5bfa')
for file in ['native-export.log','native-export.reserve.json']:add(BASE/'logs'/file,'native/'+file)
add(EXEC/'postcheck/completion.json','strict-projection/completion.json.gz',True,'e038bdb9299bf2c3e8ee7925115dd289796490d06a641c3cbe3d8f8ba9488edd')
add(EXEC/'postcheck/dense-physical-diagnostics.json','strict-projection/dense-physical-diagnostics.json',False,'f23ad7532d28ef9b7f2f7f1972a14fc8004a4451e2ee6f3f75538c9c8ba3f15d')
add(EXEC/'readout-delta/completion.json','full-dense-delta/completion.json.gz',True,'061f5a98803d7c5616ad964c126b5cfc89876b188cc4ae95cffd618df5b4e457')
add(EXEC/'stored-curves/completion.json','action-only/completion.json.gz',True,'164eee6047ab0476be96d417470787b3f1556a94f929d1a370074880751e0097')
add(EXEC/'stored-curves/all-twelve-curves.json','action-only/all-twelve-curves.json.gz',True,'ad329ab6751bd8f7bd19fd4ca47ee6ced5ba66ca3331387997a9ce34821774bb')
for rev in ['r1','r2']:
 root=Path('/tmp/can-reference-dense-half-diagnosis-'+rev)
 producer_pin={'r1':'cb49d666937e8c41d855e56ea7c5f8259c01da081452e1c37b910f6dd8e35171','r2':'9c35f0418698701c3e2db8f562567ae26ae37fc1f587cbf3d3506d373a2a3da6'}[rev]
 receipt_pin={'r1':'3468e5be6ba3fec91dc94672164f1ffc19e293d54d9e3af7fc56042983da661d','r2':'b7fcb7d1b44bdd3420880aa5b078f7bd32792e5f8b9b060aad09c9089dfe6553'}[rev]
 add(root/'produce.py','saved-diagnosis/'+rev+'/produce.py',False,producer_pin)
 add(root/'receipt.json','saved-diagnosis/'+rev+'/receipt.json.gz',True,receipt_pin)
for file in ['first-failure-reference.json','neighbor-rows.json']:
 add('/tmp/can-reference-dense-half-diagnosis-r2/'+file,'saved-diagnosis/r2/'+file+('.gz'if file=='neighbor-rows.json'else''),file=='neighbor-rows.json')
add('/tmp/can-reference-dense-half-diagnosis-r2/collector-only.diff','saved-diagnosis/r2/collector-only.diff.gz',True)
for file in ['receipt.json','README.md','analysis-source.py']:
 expected={'receipt.json':'80cd179442e1ac180abdd1eed83c0855ee7d291b3f830356ab8a97377b2bc4e1','analysis-source.py':'6ab743f26fb2d4f0abd90c5d5130e0eb6a38d22d2a086ae5998ffc33b79c871a'}.get(file)
 add('/tmp/can-dense-raw-key-antipodal-independent-r1/'+file,'independent/'+file+('.gz'if file=='receipt.json'else''),file=='receipt.json',expected)
add(NATIVE/'src/avatars/motions/drink-can.js','generated/HELD-r2-motion-90338b1d.js.gz',True,'90338b1d82eda55677946da1df30d53ad3e9ae4c9741fefcf8bfa7d655d473ff')
add(NATIVE/'tests/drink-can.verify.json','generated/HELD-r2-verify-c423d86f.json.gz',True,'c423d86f613a6fdcbe38ca9c4a807ac67e4e0088a726994061876b4f73e13fe1')
add(SELF,'collect.py',False,sha(SELF_BYTES))

# Review seals are checked as data. No script/producer/helper is imported or run.
for path,pin in [(PROPOSAL/'review-seal.json','726453dc2ffdcdb6e782c4d5e202c55f7b74b9bcee91c313ff9a7f30f6361119'),(EXEC/'execution-seal.json','fa7aa43a5a2d5abe0c1633df98be51edbc9dbd7874b6de5d65e72b4dc3b92e8c')]:
 watch(path,pin)
 for source,expected in json.loads(Path(path).read_bytes())['files'].items():watch(source,expected)
watch(SOURCE/'drink-can.py','a4449a341272f92380ba22ff27b98335b523a8547e181e1671f583a9d3f190e9')
watch(R1/'manifest.json','1e9026292b1e59029f0b01b9eb8d91f5d92a75b212caf15bfae50dd277a90476')
# Identical r1 sources are retained by exact sibling alias, not duplicated here.
for file in ['launch.py','postcheck.py','read-stored-curves.py','lexical.py','lexical-provenance.json']:
 expected=fsha(EXEC/file);watch(EXEC/file,expected);stored=watch(R1/'execution'/file,expected)
 aliases.append({'source':str(EXEC/file),'siblingFile':str(R1/'execution'/file),'sha256':expected,'encoding':'exact-copy','role':'Unchanged r2 execution helper; exact r1 QA file reused'})
for source,sibling in [(NATIVE/'tests/drink-can.test.mjs',R1/'source/fidelity-test-a232fad2.mjs')]:
 pin='a232fad23c26886d9a61b57dbc9969f53e2ccf5326b4cc1c0d712da73d85f206';watch(source,pin);watch(sibling,pin)
 aliases.append({'source':str(source),'siblingFile':str(sibling),'sha256':pin,'encoding':'exact-copy','role':'Unchanged verification-index test; no suite was run'})
external.append({**watch(R1/'manifest.json'),'role':'FAILED r1 evidence retained separately; proposal/source/native/status/projection references reused'})
for rel,pin,role in [
 ('output/drink-can-native/body.glb','bd387a773fa2eecbc41292de84611479ff1ea86889af0ab206fc25db714d34c1','Large r2 GLB; strict postcheck classifies only2 UUID extras, all other JSON/BIN exact'),
 ('output/drink-can-native/kit.json','15aec18341606dc939fffd5b55fea4f6273797a9401753cac0c444344cf09951','Large r2 kit, byte-exact selected kit'),
 ('output/drink-can-native/drink-can.blend','dc01d6f54e5bac9212fd364d8d3288ec8ec41139c0590adb686ec1cdcc17b23c','Large r2 blend; Action-only readout done; HELD physical half pose')]:external.append({**watch(NATIVE/rel,pin),'role':role})
for path,pin,role in [
 ('/workspace/johansson-checks/can-reference-metadata-bake-r2/candidate-office/johansson-town/output/drink-can-native/drink-can.blend','5d8c49185270c030924c9ac94e199a6f54341ac5fe9a15318c840d225be86f5d','Selected reference blend used in Action-only comparison'),
 ('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/src/avatars/motions/drink-can.js','26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0','Strict every-even motion target'),
 ('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/tests/drink-can.verify.json','cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f','Strict every-even verification target')]:external.append({**watch(path,pin),'role':role})

OUT.mkdir(parents=True)
for source,dest,compressed,expected in spec:
 raw=source.read_bytes();pin=sha(raw)
 if expected is not None:assert pin==expected,'Copy input mismatch: '+str(source)
 watched[str(source)]=pin;target=OUT/dest;target.parent.mkdir(parents=True,exist_ok=True)
 stored=gzip.compress(raw,compresslevel=9,mtime=0)if compressed else raw;target.write_bytes(stored)
 reread=target.read_bytes();assert reread==stored and(gzip.decompress(reread)if compressed else reread)==raw
 artifacts.append({'path':dest,'source':str(source),'encoding':'gzip-lossless'if compressed else'exact-copy',
  'sourceBytes':len(raw),'sourceSha256':pin,'bytes':len(stored),'sha256':sha(stored),'copyAndDecompressionVerified':True})
readme='''# Half-frame r2 — HELD: invalid physical half pose

This is the CLOSED r2 readout-only candidate, not an accepted animation repair. Its integrity checks passed, but actual exported half sample313 at5.21667s (native frame157.5) places the can rim456.766208mm off the lip while lip/mouth contact both equal1. Root placed the candidate on HOLD. No focused suites, official principles audit, actual caller validation or visual acceptance ran. Nothing was promoted or published.

Four actual commands closed0 and are retained with exact root tool receipts: normal native export session53107/PID129558 (status9266894c); strict native projection session22579 (e038bdb9,163checks); full dense readout-delta session63791 (061f5a98,1308checks); stored Action-only reader session73866 (164eee60,87checks). Before/after source/dependency/baseline guards passed. Blender4.3.2 rebuilt the current pinned source. Historical PREPARED/UNRUN source/protocol headers remain verbatim and do not override these later receipts.

The r2 generator differs from the failed r1 dense exporter only in its explicit inactive hidden-ring verification readout. It retains the old last-visible original integer ring point after hiding; no row is excluded. The strict checker reconstructs motion266 and verificationcca byte-exact from every even sample, including signed-zero lexemes. The full dense checker also proves all787 motion samples unchanged from r1 after only generator-provenance restoration, and validates all635 inactive hidden ring rows152–786 as the sole full-dense verification change. Thus the physical bad half pose was already in r1 and is not repaired by the readout change.

The separate Action-only read loaded the saved blends without scene evaluation and found all12 stored scalar quaternion FCurves of shoulderR/elbowR/handR exact, including each394 keys and handles; the full lossless table is in `action-only/`. That pass proves stored curve identity, not valid subframe poses. Saved diagnosis identifies the raw stored elbowR keys at157→158 in opposite quaternion hemispheres (normalized endpoint dot−.999977624764) while their physical endpoints are close. The independent raw-key proof reports existing keys/handles/norm/dot metrics only and does not evaluate a Bezier, FCurve or pose. Existing actual dense readouts show the intervening bad pose; no newly synthesized midpoint is presented as native evidence. Offline FK of rounded export Qs is explicitly approximate, not native-bit identity.

The first saved-diagnosis producer failed with an IndexError while collecting a string-valued verification field. Its exact source/failed receipt remain under `saved-diagnosis/r1/`. The later diagnosis is a collector-only correction, with exact producer, receipt, rows and diff under `saved-diagnosis/r2/`; it does not modify native source or outputs. The independent saved-key analysis is retained separately.

`generated/` contains lossless gzip copies of actual r2 M90338b1d and Vc423d86f. Large GLB/kit/blends and selected controls remain externally hash-bound in `EXTERNALS.json`. `ALIASES.json` reuses exact unchanged helpers/test from the separate FAILED-r1 QA bundle instead of duplicating them. Only the executed readout proposal/source is included. The newer hemisphere proposal/R3 source is EXCLUDED and no result from it is implied.

Every copied/decompressed file matches its source SHA256; all watched originals remain unchanged before/after curation. `manifest.json` records source/stored hashes and `SHA256SUMS` covers every bundle file except itself. Collection was only file I/O, gzip, hashing and saved JSON reads: no model/helper/native/test/audit/renderer replay, product/source/runtime/baseline/brief edit, staging, commit or publication.
'''
(OUT/'README.md').write_text(readme)
(OUT/'ALIASES.json').write_text(json.dumps({'scope':'Exact sibling QA reuse; unchanged files not duplicated','files':aliases},indent=2)+'\n')
(OUT/'EXTERNALS.json').write_text(json.dumps({'scope':'Externally retained native/reference files; no large assets duplicated','files':external},indent=2)+'\n')
assert SELF.read_bytes()==SELF_BYTES
for path,pin in watched.items():assert fsha(path)==pin,'Input changed during curation: '+path
manifest={'status':'HELD_R2_HALF_POSE_BAD_NOT_ACCEPTED','collectorSha256':sha(SELF_BYTES),'artifacts':artifacts,
 'aliases':aliases,'externalFiles':external,'sourceStability':{'pass':True,'watchedFiles':watched},
 'readmeSha256':fsha(OUT/'README.md'),'aliasesSha256':fsha(OUT/'ALIASES.json'),'externalsSha256':fsha(OUT/'EXTERNALS.json'),
 'limits':['New hemisphere/R3 source excluded','No suites/audit/actual caller/visual acceptance','No promotion or publication']}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
files=sorted(p for p in OUT.rglob('*')if p.is_file())
(OUT/'SHA256SUMS').write_text(''.join(fsha(p)+'  '+str(p.relative_to(OUT))+'\n'for p in files))
for a in artifacts:
 raw=(OUT/a['path']).read_bytes();assert sha(raw)==a['sha256']
 assert sha(gzip.decompress(raw)if a['encoding']=='gzip-lossless'else raw)==a['sourceSha256']
for path,pin in watched.items():assert fsha(path)==pin,'Input changed after curation: '+path
print(json.dumps({'status':'COPY_AND_LOSSLESS_HASH_VERIFICATION_PASS','output':str(OUT),'artifactFiles':len(artifacts),
 'bundleFiles':len(files)+1,'storedBytes':sum(p.stat().st_size for p in OUT.rglob('*')if p.is_file()),
 'manifestSha256':fsha(OUT/'manifest.json'),'sha256sumsSha256':fsha(OUT/'SHA256SUMS'),'watchedFiles':len(watched)}))
