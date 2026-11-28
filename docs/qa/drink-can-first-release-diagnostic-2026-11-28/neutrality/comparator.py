"""Compare one new passive window to the existing raw actor control. No replay/import."""
from pathlib import Path
import hashlib
import json
import sys

BASE = Path('/tmp/can-production-actor-first-release-r1')
REFERENCE = Path('/tmp/can-production-actor-causal-r1/results/control')
SCRIPT_SHA = '44a6a47df2896bae95f441837d0d54beeb765f67f752201fdb8db69cd9de28d3'
MANIFEST_SHA = 'c811735aa2d44ef848025c5563792ccbada4ef693d24067346dde3f598629ed9'
CONTROL_CORE_SHA = '40fc68832cde10611c4caad0514a371ce059ef7fd4abab10d24fc36ef69fc270'
CONTROL_RESULT_SHA = 'c39c34c5b5bdb331e22b744ed6d29678159e1c148255af409fb96f35b2bcaa2d'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
out = {'kind': 'Exact new-window neutrality against retained genuine raw control; no control rerun',
       'comparatorSha256': sha(Path(__file__)), 'checks': {}, 'errors': []}


def require(value, label, detail=None):
    out['checks'][label] = bool(value)
    if not value:
        out['errors'].append({'check': label, 'detail': detail})


try:
    require(sha(BASE / 'observe-actual-actor.mjs') == SCRIPT_SHA, 'new window harness exact')
    require(sha(BASE / 'manifest.json') == MANIFEST_SHA, 'same frozen manifest exact')
    require(sha(REFERENCE / 'result.json') == CONTROL_RESULT_SHA, 'reused raw result exact')
    require(sha(REFERENCE / 'core.json') == CONTROL_CORE_SHA, 'reused entire raw core exact')
    manifest = json.loads((BASE / 'manifest.json').read_text())
    for rel, pin in manifest['files'].items():
        for kind in ['raw', 'evaluated']:
            require(sha(BASE / 'sources' / kind / rel) == pin[kind + 'Sha256'], kind + ' source ' + rel)
        require(sha(Path(manifest['root']) / rel) == pin['rawSha256'], 'current unchanged product ' + rel)
    for rel, expected in manifest['identityOnly'].items():
        require(sha(Path(manifest['root']) / rel) == expected, 'original generator/baseline ' + rel)
    control = json.loads((REFERENCE / 'result.json').read_text())
    directory = BASE / 'results/observe'
    observed = json.loads((directory / 'result.json').read_text())
    raw_bytes, new_bytes = (REFERENCE / 'core.json').read_bytes(), (directory / 'core.json').read_bytes()
    raw, new = json.loads(raw_bytes), json.loads(new_bytes)
    require(control['error'] is None and observed['error'] is None, 'both actual executions completed without error')
    require(observed['status'] == 'OBSERVATION_FINISHED_NOT_YET_COMPARED', 'new actual observer completed')
    require(control['mode'] == 'control' and observed['mode'] == 'observe', 'raw reused versus new observed modes')
    require(control['scriptSha256'] == 'fec8aff45f7207b3211557ac2a3f28abece62f2a47413cf92f917e36736ce0e7', 'original raw harness pin')
    require(observed['scriptSha256'] == SCRIPT_SHA, 'executed new-window harness pin')
    require(control['manifestSha256'] == observed['manifestSha256'] == MANIFEST_SHA, 'identical executed module manifest')
    require(raw_bytes == new_bytes, 'EXACT entire core bytes')
    require(raw == new, 'EXACT all parsed hierarchy/frame/RNG values')
    require(hashlib.sha256(new_bytes).hexdigest() == observed['coreSha256'] == CONTROL_CORE_SHA, 'EXACT core hash')
    require(control['frames'] == observed['frames'] == len(raw['frames']) == len(new['frames']) == 438, 'all438 frames preserved')
    require([f['frame']['tick'] for f in new['frames']] == list(range(1, 439)), 'same uninterrupted actual tick clock')
    require(raw['randomValues'] == new['randomValues'], 'EXACT every retained RNG value')
    require(control['hostRandom'] == observed['hostRandom'], 'EXACT full RNG sequence/hash/count contract')
    schedule = lambda result: {k: v for k, v in result['schedule'].items() if k != 'captureRawClipWindow'}
    require(schedule(control) == schedule(observed), 'EXACT public action and all actual timing/portion inputs')
    require(control['schedule']['captureRawClipWindow'] == [8.25, 8.95] and observed['schedule']['captureRawClipWindow'] == [6.25, 6.95],
            'only intentional observation-window metadata differs')
    loaded = lambda result: [(v['url'], v['path'], v['rawSha256']) for v in result['loadedSources']]
    require(loaded(control) == loaded(observed), 'EXACT actual loaded raw URL/hash/order')
    changed = set()
    for old, current in zip(control['loadedSources'], observed['loadedSources']):
        pin = manifest['files'][current['path']]
        require(old['evaluatedSha256'] == pin['rawSha256'], 'raw control served unmodified ' + old['url'])
        require(current['evaluatedSha256'] == pin['evaluatedSha256'], 'new observer served pinned callbacks ' + current['url'])
        if old['evaluatedSha256'] != current['evaluatedSha256']:
            changed.add(current['path'])
    require(changed == {'src/avatars/actors.js', 'src/avatars/animate.js', 'src/avatars/drink-can.js'}, 'only original3 callback module substitutions')
    require(control['traceEvents'] == 0 and observed['traceEvents'] > 0, 'no raw observer; new window has stages')
    out['summary'] = {'coreSha256': observed['coreSha256'], 'coreBytes': len(new_bytes), 'frames': observed['frames'],
                      'rng': observed['hostRandom'], 'actualLoadedURLs': len(observed['loadedSources']),
                      'traceEvents': observed['traceEvents'], 'constructor': observed['constructorObservations'],
                      'rawControlReused': str(REFERENCE)}
except Exception as error:
    out['errors'].append({'exception': type(error).__name__, 'message': str(error)})
out['status'] = 'PASS_EXACT_FIRST_RELEASE_WINDOW_NEUTRALITY' if not out['errors'] else 'FAIL_NO_STAGE_ATTRIBUTION'
out['limits'] = ['Unchanged73945 diagnostic; selected1f440/ed4 remains the future implementation base.',
                 'No solver/bias/contact/runtime variation, additional control replay or audit.',
                 'No causal interpretation until every exact gate passes.']
target = BASE / 'neutrality-comparison.json'
assert not target.exists(), 'Preserve any existing comparison rather than overwrite'
target.write_text(json.dumps(out, indent=2) + '\n')
print(json.dumps({'status': out['status'], 'checks': len(out['checks']), 'errors': out['errors'], 'summary': out.get('summary')}, indent=2))
sys.exit(bool(out['errors']))
