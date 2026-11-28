"""UNRUN attempt2 logger: require actual Town launch cwd; preserve attempt1."""
from pathlib import Path
import hashlib
import json
import os
import shlex
import shutil
import subprocess
import sys
from datetime import datetime, timezone

BASE = Path('/workspace/johansson-checks/can-reference-metadata-bake-r2')
STATUS = BASE / 'logs/candidate-native-attempt2.status.json'
LOG = BASE / 'logs/candidate-native-attempt2.txt'
assert not STATUS.exists() and not LOG.exists(), 'Fresh actual status/log required; no retry'
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
logger_before = sha(Path(__file__))
assert sha(BASE/'preflight.json') == '949e7e9a3a571c030fd7fdace9f37ee5a88dd0577f6caf7d1111fbbdc3374e3c'
assert sha(BASE/'receipt-coverage.json') == '7b80b06f3f61a955b689f23d7c05f5d8dec7af747f00687924771875239226f9'
assert sha(BASE/'PROTOCOL.md') == '85e2afa88e0ec144808742bc23cce6aaaa5cdeb64bfd9ce1367699c2840772cc'
assert sha('/tmp/can-reference-metadata-bake-postcheck-r2b.py') == '46eb25a0ec6c1dd381d0229f871ae506c7edb80f43cd05d5570e7db42fca4772'
pf = json.loads((BASE/'preflight.json').read_text())
coverage = json.loads((BASE/'receipt-coverage.json').read_text())
town = Path(pf['town'])
logger_cwd = Path.cwd()
logger_pwd = os.environ.get('PWD')
assert logger_cwd.resolve() == town.resolve(), 'The logger itself must be launched in the reviewed Town cwd'
argv = shlex.split(pf['futureNormalCommand'])
explicit = {}
while argv and '=' in argv[0] and not argv[0].startswith('/'):
    key,value = argv.pop(0).split('=',1)
    explicit[key] = value
assert explicit == coverage['explicitFutureEnvironment']
env = os.environ.copy()
for key,want in coverage['relevantInheritedEnvironment'].items():
    assert env.get(key) == want, ('inherited environment changed',key)
env.update(explicit)
# Preserve the measured parent context, then make the child's logical PWD agree
# with its actual requested cwd. This is a launch correction, not proof of the
# first failure's cause or a change to the native argv/source/export behavior.
env['PWD'] = str(logger_cwd)
assert Path(shutil.which('node',path=env['PATH'])).resolve() == Path(pf['nodePathResolution']).resolve()
whitelist = {key:env.get(key) for key in ['PATH','PWD',*coverage['relevantInheritedEnvironment'],*explicit]}

def pins(after=False):
    mismatch = []
    outputs = {'src/avatars/motions/drink-can.js','tests/drink-can.verify.json'}
    expected = dict(pf['protectedInputHashes'])
    expected.update(pf['executablePins'])
    expected.update(coverage['additionalProtectedInputs'])
    expected.update({str(town/rel):pin for rel,pin in pf['expectedSourceHashes'].items() if not after or rel not in outputs})
    receipt = json.loads(Path(coverage['receipt']).read_text())['evidence']['declared_inputs']
    expected.update({str(Path(coverage['originalSnapshotRoot'])/rel):entry['sha256'] for rel,entry in receipt.items()})
    deps = json.loads((BASE/'dependencies/manifest.json').read_text())
    assert sha(BASE/'dependencies/manifest.json') == pf['dependencyManifestSha256']
    expected.update({str(BASE/'dependencies/node_modules'/rel):entry['sha256'] for rel,entry in deps.items()})
    for root in [town,Path(pf['closedNativeRoot']),Path(pf['closedSelectedBaseRoot'])]:
        expected[str(root/'tests/animation-principles.baseline.json')] = pf['fixedBaselineSha256']
    expected.update({str(BASE/'preflight.json'):'949e7e9a3a571c030fd7fdace9f37ee5a88dd0577f6caf7d1111fbbdc3374e3c',
                     str(BASE/'receipt-coverage.json'):'7b80b06f3f61a955b689f23d7c05f5d8dec7af747f00687924771875239226f9',
                     str(BASE/'PROTOCOL.md'):'85e2afa88e0ec144808742bc23cce6aaaa5cdeb64bfd9ce1367699c2840772cc',
                     '/tmp/can-reference-metadata-bake-postcheck-r2b.py':'46eb25a0ec6c1dd381d0229f871ae506c7edb80f43cd05d5570e7db42fca4772'})
    for path,want in expected.items():
        try: actual = sha(path)
        except Exception as error:
            mismatch.append({'path':path,'expected':want,'error':str(error)})
            continue
        if actual != want: mismatch.append({'path':path,'expected':want,'actual':actual})
    assert (town/'node_modules').is_symlink() and (town/'node_modules').resolve() == (BASE/'dependencies/node_modules').resolve()
    return {'checked':len(expected),'mismatches':mismatch,'allStable':not mismatch,
            'generatedMAndVerifyExcludedAfter':after}

before = pins()
assert before['allStable'],before
assert not (town/'output/drink-can-native').exists(), 'Fresh normal output directory required'
started = datetime.now(timezone.utc).isoformat()
with LOG.open('xb') as stream:
    child = subprocess.Popen(argv,cwd=logger_cwd,env=env,stdout=stream,stderr=subprocess.STDOUT)
    print(json.dumps({'event':'normal-native-command-started','pid':child.pid,'cwd':str(logger_cwd),'loggerPWD':logger_pwd,'childPWD':env['PWD'],'argv':argv,'log':str(LOG)}),flush=True)
    code = child.wait()
try:
    after = pins(after=True)
except Exception as error:
    after = {'allStable':False,'postcheckError':{'type':type(error).__name__,'message':str(error)}}
logger_stable = sha(Path(__file__)) == logger_before
after['loggerSourceStable'] = logger_stable
after['allStable'] = after['allStable'] and logger_stable
record = {'exit_code':code,'cwd':str(logger_cwd),'argv':argv,'environment':whitelist,
          'launchContext':{'loggerActualCwd':str(logger_cwd),'loggerInheritedPWD':logger_pwd,
                           'requestedTownCwd':str(town),'childRequestedCwd':str(logger_cwd),
                           'childPWD':env['PWD'],'childPWDSynchronized':logger_pwd!=env['PWD']},
          'pid':child.pid,'startedUTC':started,'closedUTC':datetime.now(timezone.utc).isoformat(),
          'log':str(LOG),'logSha256':sha(LOG),'loggerSha256':logger_before,
          'inputPinsBefore':before,'nonOutputPinsAfter':after,
          'normalCommandOnlyNoSourceTransformCacheOrSheet':True}
STATUS.write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps({'event':'normal-native-command-closed','pid':child.pid,'exit_code':code,
                  'nonOutputPinsStable':after['allStable'],'status':str(STATUS)}),flush=True)
sys.exit(code if code != 0 else 0 if after['allStable'] else 1)
