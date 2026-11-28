"""Source/hash preparation only. Does not import or execute JavaScript/model code."""
from pathlib import Path
import hashlib,json,re

ROOT=Path('/workspace/johansson-onsen-clearance')
ENTRY=ROOT/'probe-stationary-contact-preparation-v07.mjs'
sha=lambda path:hashlib.sha256(Path(path).read_bytes()).hexdigest()
write=lambda name,value:(ROOT/name).write_text(json.dumps(value,indent=2)+'\n')

def main():
    for name in ['stationary-preparation-v07-graph.json','stationary-preparation-v07-guard-audit.json','stationary-preparation-v07-source-provenance.json','stationary-preparation-v07-static-import-coverage.json','stationary-preparation-v07-final-pins.json']:
        assert not(ROOT/name).exists(),'Do not overwrite a frozen v07 input'
    core=json.loads((ROOT/'stationary-preparation-v07-core-pins.json').read_text())
    for name,digest in core.items():assert sha(ROOT/name)==digest,name
    protected=json.loads((ROOT/'stationary-baseline-v06-run-01/inputs-before.json').read_text())
    for name,digest in protected.items():assert sha(name)==digest,name
    old_provenance=json.loads((ROOT/'stationary-baseline-v06-source-provenance.json').read_text())
    original=Path(old_provenance['sourceFunctionsCopiedVerbatimFrom']);prefix=original.read_text()[:old_provenance['sourcePrefixCharacters']]
    assert hashlib.sha256(prefix.encode()).hexdigest()==old_provenance['sourcePrefixSha256'] and ENTRY.read_text().startswith(prefix)
    old_audit=json.loads((ROOT/'stationary-baseline-v06-guard-audit.json').read_text())
    for call in old_audit['selectedOriginalGuardCalls']:assert call in ENTRY.read_text() and call in original.read_text()
    audit={**old_audit,'scope':'NEW stationary preparation conformance; preserves the10 selected original guard formulas, not all moving prefix assertions','entrySha256':sha(ENTRY),'additionalReadinessConditions':['original pre-update R complete frame/material','real free L finite landing with two actual stopped followups','independent ordinary absolute/private and coupled body conformance','raw declared target family applied once; zero fit/reach/solve repair','actual full-blend15-degree reserve','explicit original cold history/C2 limit']}
    write('stationary-preparation-v07-guard-audit.json',audit)
    write('stationary-preparation-v07-source-provenance.json',{**old_provenance,'entry':str(ENTRY),'entrySha256':sha(ENTRY),'scope':'NEW external supported-preparation candidate; no physical execution','corePinsSha256':sha(ROOT/'stationary-preparation-v07-core-pins.json')})
    base=json.loads((ROOT/'stationary-baseline-v06-graph.json').read_text());paths=set(base['sha256']);todo=[ENTRY];seen=set();unresolved=[];queries=[]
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
    for name,digest in base['sha256'].items():assert sha(name)==digest,name
    write('stationary-preparation-v07-static-import-coverage.json',{'entry':str(ENTRY),'conservativeRegexStaticModules':len(seen),'unresolved':unresolved,'queryImports':queries,'graphPhysicalInputs':len(paths),'literalDynamicTargets':'Existing v06 graph superset is retained; literal import() targets are also traversed'})
    graph={'entry':str(ENTRY),'fileCount':len(paths),'note':'Protected unchanged v06 source superset plus recursive query/hash-stripped v07 closure','sha256':{name:sha(name)for name in sorted(paths)}}
    write('stationary-preparation-v07-graph.json',graph)
    runner=ROOT/'run-stationary-preparation-v07.py';text=runner.read_text();assert "EXPECTED_GRAPH_SHA256='TO_BE_PINNED'"in text;text=text.replace("EXPECTED_GRAPH_SHA256='TO_BE_PINNED'","EXPECTED_GRAPH_SHA256='"+sha(ROOT/'stationary-preparation-v07-graph.json')+"'")
    assert "EXPECTED_CORE_PINS_SHA256='TO_BE_PINNED'"in text;text=text.replace("EXPECTED_CORE_PINS_SHA256='TO_BE_PINNED'","EXPECTED_CORE_PINS_SHA256='"+sha(ROOT/'stationary-preparation-v07-core-pins.json')+"'")
    assert "EXPECTED_PROTECTED_SHA256='TO_BE_PINNED'"in text;text=text.replace("EXPECTED_PROTECTED_SHA256='TO_BE_PINNED'","EXPECTED_PROTECTED_SHA256='"+sha(ROOT/'stationary-baseline-v06-run-01/inputs-before.json')+"'");runner.write_text(text)
    names=['probe-stationary-contact-preparation-v07.mjs','run-stationary-preparation-v07.py','stationary-preparation-v07-graph.json','stationary-preparation-v07-core-pins.json','stationary-preparation-v07-guard-audit.json','stationary-preparation-v07-source-provenance.json','stationary-preparation-v07-static-import-coverage.json','STATIONARY-PREPARATION-V07-PROTOCOL.md','freeze-stationary-preparation-v07.py']
    pins={name:sha(ROOT/name)for name in names};write('stationary-preparation-v07-final-pins.json',pins)
    print(json.dumps({'sourcePreparationOnly':True,'graphCount':len(paths),'reachableStaticModules':len(seen),'protectedDeclaredInputs':len(protected),'pins':pins},indent=2))

if __name__=='__main__':main()
