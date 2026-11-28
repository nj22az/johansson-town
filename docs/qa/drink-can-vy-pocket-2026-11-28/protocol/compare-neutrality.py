"""SOURCE PREPARED ONLY. Run only after reviewed control then observe take.

This compares a declared passive record; it does not run/import Town, perform FK,
compute animation quality, make a candidate or waive any acceptance requirement.
"""
from pathlib import Path
from hashlib import sha256
import json
import math

BASE = Path(__file__).resolve().parent
MANIFEST_SHA = '4e5d733b6daa4c65eb0ea32897e51d49e3031b48c427b4db8b38e633f2f2e07b'
OUT = BASE / 'results' / 'neutrality.json'
if OUT.exists():
    raise SystemExit('Fresh report required; preserve every previous report/take')
report = {'status': 'FAILED_RETAINED', 'errors': [], 'limits': [
    'Neutrality only for the declared full local/cached/API/can-lifecycle/RNG core.',
    'This is the standing Vy-recipe PLAYER bought-can adapter, not resident AI or the whole game.',
    'No FK, numerical animation trial, arc diagnosis, rendered inspection or acceptance is performed here.'
]}
watched = {}
def digest(data):
    return sha256(data).hexdigest()
def read(path):
    path = Path(path)
    data = path.read_bytes()
    watched[path] = digest(data)
    return data
def require(value, message):
    if not value:
        raise AssertionError(message)
def source_inputs():
    mb = read(BASE / 'manifest.json')
    require(digest(mb) == MANIFEST_SHA, 'Reviewed manifest changed')
    manifest = json.loads(mb)
    review_bytes = read(BASE / 'review-input-pins.json')
    review = json.loads(review_bytes)
    for name, pin in review['files'].items():
        require(digest(read(BASE / name)) == pin, 'Reviewed source changed: ' + name)
    require(digest(read(manifest['baseFrozenManifest'])) == manifest['baseFrozenManifestSha256'], 'Frozen selected base manifest changed')
    for rel, pin in manifest['files'].items():
        for kind in ('raw', 'evaluated'):
            require(digest(read(BASE / 'sources' / kind / rel)) == pin[kind + 'Sha256'], kind + ' graph changed: ' + rel)
        require(digest(read(pin['origin'])) == pin['originSha256'], 'Closed selected origin changed: ' + rel)
        require(digest(read(Path(manifest['root']) / rel)) == pin['productionSha256'], 'Protected current source changed: ' + rel)
    for rel, pin in manifest['selectedIdentity'].items():
        require(digest(read(BASE / 'selected-identity' / rel)) == pin['sha256'], 'Copied selected identity changed: ' + rel)
        require(digest(read(pin['source'])) == pin['sha256'], 'Original selected identity changed: ' + rel)
    for rel, pin in manifest['protectedProduction'].items():
        require(digest(read(Path(manifest['root']) / rel)) == pin, 'Protected live native/motion/verify/baseline changed: ' + rel)
    context = json.loads(read(BASE / 'context-source-pins.json'))
    for rel, pin in context['files'].items():
        require(digest(read(BASE / 'context-sources' / rel)) == pin['sha256'], 'Context source copy changed: ' + rel)
        require(digest(read(pin['source'])) == pin['sha256'], 'Original context source changed: ' + rel)
    return manifest, review_bytes
def first_index(frames, predicate):
    return next((row['frame']['index'] for row in frames if predicate(row)), None)
def node_can(row):
    return {'nodes': row['nodes'], 'can': row['can']}

