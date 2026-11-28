#!/usr/bin/env python3
"""Copy closed gull captures losslessly into the one owned QA bundle.

No browser, simulation, product source, runtime, other QA directory or original
tool output is modified. --finalize only regenerates this bundle's digest list.
"""
from pathlib import Path
import gzip
import hashlib
import json
import shutil
import sys

REPO=Path('/workspace/nj22az.github.io/johansson-town')
DEST=REPO/'docs/qa/gull-food-runtime-2026-11-28'
SELF=Path(__file__).resolve()
SHA945='945b3c4aa55cc36ca00c64a5079a82d834fd61db41d07a7db9a70f3a128af251'
CAPTURES=[
 {'id':'sea-945','root':'/workspace/johansson-checks/gull-sea-runtime-2026-11-28T11-29-28-548Z','source':SHA945,'head':'011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17','boot':'boot-DRf7QIYq.js','log':'/workspace/gull-sea-runtime-look-r1.log','images':['desktop-natural/natural-approach-eye.png','desktop-natural/natural-first-observed-pickup-eye.png','desktop-natural/natural-carry-eye.png','phone-stepped/phone-3-401s-eye.png','phone-stepped/after-catch-eye.png']},
 {'id':'fish-attachment-945','root':'/workspace/johansson-checks/gull-fish-attachment-runtime-2026-11-28T11-37-10-458Z','source':SHA945,'head':'011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17','boot':'boot-DRf7QIYq.js','log':'/workspace/gull-fish-attachment-runtime-r1.log','images':['phone-frozen-attachment/phone-contact-actual-eye.png','phone-frozen-attachment/phone-contact-clear-side.png','phone-frozen-attachment/phone-contact-clear-rear-three-quarter.png']},
 {'id':'sandwich-945','root':'/workspace/johansson-checks/gull-sandwich-angles-runtime-2026-11-28T11-39-11-945Z','source':SHA945,'head':'011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17','boot':'boot-DRf7QIYq.js','log':'/workspace/gull-sandwich-angles-runtime-r1.log','images':['phone-safe-angles/source-stocked-eye.png','phone-safe-angles/actual-pickup-eye.png','phone-safe-angles/safe-candidate-aisle-side.png','phone-safe-angles/safe-candidate-raised-aisle.png','phone-safe-angles/safe-candidate-rear-three-quarter.png']},
 {'id':'prior-market-2a','root':'/workspace/johansson-checks/gull-fish-runtime-2026-11-28T11-03-57-362Z','source':'2a562732e267db3c9e57b777eac1b16e68d5fe7d7425963d31808d88fec6cf8d','head':'48e44ec47316fb365bc1b5ede3e18b56d24e5f8c','boot':'boot-DAhJmbwB.js','log':'/workspace/gull-fish-runtime-look-r2.log','images':['desktop-natural/natural-first-observed-fish-pickup-eye.png','phone-stepped/phone-contact-eye.png']},
]
SNAPSHOTS={
 'harnesses/gull-sea-runtime-look.mjs':'/workspace/gull-sea-runtime-look.mjs',
 'harnesses/gull-sea-draw-reader.mjs':'/workspace/gull-sea-draw-reader.mjs',
 'harnesses/gull-fish-attachment-runtime.mjs':'/workspace/gull-fish-attachment-runtime.mjs',
 'harnesses/gull-sandwich-angles-runtime.mjs':'/workspace/gull-sandwich-angles-runtime.mjs',
 'harnesses/gull-safe-shop-view.mjs':'/workspace/gull-safe-shop-view.mjs',
 'harnesses/prior-market-gull-fish-runtime-look.mjs':'/workspace/gull-fish-runtime-look.mjs',
 'protocols/ORIGINAL-SEA-SAFE-EXECUTABLE-PROTOCOL.md':'/workspace/GULL-SEA-SAFE-EXECUTABLE-PROTOCOL.md',
 'protocols/ORIGINAL-MARKET-PROTOCOL.md':'/workspace/GULL-FISH-RUNTIME-PROTOCOL.md',
 'prior-market-2a/preflight.json.gz':'/workspace/gull-fish-runtime-r2-preflight.json',
}
EXPECTED={
 '/workspace/gull-sea-runtime-look.mjs':'885eb172852fa6f1e23a2521c92295c57129c9d93d6c73b590c4d2971736ac86',
 '/workspace/gull-sea-draw-reader.mjs':'9b2f1245e7aa334234a7f26ed118fc54c183d99e9a78984ecf21bd4a51f64fef',
 '/workspace/gull-fish-attachment-runtime.mjs':'33210dc7a14cef69dcbfc29e37fb5230351ae11ef0750c6bfdf12fb390fdf09b',
 '/workspace/gull-sandwich-angles-runtime.mjs':'a84edbade9b0da84724027f215eb84520e893fd8d6287ca43b4f684257bd0c1f',
 '/workspace/gull-safe-shop-view.mjs':'bdbe57a03fcc34994ea8870c604ef5de3b5c258d83fe18fa6480300660a7f159',
 '/workspace/gull-fish-runtime-look.mjs':'1cd651bd0eb18e20e6e2f545debcf386af2e8ecd172011853d0c58487fdfc50d',
 '/workspace/GULL-SEA-SAFE-EXECUTABLE-PROTOCOL.md':'6eb60c6f331d6105fce795af3c13e44656f01c75f3f6e79a1e5eefe95ef4faca',
 '/workspace/GULL-FISH-RUNTIME-PROTOCOL.md':'f7b590e25ff1907ca8870fdb798c16e24e4cf7c8fd5137a6ce616361b8dfdeaa',
}
def digest_bytes(data):return hashlib.sha256(data).hexdigest()
def pin(path):
 path=Path(path);h=hashlib.sha256();size=0
 with path.open('rb') as stream:
  for block in iter(lambda:stream.read(1024*1024),b''):h.update(block);size+=len(block)
 return {'path':str(path),'bytes':size,'sha256':h.hexdigest()}
