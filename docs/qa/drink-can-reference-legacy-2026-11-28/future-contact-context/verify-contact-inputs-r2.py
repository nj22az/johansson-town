"""Read/hash only; no Town imports. Receipt SHA is supplied after the legacy gate."""
from pathlib import Path
import hashlib,json,sys
BASE=Path(__file__).resolve().parent
PREFLIGHT_SHA='ce44e781892c2fe082d8e019e93f07c52748747629c7ecc6bf23396aa60900d2'
LEGACY=Path('/tmp/can-reference-legacy-validation-r1')
LEGACY_COMPARATOR_SHA='90600ebb7c5c7fee3ba32c1e4c9946f85faef19d1c9d99eb113c395a41185009'
LEGACY_INPUT_SHA='ed02297db9ee8542e086e30dbd36a538fa9d89f8804b11528fc39748abce97f6'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
assert len(sys.argv)==2 and len(sys.argv[1])==64,'Expected actual closed legacy receipt SHA256'
count=0
def check(path,expected):
 global count
 assert sha(path)==expected,str(path)
 count+=1
check(BASE/'preflight.json',PREFLIGHT_SHA)
pf=json.loads((BASE/'preflight.json').read_bytes());town=Path(pf['town'])
dependency_link=town/'node_modules'
assert dependency_link.is_symlink(),'Candidate node_modules must be the reviewed private dependency symlink'
assert dependency_link.resolve(strict=True)==(BASE/'dependencies/node_modules').resolve(strict=True),'Candidate node_modules resolves outside the pinned private dependency directory'
check(LEGACY/'comparison.json',sys.argv[1]);check(LEGACY/'compare-saved-legacy.py',LEGACY_COMPARATOR_SHA);check(LEGACY/'input-pins.json',LEGACY_INPUT_SHA)
r=json.loads((LEGACY/'comparison.json').read_bytes())
assert r['status']=='PASS_EXACT_ABSENT_METADATA_ACTUAL_CALLERS' and r['error'] is None
assert r['inputPinsSha256']==LEGACY_INPUT_SHA and r['comparatorSha256']==LEGACY_COMPARATOR_SHA
assert r['checks'] and all(c['pass'] is True for c in r['checks'])
for key,expected in [('resident','9dd5a22bdd31b25d879f95b75ddf910503a6edf1e47e21729f5dc43de9e0dcd1'),('vy','b3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc')]:
 assert r['results'][key]['coreBytesExact'] is True and r['results'][key]['coreSha256']==expected
for rel,pin in pf['expectedSourceHashes'].items():check(town/rel,pin)
for rel,pin in pf['unchangedTestAndAuditToolPins'].items():check(town/rel,pin)
check(town/'tests/animation-principles.baseline.json',pf['fixedBaselineSha256'])
check(BASE/'dependencies/manifest.json',pf['dependencyManifestSha256'])
for rel,pin in json.loads((BASE/'dependencies/manifest.json').read_bytes()).items():
 assert pin['kind']=='file';check(BASE/'dependencies/node_modules'/rel,pin['sha256'])
for rel,pin in pf['selectedBaseHashes'].items():check(Path(pf['selectedBaseRoot'])/rel,pin)
for pin in pf['metadataNativeOutputs'].values():check(pin['path'],pin['sha256'])
check(pf['metadataIdentityReceipt'],pf['metadataIdentityReceiptSha256'])
for path,pin in pf['priorFormatMathReferences'].items():check(path,pin)
print(json.dumps({'status':'CONTACT_INPUTS_AND_LEGACY_GATE_EXACT','checks':count,'preflightSha256':PREFLIGHT_SHA,'legacyReceiptSha256':sys.argv[1],'sourceAndVerifyRecords':len(pf['expectedSourceHashes']),'dependencyRecords':pf['dependencyRecords'],'fixedBaselineSha256':pf['fixedBaselineSha256'],'noRuntimeImportOrTest':True}))
