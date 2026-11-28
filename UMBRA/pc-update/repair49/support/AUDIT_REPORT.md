# Audit of user-supplied chat.zip

The inspected upload is 43,436 bytes and contains eight files under `chat/`. It is a code subset, not the entire installation. The large original ZIP could not be transferred (32 MiB environment limit); no claim is made about unprovided files or the running PC.

| Feature | Finding in supplied code |
|---|---|
| Bulk sound import | Present in soundboard.js; library already supports 512 sounds / 256 MiB. Do not overwrite with the earlier bulk package. |
| Macro editor | Present in server.py, including local-PC/auth/revision checks and hotkey timing. |
| Bulk sound volume editing | Present in sound_library.py, sound_service.py and server routes. |
| Soundboard fullscreen/save feedback | Present in supplied soundboard.js. Other UI assets were not supplied. |
| Switch to Arctis | `/api/sonar/arctis` absent from supplied server. |
| Save Clip with request/file status | `/api/moments/save-clip`, `/api/moments/clip-status` absent. |
| Chat followed by sound | `/api/rocket/chat-sound` absent. |
| Host action modules | Neither was in the upload; existence elsewhere on the PC was not established. They cannot be used through the missing routes. |
| Actual saved audio output / clip folder / pairing | Not supplied; retained, never guessed or reset. |
| Installed Android version | Cannot be determined from these PC files. Current matching APK is 3.4 / code 10. |

The supplied server's normalized SHA256 is `2728f2734a7664ff0bad67c8f3da77e33417a846686e852c3b22dc46036f8e65`. Previous host-action installers expected the older `e03caaa463b0ac0f22fe848fefd11639c1891062fbb65417932a255223f33d64` baseline (or its host-action successor). They would refuse this newer code. Replacing it with their full server would discard the macro-editor/bulk-edit changes.

## Matching repair

The repaired server has only reviewed additive imports, controller construction and authenticated routes; reversing those additions exactly reproduces the supplied server. Its macro editor, revision guards, hotkey timing, request limits, bulk sound endpoints, simulation/bridge, TV shared backend and native audio wiring are preserved. Existing requirements are unchanged. Host actions and chat sequencing reuse the previously tested standard-library modules, rather than another soundboard or connection system.

Only server.py, the two modules, starter/readme/setup tools and a separate applied-update record are written. The supplied soundboard/library/service/backup/requirements/original starter are checked as matching guards and retained byte-for-byte. The original release manifest remains historical and is not relabeled as a new simulation freeze.

Organization is conservative: up to 116 known root Markdown documents are eligible, but only an existing unchanged hash match is moved to `_UMBRA_DOCUMENTATION`. Unknown, edited or conflicting files stay in place; runtime/data/backups remain at their original paths. The exact moves are recorded in the private code/organization backup journal for rollback. All original file bytes are retained. No unknown directory cleanup is attempted because no full directory listing was supplied.

## Verification and limits

See TEST_RESULTS.txt and test-run.log. Fixtures use the actual supplied library/service and repaired HTTP handler, generated WAVs, fake Windows playback/keys/Sonar and isolated settings. They verify the original macro editor/bulk volume behavior, new paired actions, actual Enter-before-SoundPlayer ordering, unchanged output/audio bytes, installer/check-only/idempotence/CRLF handling/rollback, running-server refusal, linked-path protection and reversible verified-document grouping. Native Android is unchanged; its previous 3.4 tests are not recounted as new runs.

This is a prepared matching repair, **not a live PC installation**. Windows BAT execution, actual GG version/routing, physical microphone/VoiceMeeter state, playable Moments capture, Rocket League delivery, audio audibility and performance remain device checks. GG may reject synthetic Save Clip input. Only the provided code subset was audited; no current private library or actual voyage was inspected or backed up here.