try:
    manifest, review_bytes = source_inputs()
    result = {mode: json.loads(read(BASE / 'results' / mode / 'result.json')) for mode in ('control', 'observe')}
    core_bytes = {mode: read(BASE / 'results' / mode / 'core.json') for mode in ('control', 'observe')}
    expected_status = 'GENUINE_PLAYER_FACTORY_TAKE_FINISHED_NOT_YET_COMPARED'
    for mode, row in result.items():
        require(row['mode'] == mode and row['status'] == expected_status and row['error'] is None and not row['integrityErrors'], mode + ' failed/retained or incomplete')
        require(row['manifestSha256'] == MANIFEST_SHA and row['reviewPinsSha256'] == digest(review_bytes), mode + ' input review differs')
        require(row['scriptSha256'] == digest(read(BASE / 'record-player-pocket.mjs')), mode + ' recorder identity differs')
        require(row['coreSha256'] == digest(core_bytes[mode]), mode + ' recorded core hash differs')
        require(row['frames'] == 810 and row['observerInstalled'] == (mode == 'observe'), mode + ' frame/observer contract differs')
        require(row['expectedExpiryPlayFrame'] == row['naturalExpiryPlayFrame'], mode + ' natural disposal differs from original clock')
        kind = 'raw' if mode == 'control' else 'evaluated'
        for loaded in row['loadedSources']:
            pin = manifest['files'][loaded['path']]
            require(loaded['rawSha256'] == pin['rawSha256'] and loaded['servedSha256'] == pin[kind + 'Sha256'], mode + ' served source identity differs')
    require(result['control']['observerEvents'] == 0, 'Raw control had observer events')
    require(result['control']['schedule'] == result['observe']['schedule'], 'Full inputs or original part/events differ')
    canonical_loaded = lambda mode: [{k: x[k] for k in ('url', 'path', 'rawSha256')} for x in result[mode]['loadedSources']]
    require(canonical_loaded('control') == canonical_loaded('observe'), 'Exact URL/query/import order/raw source identity differs')
    require(core_bytes['control'] == core_bytes['observe'], 'Full recorded core differs byte for byte; retain both and stop')
    require(result['control']['rng'] == result['observe']['rng'], 'Complete RNG draw sequence/summary differs')
    core = json.loads(core_bytes['control'])
    play = [f for f in core['frames'] if f['frame']['phase'] == 'play']
    warm = [f for f in core['frames'] if f['frame']['phase'] == 'warm']
    require(len(warm) == 90 and len(play) == 720, 'Warm/play frame coverage differs')
    require(all(f['can'] is None and f['public']['bought'] is None and f['public']['canCue'] is None for f in warm), 'Warm phase was not naturally empty-handed')
    expected_input = {'speed': 0, 'running': False, 'seated': False, 'visible': True, 'firstPersonDrinking': False}
    schedule = result['control']['schedule']
    require(schedule['dt'] == 1 / 60 and schedule['inputState'] == expected_input and schedule['part'] == [0, 10.08], 'Reviewed standing clock/inputs changed')
    require(schedule['events'] == [{'t': 1.65, 'name': 'tabOff'}, {'t': 2.5, 'name': 'tabPocketed'}], 'Selected authored tab events changed')
    expected_clock, elapsed, expected_expiry = {}, 0, None
    for index in range(1, 721):
        elapsed += 1 / 60
        expected_clock[index] = elapsed
        if elapsed >= 10.08 and expected_expiry is None:
            expected_expiry = index
    for row in play:
        index = row['frame']['index']
        require(row['frame'] == {'phase': 'play', 'index': index, 'tick': 90 + index, 'dt': 1 / 60, 'nominalElapsedFromRepeatedAdd': expected_clock[index]}, 'Full public schedule metadata differs')
    before, after = core['purchase']['before'], core['purchase']['after']
    require(before['can'] is None and before['public']['bought'] is None, 'Purchase did not begin empty-handed')
    can = after['can']
    require(can['bought'] == 'Shikuwasa soda' and can['kind'] == 'can' and can['isHeld'] and can['parent'] == 'bone:handR', 'Actual known bought-can/hand context missing')
    require(can['startPortion'] == 1 and can['finishPortion'] == 0 and can['portion'] == 1 and can['targetPortion'] == 1, 'Real game.js caller portion setup missing')
    require(can['grip']['radius'] == .033 and can['grip']['height'] == .06 and can['rimHeight'] == .124, 'Original 350 ml can dimensions differ')
    require(not can['sealed']['off'] and not can['sealed']['done'] and can['sealed']['tabParent'] == 'can' and not can['sealed']['openingVisible'], 'Factory did not provide the natural sealed tab')
    require(after['public']['move'] == 'DrinkCan' and after['public']['bought'] == 'drink', 'Public factory adapter did not choose sealed DrinkCan')
    first_at = lambda source_time: next(i for i, t in expected_clock.items() if t >= source_time)
    off_at = first_index(play, lambda f: f['can']['sealed']['off'] is True)
    pocket_at = first_index(play, lambda f: f['can']['sealed']['done'] is True)
    dispose_at = first_index(play, lambda f: f['public']['bought'] is None and f['public']['canCue'] is None and f['can']['parent'] is None)
    require(off_at == first_at(1.65) and pocket_at == first_at(2.5), 'Real public tab lifecycle does not match the unchanged authored event crossing')
    require(dispose_at == expected_expiry == result['control']['naturalExpiryPlayFrame'], 'Natural public expiry/disposal missing')
    require(all(f['can']['sealed']['tabParent'] == 'bone:handL' for f in play if off_at <= f['frame']['index'] < pocket_at), 'Torn real tab did not remain in the left hand')
    require(all(f['can']['sealed']['tabParent'] is None for f in play if f['frame']['index'] >= pocket_at), 'Pocketed real tab did not stay disposed')
    require(all(f['can']['parent'] is None and f['public']['bought'] is None and f['public']['canCue'] is None for f in play if f['frame']['index'] >= dispose_at), 'Natural no-held-can tail differs')
    require(play[-1]['public']['move'] is None and any(f['public']['canCue'] and f['public']['canCue']['w'] == 1 and f['public']['canCue']['lip'] == 1 for f in play), 'Expiry tail/full lip ownership missing')
    traces = json.loads(read(BASE / 'results' / 'observe' / 'observations.json'))
    require(len(traces) == result['observe']['observerEvents'] and len(traces) > 0, 'Narrow actual-clock observation is empty/incomplete')
    groups = {}
    for order, row in enumerate(traces):
        index, actual = row['frame']['index'], row['actualRawTime']
        require(row['order'] == order and math.isfinite(actual), 'Observation chronology/order invalid')
        # round12 is ONLY membership; direct actual numbers remain untouched.
        require(1.9 <= round(actual, 12) <= 2.45, 'Observation escaped the declared actual-source window')
        require(actual == row['data']['t'] == expected_clock[index], 'Direct actual source clock differs from the declared repeated-add lifecycle')
        require(row['frame'] == play[index - 1]['frame'], 'Observer frame context differs from full public core')
        groups.setdefault(index, []).append(row)
    expected_window = [i for i, t in expected_clock.items() if 1.9 <= round(t, 12) <= 2.45]
    require(list(groups) == expected_window, 'Actual-clock source window lost/added a frame')
    for index, rows in groups.items():
        events = [r['event'] for r in rows]
        require(len(events) == len(set(events)), 'Repeated observation stage at play frame ' + str(index))
        by = {r['event']: r for r in rows}
        expected = ['play-begin', 'raw-left-guide', 'size-begin']
        size = by['size-begin']['data']
        if size['ring'] > 0 or size['pocket'] > 0:
            expected += ['hook-before', 'hook-after']
            if size['ring'] > 0:
                expected += ['ring-before', 'ring-after']
            if size['pocket'] > 0:
                expected += ['own-pocket-before', 'own-pocket-after']
        expected += ['sized-left-guide', 'main-left-before', 'main-left-after', 'main-left-after-steady']
        if by['play-begin']['data']['cues']['pocket'] > 0 and by['play-begin']['can']['sealed']['off']:
            expected += ['pocket-before', 'pocket-after']
        expected += ['play-end']
        require(events == expected, 'Original source-stage chronology differs at play frame ' + str(index))
        for term in ('hook', 'ring', 'own-pocket'):
            if term + '-before' in by:
                require(node_can(by[term + '-before']) == node_can(by[term + '-after']), 'Pure additive term changed a cached node/lifecycle record: ' + term)
        require(by['play-begin']['data']['w'] == 1 and by['play-end']['data']['w'] == 1, 'Unexpected ownership in declared narrow pocket context')
    source_inputs()
    for path, pin in watched.items():
        require(digest(path.read_bytes()) == pin, 'Input/result changed during comparison: ' + str(path))
    report.update(status='DECLARED_RECORD_NEUTRAL_NOT_ANIMATION_ACCEPTANCE',
        manifestSha256=MANIFEST_SHA, reviewPinsSha256=digest(review_bytes),
        coreSha256=digest(core_bytes['control']), frames=810, sourceWindowFrames=len(groups), observations=len(traces),
        loadedUrls=len(result['control']['loadedSources']), rng=result['control']['rng'],
        publicLifecycle={'tabOffPlayFrame': off_at, 'tabPocketedPlayFrame': pocket_at,
            'naturalDisposalPlayFrame': dispose_at, 'disposedTailFramesInclusive': 721 - dispose_at},
        clocks='Direct actual source t is verified only for the declared 1.9–2.45 window; event/disposal frame schedule is independently repeated dt and actual public state transitions.')
except Exception as error:
    report['errors'].append({'name': type(error).__name__, 'message': str(error)})
finally:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'status': report['status'], 'errors': report['errors'], 'report': str(OUT)}))
if report['errors']:
    raise SystemExit(1)
