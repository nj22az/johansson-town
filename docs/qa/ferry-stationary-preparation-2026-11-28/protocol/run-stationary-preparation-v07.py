#!/usr/bin/env python3
"""ONE new bounded stationary preparation proof, ONLY after root/peer execution authorization."""
import difflib,hashlib,json,pathlib,shutil,subprocess,sys,time

ROOT=pathlib.Path('/workspace/johansson-onsen-clearance')
ENTRY=ROOT/'probe-stationary-contact-preparation-v07.mjs'
GRAPH=ROOT/'stationary-preparation-v07-graph.json'
CORE=ROOT/'stationary-preparation-v07-core-pins.json'
PROVENANCE=ROOT/'stationary-preparation-v07-source-provenance.json'
AUDIT=ROOT/'stationary-preparation-v07-guard-audit.json'
OUTPUT=ROOT/'stationary-preparation-v07-run-01'
EXPECTED_GRAPH_SHA256='598e22aaa09a72ffe2df5cd943f58936236a11f584e51ac6c06dec8a038c7496'
EXPECTED_CORE_PINS_SHA256='867e9bfa01a0c0bbee1d2b77d4ba04a78c5dec682b6fa5628726c72009049a72'
EXPECTED_PROTECTED_SHA256='40272a22ff1e9f863db42f011bffe768cd7b26264b173c5cfef03190b2325c81'
PROTECTED=ROOT/'stationary-baseline-v06-run-01/inputs-before.json'
sha=lambda path:hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()

def source_inputs():
    assert sha(GRAPH)==EXPECTED_GRAPH_SHA256 and sha(CORE)==EXPECTED_CORE_PINS_SHA256
    graph=json.loads(GRAPH.read_text());assert graph['entry']==str(ENTRY)and graph['fileCount']==len(graph['sha256'])
    assert sha(PROTECTED)==EXPECTED_PROTECTED_SHA256,'Original v06 declared-input receipt changed'
    expected=dict(graph['sha256']);protected=json.loads(PROTECTED.read_text())
    for path,digest in protected.items():assert path not in expected or expected[path]==digest,'Protected source differs';expected[path]=digest
    core=json.loads(CORE.read_text())
    for name,digest in core.items():assert str(ROOT/name)not in expected or expected[str(ROOT/name)]==digest;expected[str(ROOT/name)]=digest
    for path,digest in expected.items():assert sha(path)==digest,path
    return expected,len(protected)

def verify_source():
    meta=json.loads(PROVENANCE.read_text());original=pathlib.Path(meta['sourceFunctionsCopiedVerbatimFrom']);prefix=original.read_text()[:meta['sourcePrefixCharacters']]
    assert hashlib.sha256(prefix.encode()).hexdigest()==meta['sourcePrefixSha256']and ENTRY.read_text().startswith(prefix)and sha(ENTRY)==meta['entrySha256']
    audit=json.loads(AUDIT.read_text());assert sha(original)==audit['originalDriverSha256']and audit['entrySha256']==sha(ENTRY)and audit['missingOrChanged']==[]and len(audit['selectedOriginalGuardCalls'])==10
    for call in audit['selectedOriginalGuardCalls']:assert call in original.read_text()and call in ENTRY.read_text()
    provenance=json.loads((ROOT/'stationary-preparation-v07-core-provenance.json').read_text());parts=[]
    for pair in provenance['pairs']:
        after=ROOT/pair['after'];assert sha(after)==pair['afterSha256'];before=ROOT/pair['before']if pair['before']else None
        if before:assert sha(before)==pair['beforeSha256']
        parts.extend(difflib.unified_diff(before.read_text().splitlines(True)if before else[],after.read_text().splitlines(True),fromfile=pair['before']or'/dev/null',tofile=pair['after']))
    assert ''.join(parts)==(ROOT/'stationary-preparation-v07-core.patch').read_text(),'Exact core source diff changed'
    amendment=provenance['appliedDiagnosticAmendment'];archive=pathlib.Path(amendment['originalCoreArchive']);archive_pins=archive/'stationary-preparation-v07-core-pins.json'
    assert sha(archive_pins)==amendment['originalCorePinsSha256']
    for name,digest in json.loads(archive_pins.read_text()).items():assert sha(archive/name)==digest,'Original seven-file source archive changed'
    original_helper=archive/'surface-preparation-transfer-v07-runtime.mjs';new_helper=ROOT/'surface-preparation-transfer-v07-runtime.mjs';patch=ROOT/amendment['patch']
    assert sha(original_helper)==amendment['originalHelperSha256']and sha(new_helper)==amendment['newHelperSha256']and sha(patch)==amendment['sha256']
    exact=''.join(difflib.unified_diff(original_helper.read_text().splitlines(True),new_helper.read_text().splitlines(True),fromfile=original_helper.name,tofile=new_helper.name))
    assert exact==patch.read_text(),'Only approved passive stored-row amendment may differ from preserved source'

