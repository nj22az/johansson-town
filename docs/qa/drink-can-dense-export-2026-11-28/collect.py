"""I/O-only curation of CLOSED failed dense-export r1. Never imports/runs Town."""
from pathlib import Path
import gzip, hashlib, json

TOWN=Path('/workspace/nj22az.github.io/johansson-town')
OUT=TOWN/'docs/qa/drink-can-dense-export-2026-11-28'
BASE=Path('/workspace/johansson-checks/can-reference-dense-export-r1')
NATIVE=BASE/'candidate-office/johansson-town'
CONTROL=Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town')
EXE=Path('/tmp/can-reference-dense-execution-r1')
PROPOSAL=Path('/tmp/can-reference-dense-export-proposal-r1')
DIAG=Path('/tmp/can-reference-dense-verify-diagnosis-r1')
INDEPENDENT=Path('/tmp/can-dense-even-verify-independent-r1')
sha=lambda raw:hashlib.sha256(raw).hexdigest()
def data(path): return Path(path).read_bytes()
def file_sha(path):
    h=hashlib.sha256()
    with Path(path).open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
    return h.hexdigest()

assert not OUT.exists(), 'Fresh QA directory required; do not overwrite evidence'
SELF=Path(__file__).resolve();SELF_BYTES=data(SELF)
spec=[]
def add(source,dest,compressed=False,expected=None):
    spec.append((Path(source),dest,compressed,expected))
for name in ['PROPOSAL.md','input-pins.json','review-seal.json']:
    add(PROPOSAL/name,'proposal/'+name)
for name in ['generator.diff','verification-index.diff']:
    add(PROPOSAL/name,'proposal/'+name+'.gz',True)
for name in ['PROTOCOL.md','POSTCHECK-PLAN.md','PROTOCOL.original.md','POSTCHECK-PLAN.original.md',
             'review-seal.json','review-seal-r2.json','baseline-pins.json','setup-failure.json']:
    add(BASE/name,'isolate/'+name)
add(BASE/'preflight.json','isolate/preflight.json.gz',True,'0268f5ba05ad44e3b9028031e855665328324831b4acbb009fd19cb1223051f2')
add(BASE/'dependencies/manifest.json','isolate/dependency-manifest.json.gz',True)
for name in ['prepare-can-reference-dense-export-r1.py','complete-can-reference-dense-export-r1.py']:
    add(Path('/tmp')/name,'isolate/'+name)
for name in ['office-checkout.txt','town-checkout.txt','apply-generator.diff.txt','apply-verification-index.diff.txt']:
    add(BASE/'logs'/name,'isolate/setup-logs/'+name)
for name in ['shared.py','launch.py','postcheck.py','read-stored-curves.py','lexical.py',
             'lexical-provenance.json','PROTOCOL.md','execution-seal.json',
             'root-native-tool-result.json','root-postcheck-tool-result.json']:
    add(EXE/name,'execution/'+name)
add(BASE/'logs/native-export.status.json','native/native-export.status.json.gz',True,'0a495cd8d7e15345515d136e38e4d407b104bf35e506c79d1bacbfbef40ce772')
for name in ['native-export.log','native-export.reserve.json']:
    add(BASE/'logs'/name,'native/'+name)
add(EXE/'postcheck/completion.json','failed-postcheck/completion.json.gz',True,'7f0aea721d0690682fc6c029224a4982547fe7a82133b4ec0a33ae5da8e8b453')
add(DIAG/'receipt.json','saved-diagnosis/receipt.json',False,'a982cc77498adf7fe8010c7d55addee44e8e93e03086289b74ee91329df7619f')
add(DIAG/'token-differences.json','saved-diagnosis/token-differences.json.gz',True)
add('/tmp/diagnose-dense-verify-even-r1.py','saved-diagnosis/analysis-source.py',False,'0e628c98f70e5a8459f906f7a76ec3528bb140b3038ee65abc51fe4847c8d2a2')
add(INDEPENDENT/'receipt.json','independent/receipt.json.gz',True,'4e7b6df0d3d0b59082cbd9dd7d7580a7912bd179cdd8425b7e2e0676b0b8f14e')
for name in ['README.md','analysis-source.py']:add(INDEPENDENT/name,'independent/'+name)
add(NATIVE/'tools/blender/drink-can.py','source/generator-eedee5b9.py.gz',True,'eedee5b971efafed717aa3a3d0695d1d5d9c12ee9bc663ed61e308a8667c0172')
add(NATIVE/'tests/drink-can.test.mjs','source/fidelity-test-a232fad2.mjs',False,'a232fad23c26886d9a61b57dbc9969f53e2ccf5326b4cc1c0d712da73d85f206')
add(NATIVE/'src/avatars/motions/drink-can.js','generated/FAILED-r1-motion-63b51f6e.js.gz',True,'63b51f6e6f86886923bdb149ce2d2c3ced0a7e5c33fddfd9f73058cfc7f7b34a')
add(NATIVE/'tests/drink-can.verify.json','generated/FAILED-r1-verify-6b854d15.json.gz',True,'6b854d151c0dd68a33088c9eb4808ddea331950828188b9870b8092760e05b5e')
add(SELF,'collect.py',False,sha(SELF_BYTES))

