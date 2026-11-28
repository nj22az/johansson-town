from pathlib import Path
import json,hashlib
b=Path('/workspace/johansson-onsen-clearance');p=b/'first-approach-v10-run-01';r=json.loads((p/'first-approach-report.json').read_text());i=json.loads((p/'integrity.json').read_text());a=r['firstFailure']['snapshot']['firstApproach']['RActualHistoryAttempt'];old=r['admissionEvents'][0]['audit']['initialBodyAction'];new=a['frozenBodyAction'];x=old['checkedRows'][46];y=new['rows'][46];w=r['firstFailure']['snapshot']['nativeZeroWitness']['zeroPaths'];act={v['path'][len('/actual'):]:v['float64']for v in w if v['path'].startswith('/actual/')};pre={v['path'][len('/uncommittedForecast'):]:v['float64']for v in w if v['path'].startswith('/uncommittedForecast/')};sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
out={'kind':'SAVED ONLY V10 K36 actual-history versus initial prediction; no model/replay',
 'inputs':{n:sha(p/n)for n in ['first-approach-report.json','first-approach.log','integrity.json']},
 'receipt':{k:i[k]for k in ['nodeExitCode','elapsedSeconds','inputCount','protectedDeclaredInputs','changed']},
 'actualScope':{'prepRows':42,'completedMovingRows':len(r['approachRows']),'partialGlobalFrame':77,'partialTick':36,'allReportRows':len(r['rows']),'harnessViolations':r['violations'],'publicLastCommittedTick':r['firstFailure']['snapshot']['firstApproach']['tick'],'uncommittedTick':r['firstFailure']['snapshot']['firstApproach']['uncommittedActualTick']['tick'],'coreActualConformanceTick':r['firstFailure']['snapshot']['firstApproach']['actualConformanceAttempt']['tick'],'controllerTick':r['rejectedOrPartialController']['tick']},
 'frozenBodyFailures':new['failures'],'initialRow46':x,'actualHistoryRow46':y,
 'exactJSONComparisons':{'allClockRowsEqual':old['clockRows']==new['clockRows'],'amplitudeEqual':old['singleAmplitude']==new['amplitude'],'entryEqual':old['entry']==new['entry'],'row46NativeStateJSONEqual':old['nativeFullHorizon'][46]['native']==new['nativeFullHorizon'][46]['native'],'actualKNativeJSONEqualsUncommittedForecast':r['firstFailure']['snapshot']['native']==r['firstFailure']['snapshot']['firstApproach']['uncommittedActualTick']['nativeOrdinaryForecast']['native'],'actualKZeroBitPathsEqualUncommitted':act==pre,'actualKZeroBitPathCount':len(act),'future46ZeroSignsNotSeparatelyRecorded':True},
 'deltaRTarget': [y['sides']['R']['target'][k]-x['sides']['R']['target'][k]for k in range(3)],
 'deltaRNativeHip':[y['sides']['R']['hip'][k]-x['sides']['R']['hip'][k]for k in range(3)],
 'deltaRShiftedHip':[y['sides']['R']['finalShiftedHip'][k]-x['sides']['R']['finalShiftedHip'][k]for k in range(3)],
 'distanceExcessM':new['failures'][0]['distance']-new['failures'][0]['reserve'],
 'actualHeldRRows':[{'tick':v['tick'],'time':v['time'],'matrix':v['feet']['R']}for v in a['actualHeldRows']],
 'actualHeldMaximumFrameError':a['maximumOriginalRFrameError'],'actualCurveInitial':a['curveInitial'],'actualCurve':a['curve'],
 'oldCurve':r['admissionEvents'][0]['audit']['initialCurves']['R'],'readmissionSourceStage':a['stage']}
f=b/'first-approach-v10-k36-saved-comparison.json';assert not f.exists();f.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({'path':str(f),'sha256':sha(f),'savedOnly':True,'distanceExcessM':out['distanceExcessM']},indent=2))
