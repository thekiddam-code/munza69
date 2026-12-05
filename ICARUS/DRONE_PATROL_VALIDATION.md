# Drone Patrol & Fleet Maintenance — actual validation

Baseline Living Field Camp5ce54ef. Physics/controller runtime f7a63b3; final server legacy-preview refinement is separately covered by the final paired-server tests. Linux Chromium, real original simulation/storage/HTTP paths, isolated technical worlds and one supplied private-backup replay. No physical-device claim.

| Suite | Executed result |
|---|---:|
| Patrol, existing drone/escort, camp, camera, telemetry, navigation, local operations and event recording — Node | 89 passed |
| Actual paid assembly/launch, camera follow/policy/restart, three-day operation, signal recovery | 3 passed |
| Sensor-only damage: real C04→C01 engineering work, two paid repair cycles and exact reload | 1 passed |
| Paired policy/ack dedup/invalid-command rejection/no remote kernel and bounded legacy mirror | 2 passed |
| Existing Living Field Camp recall, physical recovery, weekly persistence and seven-day quiet camp | 4 passed |
| Existing dispatch rejection/physical departure and genuine camera-wall event clip/reload | 3 passed |
| Supplied voyage complete import/history/continuation/reload/read-only remote | 1 passed |

103 case executions passed across these source suites. Final ZIP/hash/assembled-runtime checks and repeated packaged-browser cases are recorded separately in `reports/drone-patrol/` after building. Older diagnostic failures are not counted as passes.

## Actual isolated three-day patrol campaign

The ship's actual engineering controller assembled and charged its drones using paid parts/power, then launched through the real port and flight sequence. Initial captain travel hold and deferred crew-expedition readiness isolate patrol behavior; this is not a whole-world autonomous campaign. No drone, map, discovery or mission outcome was injected.

At tick4839, including startup, the recorded controller had16 patrol launches,4,362 covered minutes and477 gap minutes. There were16 live-source handoffs,15 with an outgoing source and overlapping coverage. All20 crew remained; drone/economy audits were empty. Actual battery charged/used balances, current conditions and bounded histories are in `campaign_3_days.json`. This is achieved coverage under those conditions, not a100% guarantee or a real-time performance rate.

The primary rendered an actual source-backed drone camera. Follow Available Drone, manual/policy state, unsaved dropdown selection and exact mid-flight save/reload passed. A real receiver interruption withheld the image and retained historical last contact; an available source resumed after recovery. Sensor-only damage in a separate explicit adverse fixture required an engineer to visit C04 and C01 and complete two service cycles, consuming0.4 spares in total; it did not repair automatically at the moment of damage.

## Thirty-day finite unit fixture

43,200 simulated minutes were executed in the deterministic two-drone model with **no ship power production or engineering workers**. It made15 patrol launches and4,654 covered minutes, then accumulated genuine gaps as finite resources constrained operation. Ship energy stopped at the12-unit protected reserve. The two original registered chassis remained; history15/handoffs15 were within caps; drone and economy audits were empty. This adverse resource test is not a30-day full-ship soak. The JSON report contains actual final battery/condition/mission values.

Other deterministic cases cover known-versus-hidden routes, wrong ship location, physical outbound transit, overlapping rotation, conservation/hold/recall, sensor-only paid repairs, inadequate resources, current versus last-known location, reported expedition promotion/rendezvous, exact reload/idempotence and valid state-only buffers when optional PNG generation is deferred. Existing drone tests retain loss/recovery and physical mid-passage constraints.

## Supplied voyage preservation

Input ZIP SHA-256 remained `db155256c8d9fbe77a924469173bcdb36197a687173f7552e5bcaec3f2a85de9`. The real backup UI validated/staged and restored the complete58 MB JSON atomically. Crew, navigation, drones, field evidence and asteroid map matched the original source. All44,120 original history records matched completely by ID before/after progression. Import added its real restore record; final history contained47,065 records including the originals unchanged.

