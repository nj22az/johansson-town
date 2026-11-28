"""Source/text/hash preparation ONLY. Never imports or executes Town/candidate JS."""
from pathlib import Path
import difflib
import hashlib
import json
import re

OUT = Path('/tmp/can-vy-sealed-pocket-protocol-r1')
ROOT = Path('/workspace/nj22az.github.io/johansson-town')
SELECTED = Path('/workspace/johansson-checks/can-release-key-bake-r1/candidate-office/johansson-town')
OLD = Path('/tmp/can-terminal-bias-owner-r1')
OLD_SHA = '6457d686e1c7f25626f2b01d9bc7c2f79bc989cad4faff9890d2e9c8d0db798c'
sha = lambda b: hashlib.sha256(b).hexdigest()
old_bytes = (OLD / 'manifest.json').read_bytes()
assert sha(old_bytes) == OLD_SHA
old = json.loads(old_bytes)
assert len(old['files']) == 194
assert not OUT.exists(), 'Preserve any prior source preparation'
OUT.mkdir()
raw, origins, edges, unresolved, nonliteral = {}, {}, [], [], []
queue = list(old['files']) + ['src/commerce/bought-can.js']
# A conservative literal-import inventory, not a JS parser or module evaluation.
patterns = [re.compile(r'\b(?:import|export)\s+(?:(?!;).)*?\bfrom\s*[\'"]([^\'"\n]+)[\'"]', re.S),
            re.compile(r'\bimport\s*[\'"]([^\'"\n]+)[\'"]'),
            re.compile(r'\bimport\s*\(\s*[\'"]([^\'"\n]+)[\'"]')]
while queue:
    rel = queue.pop(0)
    if rel in raw:
        continue
    original = OLD / 'sources/candidate' / rel if rel in old['files'] else SELECTED / rel
    if not original.is_file():
        unresolved.append({'path': rel, 'source': str(original)})
        continue
    data = original.read_bytes()
    if rel in old['files']:
        assert sha(data) == old['files'][rel]['candidateSha256'], rel
    raw[rel] = data
    origins[rel] = str(original)
    if original.suffix not in ['.js', '.mjs']:
        continue
    text = data.decode()
    imports = sorted({m.group(1) for p in patterns for m in p.finditer(text)})
    for spec in imports:
        if not spec.startswith('.'):
            edges.append({'from': rel, 'specifier': spec, 'external': True})
            continue
        physical = re.split(r'[?#]', spec, maxsplit=1)[0]
        target = (ROOT / rel).parent.joinpath(physical).resolve()
        try:
            child = str(target.relative_to(ROOT))
        except ValueError:
            unresolved.append({'from': rel, 'specifier': spec, 'outsideRoot': str(target)})
            continue
        edges.append({'from': rel, 'specifier': spec, 'physical': child})
        queue.append(child)
    for m in re.finditer(r'\bimport\s*\(', text):
        tail = text[m.end():]
        if not re.match(r'\s*[\'"]', tail):
            nonliteral.append({'from': rel, 'line': text.count('\n', 0, m.start()) + 1,
                               'text': text[m.start():m.start() + 160]})
assert not unresolved, unresolved

base = raw['src/avatars/drink-can.js'].decode()
observed = base
def add_once(before, after):
    global observed
    assert observed.count(before) == 1, before
    observed = observed.replace(before, after)

add_once(" const lw=blend?levelWeights(blend):null;if(lw)w=lw[2];",
         " const lw=blend?levelWeights(blend):null;if(lw)w=lw[2];\n globalThis.__vyPocketObserve?.(avatar,'play-begin',{t,w,blend,lw,cues});")
add_once("  if(prop)sizeContacts(avatar,prop,t,mouth,goals);}",
         "  globalThis.__vyPocketObserve?.(avatar,'raw-left-guide',{t,w,lw,mouth,goals,leftWrist:_v});\n  if(prop)sizeContacts(avatar,prop,t,mouth,goals);\n  globalThis.__vyPocketObserve?.(avatar,'sized-left-guide',{t,w,lw,mouth,goals});}")