def dump(path,value):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')
def finalize():
 rows=[]
 for path in sorted(DEST.rglob('*')):
  if path.is_file() and path.name!='FILES.sha256':rows.append(f"{pin(path)['sha256']}  {path.relative_to(DEST).as_posix()}\n")
 (DEST/'FILES.sha256').write_text(''.join(rows))
 return {'files':sum(p.is_file() for p in DEST.rglob('*')),'bytes':sum(p.stat().st_size for p in DEST.rglob('*') if p.is_file())}
if '--finalize' in sys.argv:
 print(json.dumps(finalize()));raise SystemExit
assert not (DEST/'ORIGINALS.json').exists(),'Never overwrite an existing curated bundle'
originals=[];external=[];videos=[];sources=[];before={}
def retain(src,rel,compress=False):
 src=Path(src);data=src.read_bytes();source=pin(src);before[str(src)]=source
 if str(src) in EXPECTED:assert source['sha256']==EXPECTED[str(src)],str(src)
 target=DEST/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if compress:
  with target.open('wb') as stream:
   with gzip.GzipFile(filename='',mode='wb',fileobj=stream,compresslevel=6,mtime=0) as zipper:zipper.write(data)
  assert gzip.decompress(target.read_bytes())==data
 else:target.write_bytes(data);assert target.read_bytes()==data
 originals.append({'source':source,'retained':str(target.relative_to(DEST)),'encoding':'gzip lossless; decompression equals exact source bytes' if compress else 'byte-for-byte copy','stored':pin(target),'decompressedSha256':source['sha256'],'decompressedBytes':source['bytes']})
DEST.mkdir(parents=True,exist_ok=True)
retain(SELF,'collect.py')
for capture in CAPTURES:
 root=Path(capture['root']);raw=json.loads((root/'report.json').read_text())
 assert raw['passed'] and raw['sourceStable'];assert raw['head']==capture['head'];assert raw['sourceIdentity']['currentSourceSha256']==capture['source'];assert raw['sourceIdentity']['runtime']['matchesCurrentSources'];assert 'runtime/'+capture['boot'] in raw['sourceIdentity']['runtime']['files']
 sources.append({'id':capture['id'],'rawRoot':str(root),'head':raw['head'],'canonicalSource':capture['source'],'boot':capture['boot'],'passed':raw['passed'],'sourceStable':raw['sourceStable'],'assetsStable':raw.get('assetsStable',raw.get('assetStable')),'harness':raw['harness'],'finalHarnessSha256':raw.get('finalHarnessSha256',raw.get('finalHarness')),'naturalCases':[c['id'] for c in raw['cases'] if isinstance(c.get('natural'),dict)],'cases':[c['id'] for c in raw['cases']]})
 selected=set(capture['images'])
 for path in sorted(root.rglob('*')):
  if not path.is_file():continue
  rel=path.relative_to(root).as_posix();source=pin(path);before[str(path)]=source
  if path.suffix.lower()=='.webm':
   matching=[c for c in raw['cases'] if c.get('video',{}).get('file')==rel]
   if matching:
    expected=matching[0]['video']['identity'];assert expected['sha256']==source['sha256'] and expected['bytes']==source['bytes']
   videos.append({'capture':capture['id'],**source,'finalized':bool(matching and matching[0]['video'].get('finalized')),'recordedIdentityVerified':bool(matching),'retainedInRepository':False,'meaning':'External finalized raw movie; pins establish bytes, not continuous human film review or hardware FPS.'})
  elif path.suffix.lower()=='.png':
   if rel in selected:retain(path,f"{capture['id']}/{rel}");selected.remove(rel)
   else:external.append({'capture':capture['id'],**source,'retainedInRepository':False,'meaning':'Unselected original PNG, pinned for full raw-case provenance'})
  elif path.suffix.lower() in ['.json','.jsonl','.patch','.diff']:
   retain(path,f"{capture['id']}/{rel}.gz",True)
  else:retain(path,f"{capture['id']}/{rel}")
 assert not selected,'Missing selected PNGs: '+str(selected)
 retain(capture['log'],f"{capture['id']}/capture.log")
for rel,src in SNAPSHOTS.items():retain(src,rel,rel.endswith('.gz'))
dump(DEST/'CAPTURES.json',sources)
dump(DEST/'VIDEOS.json',videos)
dump(DEST/'EXTERNAL-PNGS.json',external)
stable=[]
for path,old in sorted(before.items()):
 current=pin(path);assert current==old,'Original changed during curation: '+path;stable.append(current)
dump(DEST/'ORIGINALS.json',{'policy':'Exact original bytes copied or gzip-compressed without reformatting/editing. Every retained compressed output was decompressed and compared byte-for-byte; all raw source files and pinned movies/PNGs rehashed after curation. Archived original protocols retain historical pre-run wording; README gives completed scope.','retained':originals,'allOriginalsStable':True,'checkedOriginalFiles':stable})
print(json.dumps({'bundle':str(DEST),'retained':len(originals),'externalMovies':len(videos),'unselectedPngPins':len(external),'originalsStable':True,**finalize()}))
