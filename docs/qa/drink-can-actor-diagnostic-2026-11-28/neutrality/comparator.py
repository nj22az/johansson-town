"""Read completed actual-actor outputs only. No product import, replay or audit."""
from pathlib import Path
import hashlib
import json
import sys

BASE = Path('/tmp/can-production-actor-causal-r1')
MANIFEST_SHA = 'c811735aa2d44ef848025c5563792ccbada4ef693d24067346dde3f598629ed9'
HARNESS_SHA = 'fec8aff45f7207b3211557ac2a3f28abece62f2a47413cf92f917e36736ce0e7'
sha = lambda data: hashlib.sha256(data).hexdigest()
out = {'kind': 'Exact uninstrumented/observed genuine-actor identity gate; not an audit or motion acceptance',
       'comparatorSha256': sha(Path(__file__).read_bytes()), 'checks': {}, 'errors': [], 'roles': {}}


def require(condition, name, detail=None):
    out['checks'][name] = bool(condition)
    if not condition:
        out['errors'].append({'check': name, 'detail': detail})


try:
    manifest_bytes = (BASE / 'manifest.json').read_bytes()
    manifest = json.loads(manifest_bytes)
    require(sha(manifest_bytes) == MANIFEST_SHA, 'frozen manifest exact')
    require(sha((BASE / 'observe-actual-actor.mjs').read_bytes()) == HARNESS_SHA, 'frozen harness exact')
    required_changed = {'src/avatars/actors.js', 'src/avatars/animate.js', 'src/avatars/drink-can.js'}
    changed = {p for p, v in manifest['files'].items() if v['rawSha256'] != v['evaluatedSha256']}
    require(changed == required_changed, 'only three declared source substitutions', sorted(changed))
    for rel, pin in manifest['files'].items():
        for kind in ['raw', 'evaluated']:
            require(sha((BASE / 'sources' / kind / rel).read_bytes()) == pin[kind + 'Sha256'], kind + ' frozen ' + rel)
        require(sha((Path(manifest['root']) / rel).read_bytes()) == pin['rawSha256'], 'current product identity ' + rel)
    for rel, expected in manifest['identityOnly'].items():
        require(sha((BASE / 'identity' / rel).read_bytes()) == expected, 'frozen identity ' + rel)
        require(sha((Path(manifest['root']) / rel).read_bytes()) == expected, 'live generator/baseline ' + rel)

    results = {}
    cores = {}
    core_bytes = {}
    for role in ['control', 'observe']:
        directory = BASE / 'results' / role
        result = json.loads((directory / 'result.json').read_text())
        data = (directory / 'core.json').read_bytes()
        core = json.loads(data)
        results[role], cores[role], core_bytes[role] = result, core, data
        require(result['status'] == 'OBSERVATION_FINISHED_NOT_YET_COMPARED' and result['error'] is None,
                role + ' completed without error', result.get('error'))
        require(result['mode'] == role, role + ' correct mode')
        require(result['manifestSha256'] == MANIFEST_SHA and result['scriptSha256'] == HARNESS_SHA,
                role + ' exact executed manifest/harness')
        require(sha(data) == result['coreSha256'], role + ' full core bytes match recorded hash')
        require(result['frames'] == len(core['frames']) == 438, role + ' all 438 real adapter frames')
        require([f['frame']['tick'] for f in core['frames']] == list(range(1, 439)), role + ' uninterrupted tick schedule')
        # JSON.stringify wrote randomValues as the last core field. Hash that exact
        # full byte array; Python's exponent formatting is not substituted for JS's.
        marker = b',"randomValues":'
        at = data.rfind(marker)
        require(at >= 0 and data[-1:] == b'}', role + ' complete RNG byte-array field present')
        rng_bytes = data[at + len(marker):-1]
        require(json.loads(rng_bytes) == core['randomValues'], role + ' full RNG array parsed from its original bytes')
        require(sha(rng_bytes) == result['hostRandom']['sequenceSha256'], role + ' full RNG bytes match recorded hash')
        require(len(core['randomValues']) == result['hostRandom']['draws'], role + ' complete RNG draw count')
        for item in result['loadedSources']:
            pin = manifest['files'].get(item['path'])
            require(pin is not None, role + ' loaded listed URL ' + item['url'])
            if pin is not None:
                expected = pin['rawSha256'] if role == 'control' else pin['evaluatedSha256']
                require(item['rawSha256'] == pin['rawSha256'] and item['evaluatedSha256'] == expected,
                        role + ' exact served bytes ' + item['url'])
        out['roles'][role] = {'coreSha256': sha(data), 'frames': len(core['frames']),
                              'coreBytes': len(data), 'rngDraws': len(core['randomValues']),
                              'rngSha256': sha(rng_bytes), 'loadedURLs': len(result['loadedSources']),
                              'uniqueLoadedFiles': len({v['path'] for v in result['loadedSources']}),
                              'traceEvents': result['traceEvents']}

    require(core_bytes['control'] == core_bytes['observe'], 'EXACT entire core JSON bytes')
    require(cores['control'] == cores['observe'], 'EXACT entire parsed core hierarchy/frame/RNG data')
    require(cores['control']['randomValues'] == cores['observe']['randomValues'], 'EXACT every RNG value in order')
    require(results['control']['hostRandom'] == results['observe']['hostRandom'], 'EXACT host RNG contract/hash/count')
    require(results['control']['schedule'] == results['observe']['schedule'], 'EXACT actor schedule and public-action context')
    raw = lambda result: [(i['url'], i['path'], i['rawSha256']) for i in result['loadedSources']]
    require(raw(results['control']) == raw(results['observe']), 'EXACT every actual raw loaded URL/hash in order')
    served_control = {i['url']: i for i in results['control']['loadedSources']}
    served_observed = {i['url']: i for i in results['observe']['loadedSources']}
    served_changed = {served_observed[url]['path'] for url in served_control.keys() & served_observed.keys()
                      if served_control[url]['evaluatedSha256'] != served_observed[url]['evaluatedSha256']}
    require(served_changed == required_changed, 'EXACT three actual evaluated file substitutions', sorted(served_changed))
    require(results['control']['traceEvents'] == 0 and not results['control']['constructorObservations'], 'raw control had no observer callbacks')
    require(results['observe']['traceEvents'] > 0 and len(results['observe']['constructorObservations']) == 1,
            'observed action has passive stages and one original constructor read')
    out['observedOriginalConstructor'] = results['observe']['constructorObservations']
    out['actualLoadedRawIdentity'] = raw(results['control'])
    out['actualEvaluatedDifferences'] = sorted(served_changed)
except Exception as error:
    out['errors'].append({'exception': type(error).__name__, 'message': str(error)})

out['status'] = 'PASS_EXACT_REAL_ACTOR_OBSERVER_NEUTRALITY' if not out['errors'] else 'FAIL_NO_CAUSAL_INTERPRETATION'
out['limits'] = ['One canonical natural opened-can resident, bounded elapsed window only.',
                 'This does not establish equality to earlier emulated-caller data.',
                 'No motion/contact/audit/visual acceptance and no source or baseline promotion.']
target = BASE / 'neutrality-comparison.json'
if target.exists():
    raise RuntimeError('Comparison already exists; retain it rather than overwrite evidence')
target.write_text(json.dumps(out, indent=2) + '\n')
print(json.dumps({'status': out['status'], 'checks': len(out['checks']), 'errors': out['errors'], 'roles': out['roles']}, indent=2))
sys.exit(bool(out['errors']))
