# ICARUS Phase 4.9 — Voyage Recovery Web Update

This small update fixes stalled local biological exploration and the oversized Remote Deck telemetry preview. It updates four files under the existing `web` directory. It does not replace ICARUS, import another world, update UMBRA audio, or change your server/configuration.

## Install on the Windows host

1. Keep your complete voyage backup. If ICARUS has continued running, export a fresh complete backup too. Commit/save and wait for the durable save queue to finish.
2. Close the authoritative ICARUS tab and stop the companion normally. Keep the original installation and browser profile. Do not force-stop a pending save, clear site data or start a new voyage.
3. Extract this ZIP into a separate folder. Back up the three original files `web/icarus.html`, `web/frontier.js` and `web/telemetry-packet.js` outside the live `web` folder.
4. Check that the original three files match the **before** SHA-256 hashes in `manifest.json`. From the original installation directory, PowerShell can read them without changing anything:

   ```powershell
   Get-FileHash .\web\icarus.html, .\web\frontier.js, .\web\telemetry-packet.js -Algorithm SHA256
   ```

   If they differ, retain the installation and request a matching update. Do not force an update into an unknown build. This package targets the published Phase4.9 Living Specimens engine; unrelated updated UMBRA files are outside its scope.
5. Copy the package's four `web` files into that original installation's `web` directory, replacing only the three matching existing files and adding `local-operations.js`. Copy all four together. Do not copy over any config, pairing, soundboard, recording or save directory.
6. Restart using the **same existing launcher**, hostname, port and browser profile. Hard-refresh the PC ICARUS page to load all new scripts. Keep the writer protections; wait for genuine readiness, then select **ENTER ICARUS**. No backup import is required to apply this code update to your existing voyage.
7. Verify your crew, episode/time and records before leaving it running. The Remote Deck Bridge should link instead of reporting an oversized preview. Observe navigation's explanation, Missions → Active and Ship → Systems → Living Specimens / Containment. The B03 camera displays actual returned occupants. Refresh paired terminals too.

The package contains source web files and documentation, with no executable installer, batch launcher or driver. This does not constitute antivirus clearance. Do not bypass a security detection; report the exact file/detection if one occurs.

## Expected behavior

On an eligible autonomous voyage, SOL can return to the asteroid operating site using real fuel and travel time, then resume existing physical expedition work. It does not create a specimen aboard or guarantee an encounter. In the supplied-voyage development replay, the first returned/cared-for subject appeared after five simulated days; that measurement is not a promise of an identical wall-clock wait on your PC. Pauses, holidays, simulation rate, crew availability and captain intervention still matter.

Captain hold or a deliberately selected course remains authoritative. The existing navigation **Resume autonomy** control permits autonomous local return again. Do not change simulation speed to disguise a scheduling problem. The update does not alter your selected pacing.

An observation preview may omit older historical paragraphs to fit the existing110,000-byte transport bound. Complete saves, known maps and original recordings remain on the host. Authentic captures retain their existing provenance; no omitted footage is invented.

## Rollback

Save/export before and after updating. Stop normally and restore the three backed-up Phase4.9 web files. The added `local-operations.js` is inert when the old HTML no longer references it. Keep the current voyage and full archives; do not import a blank/older world to roll back this code-only update. The old scheduling/preview bugs can return. Do not roll back a post4.9 world to a pre4.9 engine that does not understand its organisms.

## Verification limits

See `VERIFICATION.md`. Automated tests run on Linux Chromium with a real companion HTTP handler, source engine, storage and isolated copy of the supplied voyage. They do not establish actual Windows, Samsung, TV or antivirus behavior. Your private backup, source history, audio, config and screenshots are not included in this ZIP or published to GitHub.