line = "  fix[side]=bring(avatar,side,null,goal,much,side==='R'?1:near,firm,side,underArm??(side==='L'?w:1),underArm!==null?{authority:underArm,polePoint}:false);"
add_once(line, "  if(side==='L')globalThis.__vyPocketObserve?.(avatar,'main-left-before',{t,w,near,firm,much,goal,before});\n" + line + "\n  if(side==='L')globalThis.__vyPocketObserve?.(avatar,'main-left-after',{t,w,near,firm,much,goal,fix:fix[side]});")
line = "  if(side==='L')steady(avatar,side,before,t,w*(1-Math.max(near,prop?.userData?.sealed?sampleTrack(M,POCKET_NEAR,t):0)));"
add_once(line, line + "\n  if(side==='L')globalThis.__vyPocketObserve?.(avatar,'main-left-after-steady',{t,w,near,fix:fix[side]});")
line = "  fix.pocket=bring(avatar,'L',hookLocal(avatar),avatar.bones.chest.localToWorld(pocket.clone()),cues.pocket*w,false);"
add_once(line, "  globalThis.__vyPocketObserve?.(avatar,'pocket-before',{t,w,cues,pocket,hook});\n" + line + "\n  globalThis.__vyPocketObserve?.(avatar,'pocket-after',{t,w,cues,pocket,hook,fix:fix.pocket});")
add_once(" return {...cues,fix};\n}", " globalThis.__vyPocketObserve?.(avatar,'play-end',{t,w,cues,fix});\n return {...cues,fix};\n}")
line = " const held=p=>p.clone().applyQuaternion(own.quaternion).add(own.position).sub(p.clone().applyQuaternion(theirs.quaternion).add(theirs.position).multiplyScalar(f)).applyQuaternion(handR);"
add_once(line, line + "\n globalThis.__vyPocketObserve?.(avatar,'size-begin',{t,mouth,ring,pocket,f,x,i,j,u,goalL:goals.L,handR,off:S?.off??null,done:S?.done??null});")
line = "  goals.L.addScaledVector(hook,-Math.max(ring,pocket));"
add_once(line, "  globalThis.__vyPocketObserve?.(avatar,'hook-before',{t,ring,pocket,f,goalL:goals.L,handL,hook});\n" + line + "\n  globalThis.__vyPocketObserve?.(avatar,'hook-after',{t,ring,pocket,f,goalL:goals.L,handL,hook});")
line = "   if(rings.v)goals.L.addScaledVector(rings.v.clone().applyQuaternion(handR),ring);}"
add_once(line, "   globalThis.__vyPocketObserve?.(avatar,'ring-before',{t,ring,pocket,f,goalL:goals.L,ringLocal:rings.v,handR,addPresent:!!rings.v,off:S.off});\n   if(rings.v)goals.L.addScaledVector(rings.v.clone().applyQuaternion(handR),ring);\n   globalThis.__vyPocketObserve?.(avatar,'ring-after',{t,ring,pocket,f,goalL:goals.L,ringLocal:rings.v,handR,addPresent:!!rings.v,off:S.off});}")
line = "   goals.L.addScaledVector(own.clone().sub(madePocket.clone().multiplyScalar(f)).applyQuaternion(chest),pocket);}"
add_once(line, "   globalThis.__vyPocketObserve?.(avatar,'own-pocket-before',{t,ring,pocket,f,goalL:goals.L,own,madePocket,chest});\n   goals.L.addScaledVector(own.clone().sub(madePocket.clone().multiplyScalar(f)).applyQuaternion(chest),pocket);\n   globalThis.__vyPocketObserve?.(avatar,'own-pocket-after',{t,ring,pocket,f,goalL:goals.L,own,madePocket,chest});}")

eval_bytes = observed.encode()
files = {}
for rel, data in sorted(raw.items()):
    evaluated = eval_bytes if rel == 'src/avatars/drink-can.js' else data
    for kind, value in [('raw', data), ('evaluated', evaluated)]:
        path = OUT / 'sources' / kind / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(value)
    files[rel] = {'rawSha256': sha(data), 'evaluatedSha256': sha(evaluated), 'rawBytes': len(data),
                  'evaluatedBytes': len(evaluated), 'origin': origins[rel],
                  'originSha256': sha(data), 'productionSha256': sha((ROOT / rel).read_bytes()),
                  'fromFrozen6457Candidate': rel in old['files']}
diff = ''.join(difflib.unified_diff(base.splitlines(True), observed.splitlines(True),
                                 fromfile='selected7936/src/avatars/drink-can.js',
                                 tofile='observe/src/avatars/drink-can.js'))
(OUT / 'observer.diff').write_text(diff)
identities = {}
for rel, pin in old['selectedIdentity'].items():
    data = Path(pin['source']).read_bytes()
    assert sha(data) == pin['sha256']
    target = OUT / 'selected-identity' / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    identities[rel] = {'source': pin['source'], 'sha256': pin['sha256']}
manifest = {'status': 'SOURCE_PREPARED_ONLY_UNRUN_NOT_ACCEPTANCE', 'root': str(ROOT),
            'baseFrozenManifest': str(OLD / 'manifest.json'), 'baseFrozenManifestSha256': OLD_SHA,
            'selectedRoot': str(SELECTED), 'files': files, 'fileCount': len(files),
            'base194Files': len(old['files']), 'newDependencyFiles': sorted(set(files) - set(old['files'])),
            'literalImportEdges': edges, 'unresolvedLiteralImports': unresolved,
            'nonliteralImportSitesForReview': nonliteral,
            'selectedIdentity': identities, 'protectedProduction': old['protectedProduction'],
            'observerDiffSha256': sha(diff.encode()), 'observerChangedModules': ['src/avatars/drink-can.js'],
            'fixture': {'adapter': 'createAvatarJohansson', 'recipe': 'Vy', 'factory': 'createBoughtCan',
                        'product': 'Shikuwasa soda', 'warmFrames': 90, 'playFrames': 720, 'dt': 1/60,
                        'gesture': 'DrinkCan', 'rawStart': 0, 'rawEnd': 10.08,
                        'observerWindow': {'from': 1.9, 'to': 2.45, 'binning': 'actual t rounded12 ONLY for window membership'}},
            'limits': ['New player-adapter/bought-can fixture; not resident heldItemcan or a whole inventory transaction.',
                       'All194 prior selected7936 files retained; extra factory dependencies copied from closed selected Office/Town.',
                       'Conservative literal closure is source-only; future loader rejects every unlisted evaluated file.',
                       'No candidate import, parse, replay, test, bake, render, generated motion change or publication.']}
(OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
(OUT / 'source-preparation-script.py').write_bytes(Path(__file__).read_bytes())
print(json.dumps({'directory': str(OUT), 'fileCount': len(files), 'newDependencies': manifest['newDependencyFiles'],
                  'literalEdges': len(edges), 'nonliteralSites': len(nonliteral),
                  'manifestSha256': sha((OUT / 'manifest.json').read_bytes()),
                  'observerSourceSha256': sha(eval_bytes), 'diffSha256': sha(diff.encode()),
                  'sourceOnly': True}))
