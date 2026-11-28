#!/usr/bin/env python3
"""Saved JSON/byte comparison only; never imports Town or runs either adapter."""
import hashlib, json, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
PIN_SHA = 'ed02297db9ee8542e086e30dbd36a538fa9d89f8804b11528fc39748abce97f6'
OUT = HERE / 'comparison.json'
checks = []
def sha(data): return hashlib.sha256(data).hexdigest()
def load(p): return json.loads(pathlib.Path(p).read_bytes())
def check(name, ok):
    checks.append({'name': name, 'pass': bool(ok)})
    if not ok: raise AssertionError(name)
def guards(pins, stage):
    for file, expected in pins['guardFiles'].items():
        check(stage + ': ' + file, sha(pathlib.Path(file).read_bytes()) == expected)

def compare(profile):
    label = profile['name']; old = pathlib.Path(profile['oldRoot']); new = pathlib.Path(profile['newRoot'])
    a = load(old/'manifest.json'); b = load(new/'manifest.json')
    old_mode = profile['oldMode']; new_mode = profile['newMode']
    old_result = old/'results'/old_mode/'result.json'; new_result = new/'results'/new_mode/'result.json'
    x = load(old_result); y = load(new_result)
    old_core = (old/'results'/old_mode/'core.json').read_bytes(); new_core = (new/'results'/new_mode/'core.json').read_bytes()
    check(label+': closed core remains exact', sha(old_core) == profile['coreSha256'])
    check(label+': entire new core bytes equal reused closed core', new_core == old_core)
    check(label+': reported old/new core hashes exact', x['coreSha256'] == y['coreSha256'] == profile['coreSha256'])
    check(label+': full result keys unchanged', x.keys() == y.keys())
    check(label+': manifest identity', y['manifestSha256'] == sha((new/'manifest.json').read_bytes()))
    check(label+': recorder identity', y['scriptSha256'] == sha((new/profile['recorder']).read_bytes()))
    source = (old/profile['recorder']).read_bytes(); old_literal = sha((old/'manifest.json').read_bytes()).encode(); new_literal = y['manifestSha256'].encode()
    check(label+': recorder has exactly one old manifest literal', source.count(old_literal) == 1)
    check(label+': recorder differs only in manifest literal', source.replace(old_literal, new_literal) == (new/profile['recorder']).read_bytes())
    exempt = {'manifestSha256','scriptSha256','loadedSources'}
    if label == 'vy':
        exempt.add('reviewPinsSha256')
        check(label+': new review identity', y['reviewPinsSha256'] == sha((new/'review-input-pins.json').read_bytes()))
    for key in x:
        if key not in exempt: check(label+': exact result field '+key, x[key] == y[key])
    check(label+': expected frame count', y['frames'] == profile['frames'])
    check(label+': no error', y['error'] is None)
    if label == 'resident': check(label+': observer never installed', y['observerCallbacksInstalled'] is False)
    else:
        check(label+': observer never installed', y['observerInstalled'] is False and y['observerEvents'] == 0)
        check(label+': no integrity errors', y['integrityErrors'] == [])
    left = x['loadedSources']; right = y['loadedSources']; changed = []
    check(label+': exact loaded count', len(left) == len(right) == profile['loadedCount'])
    kind = profile['kind']
    for i, (p, q) in enumerate(zip(left, right)):
        prefix = label+': loaded '+str(i)+' '+p['path']
        check(prefix+': keys/URL/path/order', p.keys() == q.keys() and p['url'] == q['url'] and p['path'] == q['path'])
        path = p['path']; expected_old = a['files'][path][kind+'Sha256']; expected_new = b['files'][path][kind+'Sha256']
        check(prefix+': closed evaluated source identity', p['servedSha256'] == expected_old)
        check(prefix+': new evaluated source identity', q['servedSha256'] == expected_new)
        expected_entry = dict(p); expected_entry['servedSha256'] = expected_new
        if label == 'vy': expected_entry['rawSha256'] = expected_new
        check(prefix+': only declared hash fields differ', q == expected_entry)
        if expected_old != expected_new: changed.append(path)
    check(label+': exactly runtime/normalizer loaded deltas', sorted(changed) == pins['onlyChangedModules'])
    # Whole core equality already covers every RNG draw, bone/prop/cue, purchase,
    # expiry and tail sample. This adds raw exact JSON structure as a clear gate.
    core_x = json.loads(old_core); core_y = json.loads(new_core)
    check(label+': full core parsed identity', core_x == core_y)
    return {'frames': y['frames'], 'coreSha256': y['coreSha256'], 'loadedSources': len(right),
            'changedLoadedModules': changed, 'random': y.get('hostRandom', y.get('rng')),
            'naturalExpiryPlayFrame': y.get('naturalExpiryPlayFrame'), 'coreBytesExact': True}

if len(sys.argv) != 1: raise SystemExit('No arguments; exact fixed inputs only')
if OUT.exists(): raise SystemExit('Fresh comparison output required; preserve prior result')
pins = None; result = {}; error = None
try:
    raw = (HERE/'input-pins.json').read_bytes()
    check('reviewed input pins bytes', sha(raw) == PIN_SHA)
    pins = json.loads(raw); guards(pins, 'before')
    for profile in pins['profiles']: result[profile['name']] = compare(profile)
    guards(pins, 'after')
except Exception as exc:
    error = {'name': type(exc).__name__, 'message': str(exc)}
receipt = {'status': 'PASS_EXACT_ABSENT_METADATA_ACTUAL_CALLERS' if error is None else 'FAILED_RETAINED',
           'inputPinsSha256': PIN_SHA, 'comparatorSha256': sha(pathlib.Path(__file__).read_bytes()),
           'checks': checks, 'results': result, 'error': error,
           'limits': ['Absent-metadata legacy equality for these two exact actual caller fixtures only.',
                      'No metadata activation/contact/anatomy/principles/whole-game/render acceptance.',
                      'Reuses both closed raw controls; neither control is rerun.']}
OUT.write_text(json.dumps(receipt, indent=2)+'\n')
print(json.dumps({'status': receipt['status'], 'checks': len(checks), 'results': result, 'error': error}))
if error is not None: raise SystemExit(1)
