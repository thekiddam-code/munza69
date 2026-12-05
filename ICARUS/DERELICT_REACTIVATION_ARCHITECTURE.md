# Concurrent Expeditions & Derelict Reactivation

Baseline: Drone Patrol & Fleet Maintenance release6c6ed3d. This extends the existing two mission slots, team manifests, physical staging, knowledge, finite economy, creature/entity registries and camera renderer. No additional shuttle, global clock, universe, sound route or event scheduler is introduced.

## Transport and people

`mission-capacity.js` replaces blanket mission exclusion with one destination slot each. At HOME/orbit with a sealed docked collar, the asteroid can use the existing shuttle while the derelict uses C02. Two shuttle missions conflict. Existing unknown-transfer saves conservatively occupy the shuttle. A second team requires distinct unbooked members and six fit aboard with engineering and medical coverage. Existing suitability, six suits, paid supplies, emergency priorities and freight reservations still apply. Collar preparation consumes2 energy versus8 for a shuttle launch. Each manifest returns its own cargo and suits. Boarding/return halts during shared C02 shuttle pressure-cycle stages or if the actual collar loses power, safe atmosphere or usable doors; undocking is refused with collar users out. Existing legacy derelict travel remains a coarse connected-compartment model, not new continuous physics.

## Persistent interrupted vessel

`derelict-ops.js` registers initial conditions once from the existing universe seed: quiet55%, auxiliary technical fault20%, small biological niche15%, unidentified sheltering occupants5%, local instrumentation timing disturbance5%. These are initial world conditions, not fabricated historical events or acquired knowledge. No outcome is selected to fill cameras or mission quotas. Redocking/loading cannot reroll. Established visited/docked legacy voyages are registered as legacy without retroactively adding inhabitants, faults or past encounters.

Actual docking at HOME, ship power and the C02 electrical supply enable a finite coupling. B07 receiver condition/local power independently gate communications: a receiver outage withholds reports and images without disconnecting physical power. Up to0.03 energy/min is debited through the existing economy, leaving12 ship reserve. WY backup capacity4, operating cost0.01/min; startup needs30 powered simulated minutes. Stored backup may continue startup after disconnection. Warm-up/cooling and bootstrap progress persist. No automatic free repair; lack of energy produces honest offline feeds. An auxiliary fault affects camera circuits10–24 independently of the first ten compartments; six original damaged cameras remain damaged.

A received auxiliary fault can authorize an ordinary maintenance mission. Qualified engineer/scientist selection, supplies and physical C02 staging are reused. The team follows connected accessible rooms to Auxiliary Power12. Six work minutes require the engineer at the real equipment, adequate condition,0.2 carried spares,0.05 tools and0.06 carried energy. Powered testing clears the actual fault. Failed access, missing supplies and exhausted crew remain possible. No fictitious footage is supplied for the damaged camera at that location.

## Living processes and uncertainty

Biological initial conditions add two harmless small organisms to the existing organism registry. They remain dormant until actual power/warmth, move through the real accessible room graph and use a finite initial6-unit local biomass pool. Reproduction costs biomass/parent energy and is capped at four. They never use the generic Xenomorph predator routine. Existing sealed military adult/eggs are unchanged.

Occupant initial conditions use the existing entity registry with two unidentified people and a finite3-unit provision ledger. They awaken, shelter, avoid observed teams, move by adjacent rooms and can warn co-located crew. They are not added to ICARUS's crew roster. Their allegiance remains unknown; armed raider combat, negotiation and recruitment are deferred.

Timing initial conditions have a finite2.4-unit local source supporting at most three0.8-unit oscillator divergences and brief Signal Room feed interruptions. The authoritative clock never rewinds. Reports describe uncertain instrument discrepancies, not confirmed time travel or invented historic footage. True temporal encounter mechanics are deferred.

## Information and presentation

Only docked surviving powered cameras, received instrument records or actual local witnesses reveal new processes. Latent variant/hidden locations are never in remote DTOs. Disconnected telemetry is marked stale. Bounded64-event journal entries carry original ticks; received stored events explicitly say no video. Camera-wall WY diagnostics and the existing three banks show actual source availability; procedural renderings remain labeled reconstructions. Live crew follow can use an actual available WY camera. Remote UI loads DTO presentation only, never the new simulation kernel.

The existing paired command endpoint accepts only the exact `derelict:maintenance` action. Host authority, deduplication, save fencing and110000-byte preview limit remain. No audio, sound library, microphone, TV, native APK or device driver changes.

## Save compatibility

The optional `derelictOps` domain is lazily registered; old saves remain loadable without rewriting past state. Its validator checks finite quantities, conservation, bounds and journal structure. Existing organisms/entities remain in their original registries. Operational settings, startup progress, reserve, faults, repair, ecology, local clock discrepancies and received knowledge survive ordinary durable saves. Rollback uses an isolated pre-update backup; never strip new state or overwrite the continuing voyage.