# Verify the reviewed source seals as saved bytes, without running any helper.
watched={}
def watch(path,expected=None):
    path=Path(path);actual=file_sha(path)
    if expected is not None:assert actual==expected,'Pinned source changed: '+str(path)
    watched[str(path)]=actual
    return {'path':str(path),'bytes':path.stat().st_size,'sha256':actual}
for path,expected in [(PROPOSAL/'review-seal.json','e8f2cd6bd69c8070eb9b8742a92e27515679dc7d58c819d5185169455ac5e767'),(BASE/'review-seal-r2.json','405c2b4623f6ccee3fa7cbec12caba47d44c593eb5b8f6c2595bb32286c3f622'),(EXE/'execution-seal.json','f1b18692beb94e8e3fc2b9b2e6ac823d0da5d9680e0782b702b27af765bf2b79')]:
    watch(path,expected)
    for file,pin in json.loads(data(path))['files'].items():watch(file,pin)
external=[]
for rel,pin,role in [
    ('output/drink-can-native/body.glb','33cb94bc0bdbb4aedfd487f570c82a430a16d798ca57f89f9ab02d0d60be048a','Large actual r1 GLB; external only; failed postcheck did not reach GLB classification'),
    ('output/drink-can-native/kit.json','15aec18341606dc939fffd5b55fea4f6273797a9401753cac0c444344cf09951','Actual r1 kit; external only'),
    ('output/drink-can-native/drink-can.blend','eadbe25b8a8db2865cc6e32716c0fbfb4d8c9abc90b035b99b0624e32d7e9829','Large actual r1 performance; Action reader NOT RUN')]:
    external.append({**watch(NATIVE/rel,pin),'role':role})
for rel,pin,role in [
    ('src/avatars/motions/drink-can.js','26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0','Closed selected metadata motion projection target'),
    ('tests/drink-can.verify.json','cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f','Closed selected verification projection target'),
    ('tools/blender/drink-can.py','a80e157e4bb8d770759446de8aa34e2e2163f02e9a0dcd12c7c77883c87a41a9','Selected A80 generator base; unchanged source controls')]:
    external.append({**watch(CONTROL/rel,pin),'role':role})
for sibling,pin in [
    ('drink-can-reference-metadata-2026-11-28','c3d640f961064810547cb9466e8add066270502dafca2f5b5499f8b538675cba'),
    ('drink-can-reference-contact-2026-11-28','3190469472c239fea6ac8f732d0d43d447b16d75cfacfc728f6a81e3ad4e31d9'),
    ('drink-can-release-selected-2026-11-28','11e489faffa7a2302b3f85552f2b6bfd1d048e0773d90c555ce3ddeb83b1e121')]:
    external.append({**watch(TOWN/'docs/qa'/sibling/'manifest.json',pin),'role':'Reuse sibling QA; source graphs/native artifacts are not duplicated'})

OUT.mkdir(parents=True)
artifacts=[]
for source,dest,compressed,expected in spec:
    raw=data(source);raw_sha=sha(raw)
    if expected is not None:assert raw_sha==expected,'Source mismatch: '+str(source)
    watched[str(source)]=raw_sha
    target=OUT/dest;target.parent.mkdir(parents=True,exist_ok=True)
    stored=gzip.compress(raw,compresslevel=9,mtime=0) if compressed else raw
    target.write_bytes(stored);reread=data(target)
    assert reread==stored and (gzip.decompress(reread) if compressed else reread)==raw,'Copy roundtrip: '+dest
    artifacts.append({'path':dest,'source':str(source),'encoding':'gzip-lossless' if compressed else 'exact-copy',
                      'sourceBytes':len(raw),'sourceSha256':raw_sha,'bytes':len(stored),'sha256':sha(stored),'copyAndDecompressionVerified':True})

