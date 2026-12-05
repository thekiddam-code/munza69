# ICARUS — Drone Patrol & Fleet Maintenance Update

Cumulative source update including Living Field Camp, Camera Operations and Voyage Recovery. New: known-route surveillance patrols, rotating drone coverage, paid physical maintenance, expedition escort integration, camera following and last-contact recovery requests. Live coverage remains subject to actual conditions.

## Install / backup

1. Export a fresh **complete voyage backup** before upgrading. Save/commit and wait for the durable queue. Close the host ICARUS tab and stop the companion normally.
2. Extract separately. Check `manifest.json` accepted-before SHA-256 values against the existing installation. Supported published bases: Phase4.9 Living Specimens Lite, Voyage Recovery, Camera Operations or Living Field Camp. `null` means a new file must be absent. Unknown/custom modified builds require a matching patch—especially a modified UMBRA `server.py`.
3. Back up the installed **web folder and server.py** outside the application. Copy all **26 web files plus server.py** from this package into that same installation. Copy the complete matching set. Keep config, pairing, soundboard_data, audio routing and save files untouched.
4. Restart with the existing Windows launcher, same hostname/port and browser profile. Hard-refresh the host and paired UMBRA browsers. Wait for real initialization/writer readiness and choose ENTER ICARUS. Do not clear browser storage or import another/blank voyage to install code.
5. Check crew, episode/time, history and Bridge connection. No reset or backup import is required. Older saves gain patrol state only when the authoritative simulation next advances; a paused unadvanced save may initially show no patrol controls.

This is source-only, with no installer or new dependency. Server restart is required for the new exact typed paired policy commands. The update does not change your microphone, Sonar, soundboard library, TV configuration, or native APK.

## Use

Open the camera wall → **Asteroid / Field** → **Follow Available Drone**. The primary follows an actual received drone source; unavailable sources produce NO LIVE DRONE FEED. A manual camera/bank or Crew Follow returns control to you. Available cameras still respect actual signal, power, sensors, location and shelter privacy.

Open **Asteroid surveillance operations → Fleet Coverage / Last Contact**. Coverage aims for replacement coverage and may request a second paid chassis if resources permit. Conservation adds a rest interval between completed patrols. Apply the chosen preference explicitly. Hold Patrols queues safe recalls for patrol craft; Resume Patrols releases those recalled patrol holds. Global drone autonomy, manual launch and recall remain separate existing controls. Other authorized frontier/crew missions can continue during a patrol-only hold.

The roster shows reported/local dock states, maintenance and charging, last received tick/age/sector and actual dock service outcomes. Investigate Last Contact proposes an ordinary crew retrieval mission to a known last reported location; it can be refused by existing safety/resource/team rules and may find no drone. It does not teleport crew or disclose a drone's unknown current location.

Initial assembly, charging, physical transit and crew duties take real simulated time. No drone is added free on installation. The existing maximum is two registered chassis; lost craft require real recovery, and both may be unavailable. Patrols do not continuously film every sector or guarantee dramatic events. Recordings remain event-triggered and preserve capture/reconstruction labels.

Coverage competes with scientific surveys, crew escort, maintenance and ship resources. Active field drones block ship departure under the original safety rule; hold/recall before leaving. Ship/captain emergencies and safety constraints can produce gaps. Do not raise the clock multiplier to conceal a processing problem.

## Rollback

Export a separate post-update backup too. Stop normally and restore the backed-up web/server sources. **Do not advance the post-update world in an older engine**: older code does not understand patrol behavior and may reject occupied camp saves. Use the pre-update full backup in a separate browser profile/origin for an older timeline, keeping the current profile and post-update backup intact. That older timeline excludes later progress. To retain all new history, continue with a compatible engine or request a forward fix; never delete new state/history to force a downgrade.

## Actual-device checks still needed

On laptop/phone/tablet verify matched authoritative time and patrol preference, connected/paused/stale states, manual/follow camera handoff, temporary disconnect recovery, policy apply/hold/resume, actual docking/repair and known last-contact request feedback. Test only missions/recalls you intend to authorize. Check portrait/landscape touch layout and existing soundboard separately. Windows/Samsung/native APK/TV/AV and hardware audio were not available here; see VERIFICATION.md for exact executed software evidence and limits.
