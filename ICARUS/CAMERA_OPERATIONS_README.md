# ICARUS Phase 4.9 — Camera Operations Update

Three camera banks, two mission lights and clearer external surveillance, on the existing Phase 4.9 voyage. This cumulative web update also includes the earlier voyage-recovery/telemetry fix. It preserves your world and current UMBRA audio/server configuration.

## Windows installation

1. Export a fresh **complete voyage backup**, commit/save and wait for the save queue to finish. Keep your existing full installation and browser profile.
2. Close ICARUS and stop its companion normally after saving. Extract this update into a separate folder.
3. `manifest.json` lists every changed web file, accepted original/recovery hashes and the new SHA-256. Check the installed files against an `accepted_before` hash. `null` means the file must be absent in that supported baseline. Unknown versions need a matching update; do not overwrite them blindly. You can inspect a file without changing it with `Get-FileHash .\web\icarus.html -Algorithm SHA256` in PowerShell.
4. Back up the installed `web` folder outside the application. Copy **all 21 files** from this package's `web` folder into the same existing `web` folder, preserving their names. Do not replace any other directory or configuration. No launcher, driver or audio setup is included.
5. Restart with your existing launcher, **same hostname, port and browser profile**. Hard-refresh ICARUS and paired UMBRA browsers. Wait for real readiness/writer ownership, then select **ENTER ICARUS**. Do not clear site data or import another world to install code.
6. Verify your crew, episode/time and history. The top ASTEROID and DERELICT lights open the corresponding camera bank. Or use **Bridge → camera wall**, choosing SHIP, ASTEROID / FIELD or DERELICT. Enable **Cycle banks** if wanted; it is initially off. Open **Asteroid surveillance operations** below the wall for drones, the received map, FUC status and recordings. Missions → Active has a shortcut.

No save import or world reset is required. UI preferences remain outside the save. This package targets the published Phase4.9 Living Specimens Lite or its Voyage Recovery web update. All files must match either supported baseline; custom modified variants need review. Keep working UMBRA sound files, `soundboard_data`, pairing and config untouched.

## What the lights and feeds mean

Lights represent actual active crew manifests and reported drone sorties. Amber/unconfirmed means a mission remains active without confirmed contact; it does not assert everyone is safe. A deployed camp alone is not an active mission. Stale remote telemetry is labeled unknown. Selecting a light or camera does not dispatch anything.

The field strip shows received FUC location/report age or explicitly says unavailable. A missing rover in C03 is insufficient evidence of its whereabouts. Damaged WY cameras remain damaged. The WY network is available only with actual docking/site/power conditions. Cameras are source-backed procedural simulation views; schematic reconstruction labels remain visible. A drone outside coverage cannot stream a replacement image. Event clips require genuine recorded events and actual captured frames; no footage is invented for previously missed events.

## Backup and rollback

Keep pre-update and post-update complete voyage exports. To roll back this code update, save, stop normally and restore the exact backed-up web folder. Do not restore an old or empty voyage just to restore the interface. New adapter files are inert when old HTML stops loading them. Rolling back to the original Phase4.9 runtime can bring back the earlier local-mission/preview bugs; do not use a pre4.9 engine to advance a post4.9 world. Preferences for new camera banks can remain; they do not affect the world.

## Manual checks on your laptop / phone / tablet

- Same crew/time/mission phase on the authoritative laptop and paired terminal; paused and offline/stale labels correct.
- Select each bank, page/pin/promote previews, reload and verify preference retention. Follow Crew should switch only to available real coverage; private rooms remain unavailable.
- Use Missions → Active shortcut and view FUC/drone report age. Existing management commands still require authority; test only a mission you actually intend to run.
- During actual drone activity, view its feed/recordings; losing contact must show unavailable. An already damaged WY camera must explain why it has no image.
- Check portrait/landscape touch controls and existing custom bridge layout. No automatic world reset or second remote simulation.

See `VERIFICATION.md` for executed software checks and `ARCHITECTURE.md` for limits. Actual Windows/Samsung hardware, native APK, TV and antivirus checks were not performed here. Do not disable security protection to install this update; report any exact detection instead.
