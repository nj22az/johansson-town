#!/usr/bin/env python3
"""ONE bounded external candidate, only after root and peer authorize the exact pinned command."""
import difflib,hashlib,json,pathlib,shutil,subprocess,sys,time
ROOT=pathlib.Path('/workspace/johansson-onsen-clearance')
ENTRY=ROOT/'probe-stationary-to-first-approach-v09b.mjs'
GRAPH=ROOT/'first-approach-v09-graph.json'
CORE=ROOT/'first-approach-v09-core-pins.json'
PROVENANCE=ROOT/'first-approach-v09-source-provenance.json'
AUDIT=ROOT/'first-approach-v09-guard-audit.json'
PROTECTED=ROOT/'first-approach-v08-run-01/inputs-before.json'
OUTPUT=ROOT/'first-approach-v09-run-01'
EXPECTED_GRAPH_SHA256='9b5e84d8bf3097cfad6408c5ae8d04a60fb47ea17b896c3892b858e1bae6e754'
EXPECTED_CORE_SHA256='341106bf38f6fe508ab9d565156e7f6a5c1fef8324182de959df937f166a16a0'
EXPECTED_PROTECTED_SHA256='6fa5384b51ac033d78f1ebb739fe865a1dfa5b41523fa572c35ec986b17031e7'
sha=lambda path:hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()

def source_inputs():
    assert sha(GRAPH)==EXPECTED_GRAPH_SHA256 and sha(CORE)==EXPECTED_CORE_SHA256
    assert sha(PROTECTED)==EXPECTED_PROTECTED_SHA256
    graph=json.loads(GRAPH.read_text());assert graph['entry']==str(ENTRY)and graph['fileCount']==len(graph['sha256'])
    expected=dict(graph['sha256']);protected=json.loads(PROTECTED.read_text())
    for path,digest in protected.items():
        assert path not in expected or expected[path]==digest,'Protected source differs'
        expected[path]=digest
    for name,digest in json.loads(CORE.read_text()).items():
        path=str(ROOT/name);assert path not in expected or expected[path]==digest;expected[path]=digest
    for path,digest in expected.items():assert sha(path)==digest,path
    return expected,len(protected)

def verify_source():
    meta=json.loads(PROVENANCE.read_text());original=pathlib.Path(meta['sourceFunctionsCopiedVerbatimFrom']);prefix=original.read_text()[:meta['sourcePrefixCharacters']]
    assert hashlib.sha256(prefix.encode()).hexdigest()==meta['sourcePrefixSha256']and ENTRY.read_text().startswith(prefix)and sha(ENTRY)==meta['entrySha256']
    audit=json.loads(AUDIT.read_text());assert sha(original)==audit['originalDriverSha256']and sha(ENTRY)==audit['entrySha256']and audit['missingOrChanged']==[]and len(audit['selectedOriginalGuardCalls'])==10
    for call in audit['selectedOriginalGuardCalls']:assert call in original.read_text()and ENTRY.read_text().count(call)==2 and audit['selectedOriginalGuardCallCounts'][call]==2
    core=json.loads((ROOT/'first-approach-v09-core-provenance.json').read_text());parts=[]
    reviewed=json.loads((ROOT/'first-approach-v09-core-checkpoint-02/pins.json').read_text())
    for pair in core['pairs']:
        after=ROOT/pair['after'];before=ROOT/pair['before']if pair['before']else None
        assert sha(after)==pair['afterSha256']==reviewed[pair['after']]
        if before:assert sha(before)==pair['beforeSha256']
        parts.extend(difflib.unified_diff(before.read_text().splitlines(True)if before else[],after.read_text().splitlines(True),fromfile=pair['before']or'/dev/null',tofile=pair['after']))
    assert ''.join(parts)==(ROOT/'first-approach-v09-core.patch').read_text()
    harness=json.loads((ROOT/'first-approach-v09b-harness-provenance.json').read_text())
    for pathKey,hashKey in [('baseline','baselineSHA256'),('preservedV09a','preservedV09aSHA256'),('candidate','candidateSHA256'),('patch','patchSHA256')]:assert sha(harness[pathKey])==harness[hashKey]
    assert pathlib.Path(harness['candidate'])==ENTRY
    oldHarness=pathlib.Path(harness['baseline']);harnessDiff=''.join(difflib.unified_diff(oldHarness.read_text().splitlines(True),ENTRY.read_text().splitlines(True),fromfile=str(oldHarness),tofile=str(ENTRY)))
    assert harnessDiff==pathlib.Path(harness['patch']).read_text()
    checkpoints=[]
    for record in core['preservedCheckpoints']:
        folder=pathlib.Path(record['directory']);pins=folder/record.get('pinsFilename','pins.json');assert sha(pins)==record['pinsSha256']
        checkpoints.append(str(pins))
        for name,digest in json.loads(pins.read_text()).items():assert sha(folder/name)==digest;checkpoints.append(str(folder/name))
    return checkpoints

