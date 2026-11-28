"""Add source-only V11 geometry provenance without changing the frozen pass bundle."""
from pathlib import Path
import gzip
import hashlib
import json

B = Path(__file__).resolve().parents[1]
TOWN = B.parents[2]
S = Path('/workspace/johansson-onsen-clearance')
TAKE = S / 'first-approach-v11-run-01'
ORIGINAL = B.parent / 'ferry-first-approach-interior-2026-11-28'
sha = lambda raw: hashlib.sha256(raw).hexdigest()
load = lambda path: json.loads(path.read_bytes())

original_pins = {
    'copy-manifest.json': '43729de56832356ff3401429cb6a2734ea5ccfb051784edb6d42e7ec18cc7459',
    'SHA256SUMS': 'b6ccde7e39ad9e392b8926cb83a58ede63b50bf0ed19a104c32e82c9d07b0b6b',
    'README.md': '2a3f0acd3b9a4e3637a662fed0e72592f3ae8e2a2be2b4e4df1ded6859ea6429',
}
def verify_original():
    for name, pin in original_pins.items():
        assert sha((ORIGINAL / name).read_bytes()) == pin, 'Original V11 bundle changed: ' + name
    entries = (ORIGINAL / 'SHA256SUMS').read_text().splitlines()
    assert len(entries) == 45
    for line in entries:
        pin, name = line.split('  ', 1)
        assert sha((ORIGINAL / name).read_bytes()) == pin, name
    return len(entries)
original_entries = verify_original()

copies = []
def copy(source, target, pin):
    raw = source.read_bytes()
    assert sha(raw) == pin, str(source)
    stored = gzip.compress(raw, compresslevel=9, mtime=0) if target.endswith('.gz') else raw
    if target.endswith('.gz'):
        assert gzip.decompress(stored) == raw
    out = B / target
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        assert out.read_bytes() == stored, 'Refusing differing retained source: ' + str(out)
    else:
        out.write_bytes(stored)
    copies.append({'originalPath': str(source), 'originalSha256': pin, 'originalBytes': len(raw),
                   'storedPath': target, 'encoding': 'gzip-mtime-zero' if target.endswith('.gz') else 'exact-copy',
                   'storedSha256': sha(stored), 'storedBytes': len(stored)})

copy(S / 'V11-GEOMETRY-SCOPE-ADDENDUM.md', 'notes/superseded/V11-GEOMETRY-SCOPE-ADDENDUM.md',
     '6acb01e76614462d5febf76e2d47274d2d990c64546866cbe7a56ec1dcbc173c')
copy(S / 'V11-GEOMETRY-SCOPE-ADDENDUM-V02.md', 'notes/current/V11-GEOMETRY-SCOPE-ADDENDUM-V02.md',
     '9e17b676ba7a4eb2535db1cfb511c69436cf561738db0c72a2c057c46e8bf0d1')
copy(S / 'THUAN-RUNTIME-GEOMETRY-SOURCE-NOTES.md', 'notes/current/THUAN-RUNTIME-GEOMETRY-SOURCE-NOTES.md',
     '4658c4062774876d4472941684c154bae409a386a7c1154e1d163d1135f81813')
pin_path = S / 'THUAN-GEOMETRY-SOURCE-PINS-2026-11-28.json'
copy(pin_path, 'pins/THUAN-GEOMETRY-SOURCE-PINS-2026-11-28.json',
     '3cf2cf5dbf74d90f92112879c3c052d9d0e34c1c6e201623272c8fcab7300b07')
source_pins = load(pin_path)['sha256']
assert len(source_pins) == 15
raw_references = []
for original, pin in source_pins.items():
    source = Path(original)
    assert sha(source.read_bytes()) == pin, original
    raw_references.append({'originalPath': original, 'sha256': pin,
                           'bytes': source.stat().st_size, 'readAsRawBytesOnly': True})

ledger = load(TAKE / 'inputs-before.json')
assert sha((TAKE / 'inputs-before.json').read_bytes()) == 'cc56d2f4ab78e04a648e2cc1a9ba3a40408ba71684c5e6e4781013cc64b83f0c'
source_names = ['src/boot.js', 'src/avatars/build.js', 'src/avatars/pixar.js',
                'src/avatars/actors.js', 'src/avatars/cast.js', 'src/avatars/recipe.js', 'src/avatars/eyes3d.js']
relations = []
for rel in source_names:
    current = TOWN / rel
    pin = source_pins.get(str(current), ledger.get(str(current)))
    assert pin is not None and sha(current.read_bytes()) == pin
    target = 'source/' + rel + ('.gz' if rel == 'src/avatars/build.js' else '')
    copy(current, target, pin)
    archived_pin = ledger.get(str(current))
    if archived_pin is not None:
        archived = TAKE / 'inputs' / current.relative_to('/workspace')
        assert sha(archived.read_bytes()) == archived_pin == pin
    else:
        archived = None
        assert rel == 'src/boot.js', 'Only current boot is outside the original Node input graph'
    relations.append({'originalPath': str(current), 'currentSourceSha256': pin,
                       'storedPath': target, 'declaredOriginalV11Input': archived is not None,
                       'archivedInputPath': str(archived) if archived else None,
                       'currentMatchesArchivedTake': archived_pin == pin if archived else None,
                       'scope': 'Original take dependency and matching current text' if archived else 'Post-take current boot text; not executed by the V11 Node take'})

