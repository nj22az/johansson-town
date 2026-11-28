# Checker baseline addendum — prepared, unrun

The original reviewed checker `0c00e1f7…16f30` remains frozen and unrun.
The new revision is `/tmp/can-reference-metadata-bake-postcheck-r2b.py`,
SHA256 `46eb25a0ec6c1dd381d0229f871ae506c7edb80f43cd05d5570e7db42fca4772`. Its ONLY source change directly pins the actual
`tests/animation-principles.baseline.json` file in each of the candidate,
closed native and selected-clone Towns to exact baseline `47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96`.
The existing final stability pass also covers those three files.

Preflight `949e7e9a…374e3c`, receipt coverage `7b80b06f…9226f9`, and the
original protocol/review seal remain unchanged. This addendum supersedes only
the future postchecker executable path/hash; it starts no native command.
The exact narrow change is `postchecker-baseline-r2b.diff`.

After the separately authorized sole bake and its actual zero closure, the
proposed replacement command is:

```sh
python3 /tmp/can-reference-metadata-bake-postcheck-r2b.py --bake-status /workspace/johansson-checks/can-reference-metadata-bake-r2/logs/candidate-native.status.json
```

No bake, checker execution, candidate import, parse, runtime trial or test
was run for this revision. All other parsing/projection/identity logic is
byte-identical to the reviewed checker.
