# Camera operations update

Baseline: verified voyage-recovery release528f0cd. Branch: codex/phase49-camera-operations. User requests three selectable camera banks, discoverable field surveillance, two persistent asteroid/derelict active-mission indicators and visual fidelity closer to existing ICARUS cameras.

Milestones: A) read-only compact source projections, physical camera/link rules and mission indicators; B) shared camera-wall bank UI, relocate existing drone controls and connect mission navigation; C) original detailed field/derelict art using existing renderer/crew assets; D) deterministic, browser, private-save/remote/telemetry and package verification.

Three domains: Ship, Asteroid/Field and Derelict. Four previews/page, primary focus, optional automatic domain cycling, existing pin/follow/manual controls. Preserve preferences separately from saves. A docked or disconnected camera stays selectable with an explicit reason; it does not receive invented live pixels. FUC location/power/last reports use existing received DTOs; no new fixed camp camera, interior views, field equipment or forced deployment.

Mission indicators come from current manifests, with explicit staging/active/returning/unconfirmed contact and stale/paused states. Clicking opens the matching bank. No new scheduler, world authority, save reset or clock change. Derelict cameras reuse the existing25-camera inventory/six damaged identities. New source projections must respect physical ship position, power, docking, received information and actual observed crew presence. Do not expose unseen objects or dormant biology.

Related backlog recommendation included in the interface: last-contact age and honest unavailable reasons. Larger camp services, new expeditions, gym, new lore and permanent camera hardware remain out of scope. Audio/microphone and external device settings remain untouched. Use compact descriptors expanded by the shared renderer so new banks do not recreate the telemetry-size regression; do not raise limits.
