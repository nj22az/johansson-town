"""Saved ONE-V11 audit only. No Town/JS/model/forecast/replay imports or evaluations."""
from pathlib import Path
import hashlib,json,math

BASE=Path(__file__).resolve().parent
TAKE=BASE/'first-approach-v11-run-01'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report=json.loads((TAKE/'first-approach-report.json').read_text())
integrity=json.loads((TAKE/'integrity.json').read_text())
before=json.loads((TAKE/'inputs-before.json').read_text())
assert before==integrity['before']==integrity['after'] and not integrity['changed']
assert len(before)==516 and integrity['protectedDeclaredInputs']==476
assert all(sha(TAKE/'inputs'/Path(p).relative_to('/workspace'))==digest for p,digest in before.items())
console,console_end=json.JSONDecoder().raw_decode((TAKE/'first-approach.log').read_text())
assert console==report
assert integrity['nodeExitCode']==0 and report['accepted'] is True
assert len(report['rows'])==181 and len(report['approachRows'])==139
assert report['violations']==[] and report['firstFailure'] is None
assert report['finalReadiness'] is True and report['wholeFerryDone'] is False

def bits(witness,prefix):
    assert 'unavailable'not in witness
    return {x['path'][len(prefix):]:x['float64'] for x in witness['zeroPaths'] if x['path'].startswith(prefix+'/')}

row_bit_checks=[]
for row in report['rows']:
    witness=row['nativeZeroWitness']
    a=bits(witness,'/actual');b=bits(witness,'/independentReference');c=bits(witness,'/reportedForecast')
    assert a==b==c and a
    assert row['native']==row['nativeReference']
    row_bit_checks.append({'frame':row['frame'],'bitPaths':len(a),'exact':True})

events=report['admissionEvents'];assert [e['tick']for e in events]==[0,36,97]
initial=events[0]['audit'];action=initial['initialBodyAction']
assert action['singleAmplitude']==action['interval']['lower']+(action['interval']['upper']-action['interval']['lower'])/2
assert action['interval']['lower']<action['singleAmplitude']<action['interval']['upper']
assert len(action['checkedRows'])==140 and not action['strictFailures'] and not action['domainFailures']
assert len([r for r in initial['initialWholePrediction']if r is not None])==139
confirmations=[]
for event,key,tick in [(events[1],'actualRConfirmation',36),(events[2],'actualTerminalConfirmation',97)]:
    confirmation=event['audit'][key];frozen=confirmation['frozenBodyAction']
    assert confirmation['stage']=='accepted'and confirmation['tick']==tick
    assert frozen['accepted']and frozen['fromTick']==tick and not frozen['failures']
    assert frozen['amplitude']==action['singleAmplitude']and frozen['entry']==action['entry']and frozen['budget']==action['budget']
    assert frozen['clockRows']==action['clockRows']
    assert all((r['e'],r['B'],r['offset'])==(o['e'],o['B'],o['offset'])for r,o in zip(frozen['rows'],action['checkedRows']))
    assert event['audit']['initialWholePrediction']==initial['initialWholePrediction']
    confirmations.append({'tick':tick,'stage':confirmation['stage'],'sameAmplitudeEntryBudgetClockAndOffsets':True,
                          'futureBodyRows':len(frozen['rows']),'remainingFailures':frozen['failures']})

history_checks=[]
for item in report['nativeHistoryZeroWitnesses']:
    w=item['witness'];a=bits(w,'/storedRows');b=bits(w,'/independentlyObservedRows')
    assert a==b
    history_checks.append({'label':item['label'],'storedTicks':item['storedTicks'],'observedTicks':item['observedTicks'],'bitPaths':len(a),'exact':True})

moving=report['approachRows'];prep=report['rows'][:42];tail=moving[97:]
assert len(tail)==42 and all(r['selfDistance']==0 for r in tail)
assert all(not r['contact']['bySide']['L']['free']and not r['contact']['bySide']['R']['free']for r in tail) if 'bySide'in tail[0]['contact'] else all(not any(f['free']for f in r['contact']['feet'])for r in tail)
assert report['actualFirstFlights']['L']and report['actualFirstFlights']['R']and report['actualFirstFlights']['RLaunchConfirmed']
assert set(report['actualFirstFlights']['landings'])=={'L','R'}

