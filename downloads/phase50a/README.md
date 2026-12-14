# ICARUS 5.0A · Activity Director

[Download web update](ICARUS_5_0A_Activity_Director.zip?raw=1) · [Installation and rollback](INSTALL.md) · [Checksum](ICARUS_5_0A_Activity_Director.zip.sha256) · [Test artifacts](../../reports/phase50a)

Requires Concurrent Expeditions & Derelict Reactivation 4e88789. Export a complete backup before updating. This patch replaces three web files and adds two. No server, audio, driver or save changes.

![Actual camera-wall panel in an isolated Chromium test](../../reports/phase50a/activity.png)

## Design and limits

The existing camera adapters supply source-gated views. The new director consumes those and the existing expedition, drone, engineering, biology, WY and operational projections. It runs on the existing presentation refresh and sends no new telemetry, commands or background requests. Selecting a received archive item uses the existing fetch or replay control. No new scheduling, recording, simulation ticks or world mutation.

The display prioritizes visible hazards, specimens and active tasks. Idle rooms do not count as activity. Camera counts include illuminated feeds, even when no subject is visible. Follow topics are matching filters, with no inference of unseen events. The review cursor includes retained record identities as well as tick, so late evidence can surface after review. A report that fell outside the existing bounded windows may be unavailable. The director cannot guarantee a complete account of an unattended week. See INSTALL.md for browser-local preferences, controls and limitations.

## Verification

Runtime source dfc0706. ZIP CRC, prior file hashes and resulting hashes checked against an assembled copy of original Phase 4.9 Lite plus the cumulative derelict update. All 163 installed web files matched source. The ZIP excludes tests and voyage data.

- 173 Node checks passed across the director, camera operations, derelict, observation, event capture, telemetry, drone, specimen, knowledge and expedition suites.
- Four packaged Director checks passed. These covered camera choice and persistent preferences, seeded biology with receiver isolation, real mission evidence with both replay paths and exact review after reload, and paired mobile-width display with stale suppression.
- Existing camera wall checks passed on three local cases and one paired browser case.
- Seven-day isolated docked campaign passed with 10,080 actual simulated minutes, 20 crew, no deaths, two startup journal entries, no resource audit errors and exact reload. Drone launches and autonomous crew missions were disabled for that campaign.
- The screenshot is an actual paused technical fixture, not the user's voyage. Local Python unittest runs emitted test-server socket cleanup warnings. No physical Windows, Android, TV or antivirus validation. The private voyage backup was unavailable in this workspace.

Run from ICARUS with Node and Python Playwright plus Chromium. Set ICARUS_CHROMIUM to the local Chromium executable if needed.

    node --test test_activity_director.js test_camera_ops.js test_derelict_reactivation.js test_event_camera.js test_observation_model.js test_telemetry_packet.js test_telemetry_cadence.js test_drone_escort.js test_drone_ops.js test_drone_patrol.js test_specimen_life.js test_knowledge.js test_expedition_ops.js
    python test_activity_director.py
    python test_camera_operations_ui.py --suite local --report wall.json
    python test_camera_operations_ui.py --suite remote --report remote.json
    python -m unittest test_derelict_integration.DerelictIntegration.test_wy_seven_day_quiet_whole_engine_coupling_and_weekly_persistence

## Investigation notes

A preliminary playback check selected a field reconstruction but asserted against the drone player. The two actions now carry distinct labels and the browser suite exercises both players. A subsequent packaged test caught a separate synchronization defect. The report cache could lag the displayed voyage tick, so reviewing the list and immediately reloading the same save surfaced older evidence. The host now refreshes mismatched reports before building the director projection. This preserves late-arriving records without resetting the voyage cursor.
