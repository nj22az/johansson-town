"""Read existing reports only; no Town imports, replay, tests or audit generation."""
import hashlib
import json
from pathlib import Path

paths = {
    'old': Path('/workspace/johansson-checks/can-terminal-bias-owner-r1/candidate-office/johansson-town/output/native-can-official-audit/animation-audit.json'),
    'new': Path('/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town/output/reference-contact-audit/animation-audit.json'),
    'baseline': Path('/workspace/nj22az.github.io/johansson-town/tests/animation-principles.baseline.json'),
}
expected = {
    'old': 'd95fd75646db89379d508af45aafef3329ea9707a604171523f7b61b8d2f35ba',
    'new': '037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615',
    'baseline': '47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96',
}
raw = {k:p.read_bytes() for k,p in paths.items()}
assert all(hashlib.sha256(v).hexdigest() == expected[k] for k,v in raw.items())
values = {k:json.loads(v) for k,v in raw.items()}
def rows(report):
    return {(move,check,body):payload for move,m in report['moves'].items()
            for body,b in m['bodies'].items() for check,payload in b['checks'].items()}
reports = {k:rows(values[k]) for k in ('old','new')}
assert set(reports['old']) == set(reports['new']) and len(reports['new']) == 42
assert values['old']['thresholds'] == values['new']['thresholds']
assert values['old']['excluded'] == values['new']['excluded'] == values['baseline']['excluded']
fixed = {(move,check,body) for move,m in values['baseline']['failures'].items()
         for check,bodies in m.items() for body in bodies}
assert len(fixed) == 1009
overlap = []
for body in ('Vy','Johansson','Sverker'):
    key = ('DrinkCanOpened','overlap',body)
    a,b = reports['old'][key],reports['new'][key]
    overlap.append({'tuple':list(key),'baselineFail':key in fixed,
                    'old':a,'new':b,'payloadExactlyEqual':a == b,
                    'oldFailedCriteria':[g for g in a.get('gaps',[]) if g.get('ok') is False],
                    'newFailedCriteria':[g for g in b.get('gaps',[]) if g.get('ok') is False]})
fail = {k:{t for t,p in r.items() if p['result']=='fail'} for k,r in reports.items()}
scope = set(reports['new'])
result = {
    'status':'INDEPENDENT_SAVED_REPORT_OPENED_OVERLAP_AND_FIXED_SCOPE_CHECK',
    'inputs':{k:{'path':str(paths[k]),'sha256':expected[k],'bytes':len(raw[k])} for k in paths},
    'thresholdsAndExclusionsExactlyEqual':True,'statusRows':42,
    'openedOverlap':overlap,
    'fixedBaselineGlobalTuples':len(fixed),'fixedBaselineTuplesInScope':len(fixed & scope),
    'roles':{k:{'fails':sorted(fail[k]),'failCount':len(fail[k]),
                'fixedAdditions':sorted(fail[k]-fixed),
                'scopedFixedRemovals':sorted((fixed&scope)-fail[k])} for k in reports},
    'newFailTuples':sorted(fail['new']-fail['old']),
    'clearedFailTuples':sorted(fail['old']-fail['new']),
    'all42Statuses': [{'tuple':list(t),'old':reports['old'][t]['result'],'new':reports['new'][t]['result']} for t in sorted(scope)],
    'limits':['No report generation, actor replay, test, product import or source/baseline modification.',
              'This independently checks saved overlap payloads and tuple counts; parent owns the full42 numeric comparison.'],
}
assert all(paths[k].read_bytes() == raw[k] for k in paths)
result['inputsStable'] = True
out = Path('/tmp/can-reference-opened-overlap-independent-r1.json')
assert not out.exists(), 'Do not overwrite evidence'
out.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'report':str(out),'openedOverlap':overlap,'roles':result['roles'],
                  'newFailTuples':result['newFailTuples'],'clearedFailTuples':result['clearedFailTuples'],
                  'statusRows':42,'fixedGlobal':1009,'fixedInScope':len(fixed&scope),'inputsStable':True},indent=2))
