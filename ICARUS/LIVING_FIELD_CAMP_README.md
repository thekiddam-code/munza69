# ICARUS — Living Field Camp Update

A cumulative web update over Phase4.9 Camera Operations: real camp occupancy, autonomous visiting-crew service rotations, private sheltered rest, finite supplies and observed exterior activity. Includes prior camera banks and voyage-recovery fixes.

## Install on Windows

1. Export a fresh **complete voyage backup** and keep it as the pre-update rollback point. Save/commit and wait for the durable queue to finish. Close ICARUS and stop the companion normally.
2. Extract this ZIP separately. Its manifest accepts the published Phase4.9 Living Specimens Lite, Voyage Recovery update, or Camera Operations update. Check each installed changed file against an `accepted_before` SHA-256; `null` means absent in that supported baseline. Unknown variants need a matching patch. `Get-FileHash .\web\icarus.html -Algorithm SHA256` is a read-only example.
3. Back up the installed `web` folder outside the application. Copy **all23 web files** from this update into the same existing `web` folder, keeping their names. Keep all server/configuration, soundboard_data, pairing and saves untouched.
4. Restart using the same launcher, hostname, port and browser profile. Hard-refresh host and paired UMBRA browsers. Wait for genuine initialization/writer readiness, then select **ENTER ICARUS**. Do not clear browser storage or import a blank voyage.
5. Check your crew, episode/time and world history. Open the camera wall's **Asteroid / Field** bank and **Asteroid surveillance operations**. The **Living Field Camp** section appears when a legitimate report of a deployed camp has arrived. A camera still requires real suit/drone coverage; there is no new omniscient fixed feed.

Existing saves migrate additively. Past occupancy is not invented. New service appears only when an actual expedition reaches an existing deployed usable camp and crew needs/resources justify it. The update does not force a deployment or promise activity within a fixed wall-clock time. Existing optional deployment, recall and recovery controls remain available.

## What to observe

- Crew approach a real station, take an eight-minute suit-safe rest/ration break or qualified equipment inspection, then exit and rejoin their mission. Another crew member acts as lookout; rotations have a finite budget.
- Rest draws finite vehicle food, water and battery power; suit oxygen and normal field safety still matter. Low power, unsafe equipment/site or recall interrupts service.
- The exterior shows actual entry/exit activity and tent occupancy markers. Resting people are hidden from ordinary suit/drone feeds; Follow Crew can temporarily lose private coverage.
- Received reports show crew/service/stage and recent outcomes with report timestamps. Disconnected reports are stale, not live truth. Existing event-only recording remains in effect.

## Rollback

Export another complete backup after upgrading. To return to the old engine, save/stop normally and restore the backed-up web folder. **Do not advance a new occupied-camp save in that older engine**: its validator requires empty camp occupancy. Use the pre-update complete backup in a separate browser profile/origin, preserving both the current installation/profile and post-update backup. Returning to that older timeline forfeits its later progression; this is not a lossless downgrade. To keep all new progress, stay on this compatible engine or request a forward fix. Never remove occupancy/history manually to force acceptance.

## Test on the actual laptop / tablet / phone

Verify matched crew/time/status across host and paired browser; no second remote simulation. During an intended expedition, verify real arrival, camp report age, approaching/service/exiting poses, privacy, finite resources and actual physical recovery. Save/restart during a service; check it continues rather than charging again. Test an authorized recall only when intended. Check touch/portrait/landscape layout, boot readiness and existing soundboard separately.

Overnight habitation, relief-shuttle missions, new camp resupply, medical treatment, field drone charging and tent interiors are not implemented. No gym or new universe content. See ARCHITECTURE.md and VERIFICATION.md. Actual Windows/Samsung/native APK/TV/audio/antivirus testing was unavailable; do not disable antivirus protection if a detection occurs.
