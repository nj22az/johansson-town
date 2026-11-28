# Gull pickup: rendered stock regression

The street renderer cached the original shelf matrices after the real stock transaction collapsed a sandwich slot.
The old package remained in the packed draw buffer and overlapped the same package carried in the gull's bill.
`src/render/section-instances.js` now refreshes the packed matrices when the source attribute or its version changes.

The new guarded regression in `tests/gull-theft.test.mjs` uses the real Sakura display, theft ledger and TownSections
renderer. The stationary draw must contain 24, then 23, then zero food/print/wrapper units, and 24 after ordinary next-day
restocking. The held package remains intact and the original shelf buffers are restored after drawing. The exact
pre-fix selector fails with 24/24/24 where 23/23/23 are required (`negative-control.log`). The fixed stock, render and
town-section checks pass 18/18 (`focused-tests.log`).

The retained source-mode run is `gull-eye-source-2026-11-28T09-54-21-310Z`, HEAD `974d968a28dbacfc84ac5823fcce6622e68d80bd`
with authored-source SHA256 `c71e5997909185b7a7c6baa946818fa8973673b32e8f42d51dfa097b2cf701c8`. One fresh fixture per viewport
uses the original controller and real camera entry. At 1.4 seconds of the peck, each of the three actual packed source
buffers contains 24 physical units. At the first real town tick after two seconds, each contains 23, saved stock is 23,
and the same three-part unit is attached to the bill. Player, bag, wallet and camera preference remain unchanged.
Passive renderer/controller observers restore their original functions and record no errors. Beauty draws are
distinguished from ID, auxiliary and private sprite passes.

Root inspected the desktop and touch-phone before/after PNGs. The overlapping patterned surface is gone in both pickup
views. These are frozen actual-eye views very close to a full-size package. Full movement, later carry visibility,
the shelf gap from a fixed overview, roof return, device performance and the complete feature still require their
separate compiled-runtime capture and review. The compiled runtime was deliberately older during this source probe;
`compiledRuntimeAccepted` is false in its report.

After the probe closed, the official runtime builder rebuilt the same authored source as `boot-Dwr537pe.js`, retaining
the published main graph as input. The six packaging/camera/nest/shop integration files pass 15 tests. The build and
test logs are retained here. This is an unpublished work build; the full publication guard has not been claimed.

`probe.mjs` and `PROTOCOL.md` are unchanged snapshots of the external source diagnostic. Their absolute workspace paths
and expected identities describe this run. The JSON reports and complete packed-matrix records are losslessly gzipped;
`ORIGINALS.sha256` records decompressed input digests and `FILES.sha256` records copied artifact bytes. PNGs, saves,
reports and logs were copied or compressed without editing their contents.