Actual clock advancement was **7,080 simulated minutes** (tick121764→128844), not five full days. The older coarse harness labels checkpoint batches as days; one requested120-minute batch did not advance while startup/ownership guards were not ready. This report uses the measured tick difference and does not claim those120 minutes ran. No clock multiplier or guard was changed.

The replay reached HOME/orbit, retained20 crew, physically collected/cared for one specimen and preserved empty biology/resource/creature/systems/expedition/drone/knowledge/transit audits at checkpoints. The captured received patrol projection showed two registered rows,28 patrol launches,4,884 covered minutes and2,196 gap minutes. No crew, resources, organisms, outcomes or patrol evidence were injected into this replay.

Exact final save/reload and read-only390px remote checks passed. Bridge remained LINKED; maximum actual publish109,759 bytes, zero publish failures, under the unchanged110,000-byte bound. The private test took227.404 seconds including large import, verification, simulation, archive/reload and remote work. This is not an isolated Windows throughput measurement. Private save/data/images/tokens are not committed or packaged.

## Defects found / corrections

- Existing sensor-only damage could be overlooked when chassis condition was healthy. Service selection now checks real sensors and records paid outcomes.
- Charging could cross launch threshold inside DroneOps and immediately give the craft to frontier science, starving due patrol/escort rotation. A pure reservation check now lets the due controller claim it on its next tick; surveys are preserved when replacement is not due.
- The finite-power adverse test exposed dock charging consuming the planned ship reserve after launches stopped. Charging now protects12/20 units in Coverage/Conservation; batteries/resources are not refilled.
- An intermediate private replay preserved the voyage but failed preview publication at114,530 bytes against the109,808-byte pre-envelope budget. The identical ordinary companion DTO was transmitted twice. Fixed typed mirroring removes that duplicate on the wire; the fenced server reconstructs legacy live data. Legacy history-only previews are additionally capped to its original14,000-character response limit. Current rich history/cameras/crew and canonical records are unchanged; restricted data never participates. Synthetic large-envelope and real HTTP tests verify exact live crew, preserved primary history and explicit invalid-mirror rejection.
- Early fixture issues were corrected: source receipt counters were accidentally shared between independent deterministic clones; an escort assertion did not wait for physical rendezvous; a signal UI assertion ran while its camera panel was hidden after reload. Assertions now exercise actual isolated continuation and visible rendering. No production safeguard was relaxed to obtain passes.

Changed JS/inline host syntax, Python compile and Git whitespace checks passed. Coverage/state arrays remain bounded; real catch-up skips optional intermediate PNG generation while retaining causal source state and event custody. No target-device FPS or new pacing claim.

## Reproduce

```text
node --test ICARUS/test_drone_patrol.js ICARUS/test_drone_ops.js ICARUS/test_drone_escort.js ICARUS/test_camp_life.js ICARUS/test_camera_ops.js ICARUS/test_telemetry_packet.js ICARUS/test_navigation.js ICARUS/test_local_operations.js ICARUS/test_event_camera.js
ICARUS_CHROMIUM=/usr/bin/chromium python ICARUS/test_drone_patrol_ui.py --report /tmp/patrol.json
ICARUS_CHROMIUM=/usr/bin/chromium python ICARUS/test_drone_patrol_ui.py --suite remote --report /tmp/patrol-remote.json
```

The UI runner accepts `--runtime <assembled-runtime-folder>` and optional `--case`. The supplied-voyage runner requires private `ICARUS_RECOVERY_BACKUP`; that backup is not distributed. Public screenshots are actual running procedural renderer captures in isolated technical fixtures, not private voyage screenshots or physical video.

## Unavailable / incomplete

Physical Windows/Samsung tablet/phone, native APK build, TV, hardware audio, antivirus scans, actual network roaming and sustained human visual review were not run. No full-ship30/90/180/365-day soak is claimed for this batch. Two registered chassis, finite resources and actual communication can leave no feed. Camp charging/servicing, larger fleets, automatic wreck replacement, relay construction and full optical occlusion remain deferred. Existing active-drone safety can delay ship departure; hold/recall before leaving. Older/custom backends need hash review; install matching server/web sources together. Use an isolated pre-update backup for rollback, not deletion of new world state.