readme='''# Dense export r1 — FAILED / BLOCKED

This bundle preserves the first closed dense-export attempt and its original failed postcheck. It is not selected, promoted, published or accepted as a motion repair. No later readout policy, revised producer, parameter variant or unexecuted candidate is included.

The normal official generator ran once in the isolated proper Office/Town layout with Blender4.3.2: root tool session35662, native PID126994, exit0. The exact argv/cwd/PWD/PATH/stdout/exit/reservation are retained in `native/` and `execution/root-native-tool-result.json`. Native before/after guards passed for1023 candidate records,2056 protected originals,168 private dependency records, executable pins and4 actual fixed-baseline files. Source authoring/control/F(), integer394-frame bake, lag and filters remained30Hz; only the existing baked curves' export grid became787 samples/60Hz, plus the matching verification-index test adaptation. Historical PREPARED/UNRUN headers in source/protocol/seals remain verbatim and describe their preparation stage; the native logger records the later actual run.

The saved postcheck exited1 in session66647. Its sole failed assertion was exact reconstruction of the old cca verification bytes, including signed numeric lexemes. Exact reconstruction of motion266 passed (after restoring declared fps and generator-provenance fields); both postcheck input guards passed and its8 bound native/control inputs remained stable. The failure is preserved without a projection waiver. The postcheck aborted before its later GLB classification and dense physical-diagnostic report. Action-only reading, tests and the official audit NEVER RAN. The native console's printed contact statistics are retained raw and are not an acceptance result.

Both independent saved-data diagnoses found954 genuinely changed numeric leaves in318 even `ringAt` rows76–393, all with ringWeight exactly0. The first mismatch is byte48006. Old last visible integer sample75 and dense integer sample150 agree at `[.12489,.93278,.13661]`; dense half sample151 visits `[.12442,.93433,.13753]`. The hidden held-object matrix then retains a different last visited visible cache, producing1.862739917mm difference in the inactive verification rows. There were0 whitespace/format-only or signed-zero-only differences. All other projected verification fields are exact. This attribution explains the saved mismatch; it does not repair the producer, change the failed gate or establish dense motion quality.

`generated/` holds lossless gzip copies of actual failed-r1 motion63b51f6e and verification6b854d15. The actual blend eadbe25b, GLB and kit remain externally pinned in `EXTERNALS.json`. The20 saved controller curves from earlier work are not used as a claim about this run's baked deform-bone interpolation. This is a current reconstruction under the pinned generator and Blender version, not proof of historical original published control handles. Existing sibling metadata/contact/selected-release QA is referenced rather than duplicating its graphs and large native artifacts.

Every copied file and every decompressed gzip payload was checked byte-for-byte against its unchanged source. `manifest.json` records original and stored SHA256 values; `SHA256SUMS` covers every bundle file except itself. Collection used only file reads/copies/gzip/hash and saved JSON, with no helper/parser/postchecker/native/test/audit/renderer replay. No product source, runtime, generated asset, test tolerance, baseline, brief, staging, commit or publication was changed by this curation.
'''
(OUT/'README.md').write_text(readme)
(OUT/'EXTERNALS.json').write_text(json.dumps({'scope':'External large/native/control and sibling-QA identities; no missing graph copied or new run inferred','files':external},indent=2)+'\n')
(OUT/'saved-diagnosis/RUN-CONTEXT.md').write_text('''# Saved diagnosis producer provenance

Root confirmed the copied `analysis-source.py` is the exact standalone saved file `/tmp/diagnose-dense-verify-even-r1.py`, SHA256 `0e628c98f70e5a8459f906f7a76ec3528bb140b3038ee65abc51fe4847c8d2a2`, that actually ran as `PYTHONDONTWRITEBYTECODE=1 python /tmp/diagnose-dense-verify-even-r1.py`; tool chunk `7a087f`, exit0. It is not a reconstructed inline producer. The exact receipt records its producer hash and eight input hashes. This context records root's execution handoff; it is not a fabricated tool-output transcript and curation did not rerun the producer.
''')
assert data(SELF)==SELF_BYTES,'Collector source changed'
for path,pin in watched.items():assert file_sha(path)==pin,'Source changed during collection: '+path
manifest={'status':'FAILED_DENSE_EXPORT_R1_EVIDENCE_ONLY_NOT_ACCEPTED','collectorSha256':sha(SELF_BYTES),
          'nativeStatusSha256':'0a495cd8d7e15345515d136e38e4d407b104bf35e506c79d1bacbfbef40ce772',
          'failedPostcheckSha256':'7f0aea721d0690682fc6c029224a4982547fe7a82133b4ec0a33ae5da8e8b453',
          'artifacts':artifacts,'externalFiles':external,'sourceStability':{'pass':True,'watchedFiles':watched},
          'limits':['No future readout proposal included','Action reader/tests/audit never run','No motion acceptance or publication'],
          'readmeSha256':file_sha(OUT/'README.md'),'externalsSha256':file_sha(OUT/'EXTERNALS.json'),
          'savedProducerRunContextSha256':file_sha(OUT/'saved-diagnosis/RUN-CONTEXT.md')}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
files=sorted(p for p in OUT.rglob('*') if p.is_file())
(OUT/'SHA256SUMS').write_text(''.join(file_sha(p)+'  '+str(p.relative_to(OUT))+'\n' for p in files))
for a in artifacts:
    raw=data(OUT/a['path']);assert sha(raw)==a['sha256']
    assert sha(gzip.decompress(raw) if a['encoding']=='gzip-lossless' else raw)==a['sourceSha256']
for path,pin in watched.items():assert file_sha(path)==pin,'Source changed after finalization: '+path
print(json.dumps({'status':'COPY_AND_LOSSLESS_HASH_VERIFICATION_PASS','output':str(OUT),'artifactFiles':len(artifacts),
                  'bundleFiles':len(files)+1,'storedBytes':sum(p.stat().st_size for p in OUT.rglob('*') if p.is_file()),
                  'manifestSha256':file_sha(OUT/'manifest.json'),'sha256sumsSha256':file_sha(OUT/'SHA256SUMS'),'watchedFiles':len(watched)}))
