# Sora Atlas — spatial architecture (planned)
Status: design only; Living World remains 0.4.0 Alpha. The existing standalone Sora Atlas source and data format have not yet been audited. This specification does not modify either extension's runtime code.

## Goals
Game-like editable maps, not a grid of location cards. Hierarchy: world/region → city/district → building/estate/apartment → floor/room. Maps use visual terrain, roads, landmarks, walls, doors, furniture and clickable areas. Zoom, pan, selection and navigation work on desktop and mobile. No permanent map overlay on the reading screen. Open through Flower Launcher.

## Responsibilities
- Location Registry: stable IDs, parent IDs, map/layer references, name, kind, geometry, description, source, certainty and revision. A location has one authoritative record, reused by Household, Treasures and characters. Unknown location remains unknown.
- World/City Map: editable spatial geometry, paths, terrain and optional imported map illustration. Keep artwork separate from semantic geometry and scale.
- Estate Planner: floor plans with walls, doors, windows, stairs, room polygons and furniture; support courtyards, multiple floors and indoor/outdoor transitions. Render editable SVG/vector geometry independently of optional artwork.
- Route Engine: graph of connected locations with distance or range, unit/scale, direction, permitted modes, terrain, crossings, restrictions and temporary obstacles. Never infer world distances from an unscaled picture. Store estimates distinctly from canon. Return route, distance range, estimated duration range, confidence and reasons; return unknown when insufficient.
- Map generation: explicitly requested AI proposal of structured geometry and links; validate IDs, parent cycles, geometry, route links, bounds and connectivity. Preview and edit before accepting as canon. Image generation optional; illustration alone is not navigable data.
- Character locations: derive from confirmed RP events; do not move player or NPC merely because a route was computed. Preserve per-character knowledge/fog of war as future capability.

## Time and correspondence (P0)
Core TimeSource chooses a compatible external clock in read-only mode; no duplicate marker. Otherwise internal clock extracts story time from confirmed RP. No real device clock. Adapter availability and actual APIs must be verified. Preserve continuity on source switch; uncertain time is explicit.
Silk & Ink asks Atlas for route/distance and shared travel estimate; weather, terrain, mode, rest, season, urgency and world-specific magic affect range. Use a deterministic seeded estimate or confirmed narrative, never arbitrary user-entered hours as default. If no map, use contextual distance class and range; unknown is allowed. A due range permits arrival, not knowledge or forced player actions. Confirmed RP arrival overrides estimates. Receipt and reading remain separate. Delays/loss/interception only with permission. Rollback restores route/letter state. No background AI per movement.

## Integration boundaries
Atlas owns spatial facts; Core owns canonical timeline/branch journal and AI queue; Silk & Ink owns letter lifecycle; Household owns activities/resources; Treasures owns items; Heartstrings consumes confirmed meetings only; Mythos supplies magic constraints; Almanac supplies optional contextual reference. Do not duplicate maps, clocks or character IDs. Keep separate chat worlds; explicit reusable templates and import/export. Disabled module retains data and makes no requests.

## Stages
P0: audit standalone Atlas repository and sample exports; document migration/backup compatibility. Read actual time extension adapters. Define shared clock and route APIs, unknown-state handling and tests before changing delivery.
P1: editable location registry and route graph; simple visual map; floor-plan editor (walls/doors/rooms/furniture), hierarchy and navigation; integrate route service with Silk & Ink. Test mobile and desktop, rollback and disabled modules.
P2: contextual map generation, validation, imported illustrations and style themes, multiple floors, fog of war, optional travel events. No dependency on generated art for navigation.

## Acceptance
No card-only map; zoom/pan/select and editable geometry; route estimates with range/reason, no invented exact distance; external clock does not emit own marker; no required manual delivery timer; no automatic story movement; no loss of data when disabling or switching chats. Test old-data migration without overwriting originals, disconnected graphs, unknown scale, clock source changes, mobile readability, and branch rollback. All items are pending, not implemented.
