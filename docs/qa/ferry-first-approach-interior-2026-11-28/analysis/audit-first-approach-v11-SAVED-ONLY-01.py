#!/usr/bin/env python3
"""Audit retained V11 data only. Never import/evaluate model or forecast code."""
import collections
import gc
import hashlib
import json
import math
from pathlib import Path
import sys

ROOT = Path('/workspace/johansson-onsen-clearance')
RUN = ROOT / 'first-approach-v11-run-01'
RECEIPT = ROOT / 'root-v11-tool-result.json'
OUT = ROOT / 'first-approach-v11-SAVED-ONLY-independent-audit-01.json'
PROVENANCE = ROOT / 'first-approach-v11-SAVED-ONLY-audit-provenance-01.json'


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode()


def maxerr(a, b):
    return max((abs(x - y) for x, y in zip(a, b)), default=0.0)


def qerr(a, b):
    return min(maxerr(a, b), maxerr(a, [-x for x in b]))


def distance(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def transformed(matrix, point):
    # Arithmetic on recorded column-major arrays, not a live pose/geometry read.
    return [sum(matrix[axis + k * 4] * point[k] for k in range(3)) + matrix[axis + 12] for axis in range(3)]


def bit_group(witness, key):
    prefix = '/' + key + '/'
    return {x['path'][len(prefix):]: x['float64'] for x in witness.get('zeroPaths', []) if x['path'].startswith(prefix)}


def observed_history_metrics(stored, observed):
    errors = dict(base=0.0, parentMatrix=0.0, hip=0.0, feet=0.0, localQuaternionsUpToSign=0.0, knees=0.0, frames=0.0)
    exact = len(stored) == len(observed) == 3
    for saved, actual in zip(stored, observed):
        exact = exact and saved['tick'] == actual['tick'] and saved['time'] == actual['nativeTime'] and saved['phase'] == actual['phase'] and saved['native'] == actual['native']
        for name, target in [('base', 'base'), ('parentMatrix', 'parentMatrix'), ('hip', 'hipCenter')]:
            errors[name] = max(errors[name], maxerr(saved[name], actual[target]))
        for side in ['L', 'R']:
            errors['feet'] = max(errors['feet'], maxerr(saved['feet'][side], actual['feet'][side]['matrix']))
            if saved.get('knees'):
                errors['knees'] = max(errors['knees'], maxerr(saved['knees'][side], actual['knees'][side]))
            for name in ['thigh', 'knee', 'foot']:
                errors['localQuaternionsUpToSign'] = max(errors['localQuaternionsUpToSign'], qerr(saved['locals'][side][name], actual['localLegs'][side][name]))
        exact = exact and set(saved['frames']) == set(actual['staticFrames'])
        for part, matrix in actual['staticFrames'].items():
            errors['frames'] = max(errors['frames'], maxerr(saved['frames'][part], matrix))
    return {'threeRowsAndExactTickTimePhaseNativeJSONValues': exact, 'ticks': [x['tick'] for x in stored], 'maximumRecordedErrors': errors}


def metrics(records, rest):
    joint = max((value, row['frame'], row['tick'], name) for row in records for name, value in row['adjacentJointRadians'].items())
    hip = max(records, key=lambda row: row['hip']['velocityStepM'])
    knee_angles = []
    for row in records:
        for side in ['L', 'R']:
            leg = row['legs'][side]
            u = [y - x for x, y in zip(leg['hip'], leg['knee'])]
            v = [y - x for x, y in zip(leg['knee'], leg['ankle'])]
            den = math.sqrt(sum(x * x for x in u) * sum(x * x for x in v))
            knee_angles.append(math.acos(max(-1, min(1, sum(x * y for x, y in zip(u, v)) / den))))
    return {
        'rows': len(records),
        'maximumAdjacentJointRadians': {'value': joint[0], 'frame': joint[1], 'tick': joint[2], 'joint': joint[3]},
        'maximumHipVelocityStepM': {'value': hip['hip']['velocityStepM'], 'frame': hip['frame'], 'tick': hip['tick']},
        'minimumFiniteShoeGapM': min(row['gap'][s] for row in records for s in ['L', 'R']),
        'maximumLowestSupportingShoeGapM': max(min(row['gap']['L'], row['gap']['R']) for row in records),
        'maximumAnatomicalLengthErrorM': max(abs(row['legs'][s][key] - rest[s][key]) for row in records for s in ['L', 'R'] for key in ['upperLength', 'lowerLength']),
        'maximumActualKneeFlexRadiansFromSavedPoints': max(knee_angles),
        'legScalesExactlyUnit': all(row['rig']['bones'][n + s][-3:] == [1, 1, 1] for row in records for s in ['L', 'R'] for n in ['thigh', 'knee', 'foot']),
    }


def main():
    producer = Path(__file__).resolve()
    producer_before = sha(producer)
    assert len(sys.argv) == 2 and sys.argv[1] == producer_before, 'Retained producer hash must be supplied BEFORE execution'
    assert not OUT.exists() and not PROVENANCE.exists(), 'Never overwrite an earlier audit'
    data_paths = [RUN / name for name in ['integrity.json', 'inputs-before.json', 'first-approach.log', 'first-approach-report.json']] + [RECEIPT]
    data_before = {str(path): sha(path) for path in data_paths}
    integrity = json.loads((RUN / 'integrity.json').read_text())
    before = json.loads((RUN / 'inputs-before.json').read_text())
    archives = {}
    for path in (RUN / 'inputs').rglob('*'):
        if path.is_file():
            assert not path.is_symlink(), 'Archive audit refuses live-file symlinks'
            archives[str(Path('/workspace') / path.relative_to(RUN / 'inputs'))] = sha(path)

    # Retain only one large parsed object at a time. Compare canonical bytes,
    # rather than assuming that pretty report formatting implies equality.
    raw_count = 0
    raw_canonical = None
    with (RUN / 'first-approach.log').open() as stream:
        for line in stream:
            if line.lstrip().startswith('{'):
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                raw_count += 1
                if 'rows' in obj and 'admissionEvents' in obj:
                    raw_canonical = canonical(obj)
                del obj
    del line
    gc.collect()
    with (RUN / 'first-approach-report.json').open() as stream:
        report = json.load(stream)
    parsed_canonical = canonical(report)
    raw_exact = raw_count == 1 and raw_canonical == parsed_canonical
    canonical_sha = hashlib.sha256(parsed_canonical).hexdigest()
    del raw_canonical, parsed_canonical

    receipt = json.loads(RECEIPT.read_text())
    receipt_objects = []
    for result in receipt['results']:
        for line in result.get('output', '').splitlines():
            if line.startswith('{'):
                try:
                    receipt_objects.append(json.loads(line))
                except json.JSONDecodeError:
                    pass
    accepted_receipt = next(x for x in receipt_objects if 'accepted' in x)
    final_tool_exit = next(x['exit_code'] for x in reversed(receipt['results']) if 'exit_code' in x)
    root_agrees = final_tool_exit == 0 and all(accepted_receipt[key] == report[key] for key in ['accepted', 'framesRecorded', 'expectedFrames', 'finalReadiness', 'wholeFerryDone']) and accepted_receipt['violations'] == len(report['violations']) and accepted_receipt['firstFailure'] == report['firstFailure']

    rows = report['rows']
    prep = rows[:42]
    moving = report['approachRows']
    events = {event['event']: event for event in report['admissionEvents']}
    initial_event = events['after-consume-before-first-actor-update']
    k_event = events['after-ACTUAL-R-history-confirmation']
    n_event = events['after-ACTUAL-R-terminal-contact']
    initial = initial_event['audit']['initialBodyAction']
    rc = k_event['audit']['actualRConfirmation']
    nc = n_event['audit']['actualTerminalConfirmation']
    rb, nb = rc['frozenBodyAction'], nc['frozenBodyAction']
    clock = report['retainedRoute']['clock']
    K, N, M = clock['firstLanding'], clock['count'], clock['totalTicks']
    by_tick = {row['tick']: row for row in moving}
    tail = [row for row in moving if row['tick'] > N]
    feet = lambda row: {f['side']: f for f in row['contact']['feet']}
    roles = {s: {key: [row['tick'] for row in moving if feet(row)[s][key]] for key in ['free', 'terminal', 'launch']} for s in ['L', 'R']}

    zero_equal = all(bit_group(row['nativeZeroWitness'], 'actual') == bit_group(row['nativeZeroWitness'], 'independentReference') == bit_group(row['nativeZeroWitness'], 'reportedForecast') for row in rows)
    histories = report.get('nativeHistoryZeroWitnesses', [])
    history_zero_equal = all(bit_group(x['witness'], 'storedRows') == bit_group(x['witness'], 'independentlyObservedRows') for x in histories)
    k_history = observed_history_metrics(rc['actualHeldRows'], [by_tick[t]['actualHistory'] for t in [K - 2, K - 1, K]])
    n_history = observed_history_metrics(nc['actualRows'], [by_tick[t]['actualHistory'] for t in [N - 2, N - 1, N]])
    A = initial['singleAmplitude']
    shape = lambda data: [(r['tick'], r['e'], r['B'], r['offset'], r['effectivePosture']) for r in data]
    frozen = {
        'sameAmplitude': A == rb['amplitude'] == nb['amplitude'],
        'sameEntryJSONValues': initial['entry'] == rb['entry'] == nb['entry'],
        'sameBudget': initial['budget'] == rb['budget'] == nb['budget'],
        'sameAll140E_B_OffsetsAndEffectivePosture': shape(initial['checkedRows']) == shape(rb['rows']) == shape(nb['rows']),
        'sameClockRows': initial['clockRows'] == rb['clockRows'] == nb['clockRows'],
        'sameControllerClock': report['retainedRoute']['clock'] == report['finalController']['clock'],
        'allRoutePhaseTimingUnchanged': all(event['audit']['routePhaseTimingUnchanged'] for event in report['admissionEvents']),
        'remainingRechecksAccepted': rb['accepted'] and nb['accepted'],
        'remainingFailureCounts': [len(rb['failures']), len(nb['failures'])],
        'rawNativeBodyRows': [len(initial['checkedRows']), len(rb['rows']), len(nb['rows'])],
        'remainingPredictedSolvedRows': [len(k_event['audit']['actualHistoryRegeneratedRemainingPrediction']), len(n_event['audit']['actualTerminalRegeneratedStoppedPrediction'])],
    }
    refs_resolve = True
    ref_count = 0
    for row in moving:
        for reference in row['contact']['v09BodyAuditReferences']:
            target = report
            for token in reference['reference'].split('/')[1:]:
                token = token.replace('~1', '/').replace('~0', '~')
                target = target[int(token)] if isinstance(target, list) else target[token]
            refs_resolve = refs_resolve and isinstance(target, dict)
            ref_count += 1

    expected_phase = prep[-1]['phase']
    phase_error = 0.0
    root_distance_error = 0.0
    previous_base = prep[-1]['player']
    for row in moving:
        speed = row['selfDistance'] / report['dt']
        expected_phase += min(report['plan']['nominalPhaseRate'], math.pi * speed / report['plan']['stepSpanHorizontal']) * report['dt']
        phase_error = max(phase_error, abs(row['phase'] - expected_phase))
        root_distance_error = max(root_distance_error, abs(row['selfDistance'] - math.hypot(row['player'][0] - previous_base[0], row['player'][2] - previous_base[2])))
        previous_base = row['player']

    original_r = report['originalReferences']['R']
    held_r = prep + [row for row in moving if row['tick'] <= K]
    original_r_error = max(maxerr(row['actual']['feet']['R']['matrix'], original_r['matrix']) for row in held_r)
    original_r_material = max(distance(transformed(row['actual']['feet']['R']['matrix'], original_r['localMaterial']), original_r['worldMaterial']) for row in held_r)
    landed = report['actualFirstFlights']['landings']
    l_hold_error = max(maxerr(row['actual']['feet']['L']['matrix'], landed['L']['matrix']) for row in moving if row['tick'] >= K)
    r_tail_error = max(maxerr(row['actual']['feet']['R']['matrix'], nc['actualRMatrix']) for row in tail)
    r_material_error = max(distance(transformed(row['actual']['feet']['R']['matrix'], nc['actualRMaterial']), nc['actualRSupport']) for row in [by_tick[N]] + tail)
    full_reserve = [row['legs'][s]['fullBlendReachSlackM'] for row in rows for s in ['L', 'R'] if row in moving or row['contact'].get('blend') == 1]

    result = {
        'kind': 'SAVED-ONLY independently reproduced V11 integrity/result audit',
        'producer': {'path': str(producer), 'SHA256Before': producer_before, 'expectedSHA256SuppliedBeforeExecution': sys.argv[1]},
        'scope': 'Saved arrays and receipts only; no model import, FK, sampler, forecast, replay or trial. One incidental prior live-harness locator read was not an input to this producer or any calculation.',
        'integrity': {'inputs': len(before), 'protectedDeclared': integrity['protectedDeclaredInputs'], 'beforeEqualsInputsBeforeEqualsAfter': integrity['before'] == before == integrity['after'], 'archiveFiles': len(archives), 'exactArchivePathSet': set(archives) == set(before), 'allArchiveHashesMatch': all(archives.get(path) == digest == integrity['after'].get(path) for path, digest in before.items()), 'changed': integrity['changed'], 'exitCode': integrity['nodeExitCode'], 'elapsedSeconds': integrity['elapsedSeconds'], 'savedGuardSourceStabilityRecorded': integrity['originalFunctionsGuardsAndProtectedSourcesStable']},
        'rawAndReceipt': {'rawJSONCount': raw_count, 'canonicalParsedBytesExactlyEqual': raw_exact, 'canonicalSHA256': canonical_sha, 'rootReceiptMatchesReport': root_agrees, 'rootReceiptCommand': receipt['command'], 'rootReceiptFinalToolExitCode': final_tool_exit},
        'actualScope': {'rows': len(rows), 'preparation': len(prep), 'movingPlusTail': len(moving), 'positiveTravelRows': sum(row['selfDistance'] > 0 for row in moving), 'actualStoppedTailRows': len(tail), 'ticksExactly1Through139': [row['tick'] for row in moving] == list(range(1, M + 1)), 'globalFramesExactly0Through180': [row['frame'] for row in rows] == list(range(181)), 'partialOrExceptionRows': sum('threw' in row['stage'] for row in rows), 'violations': len(report['violations']), 'firstFailure': report['firstFailure'], 'accepted': report['accepted'], 'finalReadiness': report['finalReadiness'], 'wholeFerryDone': report['wholeFerryDone'], 'controllerActive': report['controllerActive']},
        'nativeZeroEvidence': {'rows': len(rows), 'actualReferenceForecastZeroPathBitsMatchAll181': zero_equal, 'witnessUnavailableCount': sum('unavailable' in row['nativeZeroWitness'] for row in rows), 'actualHistoryWitnessLabels': [x['label'] for x in histories], 'storedAndIndependentHistoryZeroBitsMatch': history_zero_equal, 'eventTopology': [{'event': x['event'], 'tick': x['tick'], 'topology': x['topology']} for x in report['admissionEvents']], 'note': 'Zero signs come from retained float64-bit string witnesses, not numeric JSON fields. Frozen entry equality below is JSON-value equality plus the recorded successful live guards.'},
        'actualContacts': {'K': K, 'N': N, 'LLaunchTicks': roles['L']['launch'], 'RLaunchTicks': roles['R']['launch'], 'LTerminalTicks': roles['L']['terminal'], 'RTerminalTicks': roles['R']['terminal'], 'LFreeRows': len(roles['L']['free']), 'RFreeRows': len(roles['R']['free']), 'prepLEarnedTick': report['consume']['L']['earnedTick'], 'prepLEarnedNativeTimeMatchesActual21': report['consume']['L']['earnedNativeTime'] == prep[20]['native']['time'], 'KConfirmationStage': rc['stage'], 'NConfirmationStage': nc['stage'], 'KActual3History': k_history, 'NActual3History': n_history, 'RActualTerminalMatrixMatchesIndependentEarnedFrameM': maxerr(nc['actualRMatrix'], landed['R']['matrix']), 'originalRHeldThroughActualKFrameError': original_r_error, 'originalRHeldThroughActualKMaterialErrorM': original_r_material, 'earnedLHeldFromActualKFrameError': l_hold_error, 'earnedRTailMatrixError': r_tail_error, 'earnedRTailMaterialErrorM': r_material_error, 'tailAllStopped': all(row['selfDistance'] == 0 for row in tail), 'tailFramesHeld': len(tail), 'lastMovingIntervalMeanSpeed': report['actualQueue']['lastIntervalMeanSpeed'], 'noLLaunchAtPositiveTerminalMean': not feet(by_tick[N])['L']['free']},
        'frozenBody': {'A': A, 'interval': initial['interval'], 'exactMidpointFromSavedInterval': A == initial['interval']['lower'] + (initial['interval']['upper'] - initial['interval']['lower']) / 2, 'strictInterior': initial['interval']['lower'] < A < initial['interval']['upper'], 'budget': initial['budget'], 'effectivePostureRange': [min(row['effectivePosture'] for row in initial['checkedRows']), max(row['effectivePosture'] for row in initial['checkedRows'])], 'initialDomainFailures': len(initial['domainFailures']), 'initialStrictFailures': len(initial['strictFailures']), **frozen},
        'actualMetrics': {'preparation': metrics(prep, prep[0]['legs']), 'movingAndTail': metrics(moving, prep[0]['legs']), 'minimumFullOwner15DegreeReserveSlackM': min(full_reserve), 'maximumMeasuredPhaseIntegrationError': phase_error, 'maximumMeasuredRootSelfDistanceErrorM': root_distance_error, 'actualWantedEqualsActualPelvisEveryMovingRow': all(row['legacyContact']['wanted'] == row['legacyContact']['pelvis'] for row in moving), 'playerYawUnchangedAll181': all(row['actualHistory']['yawQuaternion'] == rows[0]['actualHistory']['yawQuaternion'] for row in rows)},
        'reportReferences': {'successfulMovingContactsWithoutHeavyTopBodyAction': sum('bodyAction' not in row['contact'] for row in moving), 'omittedAuditReferenceCount': ref_count, 'allOmittedReferencesResolveToStoredFullAudits': refs_resolve, 'events': [{'event': x['event'], 'tick': x['tick']} for x in report['admissionEvents']]},
        'limits': ['This is the retained Thuan/Town straight stationary-to-queue shore approach only.', 'No gangway crossing, turn, other character/port, next-owner/cancel lifecycle or Town fixed-tick/render integration claim.', 'No visual/skin/anatomical appearance or global C2 acceptance.'],
    }
    result['auditChecksAllTrue'] = all([result['integrity']['beforeEqualsInputsBeforeEqualsAfter'], result['integrity']['exactArchivePathSet'], result['integrity']['allArchiveHashesMatch'], raw_exact, root_agrees, len(rows) == 181, len(prep) == 42, len(moving) == 139, len(tail) == 42, not report['violations'], zero_equal, history_zero_equal, all(frozen[key] for key in ['sameAmplitude', 'sameEntryJSONValues', 'sameBudget', 'sameAll140E_B_OffsetsAndEffectivePosture', 'sameClockRows', 'sameControllerClock', 'allRoutePhaseTimingUnchanged', 'remainingRechecksAccepted']), roles['L']['terminal'] == [K], roles['R']['terminal'] == [N], report['accepted'], report['finalReadiness'], report['wholeFerryDone'] is False, refs_resolve])
    data_after = {str(path): sha(path) for path in data_paths}
    producer_after = sha(producer)
    assert data_after == data_before and producer_after == producer_before, 'Audit inputs/retained producer changed'
    result['producer']['SHA256After'] = producer_after
    result['savedOutputSHA256'] = data_before
    with OUT.open('x') as stream:
        json.dump(result, stream, indent=2)
        stream.write('\n')
    provenance = {'kind': 'Retained saved-only audit execution provenance', 'producer': str(producer), 'producerSHA256Before': producer_before, 'producerSHA256After': producer_after, 'expectedSHA256Argument': sys.argv[1], 'audit': str(OUT), 'auditSHA256': sha(OUT), 'savedInputsBefore': data_before, 'savedInputsAfter': data_after, 'allSavedInputsUnchanged': data_before == data_after, 'archiveFilesVerified': len(archives), 'noModelOrForecastExecution': True}
    with PROVENANCE.open('x') as stream:
        json.dump(provenance, stream, indent=2)
        stream.write('\n')
    print(json.dumps({'auditPath': str(OUT), 'auditSHA256': sha(OUT), 'provenancePath': str(PROVENANCE), 'provenanceSHA256': sha(PROVENANCE), 'producerSHA256': producer_before, 'allChecks': result['auditChecksAllTrue'], 'actual': result['actualScope'], 'metrics': result['actualMetrics'], 'A': A, 'K': K, 'N': N, 'frozenBody': frozen, 'zeroBitsAll181': zero_equal}, separators=(',', ':')))


if __name__ == '__main__':
    main()
