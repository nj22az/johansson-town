"""Read/hash saved ONE-v08 output only; no Town/module imports or pose evaluation."""
import hashlib
import json
import math
from pathlib import Path

BASE = Path(__file__).resolve().parent
TAKE = BASE / 'first-approach-v08-run-01'

def read(name):
    return json.loads((TAKE / name).read_text())

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def length(v):
    return math.sqrt(sum(x*x for x in v))

def minus(a, b):
    return [x-y for x, y in zip(a, b)]

def max_delta(a, b):
    if isinstance(a, dict):
        assert a.keys() == b.keys()
        return max((max_delta(a[k], b[k]) for k in a), default=0)
    if isinstance(a, list):
        assert len(a) == len(b)
        return max((max_delta(x, y) for x, y in zip(a, b)), default=0)
    if isinstance(a, (float, int)) and not isinstance(a, bool):
        return abs(a-b)
    assert a == b, (a, b)
    return 0

report, integrity, before = (read(x) for x in (
    'first-approach-report.json', 'integrity.json', 'inputs-before.json'))
assert integrity['before'] == integrity['after'] == before
assert integrity['inputCount'] == len(before) == 361
assert integrity['changed'] == []
archive_mismatches = []
for name, digest in before.items():
    archived = TAKE / 'inputs' / Path(name).relative_to('/workspace')
    if not archived.is_file() or sha(archived) != digest:
        archive_mismatches.append(name)
assert not archive_mismatches
raw_log = (TAKE / 'first-approach.log').read_text()
console_report, console_end = json.JSONDecoder().raw_decode(raw_log)
assert console_report == report

diagnostic = report['rejectedOrPartialApproach']
assert diagnostic == report['rejectedOrPartialApproachAdmission']
attempt = diagnostic['initialAdmissionAttempt']
failure, failed = diagnostic['failure'], diagnostic['failedPrediction']
predictions = attempt['predictedRows']
assert predictions[42] == failed
assert failure['tick'] == failed['tick'] == 42
assert failure['side'] == 'R'
assert failure['reason'] == 'first flight would require reach projection'
assert len(report['rows']) == 42 and not report['violations']
assert report['approachRows'] == []
assert report['preparationReadiness'] is True
assert report['rejectedOrPartialController']['consumed'] is False
assert report['rejectedOrPartialController']['tick'] == 0
assert report['rejectedOrPartialPreparation']['stage'] == 'ready'

packet_errors = []
for packet, actual_row in zip(attempt['actualPacketHistory'], report['rows'][-3:]):
    actual = actual_row['actualHistory']
    pairs = [(packet['time'], actual['time']), (packet['tick'], actual['tick']),
             (packet['phase'], actual['phase']), (packet['base'], actual['base']),
             (packet['parentMatrix'], actual['parentMatrix']),
             (packet['hip'], actual['hipCenter']), (packet['knees'], actual['knees']),
             (packet['native'], actual['native']), (packet['locals'], actual['localLegs']),
             (packet['frames'], actual['staticFrames'])]
    pairs += [(packet['feet'][s], actual['feet'][s]['matrix']) for s in ['L', 'R']]
    packet_errors.append({'tick': packet['tick'],
                          'maximumAbsoluteStoredFieldDifference': max(max_delta(a,b) for a,b in pairs)})