def metrics(rows):
    joint=max((v,r['frame'],name)for r in rows for name,v in r['adjacentJointRadians'].items())
    hip=max((r['hip']['velocityStepM'],r['frame'])for r in rows)
    return {'rows':len(rows),'maximumAdjacentJoint':{'radians':joint[0],'frame':joint[1],'joint':joint[2]},
            'maximumHipVelocityStep':{'metres':hip[0],'frame':hip[1]},
            'minimumDrawnShoeGapM':min(v for r in rows for v in r['gap'].values()),
            'maximumHipDifferenceFromIndependentOrdinaryM':max(abs(r['hip']['actualY']-r['hip']['independentOrdinaryY'])for r in rows)}

length_error=max(abs(r['legs'][s][k]-prep[-1]['legs'][s][k])for r in moving for s in ['L','R']for k in ['upperLength','lowerLength'])
minimum_reach=min(r['legs'][s]['fullBlendReachSlackM']for r in moving for s in ['L','R'])
maximum_q_error=max(v for r in moving for s in r['solvedConformance'].values()for v in s['localErrors'].values())
actual_queue=report['actualQueue'];assert actual_queue['tick']==97
assert report['stoppedTail']==42 and report['controllerActive']is True
last=moving[-1];assert last['contact']['approachCompleteReadyForNextAction']is True
assert last['contact']['body']['bodyOffset']==0

audit={'kind':'SAVED ONLY ONE V11 bounded PASS audit; not whole ferry acceptance',
 'producer':{'path':str(Path(__file__).resolve()),'sha256':sha(Path(__file__)),'noModelImportsOrEvaluation':True},
 'originalExecution':{'rootSession':72229,'toolChunks':['a8aaca','9bbc28','c2bece','6b573c'],
                     'rootReceipt':str(BASE/'root-v11-tool-result.json'),'rootReceiptSHA256':sha(BASE/'root-v11-tool-result.json')},
 'inputReceipts':{n:sha(TAKE/n)for n in ['first-approach-report.json','first-approach.log','integrity.json','inputs-before.json']},
 'integrity':{'archiveFilesVerified':len(before),'protectedDeclaredInputs':476,'beforeAfterArchiveEqual':True,'rawConsoleReportEqualsParsedReport':True,'sourceStable':integrity['originalFunctionsGuardsAndProtectedSourcesStable'],'nodeExitCode':0,'elapsedSeconds':integrity['elapsedSeconds']},
 'actual':{'totalRows':181,'preparation':metrics(prep),'movingAndTail':metrics(moving),'stoppedTail':metrics(tail),
           'violations':report['violations'],'firstFailure':report['firstFailure'],'bothFlightsReached':report['actualFirstFlights'],
           'actualQueue':actual_queue,'actualTailRows':42,'maximumMovingLengthErrorVsReadyM':length_error,
           'minimumMoving15DegreeReachSlackM':minimum_reach,'maximumActualVsPredictedLocalQuaternionComponentError':maximum_q_error,
           'nativeZeroIdentityRows':len(row_bit_checks),'nativeZeroIdentityRecords':row_bit_checks,
           'historyZeroIdentityRecords':history_checks,'frozenConfirmations':confirmations},
 'initialPrediction':{'rawNativeBodyRows':140,'solvedFutureRows':139,'amplitude':action['singleAmplitude'],
                      'interval':action['interval'],'budget':action['budget'],
                      'effectivePostureMinimumM':min(r['effectivePosture']for r in action['checkedRows']),
                      'effectivePostureMaximumM':max(r['effectivePosture']for r in action['checkedRows'])},
 'endpoint':{'readyForNextAction':report['finalReadiness'],'wholeFerryDone':False,'controllerActive':True,
             'routeRoot':last['player'],'phase':last['phase'],'nativeMode':last['native']['mode'],
             'bodyOffset':last['contact']['body']['bodyOffset'],'last3ActualRows':[r['actualHistory']for r in moving[-3:]]},
 'scopeLimits':report['notProved']}
destination=BASE/'first-approach-v11-saved-audit.json';assert not destination.exists()
destination.write_text(json.dumps(audit,indent=2,allow_nan=False)+'\n')
print(json.dumps({'audit':str(destination),'sha256':sha(destination),'actualRows':181,'nativeZeroRows':len(row_bit_checks),
                  'amplitude':action['singleAmplitude'],'wholeFerryDone':False},indent=2))
