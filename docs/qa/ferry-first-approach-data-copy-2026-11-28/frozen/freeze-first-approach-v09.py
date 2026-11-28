"""Source/hash preparation only; no JavaScript imports or physical evaluation."""
from pathlib import Path
import hashlib,json,re,difflib
ROOT=Path('/workspace/johansson-onsen-clearance');ENTRY=ROOT/'probe-stationary-to-first-approach-v09b.mjs'
sha=lambda path:hashlib.sha256(Path(path).read_bytes()).hexdigest()
def write(name,value):
    path=ROOT/name;assert not path.exists(),'Do not overwrite frozen candidate';path.write_text(json.dumps(value,indent=2)+'\n')

def main():
    pairs=[('surface-native-first-approach-v08-runtime.mjs', 'surface-native-first-approach-v09-runtime.mjs'), ('actors-first-approach-v08-runtime.mjs', 'actors-first-approach-v09-runtime.mjs'), ('surface-first-approach-clock-v08-runtime.mjs', 'surface-first-approach-clock-v09-runtime.mjs'), ('animate-first-approach-v08-runtime.mjs', 'animate-first-approach-v09-runtime.mjs'), ('surface-foot-material-first-approach-v08-runtime.mjs', 'surface-foot-material-first-approach-v09-runtime.mjs'), ('surface-first-approach-v08-runtime.mjs', 'surface-first-approach-v09-runtime.mjs'), ('ferry-player-first-approach-v08-runtime.mjs', 'ferry-player-first-approach-v09-runtime.mjs'), ('surface-preparation-transfer-v08-runtime.mjs', 'surface-preparation-transfer-v09-runtime.mjs'), (None, 'surface-first-approach-body-v09-runtime.mjs')]
    reviewedCore=json.loads((ROOT/'first-approach-v09-core-checkpoint-02/pins.json').read_text())
    parts=[];records=[]
    for before,after in pairs:
        old=ROOT/before if before else None;current=ROOT/after
        assert sha(current)==reviewedCore[after],'Reviewed core02 live source differs'
        parts.extend(difflib.unified_diff(old.read_text().splitlines(True)if old else[],current.read_text().splitlines(True),fromfile=before or'/dev/null',tofile=after))
        records.append({'before':before,'beforeSha256':sha(old)if old else None,'after':after,'afterSha256':sha(current)})
    patch=ROOT/'first-approach-v09-core.patch';assert not patch.exists();patch.write_text(''.join(parts))
    checkpoint_records=[]
    for name,pin in [('first-approach-v08-core-checkpoint-01', '749cf3a480fb0d0ffbe98fa88f924df16306382976aea03153322f72f7bb09e3'), ('first-approach-v08-core-checkpoint-02', 'aa919f7e4b2f6237e92da5ba61879a1ca529eeef049b34ad0bc63f08795a65cf'), ('first-approach-v09-core-checkpoint-01', 'c9d9b4575fa52d970c9f10fc4a98f3b1ef21ddfce6d2f3fed5eac5ce30cacff8'), ('first-approach-v09-core-checkpoint-02', 'c47f22f51f62aa5fe3c9430949aa95a87c4bde8735cc76bca4cdf2e6d7207c2c')]:
        folder=ROOT/name;assert sha(folder/'pins.json')==pin
        for file,digest in json.loads((folder/'pins.json').read_text()).items():assert sha(folder/file)==digest
        checkpoint_records.append({'directory':str(folder),'pinsSha256':pin})
    harnessFolder=ROOT/'first-approach-v09-harness-checkpoint-01';harnessPins=harnessFolder/'checkpoint-pins.json';assert sha(harnessPins)=='a4c916703d7f735dc976e86b0a00a70328ddd5fc33c3bd66dae1792376403dd1'
    for name,digest in json.loads(harnessPins.read_text()).items():assert sha(harnessFolder/name)==digest
    checkpoint_records.append({'directory':str(harnessFolder),'pinsFilename':'checkpoint-pins.json','pinsSha256':sha(harnessPins)})
    write('first-approach-v09-core-provenance.json',{'scope':'Source prepared only; no model import/forecast/trial','pairs':records,'preservedCheckpoints':checkpoint_records})
    names=[after for _,after in pairs]+['first-approach-v09-core.patch','first-approach-v09-core-provenance.json'];write('first-approach-v09-core-pins.json',{name:sha(ROOT/name)for name in names})
    protected=json.loads((ROOT/'first-approach-v08-run-01/inputs-before.json').read_text())
    for name,digest in protected.items():assert sha(name)==digest,name
    old=json.loads((ROOT/'stationary-baseline-v06-source-provenance.json').read_text());original=Path(old['sourceFunctionsCopiedVerbatimFrom']);prefix=original.read_text()[:old['sourcePrefixCharacters']]
    assert hashlib.sha256(prefix.encode()).hexdigest()==old['sourcePrefixSha256']and ENTRY.read_text().startswith(prefix)
    audit=json.loads((ROOT/'stationary-baseline-v06-guard-audit.json').read_text())
    for call in audit['selectedOriginalGuardCalls']:assert ENTRY.read_text().count(call)==2 and call in original.read_text()
    write('first-approach-v09-source-provenance.json',{**old,'entry':str(ENTRY),'entrySha256':sha(ENTRY),'scope':'New bounded first-approach conformance; no whole-prefix/gangway acceptance'})
    write('first-approach-v09-guard-audit.json',{**audit,'entrySha256':sha(ENTRY),'selectedOriginalGuardCallCounts':{call:ENTRY.read_text().count(call)for call in audit['selectedOriginalGuardCalls']},'scope':'10 selected original guards unchanged and applied across real prep/moving; not all original full-ferry assertions','additionalReadinessConditions':['actual42-row prep and atomic installation','single fixed e/A/B pre-min body action; full raw/native/body horizon audit; solved rows stop at first full-guard failure','independent actual staticframes and native/body/localQ/knee conformance','both complete first flights, zero raw repairs, actual contact lineage','actual-history R launch and actual-terminal stopped-tail admission','real retained queue plus42 actual stopped rows; whole ferry donefalse']})
    base=json.loads((ROOT/'first-approach-v08-graph.json').read_text());paths=set(base['sha256']);todo=[ENTRY];seen=set();unresolved=[];queries=[]
    pattern=re.compile(r'''\b(?:import|export)\s+(?:[^'";]+?\s+from\s*)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]''')
    while todo:
        path=todo.pop().resolve()
        if path in seen:continue
        seen.add(path);paths.add(str(path))
        for match in pattern.finditer(path.read_text()):
            raw=match.group(1)or match.group(2)
            if raw.startswith('node:'):continue
            clean=raw.split('?',1)[0].split('#',1)[0]
            if clean.startswith('/'):dependency=Path(clean).resolve()
            elif clean.startswith('.'):dependency=(path.parent/clean).resolve()
            else:unresolved.append({'from':str(path),'specifier':raw});continue
            if not dependency.exists():unresolved.append({'from':str(path),'specifier':raw,'missing':str(dependency)});continue
            paths.add(str(dependency))
            if '?'in raw or'#'in raw:queries.append({'from':str(path),'specifier':raw,'physical':str(dependency)})
            if dependency.suffix in['.js','.mjs']:todo.append(dependency)
    assert not unresolved,unresolved
    for path,digest in base['sha256'].items():assert sha(path)==digest,path
    write('first-approach-v09-static-import-coverage.json',{'entry':str(ENTRY),'conservativeRegexStaticModules':len(seen),'unresolved':unresolved,'queryImports':queries,'graphPhysicalInputs':len(paths),'literalDynamicTargets':'V08 superset retained and literal import() recursively traversed'})
    write('first-approach-v09-graph.json',{'entry':str(ENTRY),'fileCount':len(paths),'note':'Immutable V08 superset plus query/hash-stripped V09 physical closure','sha256':{path:sha(path)for path in sorted(paths)}})
    runner=ROOT/'run-first-approach-v09.py';text=runner.read_text()
    for token,name in [('EXPECTED_GRAPH_SHA256','first-approach-v09-graph.json'),('EXPECTED_CORE_SHA256','first-approach-v09-core-pins.json'),('EXPECTED_PROTECTED_SHA256','first-approach-v08-run-01/inputs-before.json')]:
        needle=token+"='TO_BE_PINNED'";assert needle in text;text=text.replace(needle,token+"='"+sha(ROOT/name)+"'")
    runner.write_text(text)
    names=['probe-stationary-to-first-approach-v09b.mjs','run-first-approach-v09.py','first-approach-v09-graph.json','first-approach-v09-core-pins.json','first-approach-v09-guard-audit.json','first-approach-v09-source-provenance.json','first-approach-v09-static-import-coverage.json','FIRST-APPROACH-V09-PROTOCOL.md','freeze-first-approach-v09.py','first-approach-v09-harness.patch','first-approach-v09-harness-provenance.json','first-approach-v09-harness-pins.json','probe-stationary-to-first-approach-v09a.mjs','first-approach-v09a-harness.patch','first-approach-v09a-harness-provenance.json','first-approach-v09a-harness-pins.json','first-approach-v09b-harness.patch','first-approach-v09b-harness-provenance.json','first-approach-v09b-harness-pins.json']
    pins={name:sha(ROOT/name)for name in names};write('first-approach-v09-final-pins.json',pins)
    print(json.dumps({'sourceHashPreparationOnly':True,'graphCount':len(paths),'reachableStaticModules':len(seen),'protectedV08DeclaredInputs':len(protected),'pins':pins},indent=2))

if __name__=='__main__':main()
