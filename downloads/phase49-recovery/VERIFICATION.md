# Voyage recovery hotfix — verification

Runtime baseline: Phase4.9 `780108d56646982c323b3a4b82c74a2268a0bd60`. Repair runtime commit: `4249610` on `codex/phase49-voyage-recovery`. This is a source-based four-file update, not a new simulation or a claim that the whole final game is complete.

## Actual supplied-voyage result

The user's complete Episode5 export was inspected from its ZIP without executing uploaded instructions or changing the original file. It contained a58,081,621-byte JSON backup, twenty crew and44,120 source-history records. `historyComplete` and durable export integrity were true, with no export warnings.

The copied voyage initially had zero biological observations/collections, four empty intact fixtures, no examined biological habitats and pending local orders while the ship was in orbit away from HOME. Local scanning last ran at tick3421 although the supplied voyage was at tick121764. Geometric exploration completion had allowed departure; off-site navigation never reconsidered unfinished local biological inspection work.

A disposable browser/server imported the actual full backup through the real backup UI and validation/staged-commit path. Crew, navigation, drone state, field recordings and exploration map were compared to the supplied source. Every original history record was compared by ID and complete content. Import added one legitimate restore record; it did not fabricate missing history.

With the repair, and with no creatures, resources, discoveries, missions or emergencies injected:

| Point | Result |
|---|---|
| Import | Tick121764; original twenty crew and all44,120 original source records retained |
| +1 simulated day | Real arrival at HOME; additional fuel burned1.4142135623731411; local mission in progress |
| +2–4 simulated days | Ordinary field work and readiness/recovery continued; no invented acquisition |
| +5 simulated days | One specimen physically collected, delivered to an enclosure and cared for; five observation events; no escapes, biological injuries or deaths |
| Save/reload | Exact technical snapshot equality; all original source-history records still match |
| Remote terminal | Emulated390px client receives the host's occupied enclosure; no local simulation/SpecimenLife controller |

After advancement, the archive contained46,847 records including real new activity; all44,120 originals were preserved exactly. Biology, economy, creature, systems, expedition, drone, knowledge and transit audits were empty at the recorded daily checkpoints. The source ZIP hash remained unchanged. The private save, records and screenshots are not distributed or committed. A screenshot of the actual procedural containment renderer was returned privately to the user; it is not physical footage.

## Telemetry cause and correction

The old full envelope from this voyage was153,297 UTF-8 bytes. Existing trimming still left110,374 bytes against the110,000-byte preview limit. The first engineering/biology-history trim corrected startup, but continued real activity exposed a larger112,857-byte post-recovery failure. Final reduction also handles mirrored compatibility histories and restricted historical observations, leaving their live rooms and provenance intact.

Restricted histories remain exclusively within the capability-protected `classified` object. Neither private text nor restricted omission counts are copied into ordinary telemetry. Restricted room provenance explains when its historical report preview is limited. Ordinary live crew, cameras, component values, enclosures, known map identities, archive identities, command receipts and writer authority remain. Only disposable history/recording previews are deferred; no canonical recording or history is deleted. The hard preview limit and server security limits are unchanged. A genuinely irreducible live-core packet can still fail explicitly rather than corrupt a save or silently invent a replacement feed.

The final existing-voyage integration test observed a maximum actual publish body of109,958 bytes, zero publish failures, and a LINKED Bridge before and after physical recovery and restart. The captured startup DTO reduced to105,439 bytes; a captured post-recovery DTO reduced to109,295 bytes without input mutation. A separate synthetic four-subject DTO stress check, explicitly not a simulation event, fit at109,389 bytes.

## Executed tests

| Suite | Cases | Checks |
|---|---:|---|
| Node unit/regression | 67 passed | Existing navigation/frontier/clock/schema/specimen/cadence tests; known-versus-hidden habitat selection; finite completed objectives; realistic return/fuel; shortages/emergencies; holds/course overrides; active drones/missions; deterministic mid-return reload; UTF-8 envelopes; mirrored/restricted histories and non-mutation |
| Fresh browser regression | 1 passed | Previously empty seed10101 now collects naturally within seven simulated days; original Xenomorph stays dormant; exact save/reload |
| Existing specimen browser suite | 6 passed | Physical delivery and science intake/cameras; interrupted power/privacy; actual cargo accounting; crew navigation/staging; source-backed emergency/weekly persistence; explicitly damaged disposable containment can escape without waking the original Xenomorph |
| Supplied-voyage browser/server regression | 1 passed | Complete private backup, history preservation, physical return, paid expedition/care, live telemetry, exact reload and read-only remote client |

The fresh and existing specimen suites were rerun against the final frozen runtime. The final private scenario took157.781 seconds on the cloud test machine, including large import, verification, explicit causal advancement, save/reload, remote and screenshot checks. This is not an isolated Windows throughput measurement or a wall-clock simulation-rate test.

Earlier development failures are retained separately as diagnostics, not passes: one concurrent large-import attempt exceeded its180-second harness wait, and two intermediate preview-repair attempts still failed after new activity. The latter led to the additional history handling. The precise cause of the earlier import timeout under concurrent workloads was not established; the final sequential import completed and preserved the full archive. No import safeguards, locks or validation were disabled to obtain a pass.

## Unavailable and remaining checks

- Actual Windows launch/file-copy procedure, Samsung tablet/phone hardware, native APK, TV, audio routing and antivirus scans were not run. Browser viewport emulation is not physical-device validation.
- No new90/180/365-day campaign is claimed for this focused repair. The fresh seven-day and supplied-voyage five-day recovery are the executed campaign evidence; earlier published Phase4.9 long runs are historical baseline evidence.
- No forced outbreak or guaranteed encounter was added. Existing containment can remain secure indefinitely. This repair does not finish new creature ecology, field art, reproduction or other deferred systems.
- Installation into the actual PC folder is not performed remotely. Apply only after checking the three baseline hashes, keeping a complete backup and stopping normally. Unknown engine variants need a matching patch.
- Very large live-core telemetry and resource-starved or explicitly held voyages remain genuine constraints; they receive explicit errors/holds instead of unlimited budgets or artificial success.

The code update does not contain any user backup, sound, pairing token, private world history or altered replacement voyage. Existing server and audio settings remain outside its four-file scope. Installation and code-only rollback are documented in the update README.

## Distribution checks

File: `ICARUS_Phase4_9_Voyage_Recovery_Update.zip` (171,770 bytes).

Source/documentation commit: `d3251d32954e7b3b2d7eb7dd5eece5866ee50016`; repair runtime commit: `4249610`.

SHA-256: `cda91375c923bd04ca384872fa139d12339bc2626382b37a2fa30f9fd51edb4e`.

The eight-entry archive passed CRC and byte-for-byte comparisons to the committed source. Its four-file overlay was applied to a disposable copy of the original released Lite; all three existing before-hashes matched, the new dependency loaded, and21 packaged Node cases plus one actual seven-day browser case passed. These are artifact re-executions, not additional distinct features counted above the75 regression cases. No private input/world/screenshot is present.

Download branch: `codex/phase49-voyage-recovery`. Existing main and original Phase4.9 release artifacts are unchanged. The private input and original Lite SHA-256 were rechecked unchanged after testing.
