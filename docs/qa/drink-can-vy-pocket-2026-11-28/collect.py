"""Curate existing closed saved evidence: bytes/JSON/hash/gzip only, no replay."""
from pathlib import Path
import gzip,hashlib,json
TOWN=Path('/workspace/nj22az.github.io/johansson-town')
DEST=TOWN/'docs/qa/drink-can-vy-pocket-2026-11-28'
P=Path('/tmp/can-vy-sealed-pocket-protocol-r1')
A=Path('/tmp/can-vy-sealed-pocket-causal-r1')
assert sorted(p.name for p in DEST.iterdir())==['REPAIR-PROPOSAL.md'], 'Preserve any previous curation'
sha=lambda b:hashlib.sha256(b).hexdigest()
watched={};artifacts=[];references=[]
def read(path):
    path=Path(path);b=path.read_bytes();watched[str(path)]={'bytes':len(b),'sha256':sha(b)};return b
def load(path):return json.loads(read(path))
def keep(source,target,zipped=False):
    source=Path(source);data=read(source);dest=DEST/target;assert not dest.exists()
    dest.parent.mkdir(parents=True,exist_ok=True)
    stored=gzip.compress(data,compresslevel=9,mtime=0) if zipped else data
    dest.write_bytes(stored);decoded=gzip.decompress(dest.read_bytes()) if zipped else dest.read_bytes()
    assert decoded==data
    artifacts.append({'path':target,'encoding':'gzip lossless mtime0' if zipped else 'exact bytes',
        'source':str(source),'sourceBytes':len(data),'sourceSha256':sha(data),'storedBytes':len(stored),'storedSha256':sha(stored),
        'decodedVerifiedExact':True})
def shared(path,pin):
    b=read(path);data=gzip.decompress(b) if str(path).endswith('.gz') else b
    assert sha(data)==pin
    references.append({'path':str(Path(path).relative_to(DEST.parent.parent.parent)),
        'relativeFromBundle':'../'+str(Path(path).relative_to(DEST.parent)),
        'encoding':'gzip lossless' if str(path).endswith('.gz') else 'exact bytes','storedBytes':len(b),'storedSha256':sha(b),
        'decodedBytes':len(data),'decodedSha256':sha(data),'decodedVerifiedExact':True})
m=load(P/'manifest.json');neutral=load(P/'results/neutrality.json')
control=load(P/'results/control/result.json');observe=load(P/'results/observe/result.json')
assert neutral['status']=='DECLARED_RECORD_NEUTRAL_NOT_ANIMATION_ACCEPTANCE' and not neutral['errors']
assert control['error'] is None and observe['error'] is None and not control['integrityErrors'] and not observe['integrityErrors']
raw=read(P/'results/control/core.json');other=read(P/'results/observe/core.json')
assert raw==other and sha(raw)==neutral['coreSha256']=='b3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc'
assert neutral['frames']==810 and neutral['sourceWindowFrames']==34 and neutral['observations']==464
assert neutral['loadedUrls']==202 and neutral['rng']['draws']==806
assert sha(read(P/'review-input-pins.json'))==neutral['reviewPinsSha256']=='eda61ab6f717b8a6c4a4b39ed4024ef1a4cb55291fba5d4eb7461b80ff34cf77'
for rel,pin in load(P/'review-input-pins.json')['files'].items():assert sha(read(P/rel))==pin,rel
graph=[]
for rel,pin in m['files'].items():
    paths={kind:{'path':str(P/'sources'/kind/rel),'sha256':pin[kind+'Sha256']} for kind in ['raw','evaluated']}
    paths['closedOrigin']={'path':pin['origin'],'sha256':pin['originSha256']}
    paths['protectedCurrent']={'path':str(Path(m['root'])/rel),'sha256':pin['productionSha256']}
    for entry in paths.values():assert sha(read(entry['path']))==entry['sha256'],entry['path']
    graph.append({'module':rel,'externalCopiesAndOrigins':paths})
for rel,pin in m['selectedIdentity'].items():
    assert sha(read(P/'selected-identity'/rel))==pin['sha256']==sha(read(pin['source']))
for rel,pin in m['protectedProduction'].items():assert sha(read(TOWN/rel))==pin
for rel,pin in load(P/'context-source-pins.json')['files'].items():assert sha(read(pin['source']))==pin['sha256']
for name in ['report.json','contacts-r2.json']:
    for path,pin in load(A/name)['inputs'].items():assert sha(read(path))==pin['sha256'],path
for name,pin in load(A/'artifact-pins.json')['files'].items():assert sha(read(A/name))==pin['sha256']
for name in ['PROTOCOL.md','README.md','HANDOFF.md','record-player-pocket.mjs','compare-neutrality.py','observer.diff','review-input-pins.json','context-source-pins.json','source-preparation-script.py']:
    keep(P/name,'protocol/'+('ORIGINAL-'+name if name.endswith('.md') else name))
keep(P/'manifest.json','protocol/source-manifest.json.gz',True)
keep(P/'results/control/core.json','results/core-b3105e2b.json.gz',True)
keep(P/'results/control/result.json','results/control-result.json')
keep(P/'results/observe/result.json','results/observe-result.json')
keep(P/'results/observe/observations.json','results/observations.json.gz',True)
keep(P/'results/neutrality.json','results/neutrality.json')
for name in ['analysis.py','summary.json','contacts-analysis-r2.py','contacts-r2.json','artifact-pins.json']:
    keep(A/name,'analysis/'+name)