rows = report['rows']
prep = {
    'actualRows': len(rows), 'violations': len(report['violations']),
    'finalReadiness': report['preparationReadiness'],
    'maximumOriginalRMaterialDriftM': max(f['originalMaterialDriftM'] for r in rows for f in r['feet'] if f['side']=='R'),
    'maximumOriginalRMatrixComponentError': max(f['originalFrameMaximumError'] for r in rows for f in r['feet'] if f['side']=='R'),
    'maximumActualAdjacentJointRadians': max(v for r in rows for v in r['adjacentJointRadians'].values()),
    'maximumActualHipVelocityStepM': max(r['hip']['velocityStepM'] for r in rows),
    'maximumIndependentOrdinaryHipDifferenceM': max(abs(r['hip']['reportedNativeMinusIndependentM']) for r in rows),
    'fullBlendMinimumActualFlexDegrees': min(leg['actualFlexDegrees'] for r in rows if r['fullBlendClaim'] for leg in r['legs'].values()),
    'fullBlendMinimum15DegreeReachSlackM': min(leg['fullBlendReachSlackM'] for r in rows if r['fullBlendClaim'] for leg in r['legs'].values()),
    'finalActualLMaterialLanding': rows[-1]['landing'],
    'finalActualStoppedFollowups': rows[-1]['actualStoppedFollowups'],
    'maximumReportedFitRepairM': max(f['helper'][k] for r in rows for f in r['feet'] for k in ['fittedRepairM','reachProjectionM','solveClampM']),
    'actualPacketHistoryComparison': packet_errors,
}
assert all(r['native'] == r['nativeReference'] for r in rows)
prep['privateNativeHistoryEqualsIndependentOrdinary'] = True

clock = report['rejectedOrPartialController']['clock']
K, f42 = clock['firstLanding'], failed
native_hip = f42['nativeOrdinaryForecast']['feet']['R']['hip']
owned_hip = native_hip.copy()
owned_hip[1] += f42['body']['pelvis']
raw_ankle = next(x for x in f42['feet'] if x['side']=='R')['rawTargetMatrix'][12:15]
delta = minus(owned_hip, raw_ankle)
guard = failure['guard']
horizontal_sq = delta[0]**2 + delta[2]**2
max_vertical = math.sqrt(guard**2-horizontal_sq)
minimum_one_row_drop = delta[1]-max_vertical
max_forward = math.sqrt(guard**2-delta[0]**2-delta[1]**2)
minimum_one_row_advance = abs(delta[2])-max_forward
launch = predictions[K]
launch_hip = launch['solved']['R']['hip']
launch_ankle = next(x for x in launch['feet'] if x['side']=='R')['rawTargetMatrix'][12:15]
thigh = rows[-1]['legs']['R']['upperLength']
shin = rows[-1]['legs']['R']['lowerLength']
raw_flex = math.acos((failure['distance']**2-thigh**2-shin**2)/(2*thigh*shin))
prior = attempt['actualPacketHistory'][-1]
prior2 = attempt['actualPacketHistory'][-2]
previous_q, previous_y = prior['locals'], prior['hip'][1]
previous_dy = previous_y-prior2['hip'][1]
joint_peak, body_peak = {'radians':0}, {'velocityStepM':0}
for prediction in predictions[1:42]:
    assert prediction['accepted']
    for side in ['L','R']:
        for name in ['thigh','knee','foot']:
            qa, qb = previous_q[side][name], prediction['solved'][side]['locals'][name]
            angle = 2*math.acos(min(1, abs(sum(a*b for a,b in zip(qa,qb)))))
            if angle > joint_peak['radians']:
                joint_peak = {'radians':angle, 'tick':prediction['tick'], 'side':side, 'joint':name}
    y = prediction['body']['expectedHipCenter'][1]
    dy = y-previous_y
    step = abs(dy-previous_dy)
    if step > body_peak['velocityStepM']:
        body_peak = {'velocityStepM':step,'tick':prediction['tick']}
    previous_q = {s: prediction['solved'][s]['locals'] for s in ['L','R']}
    previous_y, previous_dy = y,dy

source_names = [
    'surface-first-approach-v08-runtime.mjs',
    'surface-native-turn-forecast-v02-runtime.mjs',
    'surface-foot-material-first-approach-v08-runtime.mjs',
    'surface-preparation-transfer-v08-runtime.mjs']
