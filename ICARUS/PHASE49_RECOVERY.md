# Phase 4.9 voyage recovery and telemetry hotfix

This is a focused repair of existing Phase 4.9 behavior, not a new gameplay phase. The baseline is `780108d56646982c323b3a4b82c74a2268a0bd60` on `codex/living-specimens-phase4-9`. Development is isolated on `codex/phase49-voyage-recovery`.

## Confirmed causes

The supplied complete Episode 5 backup has twenty crew, 44,120 historical records and no reported export-integrity warnings. At import, the ship is in orbit away from HOME, local director scanning stopped at tick3421, no biological habitat has been examined, every enclosure is empty, and biological counters are zero. This is an existing-voyage integration failure, not evidence that an outbreak must be forced.

`frontierEnvironment.homeComplete` previously considered only unvisited geometric sectors. Navigation could leave even when biological work on already mapped terrain remained. `missionDecisionTick` correctly refuses to launch local expeditions while away from HOME; combined with navigation's exclusion of HOME from normal novelty selection, this stranded local work. Previously recorded normal campaign seed10101 also collected nothing through 90 simulated days. Separate fresh seven-day replays reproduced the same planning flaw; those were isolated technical campaigns, not the user's live world.

The same backup reproduces `TelemetryPreviewError`: the complete disposable envelope is about153KB and the old reducer still leaves110,374 bytes, beyond the110,000-byte preview budget. The reducer omitted engineering and biological historical summaries from its bounded-history policy. It already deferred other historical previews, yet treated these summaries as irreducible. World persistence itself remained intact.

## Implemented changes

- `web/local-operations.js` is a read-only adapter between the existing local mission evidence and navigation. It identifies unexamined, legitimately surveyed habitats. It never reads hidden organism identity, presence, health or yield to select a destination. There is no new mission scheduler, clock, organism inventory or world model.
- The adapter defers travel for survival/no-launch conditions, unavailable qualified professions or inadequate known loadout stock. Completed inspections are excluded. Unavailable work does not receive free people, fuel or resources.
- Home-site departure now accounts for unfinished, evidence-backed biological inspection work. The existing director still selects, staffs, equips and performs those missions.
- Already-away saves can plan HOME through the existing navigation controller. Actual travel takes time and consumes fuel; existing power, drive, drone, mission and reserve checks remain. Survival and local resource-acquisition priorities retain precedence.
- Captain hold, disabled autonomy and explicit course choices are respected. A successful manual course away suppresses automatic local return until existing navigation Resume autonomy is selected. The optional persisted `navigation.localReturnSuppressed` field defaults to absent/false; Resume also clears the older operator-directed marker.
- Existing navigation status explains holding for an investigation, the sourced return objective, or actual navigation rejection. No hidden discovery is announced.
- Telemetry reduction now bounds engineering and biological history summaries too. A final fallback can defer older companion activity and event previews. Current crew, cameras, map identities, components, live enclosures, commands and receipts are preserved. The original state/archive is never reduced. Truly oversized live-core packets still fail explicitly; the limit is not increased.

## Compatibility and boundaries

No clock rate, holiday, real-week episode rule, IndexedDB namespace, writer lease, backup format, ship topology, soundboard, microphone routing, UMBRA server or device configuration changes. Existing saves need no manual conversion. Existing four fixtures and original dormant Xenomorph prerequisites remain. A patched voyage is not a reset or a prepopulated collection. Empty habitats and unsuccessful handling remain valid. Normal testing must not damage containment to guarantee an escape.

The update can take multiple simulated days to produce a returned living subject. It can remain blocked when actual resources, fuel, crew, equipment, captain orders or world knowledge do not permit progress. It does not implement a new escape frequency, creature attack quota, reproductive ecology or new asteroid areas.

## Validation discipline

Tests use isolated browser contexts and local test servers, never the user's running Windows process. The private backup and its screenshots stay outside Git, distribution ZIPs and public reports. All original source records are compared by identity and content before/after the recovery. Reports distinguish fresh fixtures, user-voyage replay, aggregate results, and unavailable hardware checks. See the delivery verification document for final executed results; this architecture note alone is not a pass claim.