keep(A/'report.json','analysis/report.json.gz',True)
keep(A/'REVIEW.md','analysis/ORIGINAL-REVIEW.md')
keep(A/'contacts.json','superseded/contacts-r1.json.gz',True)
keep(A/'contacts-analysis.py','superseded/contacts-analysis-r1.py')
for name in ['VY-SEALED-POCKET-DECOMPOSITION-2026-11-28.md','vy-pocket-frame-decomposition.json','vy-pocket-runtime-stage-analysis.json']:
    keep(Path('/tmp')/name,'historical-context/'+name)
keep(Path(__file__),'collect.py')
release=DEST.parent/'drink-can-release-selected-2026-11-28'
terminal=DEST.parent/'drink-can-terminal-owner-selected-2026-11-28'
shared(release/'source/selected-1f440-drink-can.py.gz','1f440a2a84133c89192a11c407ce7ab35214f7faec5bbb103a7f08231fe45d6f')
shared(release/'native/selected-ed4f-drink-can.js.gz','ed4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c')
shared(release/'native/selected-cca730-drink-can.verify.json.gz','cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f')
shared(terminal/'source/runtime-7936-drink-can.js.gz','7936aa292cf2d6238726947b58f49d9c4bd689f878bde612b72df42e81c5f308')
shared(terminal/'provenance/actor-ab-manifest.json.gz',m['baseFrozenManifestSha256'])
# No source tree is duplicated: exact complete inventory and external paths remain.
external={'status':'EXTERNAL_GRAPH_NOT_DUPLICATED','sourceManifest':'protocol/source-manifest.json.gz',
    'sourceFiles':graph,'contextSources':load(P/'context-source-pins.json')['files'],
    'selectedIdentity':m['selectedIdentity'],'baseFrozenManifest':{'path':m['baseFrozenManifest'],'sha256':m['baseFrozenManifestSha256']},
    'limits':'These absolute local originals/copies may be absent elsewhere. Sibling references preserve selected generator/motion/verify/runtime/base manifest, but do not replace the remaining external closure. No claim of a portable standalone game replay.'}
(DEST/'EXTERNALS.json').write_text(json.dumps(external,indent=2)+'\n')
attribution={'source':'Coordinator /root messages, not independently reconstructed terminal process logs',
    'closedRootReportedSessions':{'control':{'session':80717,'exitCode':0},'observe':{'session':20221,'exitCode':0},'comparator':{'session':14319,'exitCode':0}},
    'analysisLocalToolReceipts':{'savedFKAndTerms':{'session':'fa2172','exitCode':0},'contactR1':{'session':'424484','exitCode':0},'contactR2':{'session':'452a02','exitCode':0}},
    'noNewRun':'Curation imports no game/model, invokes no recorder/comparator/analyzer/Blender/Node/test/audit/renderer.'}
(DEST/'root-attribution.json').write_text(json.dumps(attribution,indent=2)+'\n')
aliases=[{'original':str(P/'results'/mode/'core.json'),'archived':'results/core-b3105e2b.json.gz','decodedSha256':sha(raw)} for mode in ['control','observe']]
for path,pin in watched.items():assert sha(Path(path).read_bytes())==pin['sha256'],path
manifest={'schema':'johansson-qa-bundle-v1','status':'CLOSED_GENUINE_PLAYER_FACTORY_NEUTRALITY_AND_OFFLINE_CAUSAL_EVIDENCE_SOURCE_ONLY_REPAIR_PROPOSAL',
    'coreSha256':sha(raw),'reviewInputPinsSha256':neutral['reviewPinsSha256'],'sourceManifestSha256':sha(read(P/'manifest.json')),
    'selectedBase':'generator1f440 / motioned4f / retarget7936; separate new reference-FK candidate inactive',
    'results':{'frames':810,'rngDraws':806,'loadedUrls':202,'actualClockWindowFrames':34,'observerEvents':464,'lifecycle':neutral['publicLifecycle']},
    'scope':'Standing Vy-recipe player body + catalogue350ml Shikuwasa createBoughtCan/public drinkBought, not resident AI/inventory/whole game/render',
    'coreAliases':aliases,'artifacts':artifacts,'verifiedSiblingReferences':references,
    'verifiedOriginalInputPins':watched,'allOriginalsAndDecodedCopiesStable':True,
    'proposal':'REPAIR-PROPOSAL.md: one unimplemented, unevaluated Blender-first point-flight/retarget proposal; no pass promise',
    'reproductionLimits':'Original scripts retain absolute paths and historical UNRUN preparation text. Restore/hash saved bytes in a fresh external workspace and separately review any path-only adapter before a reproduction. Do not run archived scripts in place or imply curation reran them.',
    'superseded':'Only contacts-r2.json is authoritative. r1 affine-distance expectation fields were inappropriate for quaternion-blended point IK and are retained labelled, not used.',
    'notAcceptance':'No candidate source edit, bake, replay, numeric variant, generated edit, test/audit/full guard/render/device/live/publication or brief change.'}
(DEST/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'status':manifest['status'],'destination':str(DEST),'artifacts':len(artifacts),'sharedReferences':len(references),'originalPinsVerified':len(watched),'coreStoredOnce':True,'bytesCurrentlyStored':sum(p.stat().st_size for p in DEST.rglob('*') if p.is_file())}))
