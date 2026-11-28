#!/usr/bin/env python3
"""ONE bounded unchanged-core stationary diagnostic; no moving variant or retry."""
import hashlib
import json
import pathlib
import shutil
import subprocess
import sys
import time
ROOT=pathlib.Path('/workspace/johansson-onsen-clearance')
GRAPH=ROOT/'stationary-baseline-v06-graph.json'
ENTRY=ROOT/'probe-stationary-contact-baseline-v06.mjs'
PROVENANCE=ROOT/'stationary-baseline-v06-source-provenance.json'
AUDIT=ROOT/'stationary-baseline-v06-guard-audit.json'
OUTPUT=ROOT/'stationary-baseline-v06-run-01'
EXPECTED_GRAPH_SHA256='68eb56468fcea9038b8503498717afab32a59a5e4c355d366fa428fe9c1418cc'
PROTECTED={'fixed-stance-v05b-a03-run-01/inputs-before.json': '0fafffad517042242606285bddcc66578825055482acfe6ba56ae75ab392817e', 'physical-shore-v05b-run-01/inputs-before.json': '6fec700cc5840a359513e3ec46dad181e463d6ca06e27e08def0f8b755532f21'}

def sha(path):return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()
def verify_source():
    meta=json.loads(PROVENANCE.read_text());source=pathlib.Path(meta['sourceFunctionsCopiedVerbatimFrom']);prefix=source.read_text().split('import {createGangwayWalker as actualTransfer',1)[0]
    assert len(prefix)==meta['sourcePrefixCharacters'] and hashlib.sha256(prefix.encode()).hexdigest()==meta['sourcePrefixSha256']
    assert ENTRY.read_text().startswith(prefix)and sha(ENTRY)==meta['entrySha256'],'Original actual oracle/rig functions changed'
    audit=json.loads(AUDIT.read_text());assert sha(source)==audit['originalDriverSha256']and sha(ENTRY)==audit['entrySha256']and audit['missingOrChanged']==[]
    assert len(audit['selectedOriginalGuardCalls'])==10
    for call in audit['selectedOriginalGuardCalls']:assert call in source.read_text()and call in ENTRY.read_text(),'Original selected guard formula changed'

def protected_inputs():
    expected={}
    for name,pin in PROTECTED.items():
        path=ROOT/name;assert sha(path)==pin,'Protected receipt changed'
        for source,digest in json.loads(path.read_text()).items():
            assert source not in expected or expected[source]==digest,'Protected source receipts disagree'
            expected[source]=digest
    assert {p:sha(p)for p in expected}==expected,'An approved/failed protected input changed; do not launch'
    return expected

def main():
    assert len(PROTECTED)==2 and sha(GRAPH)==EXPECTED_GRAPH_SHA256
    graph=json.loads(GRAPH.read_text());assert graph['entry']==str(ENTRY)and graph['fileCount']==244
    assert {p:sha(p)for p in graph['sha256']}==graph['sha256'],'New diagnostic dependency changed'
    old=protected_inputs();verify_source()
    inputs=set(graph['sha256'])|set(old)|{str(ROOT/name)for name in PROTECTED}|{str(GRAPH),str(PROVENANCE),str(AUDIT),str(ROOT/'STATIONARY-BASELINE-V06-PROTOCOL.md'),str(ROOT/'stationary-baseline-v06-static-import-coverage.json'),str(ROOT/'prepare-stationary-baseline-v06.py'),str(ROOT/'freeze-stationary-baseline-v06.py'),str(pathlib.Path(__file__).resolve())}
    before={p:sha(p)for p in sorted(inputs)};OUTPUT.mkdir(exist_ok=False)
    for original in before:
        target=OUTPUT/'inputs'/pathlib.Path(original).relative_to('/workspace');target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(original,target)
    (OUTPUT/'inputs-before.json').write_text(json.dumps(before,indent=2)+'\n')
    started=time.time();code=3;error=None
    print(json.dumps({'started':'ONE bounded stationary unchanged05b baseline','inputCount':len(before),'protectedDeclaredInputs':len(old),'output':str(OUTPUT)}),flush=True)
    try:
        with(OUTPUT/'stationary-baseline.log').open('w')as output:code=subprocess.run(['node',str(ENTRY)],cwd=ROOT,stdout=output,stderr=subprocess.STDOUT).returncode
    except Exception as failure:error=str(failure)
    finally:
        after={}
        for p in before:
            try:after[p]=sha(p)
            except OSError:after[p]=None
        changed=[p for p in before if before[p]!=after[p]];source_stable=True
        try:verify_source();protected_inputs()
        except Exception:source_stable=False
        integrity={'kind':'ONE bounded stationary unchanged05b baseline only','nodeExitCode':code,'executionError':error,'elapsedSeconds':time.time()-started,'inputCount':len(before),'protectedDeclaredInputs':len(old),'changed':changed,'originalFunctionsGuardsAndProtectedSourcesStable':source_stable,'before':before,'after':after,'movingActions':0}
        (OUTPUT/'integrity.json').write_text(json.dumps(integrity,indent=2)+'\n')
    raw=(OUTPUT/'stationary-baseline.log').read_text();found=False
    for line in raw.splitlines():
        if line.startswith('{"kind":"Stationary unchanged05b preparation baseline only'):
            result=json.loads(line);(OUTPUT/'stationary-report.json').write_text(json.dumps(result,indent=2)+'\n');first=result.get('firstFailure')
            print(json.dumps({'accepted':result.get('accepted'),'framesRecorded':result.get('framesRecorded'),'violations':len(result.get('violations',[])),'firstFailure':{k:v for k,v in first.items()if k!='snapshot'}if first else None,'finalReadiness':result.get('finalReadiness')}),flush=True);found=True
    print(json.dumps({k:v for k,v in integrity.items()if k not in['before','after']}),flush=True)
    if not found:print(raw[-6000:],flush=True)
    return code if code else(2 if changed or not source_stable else 0)

if __name__=='__main__':sys.exit(main())
