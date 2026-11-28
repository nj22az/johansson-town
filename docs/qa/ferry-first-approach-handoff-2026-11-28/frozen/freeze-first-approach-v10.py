"""Source/hash preparation only; no JavaScript imports or physical evaluation."""
from pathlib import Path
import hashlib,json,re,difflib
ROOT=Path('/workspace/johansson-onsen-clearance');ENTRY=ROOT/'probe-stationary-to-first-approach-v10.mjs'
sha=lambda path:hashlib.sha256(Path(path).read_bytes()).hexdigest()
def write(name,value):
    path=ROOT/name;assert not path.exists(),'Do not overwrite frozen candidate';path.write_text(json.dumps(value,indent=2)+'\n')

def main():
    pairs=[('surface-first-approach-v09-runtime.mjs', 'surface-first-approach-v10-runtime.mjs'), ('surface-preparation-transfer-v09-runtime.mjs', 'surface-preparation-transfer-v10-runtime.mjs'), ('surface-foot-material-first-approach-v09-runtime.mjs', 'surface-foot-material-first-approach-v10-runtime.mjs'), ('animate-first-approach-v09-runtime.mjs', 'animate-first-approach-v10-runtime.mjs'), ('actors-first-approach-v09-runtime.mjs', 'actors-first-approach-v10-runtime.mjs'), (None, 'surface-native-plain-copy-v10-runtime.mjs')]
    reviewedCore=json.loads((ROOT/'native-plain-copy-v10-core-checkpoint-01/pins.json').read_text())
    parts=[];records=[]
    for before,after in pairs:
        old=ROOT/before if before else None;current=ROOT/after
        assert sha(current)==reviewedCore[after],'Reviewed core02 live source differs'
        parts.extend(difflib.unified_diff(old.read_text().splitlines(True)if old else[],current.read_text().splitlines(True),fromfile=before or'/dev/null',tofile=after))
        records.append({'before':before,'beforeSha256':sha(old)if old else None,'after':after,'afterSha256':sha(current)})
    patch=ROOT/'first-approach-v10-core.patch';assert not patch.exists();patch.write_text(''.join(parts))
    checkpoint_records=json.loads((ROOT/'first-approach-v09-core-provenance.json').read_text())['preservedCheckpoints']+[{'directory':str(ROOT/'native-plain-copy-v10-core-checkpoint-01'),'pinsSha256':'20913a77df5fbb781509811a6e2cc74907c0a0b63cdc09111fce8b190d43f323'}]
    for record in checkpoint_records:
        folder=Path(record['directory']);manifest=folder/record.get('pinsFilename','pins.json');assert sha(manifest)==record['pinsSha256']
        for name,digest in json.loads(manifest.read_text()).items():assert sha(folder/name)==digest
    write('first-approach-v10-core-provenance.json',{'scope':'Source prepared only; no model import/forecast/trial','pairs':records,'preservedCheckpoints':checkpoint_records})
    names=[after for _,after in pairs]+['first-approach-v10-core.patch','first-approach-v10-core-provenance.json'];write('first-approach-v10-core-pins.json',{name:sha(ROOT/name)for name in names})
    protected=json.loads((ROOT/'first-approach-v09-run-01/inputs-before.json').read_text())
    for name,digest in protected.items():assert sha(name)==digest,name
    old=json.loads((ROOT/'stationary-baseline-v06-source-provenance.json').read_text());original=Path(old['sourceFunctionsCopiedVerbatimFrom']);prefix=original.read_text()[:old['sourcePrefixCharacters']]
    assert hashlib.sha256(prefix.encode()).hexdigest()==old['sourcePrefixSha256']and ENTRY.read_text().startswith(prefix)
    audit=json.loads((ROOT/'stationary-baseline-v06-guard-audit.json').read_text())
    for call in audit['selectedOriginalGuardCalls']:assert ENTRY.read_text().count(call)==2 and call in original.read_text()
    write('first-approach-v10-source-provenance.json',{**old,'entry':str(ENTRY),'entrySha256':sha(ENTRY),'scope':'New bounded first-approach conformance; no whole-prefix/gangway acceptance'})
    write('first-approach-v10-guard-audit.json',{**audit,'entrySha256':sha(ENTRY),'selectedOriginalGuardCallCounts':{call:ENTRY.read_text().count(call)for call in audit['selectedOriginalGuardCalls']},'scope':'10 selected original guards unchanged and applied across real prep/moving; not all original full-ferry assertions','additionalReadinessConditions':['actual42-row prep and atomic installation','single fixed e/A/B pre-min body action; full raw/native/body horizon audit; solved rows stop at first full-guard failure','independent actual staticframes and native/body/localQ/knee conformance','both complete first flights, zero raw repairs, actual contact lineage','actual-history R launch and actual-terminal stopped-tail admission','real retained queue plus42 actual stopped rows; whole ferry donefalse']})
    base=json.loads((ROOT/'first-approach-v09-graph.json').read_text());paths=set(base['sha256']);todo=[ENTRY];seen=set();unresolved=[];queries=[]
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
    write('first-approach-v10-static-import-coverage.json',{'entry':str(ENTRY),'conservativeRegexStaticModules':len(seen),'unresolved':unresolved,'queryImports':queries,'graphPhysicalInputs':len(paths),'literalDynamicTargets':'V09 superset retained and literal import() recursively traversed'})
    write('first-approach-v10-graph.json',{'entry':str(ENTRY),'fileCount':len(paths),'note':'Immutable V09 superset plus query/hash-stripped V10 physical closure','sha256':{path:sha(path)for path in sorted(paths)}})
    runner=ROOT/'run-first-approach-v10.py';text=runner.read_text()
    for token,name in [('EXPECTED_GRAPH_SHA256','first-approach-v10-graph.json'),('EXPECTED_CORE_SHA256','first-approach-v10-core-pins.json'),('EXPECTED_PROTECTED_SHA256','first-approach-v09-run-01/inputs-before.json')]:
        needle=token+"='TO_BE_PINNED'";assert needle in text;text=text.replace(needle,token+"='"+sha(ROOT/name)+"'")
    runner.write_text(text)
    names=['probe-stationary-to-first-approach-v10.mjs', 'run-first-approach-v10.py', 'first-approach-v10-graph.json', 'first-approach-v10-core-pins.json', 'first-approach-v10-guard-audit.json', 'first-approach-v10-source-provenance.json', 'first-approach-v10-static-import-coverage.json', 'FIRST-APPROACH-V10-PROTOCOL.md', 'freeze-first-approach-v10.py', 'first-approach-v10-harness.patch', 'first-approach-v10-harness-provenance.json', 'first-approach-v10-harness-pins.json', 'test-native-plain-copy-v10-identity.mjs', 'native-plain-copy-v10-identity-source-pins.json', 'root-v10-pure-tool-result.json', 'NATIVE-PLAIN-COPY-SPARSE-ADDENDUM-V10.md']
    pins={name:sha(ROOT/name)for name in names};write('first-approach-v10-final-pins.json',pins)
    print(json.dumps({'sourceHashPreparationOnly':True,'graphCount':len(paths),'reachableStaticModules':len(seen),'protectedV09DeclaredInputs':len(protected),'pins':pins},indent=2))

if __name__=='__main__':main()
