# Camera Operations — executed validation

Runtime frozen at `79c2887` (camera update over recovery `528f0cd`). Tests use Linux Chromium and real existing simulation/storage/HTTP paths, with isolated technical fixtures except the explicitly supplied private-backup replay. No physical hardware testing is claimed.

| Suite | Executed result |
|---|---:|
| Camera, telemetry, navigation, specimens, local operations, frontier, clock, schema, preview cadence, event recorder — Node | 70 passed |
| Existing observation/crew navigation/privacy browser cases | 9 passed |
| Existing visual/boot/appearance/physical routine browser cases | 6 passed |
| Dispatch/rejection/physical departure and actual camera-wall event clip/reload | 3 passed |
| Three banks, damaged inventory, persistent preferences, optional cycling/pins, actual mission lights, source-covered Follow Crew and contact loss | 3 passed |
| New paired mobile bank/mission/stale-state/read-only browser test | 1 passed |
| Existing paired observation, authenticated lighting command and deduplication | 1 passed |
| Complete supplied-voyage import/recovery/history/reload/read-only remote test | 1 passed |
| Existing biological collection, containment camera power/privacy, adverse escape, weekly emergency persistence and physical staging | 6 passed |

**100 cases passed** (70 Node +30 browser) against the source runtime. Assembled-package checks are recorded in `reports/phase49-camera-operations/` and the delivery verification record. Do not infer them from the earlier baseline reports.

## Supplied voyage

The original supplied ZIP remains unchanged (SHA-256 `db155256c8d9fbe77a924469173bcdb36197a687173f7552e5bcaec3f2a85de9`). The real backup UI validated/staged and atomically restored the full 58 MB JSON in a disposable browser. Initial crew, navigation, drones, field evidence and asteroid map matched the source. All 44,120 original history records matched completely by ID before and after real causal progression; import added its actual restore record.

At +5 simulated days: HOME/orbit, 20 crew, one specimen physically collected and cared for, one occupied enclosure, no biological escapes/injuries/deaths, and empty biology/resource/creature/systems/expedition/drone/knowledge/transit audits at daily checkpoints. The resulting 46,847 records included the original 44,120 unchanged. Exact save/reload and read-only 390px terminal checks passed. No creature, resource, mission, event or discovery was injected. This is a disposable replay, not a claim that the user's running PC has already reached that state.

Bridge remained LINKED before and after restart, maximum actual publish body **109,546 bytes**, zero publish failures, under the unchanged 110,000-byte bound. The private scenario took 162.262 seconds including import, verification, five simulated days, save/reload and remote checks; it is not an isolated performance benchmark.

## Feature-specific checks

- Existing 25-camera inventory and six damaged WY identities preserved; damaged CAM20 clearly reports no usable video.
- Travel/undocking/security power/receiver failures withhold WY feeds; hidden artifacts do not enter descriptors.
- Source actor presence and active manifests, reported drone-only sorties, unconfirmed contact, empty field coverage and no stale-journal activity.
- UI clicks/pins/cycles/Follow Crew do not advance or alter the test world. Private room coverage remains excluded. An actual receiver/contact gap removes Follow Crew coverage without losing the followed identity.
- Three bank preferences survive reload; optional cycle traverses all three without dispatching work. Mobile width stays within the 390px test viewport; remote contains no `__icarusSoak` simulation controller.
- Genuine event capture now works from the displayed wall while its operations disclosure is closed. At least two actual captured frames persist and reload exactly; archive images and state recordings retain their provenance and existing bounds.
- Changed JavaScript and host inline scripts pass syntax checks; Git whitespace checks pass. Presentation caches retain their bounded limits. No quantitative target-device frame-rate claim.

Intermediate diagnostics are not counted as passes: the initial legacy selector matched both an old destination button and a new light; the lights now use a distinct attribute. The old clip harness jumped four simulated minutes across the capture window; the final test samples actual per-minute progression and verifies retained frames rather than inventing an event. A Follow Crew interruption fixture initially isolated an unrelated science circuit; the corrected test interrupts the actual mission signal. No production guarantees or reduced privacy safeguards were introduced to satisfy those fixtures.

## Reproduce

```text
node --test ICARUS/test_camera_ops.js ICARUS/test_telemetry_packet.js ICARUS/test_navigation.js ICARUS/test_specimen_life.js ICARUS/test_local_operations.js ICARUS/test_frontier.js ICARUS/test_clock.js ICARUS/test_save_schema.js ICARUS/test_preview_cadence.js ICARUS/test_event_camera.js
ICARUS_CHROMIUM=/usr/bin/chromium python ICARUS/test_camera_operations_ui.py --suite local --report /tmp/camera-local.json
ICARUS_CHROMIUM=/usr/bin/chromium python ICARUS/test_camera_operations_ui.py --suite remote --report /tmp/camera-remote.json
```

The UI runner also accepts `--runtime <assembled-runtime-folder>` for ZIP verification. Existing suites remain in source; only their navigation to the relocated drone panel is adjusted. Supplied-voyage testing requires the private `ICARUS_RECOVERY_BACKUP` ZIP environment variable, never a distributed replacement world. Public screenshots show the actual renderer in isolated technical fixtures and are labeled accordingly.

## Unavailable / limits

Actual Windows launch/copy, Samsung phone/tablet touch hardware, native APK, TV, physical audio, antivirus, network roaming and human long-watch evaluation were not run. No new 90/180/365-day soak was run for this interface patch. Successful software tests do not certify final art quality, occlusion physics or a completed new expedition/camp system. Old unpublished modified installations need hash review. No fake feeds, forced encounters or retroactive clips were added.
