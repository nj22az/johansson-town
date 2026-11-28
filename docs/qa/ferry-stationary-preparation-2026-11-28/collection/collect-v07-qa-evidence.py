"""Saved-data review and exact-byte curation only. Never imports Town/runtime code."""
from pathlib import Path
import gzip,hashlib,json,math,shutil

ROOT=Path('/workspace/johansson-onsen-clearance')
RUN=ROOT/'stationary-preparation-v07-run-01'
OUT=Path('/workspace/nj22az.github.io/johansson-town/docs/qa/ferry-stationary-preparation-2026-11-28')
sha=lambda b:hashlib.sha256(b).hexdigest()
before=json.loads((RUN/'inputs-before.json').read_text())
integrity=json.loads((RUN/'integrity.json').read_text())
report=json.loads((RUN/'stationary-report.json').read_text())
assert integrity['nodeExitCode']==0 and not integrity['changed']
assert integrity['before']==integrity['after']==before and len(before)==313
assert integrity['protectedDeclaredInputs']==283 and integrity['originalFunctionsGuardsAndProtectedSourcesStable']
assert report['accepted'] and report['finalReadiness'] and not report['violations']
assert report['framesRecorded']==len(report['rows'])==42 and report['firstFailure'] is None
OUT.mkdir(exist_ok=False)
copies=[]
def retain(original,target,compressed=False):
    original=Path(original)
    archived=RUN/'inputs'/original.relative_to('/workspace')
    source=archived if str(original)in before else original
    raw=source.read_bytes()
    if str(original)in before:assert sha(raw)==before[str(original)]
    data=gzip.compress(raw,compresslevel=9,mtime=0)if compressed else raw
    dest=OUT/target;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
    assert (gzip.decompress(dest.read_bytes())if compressed else dest.read_bytes())==raw
    copies.append({'stored':target,'original':str(original),'archivedInput':str(archived)if source==archived else None,
       'encoding':'gzip, mtime=0'if compressed else'identity','originalBytes':len(raw),'originalSha256':sha(raw),
       'storedBytes':len(data),'storedSha256':sha(data),'capturedRunInput':str(original)in before})

for name in ['stationary-report.json','stationary-preparation.log','integrity.json','inputs-before.json']:
    retain(RUN/name,'evidence/'+name+'.gz',True)
protocol=['probe-stationary-contact-preparation-v07.mjs','run-stationary-preparation-v07.py',
 'STATIONARY-PREPARATION-V07-PROTOCOL.md','stationary-preparation-v07-final-pins.json',
 'stationary-preparation-v07-guard-audit.json','stationary-preparation-v07-source-provenance.json',
 'stationary-preparation-v07-static-import-coverage.json','freeze-stationary-preparation-v07.py']
for name in protocol:retain(ROOT/name,'protocol/'+name)
retain(ROOT/'stationary-preparation-v07-graph.json','protocol/stationary-preparation-v07-graph.json.gz',True)
core=json.loads((RUN/'inputs'/ROOT.relative_to('/workspace')/'stationary-preparation-v07-core-pins.json').read_text())
retain(ROOT/'stationary-preparation-v07-core-pins.json','source/stationary-preparation-v07-core-pins.json')
for name in core:
    retain(ROOT/name,'source/'+name+('.gz'if name.endswith('.patch')else''),name.endswith('.patch'))
retain(ROOT/'stationary-preparation-v07-stored-diagnostic.patch','source/stationary-preparation-v07-stored-diagnostic.patch.gz',True)
archive=ROOT/'stationary-preparation-v07-core-before-getter'
for name in ['surface-preparation-transfer-v07-runtime.mjs','stationary-preparation-v07-core-pins.json',
             'stationary-preparation-v07-core-provenance.json','stationary-preparation-v07-core.patch']:
    retain(archive/name,'source/before-getter/'+name+('.gz'if name.endswith('.patch')else''),name.endswith('.patch'))
for name in ['ACTUAL-SUPPORT-PREPARATION-PROPOSAL-V01.md','ACTUAL-SUPPORT-PREPARATION-PROPOSAL-V01-OWNERSHIP-ADDENDUM.md']:
    retain(ROOT/name,'proposal/'+name)
for name in ['ACTUAL-SUPPORT-PREPARATION-V01-DESIGN-REVIEW.md','STATIONARY-PREPARATION-V07-CORE-STATIC-REVIEW.md',
             'STATIONARY-PREPARATION-V07-FINAL-STATIC-REVIEW.md']:
    retain(ROOT/name,'review/'+name)
retain(ROOT/'stationary-baseline-v06-run-01/inputs-before.json','references/stationary-baseline-v06-inputs-before.json.gz',True)
retain(Path(__file__),'collection/collect-v07-qa-evidence.py')

# Recompute observations directly from retained actual matrices/quaternions/hips.
rows=report['rows'];ref=report['originalReferences']['R'];material=ref['localMaterial'];origin=ref['worldMaterial']
metrics={'originalRMaterialMaximumDriftM':0,'originalRFrameMaximumElementError':0,
 'maximumActualJointStepRad':0,'maximumActualHipVelocityStepM':0,'ordinaryHipMaximumComponentErrorM':0,
 'coupledHipMaximumComponentErrorM':0,'rawTargetActualMatrixMaximumElementError':0,'minimumRawLGapBeforeLandingM':math.inf,
 'minimumActualSoleGapM':math.inf}
