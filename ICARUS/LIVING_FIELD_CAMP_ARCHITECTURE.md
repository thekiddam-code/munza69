# Living Field Camp — architecture and changelog

This approved next phase deepens the existing Landing Shelf camp. Baseline9984068 is the verified Camera Operations release; implementation runtime309e339 extends it without replacing the world or expedition controller.

## Implemented

- Visiting expedition teams autonomously take bounded, needs-based stopovers at the actually deployed camp. No new team, shuttle, incident or discovery is created to populate it.
- Actual camp equipment supplies service locations. A two-minute approach, eight-minute service and two-minute exit run on existing simulated minutes. A lookout stays outside; available crew rotate, with at most one person per station and no more than team-size minus one simultaneously assigned. Each visitor is served once per expedition; the whole visit is bounded to48 minutes plus evacuation.
- Sheltered suit-safe rest requires an erected, usable sleeping tent, finite camp power,0.1 original vehicle food and0.2 water per person. It restores energy/fatigue gradually; it creates no oxygen, medical treatment or atmospheric shelter guarantee. Existing Teams metabolism, suit oxygen, fatigue hazards and return-reserve checks keep running.
- Qualified engineers can inspect the real portable-power equipment. Completed inspections record a timestamp. Minor repairs below95% require0.1 actual vehicle spares and improve condition by four points. There is no automatic refill or unqualified repair.
- Services consume0.02 vehicle battery per working minute in addition to existing camp standby draw; `vehicle.used` accounts for it. Rations are paid once on service entry; interruption does not refund consumed supplies. Per-outcome records retain costs, power and actual repair supplies.
- Recall, unsafe terrain, inadequate power/equipment or loss of a teammate prevent new service and cause active occupants to exit. Existing return budgets and the650-minute expedition limit are unchanged. No teleportation or guaranteed survival is introduced.
- Camp occupants, approach/service/exit progress, chosen lookout, served visitors, inspections and bounded outcomes persist. The existing report/Knowledge chain makes received occupancy visible in the camera-wall operations disclosure. Stale/no telemetry is labeled. General visiting expeditions now report the camp, rather than only freight crews.
- Exterior crew poses/positions reflect actual service progress. Tent occupancy indicators show actual sheltered use. Ordinary suit and drone cameras exclude sheltered people; the resting carrier's suit feed is withheld with an explicit privacy reason. No tent interior or new fixed camera was added.

## Ownership and boundaries

`camp-life.js` is called only from `ExpeditionOps.tick`, after normal team safety, travel, resource, radiation and recall handling. It never advances time, launches a mission, routes crew between environments or selects a ship task. `fieldPosition` and the existing manifest remain authoritative. Camp approach positions are lightweight local anchors within the existing Landing Shelf, not a replacement collision/coordinate engine.

The freight controller gives a newly established camp one genuine power-check interval before ordinary objective completion. Eligible crew may then use services; unsupported or unnecessary services do not delay departure. Recovery/packing does not start a new stopover. Mission loss/completion clears assignments. A held ship with an empty camp stays quiet.

`forward-deployment.js` keeps the same equipment inventory and freight lifecycle. `forward-ops.js` retains its original vehicle and battery accounting. `field-evidence.js` and `drone-ops.js` share camp privacy/activity projections. `forward-art.js` adds exterior occupancy labels; `drone-ui.js` displays only the received camp report and recent outcomes. No new remote command, server API, audio change, authority or clock is introduced.

## Persistence and transport

Legacy missing/empty occupancy remains valid without inventing past visitors. New optional `ops44.campVisit`, camp occupants/history and equipment `inspectedAt` are validated and saved by the existing backup/IndexedDB pipeline. New occupancy must refer to real crew, the active manifest and actual field location. Duplicate occupants, absent equipment and malformed progress/history are rejected.

Camp history is bounded to32 outcomes. Report snapshots and compact telemetry carry the latest three, with full outcomes retained in their canonical camp/journal records. Camera scenes omit service history and carry only exterior occupancy fields. This avoids multiplying historical data in every live camera and saved source frame. The110,000-byte telemetry bound stays unchanged.

Newer worlds with occupied camps must not be advanced in the previous engine, which explicitly rejects nonempty camp occupancy. Code rollback therefore needs a **pre-update complete backup** in a separate browser profile; preserve the post-update backup for resuming with this engine. No records are deleted to make an older validator accept the new state.

## Final-design progress and remaining scope

This adds ordinary, observable crew continuity and finite operational consequences to existing equipment. It advances depth/cohesion without expanding the universe or forcing drama.

Still deferred: overnight habitation, independent relief-shuttle scheduling, resupply planning, medical-tent treatment, drone charging/maintenance at camp, tent interiors, pressurized unsuited living, full collision/occlusion physics and dedicated new camp cameras. No decorative control claims those capabilities. Physical Windows/Samsung/native/TV/AV and extended human observation remain separate gates.

## Source/security review

The update adds no executable installer, downloaded asset, shell command, driver, system setting or network endpoint. Existing authenticated authority/dispatch/evidence routes remain in use. The development-only builder reads committed Git sources and writes a ZIP, and is excluded from the runtime package. No pairing credentials, private backup, audio library or user history is packaged. This review is not antivirus certification.
