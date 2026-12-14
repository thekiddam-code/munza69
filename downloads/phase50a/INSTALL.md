# ICARUS 5.0A · Activity Director

This five-file web update requires the **Concurrent Expeditions & Derelict Reactivation** build (4e88789). It is not a standalone installation. No server, driver, audio library or native APK changes.

## Windows installation

1. In the active PC voyage, commit the durable save and export a complete backup. Confirm it exists. Stop ICARUS and the companion server, then back up the application web folder separately.
2. Check the installed build against the before hashes in manifest.json. Windows PowerShell Get-FileHash can check individual files. A null before value means a new file. If files differ or you use a customized build, reconcile the differences before installing.
3. Extract this update into a temporary folder. Copy the five files inside its web folder into the existing web folder beside server.py. Keep the other files. No soundboard, settings or browser data needs to move.
4. Use the existing Windows launcher, PC browser profile and host address. Refresh the PC and paired browser pages. Use Ctrl+F5 if assets are cached. Keep the same origin and wait for writer ownership. Never clear site data. If the expected crew or voyage is absent, stop and check the profile and address before continuing.

## Observe

Select Activity Director beside the mission indicators on the PC or the paired UMBRA browser. The panel is also in the camera wall.

- Happening now ranks visible hazards, specimens, tasks and field activity. Select Watch live or View camera for an actual available procedural view. Paused views stay paused.
- While you were away shows retained evidence since the last explicit review on this browser. First use shows recent available evidence. Select All sources and Mark reviewed to acknowledge all listed sources, including rows below Show more. Older records arriving late may still appear.
- Investigate opens received drone evidence or suit-camera state reconstructions. Other cards display report text and source references. T is the simulated voyage minute.
- Follow a person, specimen, camera, mission or bank. Following filters current views and retained evidence by the selected topics. No notifications or extra recordings are generated.
- Coverage & diagnostics explains dark or offline cameras, reported missions, patrol conditions and available evidence. A missing view does not establish an empty room.

History windows are bounded. Remote previews may contain fewer records. Follow and review preferences use local browser storage per origin, shared by voyages on that origin. They do not sync across devices or enter a voyage backup. A stale connection suppresses current views. No timing, encounter probability, scheduling, save schema or authority changes.

## Rollback

Stop the server and restore the complete backed-up web folder. Relaunch at the same address and refresh clients. No world downgrade or backup import is needed for this presentation change. Retain all backups, sound files and IndexedDB data.