def main():
    expected,protected_count=source_inputs();verify_source()
    extra=['stationary-preparation-v07-graph.json','stationary-preparation-v07-core-pins.json','stationary-preparation-v07-final-pins.json','stationary-preparation-v07-source-provenance.json','stationary-preparation-v07-guard-audit.json','stationary-preparation-v07-static-import-coverage.json','STATIONARY-PREPARATION-V07-PROTOCOL.md','freeze-stationary-preparation-v07.py','run-stationary-preparation-v07.py','stationary-baseline-v06-run-01/inputs-before.json','stationary-baseline-v06-run-01/integrity.json','stationary-baseline-v06-run-01/stationary-report.json','stationary-baseline-v06-run-01/stationary-baseline.log']
    archive=ROOT/'stationary-preparation-v07-core-before-getter';archive_names=list(json.loads((archive/'stationary-preparation-v07-core-pins.json').read_text()))+['stationary-preparation-v07-core-pins.json']
    paths=set(expected)|{str(ROOT/name)for name in extra}|{str(archive/name)for name in archive_names}|{str(ROOT/'stationary-preparation-v07-stored-diagnostic.patch')};before={path:sha(path)for path in sorted(paths)};OUTPUT.mkdir(exist_ok=False)
    for original in before:
        target=OUTPUT/'inputs'/pathlib.Path(original).relative_to('/workspace');target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(original,target)
    (OUTPUT/'inputs-before.json').write_text(json.dumps(before,indent=2)+'\n')
    started=time.time();code=3;error=None
    print(json.dumps({'started':'ONE stationary actual-support preparation v07 only','inputCount':len(before),'protectedDeclaredInputs':protected_count,'output':str(OUTPUT)}),flush=True)
    try:
        with(OUTPUT/'stationary-preparation.log').open('w')as output:code=subprocess.run(['node',str(ENTRY)],cwd=ROOT,stdout=output,stderr=subprocess.STDOUT).returncode
    except Exception as failure:error=str(failure)
    finally:
        after={}
        for path in before:
            try:after[path]=sha(path)
            except OSError:after[path]=None
        changed=[path for path in before if before[path]!=after[path]];source_stable=True
        try:source_inputs();verify_source()
        except Exception:source_stable=False
        integrity={'kind':'ONE stationary preparation v07 proof only','nodeExitCode':code,'executionError':error,'elapsedSeconds':time.time()-started,'inputCount':len(before),'protectedDeclaredInputs':protected_count,'changed':changed,'originalFunctionsGuardsAndProtectedSourcesStable':source_stable,'before':before,'after':after,'movingActions':0}
        (OUTPUT/'integrity.json').write_text(json.dumps(integrity,indent=2)+'\n')
    raw=(OUTPUT/'stationary-preparation.log').read_text();found=False
    for line in raw.splitlines():
        if line.startswith('{"kind":"Stationary actual-support preparation v07 conformance candidate'):
            report=json.loads(line);(OUTPUT/'stationary-report.json').write_text(json.dumps(report,indent=2)+'\n');first=report.get('firstFailure')
            print(json.dumps({'accepted':report.get('accepted'),'framesRecorded':report.get('framesRecorded'),'violations':len(report.get('violations',[])),'firstFailure':{k:v for k,v in first.items()if k!='snapshot'}if first else None,'finalReadiness':report.get('finalReadiness')}),flush=True);found=True
    print(json.dumps({k:v for k,v in integrity.items()if k not in['before','after']}),flush=True)
    if not found:print(raw[-6000:],flush=True)
    return code if code else(2 if changed or not source_stable or not found else 0)

if __name__=='__main__':sys.exit(main())