constructors = []
for name in ['actors-first-approach-v11-runtime.mjs', 'probe-stationary-to-first-approach-v11.mjs']:
    original = S / name
    pin = ledger[str(original)]
    archived = TAKE / 'inputs' / original.relative_to('/workspace')
    alias = ORIGINAL / 'frozen' / name
    assert sha(original.read_bytes()) == sha(archived.read_bytes()) == sha(alias.read_bytes()) == pin
    constructors.append({'originalPath': str(original), 'sha256': pin,
                          'archivedInputPath': str(archived),
                          'unchangedOriginalBundleLocation': '../' + ORIGINAL.name + '/frozen/' + name})

# These are source-presence checks only. They do not evaluate the boot gate,
# create an avatar, load an asset, run the animator or render a saved pose.
boot = (TOWN / 'src/boot.js').read_text()
assert "q!==null&&q!==''&&q!=='0'" in boot
assert 'await pixarBodies;' in boot
pixar = (TOWN / 'src/avatars/pixar.js').read_text()
assert 'const loaded=new Map();' in pixar
assert 'name&&loaded.has(name)&&pixarWanted(name)?loaded.get(name):null' in pixar
actor = (S / 'actors-first-approach-v11-runtime.mjs').read_text()
assert 'avatar=buildAvatar(recipe,{shadows:true,faceSize:512})' in actor
harness = (S / 'probe-stationary-to-first-approach-v11.mjs').read_text()
assert "createBody({scene,recipe:recipeFor('Thuan')})" in harness
assert 'loadPixarBodies' not in harness and 'providePixarBody' not in harness

(B / 'scope-source-relations.json').write_text(json.dumps({
    'kind': 'Text/source identities, not a newly executed geometry fixture',
    'currentAndTakeRelations': relations,
    'archivedTakeConstructorAliases': constructors,
    'currentDefault': 'Generated cartoon body family; Pixar preload is an explicit nonempty/nonzero boot opt-in',
    'exactNodeScope': 'Explicit recipeFor(Thuan), createAvatarJohansson buildAvatar defaults, no Pixar preload/provision',
    'noModelAssetDecodeRenderOrReplay': True,
}, indent=2) + '\n')
externals = {'kind': 'Unchanged original evidence plus raw-only source/optional-asset pins',
             'originalV11Bundle': {'relativePath': '../' + ORIGINAL.name + '/',
                                   'originalPins': original_pins,
                                   'all45OriginalChecksumEntriesUnchanged': True},
             'rawSourceAndOptionalAssetReferences': raw_references,
             'archivedConstructorAliases': constructors,
             'optionalPixarAssets': 'Curator checked raw hashes only; source notes discuss card metadata. No GLB/model geometry loaded or decoded.',
             'sourceManifestScope': 'Fifteen source/asset pins, not a complete future render/runtime transitive closure',
             'reproductionLimit': 'The Node pass bundle remains separate. No runnable avatar/renderer or opt-in proof is created here.'}
(B / 'EXTERNALS.json').write_text(json.dumps(externals, indent=2) + '\n')
assert verify_original() == original_entries
manifest = {'kind': 'Additive source-only geometry scope supplement; original V11 evidence unchanged',
            'noModelImportAssetDecodePoseRenderReplayOrPhysicalRun': True,
            'authoritativeCorrectedAddendumSha256': '9e17b676ba7a4eb2535db1cfb511c69436cf561738db0c72a2c057c46e8bf0d1',
            'supersededNoteSha256': '6acb01e76614462d5febf76e2d47274d2d990c64546866cbe7a56ec1dcbc173c',
            'copies': sorted(copies, key=lambda item: item['storedPath']),
            'checks': {'unchangedOriginalBundleChecksumEntries': original_entries,
                       'currentRawSourceAndOptionalAssetHashes': 15,
                       'currentSourceSnapshots': 7,
                       'archivedConstructorAliases': 2},
            'limits': ['Generated/cartoon Thuan matches the current default World body family.',
                       'Family match is not a genuine runtime/caller/all-character or visual/anatomical acceptance.',
                       'Opt-in Pixar is separate and was not loaded, decoded, posed or rendered.',
                       'Earlier contrary default-Pixar inference is superseded, retained only as history.']}
(B / 'copy-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
paths = sorted(path for path in B.rglob('*') if path.is_file() and path != B / 'SHA256SUMS')
(B / 'SHA256SUMS').write_text(''.join(sha(path.read_bytes()) + '  ' + str(path.relative_to(B)) + '\n' for path in paths))
print(json.dumps({'storedFiles': len(paths) + 1, 'exactOriginalCopies': len(copies),
                  'originalBundleChecksumsUnchanged': original_entries, 'rawExternalPinsChecked': 15,
                  'totalStoredBytes': sum(path.stat().st_size for path in B.rglob('*') if path.is_file()),
                  'copyManifestSha256': sha((B / 'copy-manifest.json').read_bytes())}))
