ICARUS / UMBRA - MATCHING REPAIR FOR YOUR chat.zip

You do NOT need to install the three older patches one at a time.
This repair adds their missing host endpoints to your NEWER server while keeping
your macro editor, bulk volume editing and existing soundboard code.

1. Save your current voyage, stop the companion normally, and keep your backups.
2. Extract THIS repair ZIP into a separate folder, for example on the Desktop.
   Do NOT overwrite your original installation with all the loose files.
3. Double-click UPDATE_AND_ORGANIZE.bat in the extracted repair folder.
4. Paste the ORIGINAL folder path containing the server.py you actually run.
   Do not select the small chat folder made just for uploading files.
5. After success, open the ORIGINAL folder and double-click 00_START_SERVER.bat.

CHECK_ONLY.bat previews matches/changes without writing anything.
The repair refuses changed/unrecognized code, linked paths and a running server.
If it stops, keep the original folder and send the displayed error. Do not copy
an older server.py over this installation to force a previous installer to run.

WHAT IS ALREADY PRESENT IN YOUR SUPPLIED FILES
- Bulk sound import and 512-sound / 256 MiB library support.
- Desktop macro editor and revision protection.
- Batch sound metadata/volume editing.
- Soundboard fullscreen and longer save timeout feedback.

WHAT THIS REPAIR ADDS
- Paired Sonar / Switch to Arctis API for four playback channels.
- Save Clip request/status APIs with the saved macro and new-file observation.
- Rocket League chat-then-sound API using your existing soundboard/player/output.
- An easy-to-find 00_START_SERVER.bat at the top of the original folder.
- 01_START_HERE.txt and 02_HOST_ACTION_SETUP.bat.

LAYOUT AFTER APPLYING
  00_START_SERVER.bat          <-- USE THIS EACH TIME
  01_START_HERE.txt            <-- simple local instructions
  02_HOST_ACTION_SETUP.bat     <-- optional Moments folder / saved macro setup
  _UMBRA_DOCUMENTATION/        <-- recognized unchanged historical documents
  _UMBRA_TOOLS/                <-- setup helper and applied-code record
  _UMBRA_BACKUPS/              <-- reversible code/organization backup; keep it
  server.py, *.py, web/        <-- necessary application/runtime; leave in place
  soundboard_data/             <-- your existing private library; untouched
  [existing settings/data]     <-- untouched

No original file is deleted. Only documents listed in the original release
manifest AND still matching their hash are grouped. Modified/unknown documents
stay where they are. Historical document paths refer to the main application
folder; the document bytes themselves are unchanged. The old starter remains.
Your original BUILD_MANIFEST.json remains as historical evidence; the separate
_UMBRA_TOOLS/APPLIED_UPDATE.json records this code overlay, not a new simulation.

Keep the same browser profile, hostname and port. Never clear browser site data.
The voyage lives in the browser, not in these Python files. This kit does not
migrate, reset, downgrade, import or start a fresh voyage. Soundboard settings,
WAVs, pairing files, recordings, Sonar Mic and VoiceMeeter are not modified.

ANDROID
Use UMBRA Mobile 3.4 / version code 10 for the two silver buttons and sound after
chat. This PC-only upload cannot tell us which APK is installed on your device.
Install the matching APK over your existing app to preserve native settings.

MOMENTS / ACTUAL AUDIO
02_HOST_ACTION_SETUP.bat is OPTIONAL. Use it while stopped if the actual Moments
Storage Location or saved Save Clip macro still needs configuration. Blank answers
keep current choices. Match the binding in GG. Save Clip uses synthetic scan codes,
which GG may still reject. A new file observation is not a certified Gallery clip.
No actual Windows/Rocket League/audio routing was tested in this cloud environment.

ROLLBACK
Save/stop normally. From this extracted repair folder run:
  py -3 support\repair.py "C:\original\ICARUS" --restore "C:\original\ICARUS\_UMBRA_BACKUPS\BACKUP_FOLDER"
The console printed the exact backup folder during install. Restore refuses changed
code/documents and keeps current private settings. Keep this kit and its backup.
For just code/starters without grouping documents:
  py -3 support\repair.py "C:\original\ICARUS" --apply --no-organize

See support/AUDIT_REPORT.md and support/TEST_RESULTS.txt for evidence and limits.
