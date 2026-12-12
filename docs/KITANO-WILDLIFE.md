# Kitano-jima wildlife · first habitat pass

Two small things to notice rather than two new objectives. No prompt, ledger entry, clock reward, inventory item, noise, obstacle, or duplicate wildlife elsewhere in town.

| Habitat | Animal | Why it is there | Look and performance |
| --- | --- | --- | --- |
| Coral Bay and Turtle Cove, sandy side of the coastal vegetation | Land hermit crabs (*Coenobita*, no exact species asserted) | They forage along the shore. Paths are above the maximum modelled swell, away from trail traffic and litter-free structures. | Amber or pearly whorled shells carry a quiet terracotta body, dark eyestalks, mismatched claws and jointed walking legs. Eased scuttles alternate with pauses. On close approach they retract into the shell; it stays in place. After the player backs off and waits, they come out. The same movement cycle runs faster at dusk. |
| Flowering shrubs on the Hinata trail and in Turtle Cove | Paper-kite butterflies (Okinawa's tree nymph, オオゴマダラ) | They fly at actual flowering bushes rather than sharing a decorative particle emitter. | Two-lobed cream wings carry dark scallops and flecks on both surfaces. A curved glide, soft banking and offset beats keep life in the silhouette; they gain height on close approach. At night or in rain they stay out of sight. |

Natural reference: Japan Ministry of the Environment, [Coral Reefs of Japan, coastal landscape](https://www.env.go.jp/nature/biodic/coralreefs/reference/contents/0103.pdf#page=5), documents *Coenobita* in beach vegetation and small individuals foraging by day, with activity mostly at night. [Okinawa Prefecture, tree nymph](https://www.pref.okinawa.jp/kurashikankyo/shizenseibutsu/1018702/1004570.html) documents the species in Okinawa. The individual placement and behaviour are authored to fit Kitano rather than a biological population simulation.

## Guardrails

- Lives in the island's own rotating frame, takes its height from the same triangles as the beach, and appears only once the real island plants are loaded, not from across the strait.
- Motion is in the everyday register; phase, wind-up and retract/recovery blends are continuous. Meshes stay in the moving section pass and use existing light and ink. No new asset requests or shaders.
- At most 20 local drawables across all four animals before the renderer's existing pass multipliers. Nearby draw distance is 13–20 m depending on the animal. Source checks sample habitat clearance, terrain, weather, the proximity response and lazy loading.

## Play check

Enter Town and reach Kitano. In evening light walk slowly through Coral Bay toward the pandanus seaward of the trail, stop within a stride of the shell, then back off several metres and hold still. In daylight check the flowering scrub on the Hinata–Turtle Cove trail. By the cove approach the butterfly once, leave it to settle, and check that its loop clears the path and that the Island journal has not advanced. No wildlife should be visible before Kitano loads, aboard the ferry between islands or on the runway.