source_archive = TAKE / 'inputs' / 'johansson-onsen-clearance'
audit = {
    'kind':'Saved-data-only audit of ONE v08 take; no imported model or replay',
    'execution': {k: integrity[k] for k in ['nodeExitCode','elapsedSeconds','inputCount','protectedDeclaredInputs','changed']},
    'integrity': {'beforeAfterInputsBeforeIdentical':True,'archiveCopiesChecked':len(before),
                  'archiveMismatches':archive_mismatches,'rawConsoleReportJSONEqualsReport':True,
                  'rawConsoleFollowingDiagnosticsRetained':bool(raw_log[console_end:].strip()),
                  'files':{n:sha(TAKE/n) for n in ['first-approach-report.json','first-approach.log','integrity.json','inputs-before.json']},
                  'archivedCausalSources':{n:sha(source_archive/n) for n in source_names}},
    'actualPreparation':prep,
    'scope':{'movingRowsExecuted':0,'consumeAcknowledged':False,'initialAdmissionAccepted':False,
             'actualRHistoryConfirmationExecuted':False,'turnExecuted':False,
             'fullPredictedHorizon':clock['totalTicks'],'storedPredictionsThroughFirstFailure':42,
             'futureNativeFramesComputedButNotExportedAfterFailure':True,
             'C2AnatomyVisualWholeFerryAcceptance':False},
    'firstRejection':{
        'stage':diagnostic['stage'],'reason':failure['reason'],'tick':42,
        'plannedTimeAfterConsumeSeconds':clock['rows'][42]['time'],
        'plannedPhase':clock['rows'][42]['phase'],
        'nativeAbsoluteTime':failed['nativeOrdinaryForecast']['native']['time'],
        'side':'R','launchTick':K,'ticksAfterLaunch':42-K,
        'distanceM':failure['distance'],'unchanged15DegreeGuardM':guard,
        'guardExcessM':failure['distance']-guard,
        'absoluteNumericSolverCeilingM':thigh+shin-1e-5,
        'rawFlexDegreesIfSolved':math.degrees(raw_flex),
        'ordinaryNativeHip':native_hip,'ownedHipBeforeFinalSupport':owned_hip,'rawAnkle':raw_ankle,
        'ownedHipMinusAnkle':delta,'rawSoleGapM':next(x['rawGap'] for x in failed['feet'] if x['side']=='R'),
        'body':failed['body'],'loadedLReachSlackM':failed['solved']['L']['reachSlack'],
        'launchReachSlackM':launch['solved']['R']['reachSlack'],
        'hipRiseSinceLaunchM':owned_hip[1]-launch_hip[1],
        'hipAdvanceSinceLaunchM':launch_hip[2]-owned_hip[2],
        'footRiseSinceLaunchM':raw_ankle[1]-launch_ankle[1],
        'footAdvanceSinceLaunchM':launch_ankle[2]-raw_ankle[2],
        'localNecessaryConditionsOnly':{
            'additionalHipDropOrFootRiseM':minimum_one_row_drop,
            'additionalFootAdvanceM':minimum_one_row_advance,
            'notAWholeFlightOrSelectedCorrection':True},
        'rightCurve':attempt['curves']['R'],
        'earlierAcceptedPredictedRows':41,
        'earlierPredictedJointPeak':joint_peak,'earlierPredictedBodyPeak':body_peak,
        'noRJointSolveOrFailedRowJointBodyCheckWasReached':True,
    },
    'producer':{'path':str(Path(__file__).resolve()),'sha256':sha(Path(__file__))},
}
destination = BASE/'first-approach-v08-saved-audit.json'
destination.write_text(json.dumps(audit,indent=2,allow_nan=False)+'\n')
print(json.dumps({'audit':str(destination),'sha256':sha(destination),
                  'actualPreparationRows':len(rows),'movingRows':0,
                  'guardExcessM':audit['firstRejection']['guardExcessM'],
                  'archiveCopiesChecked':len(before),'packetMaximumDifference':max(x['maximumAbsoluteStoredFieldDifference'] for x in packet_errors)},indent=2))
