# Phase 4.9 Camera Operations update

## Scope and changelog

This follows the voyage-recovery update. The existing camera wall now has Ship, Asteroid / Field, and Derelict banks, each with its primary camera, four previews, paging, pinning and optional twelve-second bank cycling. Cycling is off by default and yields to Follow Crew. Selection, pins and bank preferences persist per browser, separately from voyage saves. Empty banks stay selected and explain missing coverage.

The original drone map, dispatch/recall controls, FUC Mobile status and received recordings are moved into a disclosure inside the camera wall. Missions → Active retains a direct shortcut. Two persistent header indicators show asteroid and derelict mission status and open the corresponding camera bank. Asteroid status includes reported drone-only sorties. Idle, active, paused, stale and unconfirmed contact have text as well as colors; there is no flashing alarm or automatic dispatch.

The small additional backlog improvement is a source-labeled FUC whereabouts / report-age strip. Absence from C03 is never treated as proof of a particular expedition location. Known damaged cameras and unavailable network links explain their condition.

External views use the existing ICARUS pixel renderer, character rigs, and cached layered room art. Field views add original surface/cavern strata, industrial interiors, meaningful equipment-power presentation and existing rover/camp overlays. These are procedural views of simulation state, not physical footage or newly discovered locations. Derelict compartment positions remain schematic. No new cameras, encounters, specimens or repairs are created by opening a bank.

## Boundaries

`camera-ops.js` is a pure adapter over existing mission manifests, reported drones, docking/receiver conditions and existing 25-camera inventory. Six damaged camera identities remain damaged. WY link availability now requires the ship to be at HOME in orbit, docked and receiving sufficient security power; a retained docking flag while traveling cannot provide a live feed. Actor projection requires an actual onsite derelict manifest and living member physically assigned there. Unseen objects are not included.

`mission-lights.js` consumes these descriptors, with stale state supplied by the connection controller. Its buttons use a separate `data-mission-location` attribute so the older location navigation cannot intercept them.

`observation-ui.js` owns only presentation. Host and paired terminal use the same bank selection, privacy filters, unavailable labels and source-covered Follow Crew. The remote client still has no simulation kernel. `operational-ui.js` composes the received compact surveillance descriptor into camera views. Old pinned ship monitors remain available in a separate disclosure.

`observation-model.js` adds external views locally; `companion-view.js` and wire snapshots suppress expanded WY views to avoid repeating 25 rooms in multiple compatibility envelopes. A compact descriptor (about 1.2 KB in the supplied-voyage fixture) is expanded on the terminal. The existing 110,000-byte transport constraint stays in place, with 192 bytes reserved for the host authority envelope. Canonical history and recordings are not trimmed by this UI.

The existing bounded event recorder now samples actual displayed drone pixels from the main wall and previews as well as the relocated drone panel. A per-camera 125 ms gate avoids double sampling. No sampling while paused, catching up or without authoritative ownership. The original event requirement, local custody, maximum 10 frames and 98,304-byte retained clip bound are unchanged. No continuous durable recording or invented missing clips.

`field-art.js` uses a presentation-only hash, never the world RNG; its background cache is bounded to 32, alongside the existing bounded room cache. Lighting is applied by PixelCamera. Animation/render scheduling remains separate from simulation progression.

## Persistence and migration

No new world schema or destructive migration. Crew, history, resources, maps, drone custody, recordings, clock and writer lock remain owned by their existing controllers. UI preferences extend the existing localStorage preference record and accept older records. Older hosts lacking the new descriptor retain their ship views, but need the host update for new derelict banks/lights. Install all matching web files together.

The cumulative package includes the previous voyage-recovery files and its optional navigation autonomy-suppression field, preserving captain holds and manual routes. No configuration, audio library, server, driver, pairing token, backup or private voyage is packaged.

## Deliberate limits / next work

This is an observability update, not a new expedition controller or expanded ecology. Existing sensor coverage and docking limits remain real. A disconnected drone cannot provide live pixels; old clips are not retroactively fabricated. Derelict room art shares ICARUS layouts, rather than claiming surveyed furniture coordinates or occlusion-aware vision. There is no added fixed camp/FUC camera or interior occupancy view without a real source. Camp-service rotations and tent occupancy are sensible future backlog work, requiring their own physical state and observation rules.

Physical Windows/Samsung/TV/native APK, real network roaming, audio and antivirus validation remain manual. Browser viewport tests do not certify those devices. No new long-duration campaign is claimed for this focused UI update.

## Security / system review

This patch adds no network endpoint, shell execution, executable payload, dynamic downloaded asset or system modification. Existing paired telemetry, dispatch and media-transfer paths remain in use. Local rendering and browser preference storage are the only new presentation paths; only the established authoritative event recorder writes actual captured event media. No microphone, Sonar, firewall, antivirus, startup task, driver or Windows setting is changed. The development-only ZIP builder reads committed Git objects and writes a reproducible archive; it is excluded from the runtime package. This is a source review, not malware-scanner certification.
