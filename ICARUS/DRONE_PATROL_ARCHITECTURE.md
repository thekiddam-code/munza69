# Drone Patrol & Fleet Maintenance — architecture / changelog

Baseline Living Field Camp5ce54ef. This phase deepens existing DroneOps, escort rotation, engineer jobs, camera wall, Knowledge, source recordings and paired commands. It adds no environment, independent fleet simulation, clock, crew, free chassis or guaranteed live feed.

## Operational implementation

`drone-patrol.js` coordinates existing drones before the existing escort/DroneOps minute tick. Coverage mode is the additive default; conservation adds a180-minute rest interval after completed patrols. Captain patrol hold/resume is separate from the existing global drone autonomy toggle. Explicit recalled drones remain held at dock until a deliberate launch/resume. Manual missions are not converted into patrols.

Patrol points are received, optically surveyed, safe sectors connected to Landing Shelf by at most two known steps. The controller uses reported routes/hazards; it cannot add sectors or activate hidden biology. Drones launch through actual powered C01, fly the original50-minute transit, use connected physical paths, dwell12 minutes at each known point and return using existing battery/route safeguards. Real safe exploration can still discover new terrain through the original frontier workflow.

Healthy charged replacements launch before outgoing patrol battery reaches its return reserve. Coverage handoff requires a replacement actually providing a received field image; it need not occupy the same sector. Crew escort retains its stricter existing physical rendezvous requirement. A live patrol can be reassigned to a received crew expedition through that existing escort controller. Patrols have no authority to move the crew or disclose unreceived expedition locations.

A real conflict was fixed: dock charging crossed90% inside DroneOps and immediately triggered a frontier launch, before either coverage controller could claim the newly ready drone. A pure dock-reservation check now gives a due patrol/escort one controller interval to act. Frontier science remains available when that replacement is not due. This is not a mission quota or fabricated discovery.

Existing two-chassis registration remains. Coverage can request the second chassis only with a received safe route and adequate real energy/parts/tool/lab reserve; an engineer must still collect/pay for components, physically reach C01 and assemble it. Lost chassis are not deleted to mint replacements. Ship emergencies, explicit holds, operational site, launch safety and minimum energy/spares take priority. Dock charging now preserves12 ship-energy units in Coverage and20 in Conservation, rather than draining that reserve while waiting for another launch. Returning drones still use finite stored charge; no automatic repair or refill.

## Maintenance and damage

The existing engineer service selector now recognizes sensor-only damage as well as chassis wear. A qualified available engineer collects actual parts at C04, navigates to C01, waits for safe dock power and performs the existing energy-dependent service duration. Each cycle consumes0.2 spares/0.05 tools once, repairs chassis and sensors by up to30 points and records a bounded16-entry service history with condition and weakest-sensor before/after values.

Autonomous launch candidates require sound equipment; manual launch preserves the existing lower safety thresholds plus a functional radio. Patrol/escort onboard safeguards return for worn equipment or inadequate optical/radio condition. Existing operating wear, radiation damage, dark-terrain optic deterioration, finite batteries, damaged optics/radios, obstructions and stranded/lost states remain causal. No random disaster is added to force maintenance.

Normal drone departure now checks actual HOME/orbit. A stale docking or orbital flag elsewhere cannot teleport a drone to8847-A. Unit fixtures without the navigation domain remain legacy-compatible.

## Observation / UI / communications

The Asteroid camera bank now has a coverage strip and Follow Available Drone. It follows a real available source, retaining it until unavailable; handoff can choose a received escort source or another available drone. Manual camera/bank/Crew Follow cancels automatic drone following. UI choice persists separately from saves. With no feed or disconnected host, it shows unavailable/stale and does not fill the gap with footage or hidden state. Tent privacy remains applied to suit and drone actors.

Existing surveillance controls now show coverage/conservation selection, patrol hold/resume, received fleet state, maintenance, charging, report timestamps/age and last reported sectors. Unsaved dropdown changes survive live updates. A recovery button sends the already-supported crew retrieval request to a known last-contact sector; ordinary launch/resource/team/path checks decide feasibility. It does not assert the missing drone remains there or guarantee recovery. Actual recovery still requires a crew physically reaching the drone with capacity.

Four exact typed policy commands were added to the existing server allowlist: `drone:patrol:coverage`, `conservation`, `hold`, `resume`. Existing pairing, host lease, request deduplication, authorization and dispatch handle them; no new endpoint or arbitrary command execution. New server source must match a supported baseline before replacement; custom UMBRA backends need a matching patch. Audio, microphone, Sonar, config and sound libraries are untouched.

## Persistence / performance

Additive optional `droneOperations.patrol`, mission patrol route/dwell, manual recall holds and dock service history are validated. Old saves do not acquire invented past flights or repairs. Existing crew/drone/camp/world/history and writer ownership remain. Use pre-update complete backups for an isolated rollback; older engines cannot safely advance new patrol behavior or occupied-camp state.

Counters are bounded-size numbers, handoffs cap24, existing mission history40, registered chassis2 and original recording caps remain. Compact telemetry adds only the current fleet and recent handoffs/service; no full new history list. The110,000-byte preview limit is unchanged. If an oversized packet repeats the identical ordinary companion DTO in its legacy envelope, the wire carries a fixed `legacyCompanionFromTelemetry` flag instead of that duplicate. After host authentication/fencing, the updated server restores the ordinary companion live fields before serving the unchanged legacy Android format. If the restored legacy response would exceed its existing14,000-character bound, only its disposable activity/event history preview is reduced; live crew/cameras and richer primary history are unchanged. No restricted channel or arbitrary reference path is involved; install the matching server and web files together. During real catch-up, optional offscreen PNG generation is skipped while causal sensor/state buffers and events continue; missing captures remain labeled state reconstructions. Normal displayed event capture and archived original pixels are preserved. Rendering never advances a drone or changes speed.

## Limits and final-design contribution

This gives existing field life more observable continuity with resource and maintenance consequences. It does not promise100% coverage. Surveys/crew escort can compete for drones; maintenance, charge, power, weather/terrain, captain orders and signal can create real gaps. Coverage patrols keep drones locally active and can consequently delay ship departure under the existing active-drone safeguard; hold/recall is required before leaving safely.

Still deferred: more than two registered chassis, automated wreck replacement, camp drone charging/servicing, relay construction, guaranteed deep-sector coverage, full optical occlusion/collision physics, additional environments/weapons or forced encounters. Physical Windows/Samsung/native APK/TV/audio/AV and sustained human visual review remain unverified. Passing tests is not final-release certification.

## Source/security review

New runtime code uses existing simulation data, browser preferences and authenticated transport only. No driver, installer, system setting, antivirus change or downloaded asset is added. Server change is an exact policy-command allowlist extension. There is no new shell/file execution path. The development-only builder reads committed Git sources and writes the ZIP; it is not runtime content. No user backup, private history, token, screenshot or sound is packaged. This is not a malware-scanner certification.