prior={s:{n:list(q)for n,q in report['capture']['hinges'][s]['localQuaternions'].items()}for s in ['L','R']}
priorHip=report['capture']['ordinary']['hipCenter'][1];priorDy=None;landing=None
for row in rows:
    tick=row['tick'];assert tick==row['frame']+1 and row['phase']==report['capture']['phase']==0
    assert row['player']==[.3,.098,-72.7] and row['prepares']==1
    p=row['preparation'];assert row['native']==row['nativeReference']==p['nativeOrdinaryForecast']['native']
    f=next(f for f in row['feet']if f['side']=='R');M=f['worldMatrix']
    world=[sum(M[j*4+i]*material[j]for j in range(3))+M[12+i]for i in range(3)]
    metrics['originalRMaterialMaximumDriftM']=max(metrics['originalRMaterialMaximumDriftM'],math.dist(world,origin))
    metrics['originalRFrameMaximumElementError']=max(metrics['originalRFrameMaximumElementError'],max(abs(a-b)for a,b in zip(M,ref['matrix'])))
    assert p['bySide']['R']['actualOwned']
    y=row['actual']['hipCenter'][1];dy=y-priorHip
    if priorDy is not None:metrics['maximumActualHipVelocityStepM']=max(metrics['maximumActualHipVelocityStepM'],abs(dy-priorDy))
    priorHip=y;priorDy=dy
    for side in ['L','R']:
        for name in ['thigh','knee','foot']:
            q=row['hinges'][side]['localQuaternions'][name];old=prior[side][name]
            denominator=math.sqrt(sum(x*x for x in q)*sum(x*x for x in old))
            angle=2*math.acos(min(1,abs(sum(x*y for x,y in zip(q,old)))/denominator))
            metrics['maximumActualJointStepRad']=max(metrics['maximumActualJointStepRad'],angle);assert angle<=.12
            prior[side][name]=q
        foot=p['bySide'][side]
        assert all(foot[key]==0 for key in ['fittedRepairM','reachProjectionM','solveClampM'])
        assert row['rig']['bones']['thigh'+side][-3:]==row['rig']['bones']['knee'+side][-3:]==row['rig']['bones']['foot'+side][-3:]==[1,1,1]
        metrics['rawTargetActualMatrixMaximumElementError']=max(metrics['rawTargetActualMatrixMaximumElementError'],
             max(abs(a-b)for a,b in zip(foot['rawTargetMatrix'],row['actual']['feet'][side]['matrix'])))
        metrics['minimumActualSoleGapM']=min(metrics['minimumActualSoleGapM'],row['gap'][side])
        if p['blend']==1:assert row['legs'][side]['hipAnkleDistance']<=row['legs'][side]['fullBlendGuardLength']
    metrics['ordinaryHipMaximumComponentErrorM']=max(metrics['ordinaryHipMaximumComponentErrorM'],
         max(abs(a-b)for a,b in zip(p['nativeOrdinaryForecast']['hipCenter'],row['ordinary']['hipCenter'])))
    metrics['coupledHipMaximumComponentErrorM']=max(metrics['coupledHipMaximumComponentErrorM'],
         max(abs(a-b)for a,b in zip(p['body']['expectedHipCenter'],row['actual']['hipCenter'])))
    left=p['bySide']['L']
    if not left['terminal']:
        assert not left['actualOwned'] and row['rawGaps']['L']['vertical']>0
        metrics['minimumRawLGapBeforeLandingM']=min(metrics['minimumRawLGapBeforeLandingM'],row['rawGaps']['L']['vertical'])
    else:
        if landing is None:landing=tick
        assert left['actualOwned'] and abs(row['gap']['L'])<1e-8
        assert max(abs(a-b)for a,b in zip(row['actual']['feet']['L']['matrix'],report['capture']['freeGoalMatrix']))<=1e-9
        assert row['actualStoppedFollowups']==tick-landing
    assert row['genuineReadiness']==(landing is not None and tick>=landing+2)
assert landing==21 and next(r['tick']for r in rows if r['genuineReadiness'])==23
assert metrics['originalRMaterialMaximumDriftM']<=1e-9 and metrics['originalRFrameMaximumElementError']<=1e-9
assert metrics['maximumActualHipVelocityStepM']<=.004626292183486113+1e-5
assert report['originalReferences']['L']['initialGap']>0 and ref['initiallySupporting']
summary={'kind':'Independent arithmetic on the sole saved v07 take; no runtime imports/replay',
 'inputSha256':{name:sha((RUN/name).read_bytes())for name in ['stationary-report.json','integrity.json']},
 'exit':0,'rows':42,'violations':0,'nativeHistoriesExactlyEqual':True,'zeroReportedFitReachSolveRepairs':True,
 'originalLeftGapM':report['originalReferences']['L']['initialGap'],'leftLandingTick':21,'firstReadyTick':23,
 'finalActualStoppedFollowups':rows[-1]['actualStoppedFollowups'],'metrics':metrics,
 'scope':'Fixed60Hz stationary Thuan/Minato preparation only; no C2 entry, moving action, handoff, visual or production acceptance'}
(OUT/'independent-saved-review.json').write_text(json.dumps(summary,indent=2)+'\n')
(OUT/'copy-manifest.json').write_text(json.dumps({'kind':'Exact saved-output/source curation; gzip is lossless','copies':copies},indent=2)+'\n')
print(json.dumps({'output':str(OUT),'retainedCopies':len(copies),'files':sum(p.is_file()for p in OUT.rglob('*')),'bytes':sum(p.stat().st_size for p in OUT.rglob('*')if p.is_file()),'metrics':metrics},indent=2))
