#!/usr/bin/env python3
"""ONE bounded external candidate, only after root and peer authorize the exact pinned command."""
import difflib,hashlib,json,pathlib,shutil,subprocess,sys,time
ROOT=pathlib.Path('/workspace/johansson-onsen-clearance')
ENTRY=ROOT/'probe-stationary-to-first-approach-v08.mjs'
GRAPH=ROOT/'first-approach-v08-graph.json'
CORE=ROOT/'first-approach-v08-core-pins.json'
PROVENANCE=ROOT/'first-approach-v08-source-provenance.json'
AUDIT=ROOT/'first-approach-v08-guard-audit.json'
PROTECTED=ROOT/'stationary-preparation-v07-run-01/inputs-before.json'
OUTPUT=ROOT/'first-approach-v08-run-01'
EXPECTED_GRAPH_SHA256='1e9adb5b18d68f16cef3e340b130e4ce91518301476b3c855c52dc076f2d090c'
EXPECTED_CORE_SHA256='bb7aec9b954740cd733a20e92764291d7bb24ba1d7709bb57bc6c0da0f40c41d'
EXPECTED_PROTECTED_SHA256='867cdb5150b2787883f24126ba3f8532177ddf626a8c1683520b6a9aeb0c40ec'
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
    for call in audit['selectedOriginalGuardCalls']:assert call in original.read_text()and call in ENTRY.read_text()
    core=json.loads((ROOT/'first-approach-v08-core-provenance.json').read_text());parts=[]
    for pair in core['pairs']:
        after=ROOT/pair['after'];before=ROOT/pair['before']if pair['before']else None
        assert sha(after)==pair['afterSha256']
        if before:assert sha(before)==pair['beforeSha256']
        parts.extend(difflib.unified_diff(before.read_text().splitlines(True)if before else[],after.read_text().splitlines(True),fromfile=pair['before']or'/dev/null',tofile=pair['after']))
    assert ''.join(parts)==(ROOT/'first-approach-v08-core.patch').read_text()
    checkpoints=[]
    for record in core['preservedCheckpoints']:
        folder=pathlib.Path(record['directory']);pins=folder/'pins.json';assert sha(pins)==record['pinsSha256']
        checkpoints.append(str(pins))
        for name,digest in json.loads(pins.read_text()).items():assert sha(folder/name)==digest;checkpoints.append(str(folder/name))
    return checkpoints

def main():
    expected,protected_count=source_inputs();checkpoints=verify_source()
    extra=['first-approach-v08-graph.json','first-approach-v08-core-pins.json','first-approach-v08-final-pins.json','first-approach-v08-source-provenance.json','first-approach-v08-guard-audit.json','first-approach-v08-static-import-coverage.json','FIRST-APPROACH-V08-PROTOCOL.md','freeze-first-approach-v08.py','run-first-approach-v08.py','stationary-preparation-v07-run-01/inputs-before.json','stationary-preparation-v07-run-01/integrity.json','stationary-preparation-v07-run-01/stationary-report.json','stationary-preparation-v07-run-01/stationary-preparation.log','physical-shore-v05b-run-01/integrity.json','physical-shore-v05b-run-01/physical-prefix.log']
    paths=set(expected)|set(checkpoints)|{str(ROOT/name)for name in extra};before={path:sha(path)for path in sorted(paths)};OUTPUT.mkdir(exist_ok=False)
    for original in before:
        target=OUTPUT/'inputs'/pathlib.Path(original).relative_to('/workspace');target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(original,target)
    (OUTPUT/'inputs-before.json').write_text(json.dumps(before,indent=2)+'\n')
    started=time.time();code=3;execution_error=None
    print(json.dumps({'started':'ONE cold preparation and retained first shore approach v08','inputCount':len(before),'protectedDeclaredInputs':protected_count,'output':str(OUTPUT)}),flush=True)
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
        integrity={'kind':'ONE bounded owned-preparation/first-shore-approach only','nodeExitCode':code,'executionError':execution_error,'elapsedSeconds':time.time()-started,'inputCount':len(before),'protectedDeclaredInputs':protected_count,'changed':changed,'originalFunctionsGuardsAndProtectedSourcesStable':stable,'before':before,'after':after,'wholeFerryAcceptance':False}
        (OUTPUT/'integrity.json').write_text(json.dumps(integrity,indent=2)+'\n')
    raw=(OUTPUT/'first-approach.log').read_text();found=False
    for line in raw.splitlines():
        if line.startswith('{"kind":"Cold actual preparation to whole first L/R shore approach v08 candidate'):
            report=json.loads(line);(OUTPUT/'first-approach-report.json').write_text(json.dumps(report,indent=2)+'\n');first=report.get('firstFailure')
            print(json.dumps({'accepted':report.get('accepted'),'framesRecorded':report.get('framesRecorded'),'expectedFrames':report.get('expectedFrames'),'violations':len(report.get('violations',[])),'firstFailure':{k:v for k,v in first.items()if k!='snapshot'}if first else None,'finalReadiness':report.get('finalReadiness'),'wholeFerryDone':report.get('wholeFerryDone')}),flush=True);found=True
    print(json.dumps({k:v for k,v in integrity.items()if k not in['before','after']}),flush=True)
    if not found:print(raw[-6000:],flush=True)
    return code if code else(2 if changed or not stable or not found else 0)

if __name__=='__main__':sys.exit(main())
