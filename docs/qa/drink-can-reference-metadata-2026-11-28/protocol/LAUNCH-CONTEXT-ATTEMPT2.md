# Launch context correction — source only, unrun

Attempt1 remains intact: native exit1 before opening the generator, with an
OSError for `/workspace/tools/blender/drink-can.py`. Its logger was launched
from `/workspace`, while Popen was passed the Town cwd. The status records that
requested cwd, not a directly measured effective cwd inside Blender. The pinned
`/usr/bin/blender` is an ELF binary, not a shell wrapper. Inherited PWD may have
contributed, but no child getenv/getcwd or Blender probe proved that hypothesis.

The new logger is `/tmp/run-can-reference-metadata-export-r2-attempt2.py`,
SHA256 `e118311d6fd7379104a536f62e2e433e6f6aff53c49cefc1efa4946cc6e572d6`. The narrow source diff is `launch-context-attempt2.diff`.
It requires its OWN actual Path.cwd() to equal the reviewed Town, records that
actual cwd and inherited PWD, and synchronizes only the copied child environment
PWD to that actual cwd. Popen uses that same measured cwd. Native argv, sources,
explicit environment, input checks and reviewed46eb postchecker are unchanged.
Fresh attempt2 log/status names preserve the first attempt. No source-prefix,
cache/export wrapper or game behavior change is introduced.

## Concrete proposed launch, still awaiting root

Use tool working directory EXACTLY:

`/workspace/johansson-checks/can-reference-metadata-bake-r2/candidate-office/johansson-town`

```sh
PYTHONDONTWRITEBYTECODE=1 python /tmp/run-can-reference-metadata-export-r2-attempt2.py
```

The logger itself asserts this directory before starting native code; it does
not silently chdir from a different launch directory. It invokes the exact
normal Blender argv in the unchanged85e protocol, records actual launch cwd/PWD
and whitelisted environment from the SAME process, and uses fresh files:
`logs/candidate-native-attempt2.txt` and `logs/candidate-native-attempt2.status.json`.

Only after a separately authorized native exit0 AND stable non-output pins, the
unchanged revised checker can run once with the actual new status path:

```sh
python3 /tmp/can-reference-metadata-bake-postcheck-r2b.py --bake-status /workspace/johansson-checks/can-reference-metadata-bake-r2/logs/candidate-native-attempt2.status.json
```

No launch/probe/Blender/checker/runtime/test was executed for this correction.
The earlier native failure, its sources, status and log remain exact. Preflight,
coverage, metadata source proposal and checker have not changed.