def main():
    expected,protected_count=source_inputs();checkpoints=verify_source()
    extra=['first-approach-v09-graph.json','first-approach-v09-core-pins.json','first-approach-v09-final-pins.json','first-approach-v09-source-provenance.json','first-approach-v09-guard-audit.json','first-approach-v09-static-import-coverage.json','FIRST-APPROACH-V09-PROTOCOL.md','freeze-first-approach-v09.py','run-first-approach-v09.py','stationary-preparation-v07-run-01/inputs-before.json','stationary-preparation-v07-run-01/integrity.json','stationary-preparation-v07-run-01/stationary-report.json','stationary-preparation-v07-run-01/stationary-preparation.log','physical-shore-v05b-run-01/integrity.json','physical-shore-v05b-run-01/physical-prefix.log','first-approach-v08-run-01/inputs-before.json','first-approach-v08-run-01/integrity.json','first-approach-v08-run-01/first-approach-report.json','first-approach-v08-run-01/first-approach.log','root-v08-tool-result.json','FIRST-APPROACH-V08-SAVED-RESULT.md','first-approach-v08-saved-audit.json','FIRST-APPROACH-V08-BODY-ACTION-PROPOSAL-V01.md','FIRST-APPROACH-V08-BODY-JET-ADDENDUM-V01.md','FIRST-APPROACH-V08-BODY-CONSTRAINT-ADDENDUM-V02.md','first-approach-v09-harness.patch','first-approach-v09-harness-provenance.json','first-approach-v09-harness-pins.json','probe-stationary-to-first-approach-v09a.mjs','first-approach-v09a-harness.patch','first-approach-v09a-harness-provenance.json','first-approach-v09a-harness-pins.json','first-approach-v09b-harness.patch','first-approach-v09b-harness-provenance.json','first-approach-v09b-harness-pins.json']
    paths=set(expected)|set(checkpoints)|{str(ROOT/name)for name in extra};before={path:sha(path)for path in sorted(paths)};OUTPUT.mkdir(exist_ok=False)
    for original in before:
        target=OUTPUT/'inputs'/pathlib.Path(original).relative_to('/workspace');target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(original,target)
    (OUTPUT/'inputs-before.json').write_text(json.dumps(before,indent=2)+'\n')
    started=time.time();code=3;execution_error=None
    print(json.dumps({'started':'ONE cold preparation and retained first shore approach v09','inputCount':len(before),'protectedDeclaredInputs':protected_count,'output':str(OUTPUT)}),flush=True)
    try:
        with(OUTPUT/'first-approach.log').open('w')as output:code=subprocess.run(['node',str(ENTRY)],cwd=ROOT,stdout=output,stderr=subprocess.STDOUT).returncode
    except Exception as error:execution_error=str(error)
    finally:
        after={}
        for path in before:
            try:after[path]=sha(path)
            except OSError:after[path]=None
        changed=[path for path in before if before[path]!=after[path]];stable=True
        try:source_inputs();verify_source()
        except Exception:stable=False
        integrity={'kind':'ONE bounded cold prep/whole-body first-approach preflight; movement only if fully admitted','nodeExitCode':code,'executionError':execution_error,'elapsedSeconds':time.time()-started,'inputCount':len(before),'protectedDeclaredInputs':protected_count,'changed':changed,'originalFunctionsGuardsAndProtectedSourcesStable':stable,'before':before,'after':after,'wholeFerryAcceptance':False}
        (OUTPUT/'integrity.json').write_text(json.dumps(integrity,indent=2)+'\n')
    raw=(OUTPUT/'first-approach.log').read_text();found=False
    for line in raw.splitlines():
        if line.startswith('{"kind":"Cold actual preparation to fixed-body whole first L/R shore approach v09 candidate'):
            report=json.loads(line);(OUTPUT/'first-approach-report.json').write_text(json.dumps(report,indent=2)+'\n');first=report.get('firstFailure')
            print(json.dumps({'accepted':report.get('accepted'),'framesRecorded':report.get('framesRecorded'),'expectedFrames':report.get('expectedFrames'),'violations':len(report.get('violations',[])),'firstFailure':{k:v for k,v in first.items()if k!='snapshot'}if first else None,'finalReadiness':report.get('finalReadiness'),'wholeFerryDone':report.get('wholeFerryDone')}),flush=True);found=True
    print(json.dumps({k:v for k,v in integrity.items()if k not in['before','after']}),flush=True)
    if not found:print(raw[-6000:],flush=True)
    return code if code else(2 if changed or not stable or not found else 0)

if __name__=='__main__':sys.exit(main())
