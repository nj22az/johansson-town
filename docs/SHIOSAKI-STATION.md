# Shiosaki Station · 潮崎駅

A fictional coastal terminus: local tile, cream plaster, teal woodwork, a working clock and one rural motor coach. The forecourt aligns to the town entrance at local (0, 27). Enter the sheltered breezeway or its west waiting room, inspect the departures and route map, choose to buy a ¥180 platform ticket at the machine, then present it to the centre ticket reader. Its swing leaves retract and their solid boundary moves clear of the straight route. The scenic passenger platform has benches, an updating board, a guarded edge and a covered overhang. Service/office glazing does not imply a public room. Scenery does not award journal progress.

## Integration

- `buildMainlandStation({parent,origin:[x,y,z],colliders,register,state})` creates render geometry and translated physical collision records. The origin is a translation, not a rotation. Station shares the town's z-positive-inland datum. Main architectural footprint x=[−18, 18], z=[26.65, 53.9]. The two railway corridors extend to |x|=36; animate the coach from ±43 only while the island is loaded. Please keep railway approach scenery clear.
- Adapt `register(object, label, descriptor)` to the game's real contextual interaction. Descriptors have `id,title,text,kind`. There are no clickable objects that alter progress before player activation.
- `station.interact(id, {minutes,spend,save})` returns the menu view `{title,text,actions}`. Each `[label,callback]` returns the next view; call it only when the player chooses its action. A platform ticket mutates only when `spend(180)` succeeds. Persist `state` (two booleans) in the game save. `save()` fires only on successful purchase and validation.
- Call `update(dt,{minutes})` with elapsed seconds and in-world minutes (fractional supported). There is no independent timer or persistent HUD. Train positions and doors derive from the same clock, so a save or time skip restores the correct berth. Track fencing stays fixed, and there is no ride or railway access beyond this station.
- `dispose()` removes only this station's colliders and releases its model resources. A surrounding integration that evicts the district should unregister its own contextual anchors.

## QA

Run `node --test tests/mainland-station.test.mjs`: walking clearance to the breezeway and waiting room, guarded platform, deliberate spend and gate operation, ticket through reload, and train schedule/easing. Standalone software Chromium captured public forecourt, platform and waiting room without JS or shader errors. Full game, iOS/Safari and live site checks are separate.

## Modern coastal architecture revision

The 1990s coastal station now has an aluminium standing-seam entrance vault, lower shelter wings, recessed glazing, pale limestone plinths, a drained paved apron and tactile guidance through the ticket gates to Platform 1. The clock marks the entrance; bronze and indigo-era signs identify the name, tickets and platform. Sign rasters follow each physical panel's aspect ratio and scale text uniformly. Existing waiting room, commuter routes, fare, gate and coastal coach remain in place. No new residents or railway destination were introduced.

The detail pass shares five original small painted material maps across plaster, aggregate paving, roof sheet, wood seats and glazing. The cash ticket machine has a fare strip, buttons, coin and note slots and a tray; the gates have recognisable readers. The printed departures derive from the existing schedule and the waiting-room line diagram shows only the existing fictional destinations. Raised tactile ribs and a mounted direction sign lead to the same physical platform. No new interaction or cast was introduced.
