# iOS handoff source and experimental capsule

Read [the main handoff](../GEMINI-IOS-HANDOFF-2026-11-28.md) and
[the prompt](../GEMINI-IOS-PROMPT-2026-11-28.txt). The surrounding Git checkout contains the product source, assets,
generators and tests. No patch ZIP is needed when fetching this branch from GitHub.

`PRODUCT-CHANGED-FILES.txt` is the inventory from base `298b027` through product snapshot `bc2f129`; later changes in
this handoff commit are documentation and exact copied research only. Review the complete Git diff to the supplied
handoff commit as well. `PRODUCT-FEATURES.txt` is an aid, not an exhaustive source-change specification.

`EXPERIMENTAL-NOT-PROMOTED/` is separate from installed product code. Its sources were copied byte for byte from the
earlier downloadable handoff; each file is pinned in `MANIFEST.json`. Do not overlay them on the game or iOS runtime.
Read each `STATUS` file before continuing an experiment. Paths such as `/workspace` in historical notes identify
external research workspaces, not files guaranteed to exist in this checkout. The saved ferry video and PNG frames
are not included here. A source or status claim is not a substitute for unavailable raw evidence.

The additional `AFTER-V11-QUIET-QUEUE-RECOVERY-AND-LIVE-BRIDGE-V01.md` was authored after the downloadable ZIP. It proposes
supported foot recovery before a quiet-standing rise and a complete live-journey integration path. It is unselected
source planning, not an implemented or validated fix; its exact hash is recorded separately in the manifest.

The can candidate has native/data gates and nine passing can tests, but remaining suites, official audit, visual
acceptance and promotion are pending. The original reporting-wrapper failure is retained. The ferry has one bounded
numeric/saved-render approach result, with a visibly crouched stopped tail; complete live boarding remains open.

Verify copied files without importing product or experiment code:

```sh
python3 - <<'PY'
from pathlib import Path
import hashlib, json
root = Path('briefs/ios-handoff')
manifest = json.loads((root / 'MANIFEST.json').read_text())
for name, expected in manifest['files'].items():
    data = (root / name).read_bytes()
    assert len(data) == expected['bytes'], name
    assert hashlib.sha256(data).hexdigest() == expected['sha256'], name
print('All copied handoff files match their manifest.')
PY
```

The current guard result is recorded in the main handoff after the run closes. This branch transfer does not imply a
green release guard, a live-site publication, physical-device acceptance or approval to deploy the iOS application.
