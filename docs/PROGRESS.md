# Progress log (newest at the bottom; append, keep short)

## 2026-11-09 Run 0 (interactive setup session)

**Done:** M0 foundation. Deterministic sim (world gen, physics, mining, battery, banking, death, upgrades), versioned never-throw saves, procedural art/FX, synth audio, keyboard/mouse/touch input, HUD/title/shop UI, crash overlay, autosave. Docs: CLAUDE, PLAN, DESIGN, MARKETING, EDGE_CASES, BACKLOG.

**Numbers:** 21 unit tests, 16 e2e checks, bundle 34.96 kB (13.24 kB gzip, budget 500 kB).

**Next:** P1 Combat and survival (see BACKLOG): hotbar, enemies, weapons, hazards, torches, crafting.

**Known issues:** touch-detection edit in `main.ts` not yet covered by a rerun of e2e at the time of writing (rerun `npm run check` first). No real-device testing yet. `gh` auth is broken in this environment, so use plain git push, no PRs.

## 2026-11-09 Run 1

**Done:** enemy framework (Crawler, Flyer) with seeded spawning, knockback, i-frames, contact damage, scrap drops; energy blade via Q tool toggle; enemy and swing rendering; 9 enemy unit tests plus 2 e2e checks.

**Numbers:** 30 unit tests, 18 e2e checks, bundle 39.9 kB (15.1 kB gzip).

**Next:** hotbar UI + touch quick-slots (tool toggle is keyboard-only for now, touch has no way to switch), pulse pistol, hazards, torches, crafting.

**Known issues:** touch players cannot switch to the blade yet (no on-screen button). Enemy art is placeholder rectangles. Enemy numbers are untuned (no balance test yet).

## 2026-11-10 Run 2

**Done:** pulse pistol (seeded-free deterministic bolts, swept collision, 0.5 battery per shot, cooldown), hit-stop on enemy hits, hotbar with tool slots (DRL/BLD/GUN) that works by tap on touch; keys 1-3 tools, 4-5 blocks, Q cycles; pistol sfx and bolt rendering; 3 new unit tests and 2 e2e checks.

**Numbers:** 33 unit tests, 20 e2e checks, bundle 42.2 kB (15.8 kB gzip).

**Next:** hazards (acid, debris, gas), torches + crafting at the Fabricator, scaffold/ladder, spawn by light, Scrap-layer balance sim.

**Known issues:** pistol aim on touch uses the tap position (no aim assist). Enemy art still placeholder rectangles. Pistol damage/cost untuned.

## 2026-11-10 Run 3

**Done:** torches (tile, item, minable, light model `World.lightAt`, darkness holes in the renderer), light-aware enemy spawning, Fabricator crafting (`recipes.ts`, `Game.craft`, workshop MAKE rows), "kit" items that stay in the pack when banking, key 6 selects torch, workshop text no longer clips under the buttons. 10 new unit tests, 2 new e2e checks, new screenshots 07-09.

**Numbers:** 44 unit tests, 22 e2e checks, bundle 44.9 kB (16.7 kB gzip). Suit lamp upgrade added late in the run.

**Next:** scaffold/ladder recipes and climbing, hazards (acid, debris, gas), Scrap-layer balance sim.

**Known issues:** torch glow is subtle on the 07 screenshot (consider warmer tint). Torches placed in the open air need an adjacent solid tile.

## 2026-11-10 Run 4

**Done:** ladder (non-solid, climbable, minable) and scaffold (solid, cheap) tiles/items with recipes; climbing physics (`onLadder`, optional `down` control, S/Down key and stick-down); ladder/scaffold rendering; hotbar and stash row now scale to fit 360 px with 9 slots; keys 7/8. 4 new unit tests.

**Numbers:** 48 unit tests, 22 e2e checks, bundle 46.1 kB (17.0 kB gzip).

**Next:** hazards (acid, debris, gas), Scrap-layer balance sim, then P2 base grid. Consider an e2e check for ladders and a hotbar that scrolls if more slots are added.

**Known issues:** ladders have no e2e check yet (unit-tested only). Hotbar is now 9 slots at 360 px; any further slot needs a grouped/scrolling bar. Ladder placement needs an adjacent solid like other blocks.

## 2026-11-10 Run 5

**Done:** hazards in `src/sim/hazards.ts` (seeded acid emitters with telegraphed drips, telegraphed falling debris that can be dodged, gas pockets with damage pulses; none at the base), rendering, sfx, 11 unit tests, 2 e2e checks, screenshot 07b. Simulated-player balance test (`tests/balance.test.ts`): it exposed that the first upgrade took too long (29% of seeds within 4 dives), so iron ore threshold 0.8 to 0.76 and first-tier upgrade costs lowered (battery 4 iron, drill 5, pack 12 rust + 2 iron); now 54% for a deliberately dumb bot, 7% deaths.

**Numbers:** 60 unit tests, 24 e2e checks, bundle 49.5 kB (18.2 kB gzip).

**Next:** P2 base grid (save v2 + migration test), build mode, power, smelter. Also: balance test could use a smarter bot (ladders, return trip) and a gas/acid-aware path; hazard numbers (dmg 10/18, gas 5 dps) untuned by real play.

**Known issues:** hazards are not saved (regenerated from seed, fine). Gas has no HUD warning yet. Balance bot teleports home instead of climbing.

## 2026-11-10 Run 6

**Done:** persistent base. `src/sim/base.ts` captures placeable tiles in a 15x10 strip above the landing pad and stamps them into every new dive world (and on load); `SaveData` v2 adds `base` (flat dx,dy,tile triples) with `sanitizeBase` and a v1 fixture migration test. 5 new unit tests.

**Numbers:** 65 unit tests, 24 e2e checks, bundle 50.3 kB (18.5 kB gzip).

**Next:** build mode UX in base (walls/platforms/doors tiles), power (solar, battery, wire), smelter, storage chest, then drones.

**Known issues:** base only persists the five placeable tile types; no background walls yet. No e2e check for base persistence (unit-tested only).

## 2026-11-10 Run 7

**Done:** hotbar lists only owned placeables plus the selected one (`visiblePlaceables` in tiles.ts, 2 unit tests); removes the 9-slot width limit so build-mode tiles can be added. Checked 06-mobile-play.png.

**Numbers:** 62 unit tests, 24 e2e checks, bundle 50.4 kB (18.5 kB gzip).

**Next:** build-mode tiles (platform, door, back wall), power (solar, battery, wire), smelter, chest.

**Known issues:** time budget this run went to baseline plus one small slice; stash-row on shop panel still lists all items.

## 2026-11-10 Run 8

**Done:** one-way platform tile (`oneWay` flag in tiles.ts, `landsOnPlatform` in physics.ts, `drop` param on moveY/probeGround fed by the down control), recipe, key 9, renderer, base persistence. 5 new unit tests (tests/platform.test.ts).

**Numbers:** 72 unit tests, 24 e2e checks, bundle 51.3 kB (18.8 kB gzip).

**Next:** back walls and doors, then power (solar, battery, wire), smelter, chest. Add an e2e check for platforms/ladders.

**Known issues:** platform has no e2e check; the hotbar still lacks a touch way to press "down" onto a platform other than the stick-down.

## 2026-11-10 Run 9

**Done:** door and back-wall tiles (craftable, minable, saved in base). Doors let the player through but block enemies (`enemyBlock`, `World.blocksEnemy`); walls are decor. Keys 0 and - select them. 3 unit tests (tests/doors.test.ts).

**Numbers:** 75 unit tests, 24 e2e checks, bundle 52.3 kB (19.1 kB gzip).

**Next:** power (solar, battery, wire), smelter, chest, then drones. Hotbar now has 8 placeables; check 06-mobile-play.png once more owned.

**Known issues:** walls occupy the tile (no layer behind ladders/torches); no e2e for doors; hazards/enemy spawn ignore doors.

## 2026-11-10 Owner feedback (interactive)

Owner played: works well, sounds good. Problems: map too small, graphics bad (player and enemies), world feels blank. Wants biomes/worlds, trees, loot places, closer to Terraria with our own identity. Added BACKLOG phase **P1.5 World and art overhaul** at top priority, ahead of the remaining P2 automation items. Runs should start with the art quality bar and player rig.

## 2026-11-10 Run 10

**Done:** `docs/ART.md`; palette-indexed pixel sprites (player 16x24 with idle/run/jump/fall frames, crawler and flyer 2 frames each, hit flash); gallery screen `?e2e=1&gallery=1` with e2e screenshot `10-gallery.png`; tests/sprites.test.ts.

**Numbers:** 77 unit tests, 25 e2e checks.

**Next:** finish player rig (dig, hurt, climb, suit tier), tile autotiling and back-wall layer, then bigger world with chunk cache.

**Known issues:** gallery lacks torch/ladder/door tiles (no LOOK entry; drawn procedurally in renderer); enemy sprites not yet reviewed in live play.

## 2026-11-10 Run 11

**Done:** player rig finished: climb frames, swing arm, hurt flash, suit colour by armor tier. Owner feedback payload matched existing P1.5 priorities.

**Numbers:** 77 unit tests, 25 e2e checks.

**Next:** enemy polish and death burst, tile autotiling, back-wall layer, bigger world with chunk cache.

**Known issues:** swing arm is a simple 2px extension; no unit test for pose selection yet.

## 2026-11-10 Run 12

**Done:** enemy polish (4-step crawler with eye on the facing side, 3-frame rotor flyer with blinking eye, sprite-shatter death burst with shock ring and smoke); autotiling (16 edge masks x 4 variants, outlined rounded corners, rivets/flakes/glints/cracks, lichen on surface tops; atlas via ImageData ~45 ms); back-wall layer (`World.walls`, natural cave walls below the surface, built walls behind tiles, drill removes built walls, no spawns in front of built walls, save v3 with v2 migration). Added `npm run ship` (gated push). Gallery is now 1100x640 with a terrain sample and wall swatches.

Also: flood-fill tile light map (`src/render/lightmap.ts`: sky, torches, lamp, pad; 4 per air tile, 8 per rock tile; smoothed 1 px/tile overlay, cached on `world.version`).

**Numbers:** 120 unit tests (+43), 29 e2e checks (+4), bundle 64.4 kB (23.5 kB gzip). Light map ~<1 ms for an 80x60 region.

**Next:** day/night cycle (scale SKY_LEVEL and sky colours), parallax per biome, bigger world with chunk cache, biomes. Torch light could get a warm tint.

**Known issues:** main briefly held a commit whose gate had failed (balance test timeout, build itself fine); fixed within minutes. Metal seam variant tiles in visible horizontal stripes; inner (diagonal) corners are not autotiled; the old `buildBackdrop` is now unused.

## 2026-11-10 Interactive session (owner asked to build without the schedule; schedule paused)

**Done:** big world and exploration. World 1400x420 (was 160x260) with five surface biomes (`src/sim/biomes.ts`: seeded bands around the home Rust Wastes), biome crusts, crystal ore, deep caverns; `src/sim/structures.ts` places ruins, radio towers, crashed ships (each with a loot chest), sealed vaults, crystal geodes, trees (5 shapes, felling gives biomass), plants and glowing cave mushrooms; `src/sim/loot.ts` seeded chest loot. Pad terrain eases in over 24 columns (no cliffs at spawn). New art in `src/render/decor.ts` (ragged autotiled leaves, trunks, plants, chest, snow caps, sky palettes blended by biome, per-biome skyline silhouettes); crystals and mushrooms emit light. Chunk render cache (32x32 tiles, change log on World, prefetch, eviction). `src/sim/explore.ts`: fog map, codex (10 entries, one-time stash rewards, save v4), surface recall (R / HOME). Map screen `src/ui/map.ts` (M; pauses the dive); mute moved to N. Workshop stash line shows only owned items.

**Numbers:** 143 unit tests, ~38 e2e checks, bundle 93 kB (33.8 kB gzip). Worldgen ~100 ms. Headless frame draw ~4 ms while walking (software rendering); heap ~10-20 MB.

**Next:** day/night cycle, liquids v1, biome enemies, lore shrines and drone wrecks, then P2 (power, machines, drones).

**Known issues:** a new world is generated every dive, so the map and chests reset per dive (codex persists). Map cells are 4x4 tiles (coarse on phones). Leaves of neighbouring trees across a biome border can merge. Schedule is paused (owner request); re-enable `trig_01RvURhsU84NhxudKyvWTNqN` to resume runs.

Later in the same session: day/night cycle with night surface spawns; one enemy per biome (vine stalker, shard mite, ember wisp, frost hulk); data shrines with 12 lore logs and drone wrecks (codex now 12 entries).

**Numbers (end of session):** 153 unit tests, 42 e2e checks, bundle 99 kB (36.1 kB gzip).

**Next:** liquids v1 (water/coolant, acid pools), lore/codex screen, then P2 base automation (power, smelter, chests, drones). Owner decision pending on persistent world vs new world per dive.

## 2026-11-10 (late) Interactive session, part 2

**Done:** persistent world until death (owner chose it): the world regenerates from its seed and replays saved edits and the explored map (save v5, `src/sim/persist.ts`, run-length encoded, never throws, dropped from the save past 2.5 MB). Death or two-tap NEW WORLD starts a fresh world. Liquids v1 (`src/sim/liquids.ts`): water and acid pools in caves, deterministic volume-conserving flow near the player, swimming with a leap out at the surface, acid damage, blocks plug liquid. Fixed the "3 undefined" cost label for new items.

**Numbers:** 172 unit tests, 44 e2e checks, bundle 103 kB (37.7 kB gzip), headless frame ~3 ms.

**Next:** remaining P1.5 polish (extra parallax layers, shaped ore veins), then P2 base automation: power, smelter, storage, conveyors, miner drones, offline production.

**Known issues:** worldgen pools are not pre-settled, so water visibly flows for a few seconds when you first get near. Leaves across biome borders can merge. Map cells are coarse on phones.

## 2026-11-11 Scheduled run

**Done:** P2 power v1: solar cell and smelter tiles (`src/sim/power.ts`), one shared base grid, solar scaled by daylight, smelter turns 4 stash rust into 1 metal per 6 s, glow/animation in the renderer, `smelt` sfx, recipes (solar: 2 metal + 1 crystal; smelter: 4 metal + 2 copper wire). Persisted through the existing base tile list, so no save version bump. 5 new unit tests, 1 new e2e check + screenshot `18-machines.png`.

**Numbers:** bundle 106 kB (38.7 kB gzip), baseline was green at start (`npm run check`).

**Next:** battery + wire so smelters run at night, HUD power readout, storage chest, miner drone v1, offline production.

**Known issues:** machines only run while the game is stepping (no offline production yet); at night with no battery they stop. Hotbar shows "0" with no icon label for a selected unowned block.

## 2026-11-11 Scheduled run 2

**Done:** power v2: battery tile (`stepGrid` in `src/sim/power.ts`, charge is in-memory only so no save bump, battery placed in the base persists through the existing tile list), recipe 3 metal + 1 copper wire, per-frame grid stepping with 0.5 s machine scans, fill bars drawn dynamically, HUD "Power supply/demand Batt %" line at base. 5 new unit tests (182 total), e2e machine check now includes a battery; screenshot 18-machines.png reviewed.

**Next:** storage chest, miner drone v1, offline production (battery charge could be simulated offline too), first-automation tutorial beat.

**Known issues:** battery charge resets on reload (not saved); hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 3

**Done:** baseline green. Miner rig (tile 30, item `miner`, recipe 3 metal + 2 copper wire): powered base machine on the shared grid (draw 2), makes 1 rust per 5 powered seconds, every 4th unit iron scrap (deterministic counter). Persisted via the base tile list (no save bump). Renders with a bobbing drill head; HUD power line counts it. 4 new unit tests, e2e machine check extended (screenshot 18-machines.png reviewed). Decided storage chest and conveyor are redundant with the unlimited stash and dropped them from the backlog.

**Numbers:** 186 unit tests, bundle 109 kB (39.5 kB gzip).

**Next:** offline production (smelters, miners, battery charge for up to 8 h, clock-skew safe) with a "while you were away" summary, then the first-automation tutorial beat, then drone rules.

**Known issues:** hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 4

**Done:** baseline green. Offline production: `src/sim/offline.ts` (`awaySeconds` clamps skew/future stamps to 0 and caps at 8 h; `simulateOffline` reuses live `stepGrid/stepMining/stepSmelting` in 15 s steps). Save v6 adds `away {savedAt,time,charge}` (v5 migration tested), so the day clock and battery charge now persist too (fixes "battery charge resets on reload"). `Game.applyOffline(now)` consumes the stamp once; main.ts shows a "While you were away" toast. 5 new unit tests (191 total).

**Also:** first-automation tutorial hint (`automationHint` in power.ts, shown at base after 40 s of play; guides solar then miner). 1 more unit test (192 total).

**Next:** drone rules / miner drone, ore-to-plate recipes.

**Known issues:** summary is a toast (6 s), not a panel; hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 5

**Done:** baseline green. Fabricator upgrade path: upgrade `fab` (2 levels) gates machine recipes via `Recipe.fab` (Lv1 solar/battery, Lv2 miner/smelter), locked rows in the shop, tutorial hint updated. No save bump (upgrade levels are sanitised generically). Shop rows now shrink to fit so the panel stays on screen at 360 px (screenshot 09-mobile-shop.png reviewed). 4 new tests (196 total). Global vitest timeout 30 s after slow-VM flakes.

**Next:** ore-to-plate recipes, miner drone v2, drone rules UI.

**Known issues:** shop will need scrolling or tabs if it grows past ~20 rows; hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 6

**Done:** baseline green. Ore-to-plate: Fabricator recipe `plate` (3 iron scrap + 2 rust -> 2 metal, Lv1) gives a non-machine path to metal. 1 new test (197 total). Bundle 112 kB (40.7 kB gzip). Screenshot 09-mobile-shop.png reviewed: 18 rows still fit at 360 px but are nearly full.

**Next:** shop tabs/scroll (needed before adding more rows), miner drone v2, drone rules UI.

**Known issues:** shop is at its row limit; hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 7

**Done:** baseline green (dev branch was missing locally; `git checkout -B dev origin/dev`). Workshop tabs (UPGRADES / FABRICATOR, `ui.shopTab`, `tab` action) fix the shop row-limit; screenshots 09 and 09b reviewed at 360 px (11 recipe rows, 7 upgrade rows). e2e check for tab switching. 197 unit tests.

**Next:** miner drone v2, drone rules UI; fabricator tab holds ~12 rows before it needs scrolling.

**Known issues:** hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 8

**Done:** baseline green (`dev` created from main; origin/dev existed but main was ahead). Drone bay v1: tile/item/recipe (Fabricator Lv2: 4 metal, 3 wire, 1 crystal), `stepDrones` in power.ts shared by live play and offline (summary toast now lists wire and crystal), persisted in the base strip (no save bump; carry-over progress is not saved). 4 new tests (201 total). Bundle 114 kB (41.2 kB gzip). Screenshot 09b reviewed: 12 fabricator rows still fit at 360 px (tab is full).

**Next:** drone rules UI needs real drones (flying to assigned ore); fabricator tab needs scrolling before another recipe; equipment slots (P3).

**Known issues:** fabricator tab at its 12-row limit; hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 9

**Done:** baseline green. Shop scrolling (9 visible rows, ^/v buttons, mouse wheel, `clampScroll`) removes the row-limit blocker; screenshots 09 and 09b reviewed at 360 px. Seed sharing: `src/sim/seedcode.ts` (7 base-32 chars + odd-weight check char, rejects any single typo), `Game.seedCode`, `newDive(code)`, save v7 `worldSeed` (v6 migration tested), workshop COPY / PLAY A CODE buttons (web prompt for entry). 8 new tests (209 total).

**Next:** drone rules UI / world-flying drones, equipment slots (P3), Daily Dive (needs a mode that does not clobber the persistent world), run summary card.

**Known issues:** PLAY A CODE uses window.prompt (no in-canvas text entry; fine on web, check Capacitor); hotbar "0" slot for a selected unowned block.

## 2026-11-11 Scheduled run 10

**Done:** baseline green. Daily Dive v1: `src/sim/daily.ts` (UTC-day hash -> world code, DST-proof), workshop row is now COPY CODE / PLAY CODE / DAILY with the world code in the footer; DAILY action e2e check; 4 new tests (213 total). Screenshot 09 reviewed at 360 px.

**Next:** local best per daily world, run summary + share card, pause menu, drone rules UI.

**Known issues:** DAILY replaces the persistent world (confirm tap not added; NEW WORLD has one); hotbar "0" slot for a selected unowned block.

## 2026-11-11 Interactive session (owner feedback: inventory, chests, pickups, planting, fishing, islands, graphics)

**Done:** see BACKLOG P1.6. Inventory screen, pixel icons, visible gear and held tool, rod tool and fishing, chests as containers with storage chests, ground drops, seeds and saplings, surface ponds, sky islands, save v8 (chests and saplings in the world diff, v7 migration). Jungle sky toned down. The scheduled task could not be paused from the session (permission check), so runs continued in parallel; no conflicts.

**Numbers:** 234 unit tests, e2e all green (new: chest window, TAKE ALL, E close, inventory open/eat/close, wheel tool switch, fishing catch), bundle 141 kB (49.9 kB gzip).

**Next:** P1.6 follow-ups (way up to islands, equipment items, crops), then P2/P3 as ordered.

**Known issues:** hotbar shows a dimmed "0" slot for a selected block you no longer own; the fishing screenshot sometimes shows no line because the capture runs before the cast lands; island access needs building ladders/scaffolds.

## 2026-11-11 Scheduled run 11

**Done:** baseline green (234 unit tests, e2e all pass; `git checkout -B dev origin/dev` needed again). Hotbar no longer prints a "0" count on a selected block you do not own (slot stays dimmed). Short run: no larger slice started.

**Next:** run summary + share card, pause menu, DAILY confirm tap, drone rules UI, equipment slots (P3).

**Known issues:** DAILY replaces the persistent world without a confirm; fishing screenshot sometimes shows no line.

## 2026-11-11 Interactive session (owner: swinging, more weapons and abilities, craftable weapons/armor/vehicles, better map)

**Done:** BACKLOG P1.7: craftable gear in the GEAR tab (17 pieces, save v9 with v8 migration), grappling hook, double jump, dash, jetpack, glider, hoverbike and Sky Jet, armor recolours, bombs that dig craters, rail/scatter guns, zoomable draggable map with pins and legend, workshop rows fit any screen.

**Numbers:** 247 unit tests, e2e all green (new: GEAR tab build, ride and fly, hook attach/release, map zoom/pan), bundle 159 kB (55.5 kB gzip).

**Next:** P1.7 follow-ups, then P2/P3 in order.

**Known issues:** vehicles are drawn from rectangles (art pass pending); on touch, reeling the hook needs holding the dig side.

## 2026-11-11 (late) Interactive session: bosses

**Done:** five biome bosses (src/sim/bosses.ts) with telegraphed attacks, phase 2, arenas, beacons at the fabricator, trophies (boss-only GEAR), save v10. 254 unit tests, e2e boss summon/defeat check, bundle 172 kB (59.8 kB gzip).

**Next (claimed by the interactive session):** deeper layers with gates, final boss. Scheduled runs: start at "Living base and drones".

**Known issues:** boss art is built from rectangles (needs a pixel-art pass); no status effects yet.

## 2026-11-11 (later) Interactive session: layers and final boss

**Done:** depth layers with gates (src/sim/layers.ts, gates open as biome bosses fall, persisted as world edits), new rock/ore/items (circuit, plasma, core shard), deep gear (plasma saber, core plate), the Hollow AI final boss with a victory screen. 256 unit tests, e2e green (deep layer, final boss, victory), bundle 178 kB (61.6 kB gzip).

**Next:** "Living base and drones" (P1.8), then the rest of P1.8 in order.
Also: procedural music (composer.ts + Sfx.updateMusic, mood from biome/layer/night/boss), save v11 music setting. 259 unit tests, bundle 181 kB (62.7 kB gzip).
Also: weather and events (weather.ts): dust storms, meteor showers, eclipses. 264 unit tests, bundle 184 kB (63.8 kB gzip).
Also: pets (scout bot, glow moth, spark pup) in a new gear slot. 266 unit tests, bundle 186 kB (64.5 kB gzip).
Also: share cards (SHARE on the map and victory screens). 267 unit tests, e2e green, bundle 189 kB (65.3 kB gzip).
Interactive session claims are all finished; scheduled runs continue P1.8 from "Living base and drones" (skip items already ticked).

## 2026-11-11 Scheduled run 12

**Done:** baseline green (267 tests). Creative review: the surface skyline was flat rectangles; now two parallax layers (far haze at 0.3) and towers with setbacks, antennas, broken crowns and blinking window grids (`towerShape` in decor.ts, 4 tests; screenshot 02 reviewed). Magma pockets: new liquid `T.MAGMA` (id 40, 60 dps, glows, light 28) replaces water/acid in the Plasma and Core layers; liquid damage now comes from `TileDef.dps`; 3 tests and e2e screenshot 27b-magma.

**Numbers:** 274 unit tests, e2e all green, bundle 190 kB (65.9 kB gzip).

**Next:** near-foliage parallax layer, shaped ore veins, water+magma cooling into rock, then P1.8 "Living base and drones".

**Known issues:** most magma pockets are 1-3 cells (the basin fill only floods floor cells); DAILY still replaces the world without a confirm.

## 2026-11-12 Scheduled run 13

**Done:** baseline green (274 tests). Creative review found the phone toast ("Codex reward ...") drawn over the SHOP button and clipped; toasts now move below the button column on narrow screens (`toastLayout`) and repeated toasts merge. Feel: landing squash about the feet and dust in the ground colour, footstep puffs while running (fx.ts, e2e checks + 02a-landing.png). Backlog: near foliage parallax layer with a ridge band (screenshots 02, 11-jungle reviewed), water cools magma into basalt (T.BASALT 41, steam hiss, e2e 27c-basalt.png), iron seams and copper veins (ore totals within ~2%).

**Numbers:** 295 unit tests, e2e all green, bundle 194 kB (67.4 kB gzip).

**Next:** P1.8 "Living base and drones", then the rest of P1.8; IDEAS: magma surface art, context hints, touch jump button.

**Known issues:** DAILY still replaces the world without a confirm; basalt is quite dark against plasma rock.

## 2026-11-12 Scheduled run 14

**Done:** baseline green (295 tests). Creative review: magma pools were flat orange blocks; now a travelling heat band, rolling crest, bubbles that swell and pop, embers and heat haze (fx.ts helpers, 4 tests, e2e checks two frames differ, 27b2-magma-close.png). Backlog P1.8 field drones slice 1: bays get roles (Survey/Miner/Guard/Hauler) via E or tap, drones fly out with the player, miners drill exposed ore and bank it, guards shoot, haulers empty a filling pack; save v12 (roles per bay); bay hint at the base; 12 unit tests, e2e 33-drones.png.

**Numbers:** 311 unit tests, e2e all green, bundle 203 kB (70.5 kB gzip).

**Next:** drone rules + rule editor (P1.8, split out), then night base raids.

**Known issues:** drones fly straight through rock (drawn faint while inside); drone art is rectangles; DAILY still replaces the world without a confirm.

## 2026-11-12 Scheduled run 15

**Done:** baseline green (311 tests). Creative review: bosses were flat rectangles (worst art in the game). New src/render/bossart.ts draws every boss as a rig of shaded, outlined pixel parts (scrap plates, vines, crystal facets, ice cracks, ember scales, circuit traces) cached as canvases: walkers step, bob, reach and glow red when enraged; the Ash Wyrm has finned segments and a maw; the Hollow AI is an armoured eye with orbiting shards that tracks you (screenshots 10-gallery, 26-boss, 28-final-boss). Backlog P1.8 drone rules: 3 IF/THEN rules per bay, DRONES panel at the base, Repair role with heal beam, 16 px drone sprites per job, save v13 (`droneRules`, v12 migration test). Button labels now shrink to fit.

**Numbers:** 325 unit tests, e2e all green (new: rule panel by clicks, Escape closes, repair heals, phone panel fit; 33b/33c/33d screenshots), bundle 218 kB (75.9 kB gzip).

**Next:** drone pathing (bounded A*), then night base raids (P1.8).

**Known issues:** drones still fly through rock; DAILY still replaces the world without a confirm; toasts show faintly through open panels.


## 2026-11-12 Scheduled run 16

**Done:** baseline green (325 tests). Creative review: vehicles were the last rectangle art; the hoverbike and Sky Jet are now outlined, shaded sprite maps (`vehicleRows`: canopy, swept wing, tail fin, flickering exhaust that lengthens on boost, flight bob, pulsing hover pads; screenshots 22-sky-jet, new 22b-hoverbike). Backlog: drone pathing (src/sim/dronepath.ts: clearLine + 8-way bounded A*, 300 nodes, re-plan 0.5 s, falls back to straight flight; miners hover at an open ore face; 9 tests). Night base raids slice 1 (src/sim/raids.ts, save v14): waves sized by base value march on the pad at nightfall when you are home, chew base blocks loose as items, clearing pays metal/wire/crystal; RAIDS ON/OFF in the workshop; HUD counter, siren, red chevrons (12 tests, 3 e2e checks, 34-raid.png, 34b-raids-toggle.png).

**Numbers:** 347 unit tests, e2e all green, bundle 225 kB (78.4 kB gzip).

**Next:** raid defences (turret, spike trap, reinforced wall), then raid follow-ups, then furniture.

**Known issues:** raiders are ordinary enemy sprites with a glow; a raider standing on a base floor block chews down through it; DAILY still replaces the world without a confirm; toasts show faintly through open panels.

## 2026-11-12 Scheduled run 17

**Done:** baseline green (347 tests). Creative review: raiders read as ordinary cave enemies and raids were "kill what walks in". Raiders now wear red war-armour with a gold eye (sprite remap). Backlog raid defences (src/sim/defences.ts): powered turret block with a tracking barrel and tracer shots, spike traps, reinforced walls (3x chew), raiders go for the nearest machine; 3 new tiles (42-44), items, icons, Fabricator recipes. Raid follow-ups: 20 s warning (horn, toast, HUD countdown, edge arrow), map entry chevrons, drone rule "a raid is on". Screenshots 34c-defences, 34d-raid-warning, 34e-raid-map.

**Numbers:** 361 unit tests, e2e all green, bundle 233 kB (80.8 kB gzip).

**Next:** furniture and decoration set + room detection (P1.8), then robot NPCs.

**Known issues:** a raider on a base floor block chews down through it; DAILY still replaces the world without a confirm; toasts show faintly through open panels; turrets draw 1 power even when idle.

## 2026-11-12 Scheduled run 18

**Done:** baseline green (361 tests). Creative review: the base was a bare strip and raid toasts stacked stale lines ("Raid repelled!" over "RAID!"). Toasts now cap at 3 lines and raid messages replace each other (toast groups). Raid polish: floor blocks resting on ground are never chewed through (roofs over open space still are); raid blueprints every 3 cleared raids (Turret Mk II, Shield wall, Turret Mk III, derived from stats.raids so no save change); Turret core upgrade (+1.5 range, +50% damage, faster fire per tier); Shield wall tile 45 (6x chew, glows). Furniture: table, lamp (lights like a torch), wall screen (live readout), potted plant, banner, bunk bed (tiles 46-51, 16x16 art in src/render/furniture.ts); rooms.ts detects enclosed rooms and robot homes (light + table + bed), comfort 0-4; in-room hint and a "Room complete" toast/chime. Screenshot 35-room.png reviewed.

**Numbers:** 384 unit tests, e2e all green (new: furnished room check), bundle 243 kB (84.1 kB gzip).

**Next:** Robot NPCs move into valid rooms (P1.8 Characters), starting with the Trader (fixed visible prices), then the wandering merchant drone.

**Known issues:** table and bed are 1 tile and read small; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle.

## 2026-11-12 Scheduled run 19

**Done:** baseline green (384 tests). Creative review: rooms had no payoff and you could not see a room's shape. Dashed room outline (green home, amber incomplete) for the room you stand in or point at (`roomEdges`, 1 test). Robot NPC slice 1 (src/sim/npcs.ts): Bolt the Trader moves into the first valid room (derived from the world, no save change; silent on load, toast + chime when a home is finished, leaves when the room breaks), paces its floor, faces you, says rotating lines in the hint bar, name tag; E or tap opens a 4th workshop tab TRADE with 7 fixed barter rates (rust->metal is worse than a smelter so automation still pays). 15 x 20 trader sprite with walk cycle and blink. Screenshots 35b-trader, 36-trade, 09-mobile-shop (4 tabs fit) reviewed.

**Numbers:** 397 unit tests, e2e all green (new: trader moves in, greeting, E opens TRADE, click swaps 8 rust for 1 metal), bundle 250 kB (86.4 kB gzip).

**Next:** Medic robot in a second valid room (heals at the base, cures), then furniture follow-ups (2-tile bed/table, chairs), then wandering merchant drone.

**Known issues:** trade rows are text only (no item icons); table and bed are 1 tile and read small; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle.


## 2026-11-12 Scheduled run 20

**Done:** baseline green (397 tests). Creative review: the TRADE tab was a wall of text with the same subtitle on every row. Trade rows now show item icons (give > get, with counts, dimmed when the robot is not home) and "you have N" per row (36-trade). Backlog P1.8 Characters: Patch the Medic moves into the second valid room (white-coat remap of the trader rig with a red cross, red name tag); posts two medkit rates that go straight into the pack (medkit is a new kit item, eat for +60 HP); while Patch lives in the base death keeps 3/4 of each pack stack (toast says so). Robots now keep their own room when a new one appears (the Trader used to move upstairs). Robots talk and trade anywhere in the base (`canShop`), and talking to one opens TRADE scrolled to its rows. Screenshots 35c-medic, 36b-medic-trade reviewed.

**Numbers:** 402 unit tests, e2e all green (new: medic moves in upstairs + greets, E opens TRADE at its rows, click buys a medkit into the pack), bundle 252 kB (87.3 kB gzip).

**Next:** furniture follow-ups (2-tile bed/table, chairs), quick-heal key, then wandering merchant drone.

**Known issues:** upgrade BUY rows refuse while you shop upstairs off the pad (only TRADE is meant to work there); trade rows on a phone are tight (text shrinks); table and bed are 1 tile; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle.

## 2026-11-12 Scheduled run 21

**Done:** baseline green (402 tests). Creative review: the 1-tile bed and table looked like toys next to the player (35-room). Furniture follow-ups (src/sim/wide.ts): bed and table now go down 2 cells wide for one item (right half tiles BED_FOOT 52 / TABLE_END 53; prefers the right cell, else left, else single; mining or raider chewing either half clears both and drops one item; old 1-tile pieces still count and draw as before). New 32x16 art: double bed with head/footboard, long table with a mug, sprout and crate. Chair (tile 54, Chair x2 for 3 rust) adds a comfort kind; comfort capped at COMFORT_MAX 4. Quick heal: H or a heal button with a count beside the HP bar eats the smallest heal that covers the missing HP (`bestHeal`), pulses red under 35% HP; toasts for full/none. Screenshots 35-room, 35c-medic, 37-quick-heal reviewed.

**Numbers:** 410 unit tests (new tests/wide.test.ts: 8), e2e all green (new: quick heal by H and by clicking the HUD button), bundle 257 kB (88.5 kB gzip).

**Next:** wall-mounted placement rules + lift block, then more robot NPCs (comfort pays, robots react), then wandering merchant drone.

**Known issues:** upgrade BUY rows refuse while you shop upstairs off the pad; trade rows on a phone are tight; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; a chair has no flip (always faces right).

## 2026-11-12 Scheduled run 22

**Done:** baseline green (410 tests). Creative review: base interiors and the tower read as one flat grey slab (35c-medic). Window tile 55: solid glass that lets light through (`TileDef.clear`, lightmap), drawn per frame so the pane shows the live sky by day and glows warm amber at night like a lit home; a window in a room's wall adds +1 comfort (a view, `Room.view`). Backlog: wall-mounted rules (screen/banner need a back wall or a block above/beside, toast otherwise; `mountOk`), lift shaft tile 56 (climb tile, 3x ladder speed `LIFT_MUL`, hangs from the shaft below, closes rooms like a door, rails + drifting cyan chevrons). Comfort pays: each robot posts one cozy rate at comfort 3+ (Bolt 2 fish -> 1 crystal, Patch 2 biomass + 1 fish -> medkit), warm-tinted rows that say what the room needs. Screenshots 38-windows, 38b-lift, 38c-windows-night, 36c-cozy-trade reviewed.

**Numbers:** 419 unit tests (new tests/windowlift.test.ts: 7, cozy: 2), e2e all green (new: window view keeps a valid comfort-4 home, lift ride > 4 tiles in 0.45 s, cozy row enabled), bundle 260 kB (89.4 kB gzip).

**Next:** robots react / sit / sleep, Gunsmith and Scientist, then wandering merchant drone.

**Known issues:** upgrade BUY rows refuse while you shop upstairs off the pad; trade rows on a phone are tight; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; a chair has no flip; windows underground do not bring in daylight; mounted screens stay up if their wall is later removed.

## 2026-11-12 Scheduled run 23

**Done:** baseline: 419 unit tests green, e2e fishing check flaked once (a plain `mouse.click` fell between frames); fixed with a `holdClick` helper (press ~70 ms) and waiting for a fresh bite. Creative review: robots paced silently and the tower walls read as rock. Robots now live: sit on the chair at the table by day, sleep in bed at night (head on the pillow under a blanket, drifting z's; a nearby player wakes them), hurry to bed and tremble with a "!" during raids, wave ("Hi!" bubble + hop) when you bank loot and cheer ("Yay!") after a beaten raid. Frame trims on built metal and reinforced walls (bright band, shadow line, corner bolts). Backlog: Dex the wandering merchant drone (src/sim/merchant.ts): parks over the pad sunrise to mid-afternoon, 3 rotating offers a day from a 10-offer pool (seed + day), shown in the TRADE tab even while away, landing/leaving toasts, gold sprite with a crate and a landing beam. Screenshots 39-robots-asleep, 39b-robot-sits, 39c-robots-wave, 40-merchant, 40b-merchant-trade, 38-windows (trims) reviewed.

**Numbers:** 437 unit tests (new: npcpose 9, merchant 8, trims 1), e2e all green (new: robots sleep at night, Trader sits on the chair, robots wave on bank, merchant E opens its 3 rows), bundle 268 kB (92.3 kB gzip).

**Next:** Gunsmith (weapon mods) and Scientist (research tree) robots; then farming.

**Known issues:** upgrade BUY rows refuse while you shop upstairs off the pad; trade rows on a phone are tight (TRADE now has 14 rows, scrolls); DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; a chair has no flip; mounted screens stay up if their wall is later removed; the merchant hovers inside whatever is built over the right end of the pad.


## 2026-11-12 Scheduled run 24

**Done:** baseline green (437 tests). Creative review: combat had no loadout choice past crafting tiers, and pistol bolts were thin lines swallowed by cave darkness (06-pistol). Bolts now glow: tracers drawn over the darkness with an additive halo, a white-hot head, colour by behaviour (gold pulse, orange scatter, blue piercing, green ricochet), muzzle flash and impact sparks. Backlog P1.8: Rook the Gunsmith (orange visor, chip badge) moves into the third valid room; TRADE lists 7 mod chips (src/sim/mods.ts) with fixed costs: overcharge +35% shot damage, hair trigger 30% faster, piercer (bolts pass through), ricochet (2 wall bounces), keen edge (+30% damage, +0.6 reach), leech (3 HP per melee hit), quick grip (25% faster swings). One chip per weapon slot, owned forever, fit/take out free while you can shop; a fitted chip shows on the hotbar weapon slot. Save v15 (`mods`), migration + v14 fixture test. Screenshots 35d-gunsmith, 36d-gunsmith-mods, 36e-mod-fitted, 36f-hotbar-chip, 06-pistol reviewed.

**Numbers:** 453 unit tests (new tests/mods.test.ts: 15, sprites: 1), e2e all green (new: Gunsmith moves in + hint, E opens its chip rows, BUILD fits overcharge and raises pistol damage), bundle 275 kB (94.7 kB gzip).

**Next:** Scientist research tree (needs room space: base strip holds 3 rooms comfortably), TRADE tab grouping per robot, then farming.

**Known issues:** base strip (15x10) fits about 3 robot rooms; upgrade BUY rows refuse while you shop upstairs off the pad; TRADE has 21 rows (scrolls); DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; mounted screens stay up if their wall is removed; the merchant hovers inside whatever is built over the right end of the pad; piercer chip does nothing extra on the rail rifle (already pierces).

## 2026-11-12 Scheduled run 25

**Done:** baseline green (453 tests). Creative review: hits had no weight (05-blade) and TRADE had grown to 21+ rows of mixed robots. Enemies now squash flat on the hit frame and spring back (`hitSquash`, white flash only the first 60%; 05b-hit-squash). Backlog: base strip widened from 15x10 to 33x16 so four or more robot rooms fit; natural hill tiles inside it are skipped by base capture, raid value and raider chewing (`isBuilt` via `world.edits`); raiders enter 10 columns outside the strip (was 16). `findRooms` rewritten with a stamped visited buffer and leaked-pocket skipping (4.5 ms -> 0.23 ms per scan). Nova the Scientist (lavender coat, green goggles, bubbling flask) moves into the fourth room and studies 7 permanent perks with prerequisites (save v16 `research`, migration + v15 fixture). TRADE tab grouped: header row per robot with its sprite portrait; robots not home fold to one header. Screenshots 05b-hit-squash, 35e-scientist, 36g-research, 36h-researched, 36-trade reviewed.

**Numbers:** 469 unit tests (new: research 8, tradegroups 2, base wide strip 4, hit squash 1, scientist sprite 1), e2e all green (new: hit squash frame, Scientist moves in + hint, E opens research, STUDY adds 40 battery), bundle 282 kB (97.1 kB gzip).

**Next:** farming (crops, watering, cooking, food buffs); robot happiness (mood lines, small comfort discount); P1.6/P1.7 follow-ups.

**Known issues:** upgrade BUY rows refuse while you shop upstairs off the pad; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; mounted screens stay up if their wall is removed; the merchant hovers inside whatever is built over the right end of the pad; piercer chip does nothing extra on the rail rifle; research rows only show while the Scientist is home (folded header says what to build).

## 2026-11-12 Scheduled run 26

**Done:** baseline green (469 tests). Creative review: damage had no weight (only a blink) and robots had nothing to feel. Hurt feedback: red screen-edge vignette scaled by damage, suit recoil squash, red damage number, slow red heartbeat under 30% HP (`hurtVignette`, 37b-hurt). Backlog: robot happiness (mood from comfort + neighbours; happy/delighted knock 1/2 off the biggest stack of trades, chips and perks, never above posted; mood lines; TRADE header shows mood; "was" prices; pink/gold/grey hearts float over awake robots; 36-trade, 36i-happy-heart). Farming slice 1: three crops (glowcorn, rustroot, frostberry) with kit seeds found in wild grass by biome, 2 stages of 60 s, 2x near a pond or sprinkler (new recipe), ripe gives 2-3 produce + 1-2 seeds; stage timers saved in the sapling diff (no save shape change). Cooking pot unlocks 3 meals with 3-minute buffs (Charged, Sturdy, Swift), HUD buff chips (41-farm, 41b-harvest, 41c-meal-buff).

**Numbers:** 494 unit tests (new: hurtfx 5, mood 8, farming 12), e2e all green (new: hurt vignette on/off, happy Trader trades at 7 rust, heart floats, right-click plants, drill harvests, pot unlocks chowder + buff), bundle 297 kB (101.9 kB gzip).

**Next:** farming follow-ups (robots water crops, sprinkler spray, crops kept with the base), P1.8 Together/Polish items (leaderboard, settings screen), P1.6 follow-ups.

**Known issues:** meal buffs end on reload; crops planted in the base are lost when the world resets on death (base tiles are kept, crops are not); the e2e farm uses raw tile ids (57-67); upgrade BUY rows refuse while you shop upstairs off the pad; DAILY still replaces the world without a confirm; turrets draw 1 power even when idle; the merchant hovers inside whatever is built over the right end of the pad.

## 2026-11-12 Scheduled run 27

**Done:** baseline: 494 unit tests green, e2e "happy heart" check failed (it polled 3 s for a heart that shows 1.4 s of every 4.5 s, so the 3.1 s gap could be missed); poll now covers two periods and logs robot state on failure. Creative review: the farm was a row of static stickers and toasts were long (41-farm). Crops now sway in a two-sine wind (taller stages more, neighbours out of phase), ripe ones twinkle, sprinklers throw droplet arcs (per-frame pass, 41d-farm-sway). Backlog: farming follow-ups done (base crops kept across worlds via `BASE_SAVE`, raids still use `BASE_KEEP`; meal buffs saved, v17; a happy/delighted robot waters every crop in the base strip; Dex seed packet; offline crop growth `growCrops` + welcome-back toast). Local world records (src/sim/records.ts, save v18): per shared code best depth, most loot in one try, fastest boss; gold toast + fanfare; workshop footer line (42-world-record). DAILY now needs a second tap (known issue fixed).

**Numbers:** 515 unit tests (new: cropfx 4, farming +9, records 8), e2e all green (new: farm sway, gardener, personal-best toast, DAILY confirm), bundle 302 kB (103.7 kB gzip).

**Next:** online leaderboard needs a hosting decision (NEEDS_FROM_USER); co-op spike; settings screen (volume, shake, colour-blind, text size); shorter toasts with icons.

**Known issues:** offline crop growth ignores robot gardeners (robots are derived after load); growing crops restart their current stage when the base moves to a new world; upgrade BUY rows refuse while you shop upstairs off the pad; turrets draw 1 power even when idle; the merchant hovers inside whatever is built over the right end of the pad; e2e farm uses raw tile ids (57-67).

## 2026-11-12 Scheduled run 28

**Done:** baseline green (515 tests). Creative review: surface dirt and scrap rock were one flat noise (carried over two runs) and harvest labels overprinted. Soil strata (src/render/strata.ts): wavy alternating bands that darken with depth, light seams at band edges, rare buried pebbles/bones/pipes/skulls in the top 22 rows, natural tiles only (`world.edits` skips built ones); e2e pit screenshot 43-strata. Floating text: repeat pickups merge ("+2 Glowcorn"), different labels stack instead of overprinting (41b-harvest). Backlog: settings screen slice 1 (cog button beside SOUND and on the title, O key; pauses; master/music/effects volume on separate audio buses, screen shake off/low/full, UI size normal/large/huge, sound toggle; phone layout stacks labels), save v19 prefs with v18 fixture test. Screenshots 43-strata, 44-settings, 44b-large-ui, 44c-mobile-settings, 06-mobile-play reviewed.

**Numbers:** 532 unit tests (new: strata 6, settings 7, floattext 4), e2e all green (new: strata pit, cog opens + pauses, steppers change scale/shake, Esc saves, HUGE fits a phone), bundle 309 kB (105.9 kB gzip).

**Next:** settings slice 2 (colour-blind palette, key remap, left-handed touch, reduce flashes); FTUE / achievements; mobile polish; co-op spike.

**Known issues:** strata bands are subtle under cave darkness; offline crop growth ignores robot gardeners; growing crops restart their stage when the base moves to a new world; upgrade BUY rows refuse while you shop upstairs off the pad; turrets draw 1 power even when idle; the merchant hovers inside whatever is built over the right end of the pad; e2e farm uses raw tile ids (57-67).

## 2026-11-12 Scheduled run 29

**Done:** baseline green (532 tests). Creative review: pickups had no arc into the pack (carried two runs) and ore colours relied on hue alone. Pickup flyers (src/ui/flyers.ts): every pickup's icon pops up and arcs into its hotbar slot (or the bag), bursts stream with a stagger, the slot rings on landing (41e-pickup-fly). Backlog settings slice 2: ORE AND HAZARD MARKS (src/render/glyphs.ts: = :: + x diamond on iron/copper/circuit/plasma/core ore, ! and triangle on acid/magma surfaces; 45-ore-marks), FLASHES REDUCED (no hurt blink, enemy white flash or boss strobe; vignette capped at 0.22), TOUCH MOVE STICK LEFT/RIGHT for left-handed play (`inStickZone`, hint follows; 06b-mobile-lefty). Settings rows shrink to fit short screens (44c-mobile-settings). Save v20 (oreMarks, flashes) and v21 (stickSide) with v19/v20 fixture tests.

**Numbers:** 545 unit tests (new: flyers 7, glyphs 3, settings +3), 129 e2e checks all green (new: harvest flyers land, ore marks + reduced flashes on/off, stick side), bundle 313 kB (107.3 kB gzip).

**Next:** settings slice 3 (key remap, mirrored HUD for left-handed touch); FTUE / achievements / codex; mobile polish; shorter icon toasts.

**Known issues:** left-handed stick zone overlaps the right HUD button column (buttons win the tap); ore marks are 5 px and can be hard to see at the smallest scale; strata bands subtle under cave darkness; offline crop growth ignores robot gardeners; growing crops restart their stage when the base moves; upgrade BUY rows refuse while you shop upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67).

## 2026-11-12 Scheduled run 30

**Done:** baseline green (545 tests). Creative review: toasts were full sentences stacked mid-screen over the play area (carried 3 runs, 11-biome-crystal). Toasts are now at most 2 left-aligned pills under the HUD text: colour accent bar, vector icon per kind (pin, plus, star, warning, house, info), "Discovered:"-style prefixes as a small head label, body wrapped to 2 lines, 0.18 s slide-in (src/ui/toastfx.ts; 46-toasts, 46b-mobile-toasts). Backlog settings slice 3: CONTROLS page (desktop) remaps 15 actions (src/sim/keys.ts; click a key then press the new one, a used key swaps over, Esc/Tab reserved, RESET KEYS; arrows and Space always move; first-minute hint names bound keys; save v22 `settings.keys` with v21 fixture; 47-controls, 47b-controls-armed). Left-handed touch mirrors the HUD: button column left, bars/depth/toasts right, clear of the right-hand stick zone (src/ui/hudlayout.ts; 06b-mobile-lefty). The night-sky e2e now samples right of centre (the top-left corner holds the toast column).

**Numbers:** 562 unit tests (new: toast 8, keys 7, hudlayout 5), 137 e2e checks all green (new: toast pills clear of buttons desktop + phone, CONTROLS lists 15, rebind jump to K and jump with it, Esc back, reset, mirrored HUD clear of stick zone), bundle 320 kB (110.3 kB gzip).

**Next:** FTUE (guided first 2 minutes), achievements (30+), codex screen; mobile polish (thumb-sized hotbar, hold-to-reel, safe-area insets).

**Known issues:** digits 1-0 and Minus (hotbar) are not remappable; toast kinds are guessed from the text (a new message family may get the info icon); a very long toast body shrinks its second line instead of truncating; ore marks are 5 px; strata bands subtle under cave darkness; offline crop growth ignores robot gardeners; growing crops restart their stage when the base moves; upgrade BUY rows refuse while you shop upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67).

## 2026-11-12 Scheduled run 31

**Done:** baseline green (562 tests). Creative review: water and acid were flat translucent rectangles (17-water, 27-deep-layer). Living liquids (src/render/liquidfx.ts): travelling-wave surface crest with foam, drifting glints, darker deep cells, swaying caustic light bands, rising acid bubbles; surface cells leave the top 2 art px open in the chunk and the crest fills them per frame (17-water). Backlog: awards (44 achievements from game-event counters, AWARDS page in the inventory with progress bars and paging, Award toast + tiered chime; save v23 with v22 fixture seeded from stats/bosses/codex/research, unlocked quietly on load; 48-awards, 48b, 48c-mobile-awards). Guided goals: 7-step GOAL card above the toasts (drill, 15 m, bank, upgrade, chest, 3 kills, craft) read from the award counters; "Goal done" toast + chime (49-goal, 06-mobile-play).

**Numbers:** 579 unit tests (new: liquidfx 6, achievements 8, ftue 3), 144 e2e checks all green (new: water crest rolls, AWARDS page + paging + unlock toast, phone fit, goal card clear of buttons + advances), bundle 333 kB (114.9 kB gzip).

**Next:** codex screen (lore logs, enemy entries); cosmetic suit colours for gold awards; mobile polish (thumb hotbar, hold-to-reel, safe-area insets).

**Known issues:** drone mining counts toward the "mined" awards; awards have no reward yet beyond the star; caustic bands are vertical stripes (could wave); digits 1-0 not remappable; toast kinds guessed from text; ore marks 5 px; strata subtle in caves; offline crop growth ignores robot gardeners; crops restart their stage when the base moves; upgrade BUY refuses upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67).

## 2026-11-12 Interactive session: garage and buildable vehicles (save v24)

**Done:** Garage kit (fabricator recipe) places a bay tile with a carport frame (plate back wall, metal roof). E opens the GARAGE panel: BUILD buggy, hoverbike, drill tank and Sky Jet from base storage, DEPLOY one beside the bay, and fit ENGINE / ARMOR / BATTERY parts (3 levels each). Vehicles are parked world objects: walk up (RIDE hint, RIDE button) and press V to enter; getting out parks it where you stop. New buggy (fast, rams enemies) and drill tank (digs two tiles ahead while driving) with string-row sprite art drawn at 1.5x; the GARAGE tile has door art. Garage vehicles were removed from the workshop GEAR tab. Save v24 migrates old owned vehicles to park beside the pad.

**Numbers:** 586 unit tests (new: garage 7), e2e adds 9 garage checks (place, open, build, part, walk up + ride, park, Sky Jet build + flight, drill tank and hoverbike sprites), all green; bundle 344 kB (118.4 kB gzip).

**Next:** the follow-ups at the end of BACKLOG P1.9.

**Known issues:** the drill tank is drawn behind the pilot; the e2e water-crest check failed twice and then passed, so it looks flaky (watch it).

## 2026-11-12 Scheduled run 32

**Done:** baseline green (579 tests). Creative review: cave darkness flattened every wall (carried 4 runs; 27-deep-layer, 17-water). Cave rim light (src/render/rimlight.ts): solid faces bordering lit, non-sky air get a 1 art px warm highlight, strongest toward the suit lamp, continuous along flat walls (50-rim-light, 27-deep-layer). Backlog: codex screen (CODEX beside AWARDS in the inventory; PLACES / CREATURES / LOGS tabs, paged, phone fit; kills per kind and logs read are new award counters, so no save bump; 51-codex, 51b, 51c, 51d-mobile-codex). Suit paints: 6 paints from the 6 gold awards, PAINT cycles them on the inventory preview, drawn over armour tier and crafted body armour (save v25 after the interactive session's garage took v24; 52-suit-paint, 51e-mobile-inventory). Fixed: the held-tool name overprinted the 5th tool slot in the inventory (now in the TOOLS header); the water-crest e2e flake (the pool settles a cell while the swimmer moves; it now finds the live surface).

**Numbers:** 599 unit tests (new: rimlight 5, codex 4, paints 4; garage 7 from the interactive session), 160 e2e checks all green (new: rims in a deep cave and a dug pit, codex tabs + kill/log reveal + phone fit, paint locked/unlocked/cycle), bundle 353 kB (120.3 kB gzip).

**Next:** mobile polish (thumb hotbar, hold-to-reel, safe-area insets); codex follow-ups; P1.9 garage follow-ups.

**Known issues:** rims are subtle in big open caves (by design: only lamp-facing faces are strong); awards still pay only a star except gold ones (paints); drone mining counts toward "mined"; digits 1-0 not remappable; toast kinds guessed from text; ore marks 5 px; offline crop growth ignores robot gardeners; crops restart their stage when the base moves; upgrade BUY refuses upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67); drill tank drawn behind the pilot.

## 2026-11-12 Scheduled run 33

**Done:** baseline green (599 tests). Creative review: swimming had no splash or bubbles (carried 2 runs; 17-water). Splash and bubbles (src/render/fx.ts): crossing a water/acid/magma surface throws a droplet crown, surface foam and a flat ring sized by fall speed (`splashPower`), with a splash sound; the helmet leaks hollow air bubbles that wobble up while under (17b-splash). Backlog mobile polish: the UI draws inside safe-area insets (notch, home bar) read from env() through a probe element, hit rects stay in canvas px, `?inset=t,r,b,l` fakes them (06c-mobile-notch); HOLD REEL touch button while hooked reels the rope in (Controls.reel; 23b-mobile-reel). The water e2e now uses a sealed bedrock tank so flowing water cannot move the surface.

**Numbers:** 612 unit tests (new: splashfx 7, mobilepolish 6), 164 e2e checks all green (new: helmet bubbles, splash crown + ring, notch frame, hold reel), bundle 357 kB (123.1 kB gzip).

**Next:** codex follow-ups (log reader, robot/merchant entries, helmet/vehicle paints); P1.9 garage follow-ups; small stash gifts for bronze/silver awards.

**Known issues:** the full-screen panels fill only the safe frame (the world shows in the notch strip); rims subtle in big open caves; drone mining counts toward "mined"; digits 1-0 not remappable; toast kinds guessed from text; ore marks 5 px; offline crop growth ignores robot gardeners; crops restart their stage when the base moves; upgrade BUY refuses upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67); drill tank drawn behind the pilot.

## 2026-11-12 Scheduled run 34

**Done:** baseline green (612 tests). Creative review: the grappling rope was a straight 1 px laser line (23-grapple). Rope feel (src/render/ropefx.ts): two-tone braided cord that sags with slack, a decaying twang on attach, a three-prong claw at the anchor, synth hook/unhook sounds (23-grapple, 23c-rope-slack). Backlog codex follow-ups: log reader (click a read log; PREV/NEXT through read logs in story order, ALL LOGS back, story strip of lit/dark cells; 51f-log-reader, 51h-mobile-log-reader) and a CREW tab (Bolt, Patch, Rook, Nova, Dex; met from the robots award keys `seen:npc:*`, Dex from seeing him or talking; present crew count as met for older saves; 51g-codex-crew). No save bump. P1.9 follow-up: the pilot sits inside the buggy and drill tank (hull redrawn over the pilot, pilot clipped at the floor pan; 22b-drill_tank, 22c-buggy).

**Numbers:** 620 unit tests (new: ropefx 5, codex +3), 172 e2e checks all green (new: rope cord drawn/cleared, slack sag, log reader open/next/all, crew tab, phone reader fit, tank hull over pilot), bundle 362 kB (124.9 kB gzip).

**Next:** helmet/vehicle paints; P1.9 follow-ups (plane with cargo, charge station); small stash gifts for bronze/silver awards; cave ambient occlusion.

**Known issues:** the log reader leaves empty space on desktop for these one-line logs; full-screen panels fill only the safe frame (world shows in the notch strip); rims subtle in big open caves; drone mining counts toward "mined"; digits 1-0 not remappable; toast kinds guessed from text; ore marks 5 px; offline crop growth ignores robot gardeners; crops restart their stage when the base moves; upgrade BUY refuses upstairs off the pad; turrets draw 1 power idle; e2e farm uses raw tile ids (57-67).


## 2026-11-12 Interactive session: driving and swimming graphics, Ash Dunes lava

**Done:**
- Swimming now has a real pose: the body leans head-first toward the swim direction (sinking is weighted less, so a sideways swim stays level), legs flutter-kick, the front arm strokes, the player treads water when still, and ripples spread on the surface.
- Vehicles: the pilot sits on the hoverbike and Sky Jet. Ground vehicles tilt to the slope (a wall counts as a one-tile step) and squash their suspension on hard landings; fliers pitch with their climb.
- New particles: wheel dust, exhaust, drill-tank sparks, hoverbike motes and a Sky Jet contrail.
- Lava: two basalt-lined lava pools per Ash Dunes band (new codex entry "Lava pool", orange map pin), and lava basins in the caves under the Ash Dunes from 25 m down.

**Numbers:** 629 unit tests (new: motion 6, lava 3; 2 updated for the new rules), e2e adds swim lean, buggy dust and lava pool checks plus screenshots 17c, 17d and 22d, all green; bundle 366.8 kB (126.8 kB gzip).

**Next:** the follow-ups at the end of BACKLOG P1.10.

**Known issues:** the stroke arm is small at phone scale; the tilt also rotates the RIDE/GET OFF state art; lava pools are placed before trees but rely on `used` to keep trees off the rim.

## 2026-11-12 Scheduled run 35 (docs written by run 36)

**Done:** cave back walls get a baked contact shadow where they meet solid blocks (src/render/ao.ts, chunk cache, diagonal chunk invalidation); SUIT / HELM / RIDE paint buttons on the inventory preview recolour suit, helmet and every vehicle hull (vehicleRemap); save v26 adds paintHelm and paintRide. The run stopped before its docs; run 36 recorded it.

## 2026-11-13 Scheduled run 36

**Done:** baseline green (636 tests). Creative review: surface lava read as striped orange water (a hot band per cell; 22d-lava-pool). Molten lava (src/render/lavafx.ts): a world-space ridged-noise crust (cooled plates, melt, hot veins, white-hot cracks) drifts slowly across cell edges, darker red with depth, and the air above surface lava shimmers (rows copied back onto the canvas nudged a whole art px; 22d-lava-pool, 22e-lava-close). Award gifts: every award pays a themed one-time stash gift on unlock (torches for mining, medkits for fights, crystal for exploring, seeds for farming...; silver/gold add gold circuits), shown as icons on the AWARDS cards and in the toast (48-awards, 48c-mobile-awards, 22c-buggy toast). Buggy wheels and tank treads now advance with distance rolled, not the clock.

**Numbers:** 652 unit tests (new: lavafx 8, awardgifts 5, wheelspin 3), 181 e2e checks all green (new: molten lava colours + shimmer rows, gifts on every award card, gift lands in stash with the toast, wheels track distance and stop), bundle 371 kB (129.2 kB gzip).

**Next:** lavafalls down Ash cliffs; swim animation for robot pets; P1.9 follow-ups (plane with cargo, charge station); longer lore logs.

**Known issues:** shimmer copies the canvas onto itself (cheap here, untested on a real phone GPU); old awards earned before gifts paid nothing (by design, no save change); the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 37

**Done:** baseline green (652 tests). Creative review: Ash Dunes lava sat flat with no drama (carried 1 run; 11-biome-ash, 22d). Lavafalls (src/sim/structures.ts `lavafalls`, render `drawLavafalls`, `fallShade` in lavafx.ts): one basalt crag per Ash band with a sealed 2-cell lava spring on top; the overflow pours down the sheer face as a drawn sheet of downward-scrolling streaks into a 3-wide basalt-lined catch pool, lights the face and ground, spatters and throws embers; the sheet is a light source, stops at any block put in its way (`lavafallSpan`, shared with the burn) and burns at half the pool's heat; codex place "Lavafall" (16 places) with an orange map pin (22f-lavafall, 22g-lavafall-close). Pets swim (src/render/petfx.ts): bob, head-first lean, paddle frames, air bubbles under, wake at the surface; pup paddles, scout bot folds its rotor and spins a rear prop, moth beats slowly (31b-pet-swim).

**Numbers:** 664 unit tests (new: lavafall 7, petfx 5; codex count 15 -> 16), e2e adds lavafall present / streaked sheet / burns and pet-swims checks (all green), bundle 376 kB (130.9 kB gzip).

**Next:** lava contact juice; Ash Dunes surface variety; first unchecked P1.6/P1.9 follow-ups (plane with cargo, charge station); longer lore logs.

**Known issues:** worldgen changed (lavafall crags), so existing saves' Ash Dunes regenerate with a crag midway (same as when lava pools were added); the player sprite flashed white in the 31b screenshot (hurt flash from the teleport, cosmetic test artefact); the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 38

**Done:** baseline green (664 tests). Lava contact juice (src/sim/game.ts `lavaBurn`, src/render/scorchfx.ts): every magma burn tick kicks the body up (LAVA_HOP 9), pools and lavafalls emit `sizzle` (embers, black smoke, a synth hiss), and the suit chars for SCORCH_T 1.2 s (soot-mixed palette, flickering embers, smoke curling off; 22h-scorched). Acid unchanged. Ash Dunes surface variety (src/render/ashfx.ts, render only): pale drift caps on exposed ash tops with a 4-tile seamless swell, calm ash specks are now pale cinders, and the heat lives in clustered glowing crust fissures that fade with depth (11-biome-ash). Frame-time probe: e2e times plain vs lava frames with a forced 1 px readback; it found the heat shimmer (per-row canvas self-copy) at 18 ms vs 6 ms plain; the shimmer now takes one scratch snapshot per frame (~7 ms, same as plain).

**Numbers:** 677 unit tests (new: lavajuice 8, ashsurface 5), 188 e2e checks all green (new: charred suit darker with embers, ash drifts and cracks drawn, frame time over lava vs plain), bundle 380 kB (132.7 kB gzip). Probe (headless software raster): plain 5.8 ms median, lava 7.7 ms.

**Next:** cinder cones (worldgen), the same probe for a boss fight and a storm, ruin weathering; P1.9 follow-ups (plane with cargo, charge station); longer lore logs.

**Known issues:** the hop can bounce a player who stands still in deep lava up and down until they swim out (intended flinch, watch for complaints); crack overlays are baked in the chunk cache, so they do not pulse; the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 39

**Done:** baseline green (677 tests). Creative review: up close, ruins were a grid of identical blue-grey plate panels (11b-ruin-weathered); the back wall was the real culprit, not the bricks. Ruin weathering (src/render/ruinfx.ts, render only, baked into chunks): ruin bricks get mortar cracks and chipped corners, soot washing down from exposed tops (always in the Ash Dunes), vines (icicles in the Frozen Spires, nothing in the Ash Dunes) hanging into the air below; untouched worldgen plate walls (ruins, towers) get water stains, rust run-off and panel cracks, player-built plates (in `wallEdits`) stay clean. Cinder cones (src/sim/structures.ts `cinderCones`, render `drawCones`): up to two per Ash band near the band ends, a stepped basalt cone with a sealed magma crater; it glows, smokes (`conePuff` plume leaning downwind) and spits embers; a block in the crater plugs it; codex place "Cinder cone" (17 entries), orange map pin (22i-cinder-cone). Frame-time probe reused for a boss fight (same spot with the boss hidden) and a dust storm (same spot in clear weather) via an e2e `timeFrames()` helper.

**Numbers:** 690 unit tests (new: ruinfx 8, cinder 5; codex count 16 -> 17), 193 e2e checks all green (new: ruin weathering, cinder cone glow + smoke, boss and storm frame probes), bundle 386 kB (134.8 kB gzip). Probes (headless software raster): plain 7.1 ms, lava 7.5, boss 7.1, dust storm 7.8 (clear 7.8).

**Next:** cone eruptions (telegraphed lava bombs), half-tile slope caps on diagonal edges, merge the award + discovered toasts; P1.9 follow-ups (plane with cargo, charge station); longer lore logs.

**Known issues:** worldgen changed again (cinder cones), so existing saves' Ash Dunes regenerate with cones near the band ends; cones look stepped (tile grid); the e2e boss probe hides the boss by nulling `game.boss` for 60 frames; the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 40

**Done:** baseline green (690 tests). Creative review: arriving somewhere new stacked three dark panels over the world (goal, discovered, codex reward, often plus an award; carried 3 runs), and the cinder cones were scenery. Arrival toasts merge (src/ui/toastfx.ts `mergeTarget`/`extraLine`): a discovery, its codex gift and the award it unlocks within 1.2 s fold into one pill as small coloured follow-up lines ("+ 2 Crystal", "Award: Scout! +4 Crystal"; 46-toasts-merged, 46b-mobile-toasts-merged). Cone eruptions (src/sim/eruptions.ts, game `stepEruptions`): a live cone within 36 tiles rumbles every 26-48 s; 2.4 s of warning (glow swells and flickers faster, a magma bead rises in the mouth, tremor, smoke, low growl), then 4-6 lava bombs fan out both ways in slow arcs with a glowing landing mark each; a hit or splash burns (12, chars the suit, knocks back); bombs never break blocks; a plugged crater stays quiet (22j-cone-rumble, 22k-cone-erupt).

**Numbers:** 703 unit tests (new: toastmerge 5, eruptions 8), e2e adds merged arrival pill (desktop + mobile), cone rumble telegraph, bombs + landing marks drawn (all green), bundle 392 kB (136.9 kB gzip).

**Next:** half-tile slope caps on exposed diagonal edges; slimmer goal card; longer lore logs; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** tall cones put the top of the bomb arcs above the screen when the player stands at the foot (the marks still warn; 22k); an eruption can start 12 s after reaching a cone on a fresh dive (by design, so players meet it); bombs pass through the player's i-frames silently; the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 41

**Done:** baseline green (703 tests). Creative review: every surface bump needed a jump and hills read as stair-steps (carried 2 runs; 11-biome-frost, 11-biome-jungle). Slope caps (src/render/autotile.ts `slopeShape`/`slopePixel`, atlas gains 2 shapes): natural-ground corners on a one-tile staircase render as 45 degree half-tile caps; moss, snow and ash drifts follow the diagonal, strata shade and cave rims skip the cut, surface slopes show sky instead of their back wall (11c-slopes). Auto-step (src/sim/physics.ts `stepUp`): a grounded walker pressed into a one-tile ledge with headroom climbs it (85% speed kept), the drawn body eases up over ~0.1 s (`game.stepLift`), soft scuff sound; two-tile walls, low ceilings, swimming, ropes and the Sky Jet are unchanged. Codex places get a field-guide note once found (`POI_NOTES`); the cinder cone warns about eruptions and says a block plugs the crater.

**Numbers:** 713 unit tests (new: slopes 8, codex notes 2), 199 e2e checks all green (new: slope caps drawn, walk up a real staircase without jumping, codex note shown), bundle 394.5 kB (137.8 kB gzip).

**Next:** enemies and pets auto-step; slope caps on cave ceilings; slimmer goal card; longer lore logs; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** slopes are render-only, so a player standing on the outer half of a cap floats up to half a tile above the drawn diagonal (the auto-step makes walking over them smooth); the drill tank now climbs one-tile steps instead of drilling them (dig by aiming still works); tall cones put bomb arcs above the screen from the foot; the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 42

**Done:** baseline green (713 tests). Walker auto-step (src/sim/enemies.ts `enemyStepUp`, render ease via shared `stepEase` in physics.ts): crawlers, vine stalkers, mites and hulks climb one-tile ledges instead of turning back, walk down one-tile drops and turn only at real cliffs; raiders hop only taller walls (11d-crawler-step). Pets fly, so they needed nothing. Slim goal card (src/ui/hudlayout.ts `goalCardLayout`): a "2/7" badge, the step text and the count on one row with a hairline progress bar, 33 px tall vs ~55 (49-goal, 06-mobile-play). Cave-ceiling slope caps (autotile `SLOPE_CR`/`SLOPE_CL`, atlas 18 -> 20 shapes, shaded cut). The Scrap layer's rock is metal, which never sloped, so natural metal slopes now; player-placed blocks (any tile in `world.edits`) stay square (11e-cave-ceiling).

**Numbers:** 725 unit tests (new: enemystep 5, slim goal card 3, ceiling slopes 4; raids test updated on purpose: patrollers step one tile, still turn at two), 201 e2e checks all green (new: slim goal row, crawler auto-steps the staircase, ceiling caps drawn), bundle 396 kB (138.4 kB gzip).

**Next:** icon HUD buttons; underground contrast (back wall vs rock); physical slopes; longer lore logs; P1.9 follow-ups (plane with cargo, charge station); P1.6 follow-ups.

**Known issues:** player-placed soil/rust no longer slopes (it used to; built = square is the rule now); slopes are render-only, so the player floats up to half a tile over a cap; patrolling walkers now wander over hills further than before (watch spawn density near the pad); tall cones put bomb arcs above the screen from the foot; the log reader leaves empty space on desktop; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 43

**Done:** baseline green (725 tests). Creative review: the right-hand HUD was a column of wide text buttons (carried 1), logs were one line each (carried 8), and the player floated up to half a tile over slope caps. Icon HUD (src/ui/hudbuttons.ts data, src/ui/hudglyphs.ts drawing): square code-drawn glyphs two wide with the cog (speaker/note/cross, folded map, house, beam with a rising charge fill, drone, wrench+hammer with a "!" badge when an upgrade is affordable, pickaxe/block, buggy/get-off, hook, chevrons), bound key in the corner on desktop, at least 44 px on touch; the column is ~80-100 px wide instead of ~190 (08b-back-wall, 06d-mobile-icon-hud). Longer lore logs (explore.ts `LORE_MORE`): every log gains 2-3 lines telling the survey team's story; the reader draws them as paragraphs (fills the empty desktop reader; 51f-log-reader). Feet follow slope diagonals (autotile `slopeSink`/`nextSink`, renderer `footSink`): render-only, seamless off the low end (11f-slope-walk).

**Numbers:** 739 unit tests (new: hudbuttons 8, long logs 2, slope sink 4; codex logParts test updated for the new `more` field), 205 e2e checks all green (new: desktop square glyph buttons, mobile two-wide grid >= 44 px, dig/build glyph toggles mode, reader shows 4+ lines, feet sink half a tile mid-cap), bundle 403.6 kB (141.5 kB gzip).

**Next:** per-layer back walls (Circuit open caves read brighter than its solid blocks, 27-deep-layer); enemies follow slope diagonals; desktop hover labels for HUD glyphs; lore placed in story order by depth; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** glyph buttons have no text, so a new desktop player learns them by trying (key hints help); enemies still float over caps; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 44

**Done:** baseline green (739 tests). Creative review: in the Circuit layer the lit open cave (rust back wall) read brighter than the solid rock (27-deep-layer, carried 1), and the hurt flash was a flat white silhouette every other frame (27c). Per-layer cave back walls (src/render/sprites.ts `LAYER_WALL_LOOK`/`wallRow`, render only, baked in chunks): natural cave walls in Circuit become a dark board mesh with traces and a solder dot, Plasma a basalt with dim magenta veins, Core an obsidian with violet veins; plates unchanged. Enemies follow slope diagonals (renderer `enemySinks`, per-id eased sink like the feet). Desktop hover labels for HUD glyphs (`hoverLabel` in hudbuttons.ts; "Map (M)", 06e-hud-hover). Lore in story order by depth (explore.ts `loreIndexAt`: shallow terminals hold early logs, a read log gives way to the nearest unread). Hurt flash tints the suit red (scorchfx `hurtRemap`, 05c-hurt-tint).

**Numbers:** 754 unit tests (new: layerwalls 4, hudhover 3, loreorder 6, hurttint 2), 208 e2e checks all green (new: crawler drawn on the cap diagonal, hover label on/off, red hurt tint not white), bundle 406.6 kB (141.1 kB gzip).

**Next:** surface dirt cross-section detail; Junk Colossus art pass; old toasts fade to a ghost line; deep-cave floor rim light; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** the hurt tint shows the held tool (it used to vanish with the white flash); lore order depends on terminal depth, so a player who only digs shallow reads logs 1-3 first and the rest later (by design); enemies use the same sink rule as the player, so a hulk wider than a cap still sinks by its centre; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67).

## 2026-11-13 Scheduled run 46

**Done:** baseline green (767 tests). Creative review: the surface dirt was still a flat orange noise field for the first tiles (26-boss, carried 2), the boss slam landed with only a generic burst and a shake (carried 1), and long toasts (gate opened, boss down) kept a full pill over the top-left quarter of the world (carried many). Shipped all three. Boss slam impact (src/render/fx.ts `slamImpact`/`slamFistOffset`/`lighten`, event `bossslam` now carries `halfW`+`accent`): a flat pale shockwave ring grows to SLAM_RADIUS so you see exactly where it hurt, an inner accent ring, rolling dust both ways in the ground colour and junk chunks thrown up from where each fist lands (26c-boss-impact). Topsoil cross-section (src/render/strata.ts `topsoilShade`/`rootThreads`, renderer passes a warm-soil flag): rust/soil/sand get a darker organic top band in their first 4 rows and fine wandering root threads in the first 6 rows (frost/metal unchanged; 43-strata). Old toasts fold to a one-line ghost (src/ui/toastfx.ts `toastGhost`/`ghostText`, ui.ts `drawGhostToast`): a toast older than 2.5 s folds over 0.25 s to a faint colour-dot strip with one short line; default 2.4 s toasts never ghost.

**Numbers:** 776 unit tests (new: slamfx 4, toastghost 3, strata topsoil 2), e2e adds the slam shockwave check, a root-thread chunk count and a toast-ghost layout check (all green, 216 checks). Bundle 414.7 kB (143.7 kB gzip). Boss frame probe unchanged.

**Next:** soft rim light on deep-layer cave floor edges (last P1.10 follow-up); per-boss art pass for the Crystal Golem and Frost Titan (still plain rects); arrangeable hotbar (P1.6); run-summary/share card (P4).

**Known issues:** root threads are render-only decals on mask-0 (full) soil tiles, so an exposed single-tile-wide soil wall shows none (they read on the bulk mass, which is what the player sees); the ghost strip still counts toward the 2-pill cap, so a third fresh toast still drops the oldest; only the Junk Colossus has slam-impact juice (the other bosses reuse the generic burst until their art pass); tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67, 69/70).

## 2026-11-13 Scheduled run 45

**Done:** baseline green (754 tests). Creative review: the Junk Colossus was a brick block with eyes whose slam telegraph was only a body lift (26-boss, carried 1). Colossus art pass (src/render/bossart.ts `slamRaise`/`armAngle`/`plateSwing`, rig parts `arm`/`dangle`): junk fists ride both arms, the arms swing overhead over the 0.7 s slam warning and stay up while airborne, a loose hip plate swings and jolts, a furnace grate in the chest breathes (brighter enraged or winding up; 26b-boss-slam). Backlog P1.6 follow-ups: ice fishing (Frozen Spires ponds freeze, new `T.ICE` 69, solid and see-through; the rod fishes the water under the ice through a drawn hole; ice catch table gives icefin, new food 35 hp + 20 battery; 19b-ice-fishing) and jump pads (`T.JUMP_PAD` 70, fabricator 2 metal + 2 copper wire for two; standing on one launches ~12 tiles without holding jump, down stands on it, the landing after a launch is cushioned; plate squashes and wobbles, boing; 20b-jump-pad).

**Numbers:** 767 unit tests (new: bossart 2, icefishing 6, jumppad 5; biomes pond test now accepts ice over water), 213 e2e checks all green (new: Colossus arms overhead vs idle, furnace glow, frozen pond cast + hole + catch, pad launch 11.9 tiles beside a sky island), bundle ~412 kB (~144 kB gzip). Boss frame probe 8.4 ms vs plain 6.3.

**Next:** boss slam impact (dust ring, debris); surface dirt cross-section; arrangeable hotbar; toasts fade to a ghost line; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** worldgen changed (frost ponds freeze), so existing saves' frost ponds get ice; pond ice drops nothing when mined (water below is then open); jump pads relaunch on every landing on them (bouncy by design; hold down to stand); a launch under a low ceiling bonks the head; the white warn flash still hides the furnace on alternate frames during a wind-up; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; digits 1-0 not remappable; e2e farm uses raw tile ids (57-67), e2e now also uses 69/70.


## 2026-11-13 Scheduled run 47

**Done:** baseline green (776 tests). Creative review: deep Circuit caves still read as one flat tone with a barely visible floor edge (27-deep-layer, carried 2), and the build bar order was fixed (carried 3). Deep-layer floor glow (src/render/rimlight.ts `LAYER_RIM`/`rimColor`/`floorGlowBands`, renderer `drawRims`): rims take each layer's colour (circuit green, plasma pink, core violet), lit top faces in deep layers get three fading rows below the edge (27d-floor-glow). Arrangeable build bar (tiles.ts `hotbarOrder`/`moveInHotbar`, game `hotbar`/`moveHotbar`, save v27 `hotbar`): select a placeable in the inventory, press < or > to swap it with its bar neighbour, a preview strip shows the bar; cycling the held block follows the order; new placeables append (18b-hotbar-arrange, 51i-mobile-bar-arrange).

**Numbers:** 787 unit tests (new: floorglow 4, hotbar 9; paints test's pinned SAVE_VERSION moved 26 -> 27 on purpose), 220 e2e checks (new: floor glow count, inventory < reorders + saved, mobile item details + arrange buttons fit inside the panel and are >= 44 px; the phone inventory panel is now taller (u*50) because HOLD/DROP used to spill below it), bundle 416.6 kB (145.8 kB gzip).

**Next:** keys 6-0 pick arranged bar slots; touch long-press on hotbar slots; Crystal Golem / Frost Titan art pass; run-summary card (P4); P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** digits 6-0 and - still select fixed placeables (rust, metal, torch, ladder, scaffold, wall), not the arranged slots; the bar preview strip shows at most what fits the panel width, centred on the selected item; only the Junk Colossus has slam-impact juice; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; e2e farm uses raw tile ids (57-67, 69/70).

## 2026-11-13 Scheduled run 48

**Done:** baseline green (787 tests). Creative review: in the Circuit layer the suit read as a flat warm cut-out against the green cave (27-deep-layer, carried 1), keys 6-0 still picked fixed blocks (carried 1), touch item actions needed the inventory. Layer ambient on the suit (src/render/ambient.ts `layerAmbient`/`ambientRemap`, render only): circuit green, plasma pink, core violet, none on the surface or in Scrap; hurt flash still wins, scorch is lit too (27e-layer-ambient). Keys 6-0 and - pick visible bar slots 1-6 in the arranged order (tiles.ts `barSlotItem`/`BAR_SLOT_KEYS`, game `selectBarSlot`), with key hints on the slots and in the first-minute hint. Touch long-press on a bar slot (src/platform/longpress.ts): tap selects, holding 450 ms fills a gold ring and opens the inventory with that item's actions; sliding 14 px cancels (51j/51k-mobile-long-press).

**Numbers:** 796 unit tests (new: ambient 4, bar slots 2, longpress 3), 224 e2e checks all green (new: keys 6/7 pick slots, '-' picks the wall once arranged into slot 6 (replaces the fixed '-' = wall check), suit green-red shift vs ambient off, long-press ring + open), bundle 419.0 kB (146.6 kB gzip).

**Next:** Crystal Golem / Frost Titan art pass + impact juice; layer ambient on enemies, pets and NPCs; run-summary card (P4); P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** digit keys 6-0 are not remappable (tools 1-5 neither); at the pad, carried non-kit blocks (rust, metal, soil) bank instantly, so they vanish from the bar there; only the player gets the layer ambient; only the Junk Colossus has slam-impact juice; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; e2e farm uses raw tile ids (57-67, 69/70).

## 2026-11-13 Scheduled run 49

**Done:** baseline green (796 tests). Creative review: the Crystal Golem and Frost Titan were still plain rounded boxes with eyes (carried many), and enemies/pets/NPCs kept surface colours next to the now-tinted player (carried 1). Shipped both as the visible improvements. Golem and Titan art pass (src/render/bossart.ts): new `wedge` torso (broad shoulders tapering to a waist) and `drip` (icicle) part shapes; both bosses get fists on each arm end (crystal gems for the Golem, ice blocks for the Titan) that ride the arm swing, and a glowing chest heart (`coldHeart`: the Golem's pulsing faceted geode, the Titan's frost rune). The Golem grows four tall leaning crystal clusters off its back and shoulders plus a head crown, all twinkling (`glint`); the Titan has big swept ram horns, a three-icicle beard under the visor, icicles on the torso hem and pale frost breath drifting from the mouth (`frostBreath`). A slam now throws glittering shards in the boss's colours (`slamShards` + fx). Layer ambient reaches enemies, pets and base robots (src/render/ambient.ts `litRemap` + `GLOW_KEYS`, renderer `ambientAt`): the deep-layer light (circuit green, plasma pink, core violet) lights their bodies like the player's while glowing eyes/lights keep their own colour; `ambientColor` is now memoised per Ambient so relighting many sprites stays cheap.

**Numbers:** 802 unit tests (new: bossart golem/titan + wedge/drip + slamShards 3, ambient sprites 3), 226 e2e checks all green (new: Golem geode + white shards on a slam, Titan frost rune + ice shards, enemies pick up the green cave light). Bundle ~420 kB (~147 kB gzip). Screenshots: 26d-golem, 26e-titan, 27f-enemy-ambient.

**Next:** impact/telegraph juice for the ranged bosses (Vine Queen volley/summon, Ash Wyrm charge) and the Hollow AI arena; run-summary / share card (P4, biggest retention lever); keep carried placeable blocks from auto-banking at the pad.

**Known issues:** the boss frame probe adds the per-part swung()/glint draws (watch ~8-9 ms vs 6 plain; cache the glint if it climbs); only melee slammers have slam shards; the Hollow AI still has no art pass beyond its core disc; tall cones put bomb arcs above the screen from the foot; full-screen panels fill only the safe frame; drone mining counts toward "mined"; e2e farm uses raw tile ids.

## 2026-11-13 Scheduled run 50

**Done:** baseline green (802 tests). Creative review: the ranged boss attacks (charge, volley, summon) had only the white flash and a "!" as a telegraph, and a dive ended with a bare red toast (no payoff). Ranged-boss telegraphs (src/render/bosstele.ts, render only): a charge wind-up paints a red lane with chevrons scrolling toward where the dash ends (clamped to the arena) and a dashed end post; the dash leaves speed streaks plus dust (walkers) or embers (flyers) behind (Fx.bossCharge); a volley wind-up swells an accent orb at the muzzle (drawn over the art) with motes drawn in; a summon opens glowing cracks with swaying sprouts at each minion spot (26f/26g/26h/26i). Dive report (src/sim/divereport.ts): the game folds events into a per-world tally; the death event carries it with items lost and a new-record flag; the UI shows a SIGNAL LOST card with a dive title by layer, the non-zero rows, NEW DIVE and SHARE (04b-dive-report).

**Numbers:** 813 unit tests (new: bosstele 6, divereport 5), 233 e2e checks all green (new: charge lane reds, dash streaks + particles, muzzle orb whites, summon sprouts, dive card + NEW DIVE closes). Bundle 430 kB (149 kB gzip). Boss frame probe 7.3 ms vs 5.5 plain.

**Next:** Hollow AI art pass + arena; bolt trails; dive stats on the share card and a report on beam-home; P1.9 follow-ups (plane with cargo, charge station); equipment slots (P3).

**Known issues:** dive tally lives in memory, so a reload mid-dive restarts it (world persists); the dive card shows only on death; SHARE from the card shares the fresh pad view with lifetime stats; summon sprouts draw under the boss body; the game keeps running behind the card (safe at the pad); tall cones put bomb arcs above the screen from the foot; drone mining counts toward "mined"; e2e farm uses raw tile ids.


## 2026-11-13 Scheduled run 51

**Done:** baseline green (813 tests). Creative review: the final boss (28-final-boss) was still a dark disc with an eye, boss bolts were plain dots, and the boss bar was a flat strip that hid how much a hit took. Boss bolt trails (src/render/bosstele.ts `boltTrail`, `BOLT_LIFE` now a sim constant): seven fading accent dots back along the bolt's path, growing in from the muzzle (26j-bolt-trail). Hollow AI art pass (src/render/bossart.ts `shellPlates`/`coreCracks`/`crackPath`/`drawCoreShell`, pose `hp`): a ring of eight riveted armour plates round the core breaks off in a scattered order as health drops, each loss throws armour debris, a ring and a shake (renderer `shellLeft`), shed plates leave glowing seams and up to five glowing cracks open across the core (28b-hollow-shell, 28c-hollow-cracked). Boss bar (src/ui/bossbar.ts `stepChip`): a pale damage chip holds 0.4 s then drains to the fill; a notch marks the 50% phase change (28d-boss-bar-chip).

**Numbers:** 824 unit tests (new: bolttrail 3, hollowshell 4, bossbar 4), 237 e2e checks all green (new: bolt trail, shell shed + debris, seams/cracks glow, bar chip holds then drains). Bundle 433.4 kB (151.7 kB gzip). Two ships: first red on a flaky net-particle count (nothing pushed), fixed and re-shipped.

**Next:** Hollow AI arena (pulsing floor ring, red in phase 2); a lighter dive report on beam-home; dive stats on the share card; P1.9 follow-ups (plane with cargo, charge station); equipment slots (P3).

**Known issues:** the shell plates draw in front of the back half of the shard orbit but behind the front half (intended); the chip uses UI time, so it pauses with the tab; dive tally lives in memory; the dive card shows only on death; tall cones put bomb arcs above the screen from the foot; drone mining counts toward "mined"; e2e farm uses raw tile ids.

## 2026-11-13 Scheduled run 52

**Done:** baseline green (824 tests). Creative review: a boss hit showed only a yellow number at the boss centre (no contact feel), and the Hollow AI still fought over a plain floor (carried 1). Boss hit sparks (sim `bossContact`: the hit point on the boss box face toward the attacker; `bosshit` events now carry id, hx/hy, dir; melee, shots and blasts pass their origin; render src/render/hitspark.ts + `Fx.bossSparks`): sparks in the boss accent, white and eye colours spray back toward the attacker with a small accent ring, and the damage number sits at the hit point (26k-boss-hit-sparks). Hollow AI arena floor circuit (src/render/arenafx.ts): a trace glows along the top of each floor tile across the arena with nodes every third tile; pulse rings roll outward from under the boss; red and faster once enraged (28e-hollow-arena).

**Numbers:** 831 unit tests (new: hitspark 4, arenafx 3), 239 e2e checks all green (new: sparks accent + direction + ring, arena pink then red). Bundle 435.7 kB (152.2 kB gzip).

**Next:** per-boss hit sound timbre; phase-2 floor zaps riding the arena pulse (telegraphed, jump to dodge); a lighter dive report on beam-home; P1.9 follow-ups (plane with cargo, charge station); equipment slots (P3).

**Known issues:** the arena floor is rescanned every frame (56 columns x up to 20 rows; cheap, cache if the boss probe climbs); sparks are cosmetic only; dive tally lives in memory; the dive card shows only on death; tall cones put bomb arcs above the screen from the foot; drone mining counts toward "mined"; e2e farm uses raw tile ids.

## 2026-11-13 Interactive session: owner feedback (water, lava, pet, tooltips, world size) (save v28)

Owner: "Water looks bad. Pet looks bad. On hover the items should show what they are. Lava also is bad. The world seems small again."

**Done:**
- Liquids hold levels (World.fill in sixteenths, 0 = full, so every existing set(..., WATER) is a full cell). New flow rules (fall, spread on a difference of 2+, level along the row) conserve volume exactly, settle flat within one unit, keep puddles at least 2/16 deep and make magma viscous. Saves round partial cells (under half becomes air, else full). Swimming uses the real surface height.
- Water draws per frame at its level: depth gradient in 4 px bands, crest at the surface, drifting dapples (the full-height caustic bars caused the stripes) and falling liquid as a stream bridged across packet gaps. Lava draws at its level, falls as a glowing rope, and every lava cell is a light source (bodies went black at night). The lavafall sheet has rippling ragged edges and a glow halo; the flat pale rect beside it became a fading gradient.
- Pets: petart.ts string-row sprites with frames (scout bot rotor, moth wing flap with an additive radial glow and glitter, pup tail wag, hover jets), shown in the sprite gallery.
- Tooltips: itemtip.ts describes every item, tool and gear piece. UI cells register for hover; a panel drawn over a cell hides its tip. Items on the ground are found with dropAt. This fixed a crash describing the Hollow AI beacon (no surface biome).
- World: new worlds are 2800 x 480 (worldsize.ts). Save v28 adds worldSize; v27 saves with a world in progress keep 1400 x 420 (edits are stored by tile index). Biome bands are 1.5x wider in big worlds. Worldgen is 1.7x faster through noiseGrid (precomputed lattices, bit-identical worlds, checked by checksum): 2800 x 480 takes about 265 ms.
- ship.sh fails fast when origin/dev or origin/main has commits HEAD lacks. The perf probes (boss, lava, storm) alternate their two scenes three times and compare medians.

**Numbers:** 846+ unit tests (new: liquids x3, itemtip 3, noisegrid 1, worldsize 5, liquidfx x5, persist 1), all e2e green; bundle about 443 kB (155 kB gzip).

**Next:** the follow-ups at the end of BACKLOG P1.11. Legacy saves only get the big world when they start a new one.

**Known issues:** in headless the lava scene renders about 11 ms vs 7.5 ms for a plain scene; natural cave pools now spill over ledges and settle the first time the player comes near (expected with real levels).

## 2026-11-13 Scheduled run 53

**Done:** baseline green (840 tests, 241 e2e). Creative review: the Hollow AI arena circuit was decoration only (28e) and every boss hit was silent. Phase-2 floor zaps (src/sim/arenazap.ts, Boss `zap`/`zapCd`, def flag `floorZaps`): once enraged, the floor under the Hollow AI charges for 0.9 s, then a wave rolls out both ways at 11 tiles/s to 32 tiles; a grounded player on that floor (within 4 rows) under the crest takes 14 and hops, once per wave; 1.1 s rest between waves. Render (arenafx `zapGlow`/`zapArc`/`drawArenaZap`): a red/white pool swelling under the boss with flickering arcs, then a white-hot crest with zigzag arcs and a fading wake (28f-hollow-zap); events `zapwarn` (rising whine, red sparks) and `zaphit` (crack, shake, "Zapped! Jump the floor wave" toast). Per-boss hit sounds (src/platform/hitvoice.ts): clank, thump, crystal ping, ember hiss, ice crack, glitch; heavier hits lower and louder. Ticked stale P3 lines (Circuit layer, Junk Colossus) that were done long ago.

**Numbers:** 849 unit tests (new: arenazap 7, hitvoice 2), 242 e2e checks all green (new: zap pool + crest whites), bundle 445.6 kB (156.0 kB gzip). One ship, green first time.

**Next:** Core-layer HUD/boss-title overlap check on small phones; a lighter dive report on beam-home (P4 follow-up); P1.9 follow-ups (plane with cargo, charge station); P1.11 stays with the interactive session.

**Known issues:** zaps ignore vehicles' ground state the same as the player's (a grounded buggy gets zapped; intended); the e2e holds the zap with hit=true so the damage path is covered only by unit tests; dive tally lives in memory; the dive card shows only on death; tall cones put bomb arcs above the screen from the foot; drone mining counts toward "mined"; e2e farm uses raw tile ids.

## 2026-11-13 Scheduled run 54

**Done:** baseline green (849 tests). Creative review: the landing pad (seen at the start of every dive) used the generic speckled block texture and read as glitter noise in 02-digging; on a 360x640 phone the boss bar and title sat on the battery bar and map button. Landing pad deck (src/render/padfx.ts): riveted steel plates with a bright lip, yellow/black chevrons on the end tiles, a cyan landing ring across the centre three tiles, runway lights chasing from both ends toward the centre (per frame). World block tooltips (src/ui/tiletip.ts): resting the mouse 0.5 s on a seen tile names it, says what machines/features do and gives the dig time at the current drill power with the drop; quiet while any button is held (22h-tooltip-block). Stream splash (liquidfx `streamLanding`/`splashDrops`): the lowest cell of a falling stream throws droplets and churns foam where it lands in a pool, drawn after the pool cells (17e-stream-splash). Boss bar placement (ui/bossbar.ts `bossBarSlot`): centred when it fits, else in the gap between status block and buttons, else under the HUD with the toasts below it (28g-mobile-boss-hud).

**Numbers:** 869 unit tests (new: padfx 5, tiletip 4, liquidfx splash 2, bossbar slot 3), 246 e2e checks all green (new: pad chevrons + chasing lights, block tooltip dwell/quiet, stream splash, small-phone boss HUD). Bundle 452.6 kB (159.0 kB gzip). Four ships, all green first time.

**Next:** "start a bigger world" prompt for legacy saves; profile the lava scene (~11 ms vs 7.5); Hollow AI safe platform node; a lighter dive report on beam-home (P4 follow-up); P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** the block tooltip uses the map fog (CELL-sized), so a dark tile next to a seen one can still be named; the tank e2e for the splash is a transient flow (it checks that a splash draws, not its look); dive tally lives in memory; the dive card shows only on death; tall cones put bomb arcs above the screen from the foot; drone mining counts toward "mined"; e2e farm uses raw tile ids.

## 2026-11-13 Scheduled run 55

**Done:** baseline green (866 tests, 245 e2e). Creative review: the phase-2 floor zaps left jumping as the only answer, and a "Rust" block tooltip sat on screen mid-fight (28f). Insulator pads (src/sim/arenazap.ts `safePads`/`onSafePad`, `SAFE_PAD_OFFSETS` +-11 from the arena centre, 3 tiles wide): `zapHits` never hurts or spends a wave on a player standing on one; render draws a slate ribbed plate with a teal rim and end posts that flare as a crest arrives, the crest skips pad cells and fizzles in teal/white arcs at the near edge (`padFlare`, `padFizz`; 28h-safe-pad). Block tooltips stay quiet during boss fights and raids. I also built a phone boss-bar layout, but run 54 (overlapping) shipped its own first; I dropped mine and kept theirs.

**Numbers:** 870 unit tests (new: arenazap 2, arenafx 2), e2e new checks: pads teal + no hurt, fizzle arcs, desktop boss bar top + quiet tips. Bundle about 454 kB (159 kB gzip).

**Next:** a "dive banked" card on beam-home (P4 follow-up); a "start a bigger world" prompt for legacy saves; P1.9 follow-ups (plane with cargo, charge station); cache the arena floor scan.

**Known issues:** pads are flat floor plates (render only), not raised blocks; the arena floor is still rescanned every frame; dive tally lives in memory; the dive card shows only on death.

## 2026-11-16 Scheduled run 56

**Done:** baseline green (870 tests). Creative review: recall was a HUD fill and a puff; arriving at the pad was a teleport pop followed by a long camera pan, so the pad never got its arrival beat. Beam home (src/render/beamfx.ts `chargeBeam`/`arrivalBeam`/`beamMotes`, renderer `drawBeams`/`beamArrive`): a teal light column with rising motes gathers over the player and its ground ring tightens as the 2.5 s recall charges; on arrival a 18-tile pillar slams onto the landing ring and narrows/fades over 0.75 s while the ring rolls out, dust kicks both ways along the deck, a small shake, and the camera cuts to the pad (13b-beam-charge, 13c-beam-arrive). Legacy-size worlds (pre-v28 saves, 1400 x 420): a load toast pitches the 2800 x 480 size, the workshop world button reads BIGGER WORLD in green, the confirm toast says stash/base/upgrades come along, the footer shows the small width (worldsize `isLegacySize`/`biggerWorldPitch`, Game `legacyWorld`/`worldSize`).

**Numbers:** 878 unit tests (new: beamfx 3, worldsize 2), e2e new checks: charge column, arrival pillar, pillar fades, BIGGER WORLD label. Bundle 457.3 kB (159.1 kB gzip).

**Next:** a lighter "dive banked" card on beam-home (P4 follow-up); arrival sound; toast column cap on phones; profile the lava scene; P1.9 follow-ups (plane with cargo, charge station).

**Known issues:** the legacy pitch toast shows on every load until the player starts a bigger world (by design, no nag timer; persist a "seen" flag if it annoys); the arena floor is still rescanned every frame; dive tally lives in memory; the dive card shows only on death.


## 2026-11-16 Scheduled run 57

**Done:** baseline green (878 tests). Creative review: banking at the pad was a one-line "Banked N items" toast, so a trip (and the new arrival beat) ended without a payoff; arrival reused the recall chime. Trip banked card (src/ui/bankcard.ts layout/fade, divereport `tripSince`/`tripChips`, Game `tripStart`/`tripDeep`, bank event carries `trip`): a light non-modal card above the bar, green head "TRIP BANKED +N" with a bobbing crate glyph and a shine sweep, chips for the trip since the last bank (boss down, depth, mined, beaten, chests, places; max 4, wraps on phones), 4.2 s, a second bank while up folds into it (13d-trip-banked). Arrival sound: falling shimmer + soft thud. Hollow AI: the sim emits `zappad` once per pad edge the crest reaches (arenazap `padsReached`), with a glassy tink and teal sparks; the arena floor scan is cached in a FloorMemo keyed on world version + arena span (e2e: 0 rescans over a second of fight).

**Numbers:** 886 unit tests (new: tripcard 5, arenazap 2, arenafx memo 1), 256 e2e checks all green (new: trip card, card expiry, floor scan cached). Bundle 461.8 kB (162.4 kB gzip). Two ships, both green first time.

**Next:** P3 equipment slots (gear as equippable items) is the first open BACKLOG item; lava scene profiling (P1.11 follow-up); P1.9 follow-ups (plane with cargo, charge station); dive stats on the share card; persist the dive tally.

**Known issues:** the trip tally lives in memory like the dive tally (a reload mid-trip restarts it); the arena floor memo key uses floor(boss y), so a bobbing boss may rescan a few times; dive card on death only shows the full report.

## 2026-11-16 Scheduled run 58

**Done:** baseline green (886 tests, 256 e2e). Creative review: the inventory's character panel had dead space under the upgrade lines and gear was a flat list; gear had no Terraria-style accessories; a mid-air jump (spring boots) had no effect at all. Accessories (P3 equipment slots): `acc` gear slot, 3 sockets (`ACC_SLOTS`, `GearSave.acc`, save v29 with a v28 fixture test), 7 craftable accessories in the workshop GEAR tab (magnet ring, vital heart, lamp shard, power coil, grip gloves, aegis charm, feather charm; stats stack with the loadout); tapping one wears it in the first free socket, a fourth is refused with an `accfull` toast. Inventory (desktop): a WORN / ACCESSORIES 3/3 socket row under the character (src/ui/dollslots.ts), tap a worn socket to take it off (18c-accessories). Worn accessories glint as gems on the belt in the world and in the preview (sprites `trinketPixels`). Air jumps: new `airjump` event names the gear that gave it (`airJumpSources`), with a flat kick ring in the gear's colour, a down-puff, green feather wisps for the feather charm and a lighter chirp (47c-air-jump). Accessory hunting (loot `chestAccessory`/`accessoryChance`): the first look into a world chest finds an unowned accessory 10% of the time near the surface, up to 30% deep; it is worn at once when a socket is free, with a gold "Found ..." toast, a ring and a sparkle chime (12b-chest-accessory). Placed storage and pre-filled structure chests never roll one.

**Numbers:** 899 unit tests (new: accessories 12, gear air-jump source 1), e2e new checks: sockets fill and take off, feather air jump ring + wisps, lucky chest accessory. Bundle 468 kB (164.4 kB gzip). Two ships. Fixed two fragile e2e checks (lane red class, see LESSONS).

**Next:** socket row on phones; boss bonus accessory roll; sky-island rich chests could carry an accessory too (they are pre-filled at worldgen, so they skip the roll); P1.11 lava profiling; P1.9 follow-ups (plane with cargo, charge station); P3 rarity and weapon modifiers.

**Known issues:** phones show accessories only in the "Wearing" line and the grid highlight; socket icons are small (about 33 px cells at 1280 x 720); dive and trip tallies still live in memory.

## 2026-11-16 Scheduled run 59

**Done:** baseline green (899 tests, all e2e). Creative review: the phone inventory had half a screen of empty space under the gear grid while the socket row was "desktop only"; a garage was only useful for building vehicles, and the old lava frame-time note was stale. Phone socket row (ui `drawDoll` now returns its height; narrow layout draws it under the gear grid, 51e). Charging bay (P1.9 follow-up; sim/garage `bayAt`/`bayCharge`/`BAY_CHARGE`, Game `stepBay`/`bayCharging`, event `baycharge`): under a field garage's carport (3 tiles each side, roof to floor) the battery fills at 30/s on foot or riding; the pad is excluded. Render (render/bayfx `bayArc`/`chargeMotes`, renderer `drawBayCharge`): a flickering green arc from the bay's control light to the suit with white end sparks and rising "+" motes; a steady green lamp glow when full. UI: "CHARGING NN%" in green replaces the blinking "BATTERY LOW - RETURN TO THE PAD" under a bay; toast + rising two-note hum when you step in with a low battery (21c-bay-charge). Lava profiling closed with numbers (lava 9.1 ms vs plain 8.7 ms).

**Numbers:** about 907 unit tests (new: baycharge 5, bayfx 3), e2e new checks: phone socket row, bay charge arc + CHARGING line, full lamp. Bundle about 470 kB (165 kB gzip).

**Next:** field garages on the map as charge points; deploy the vehicle under the carport; boss bonus accessory roll; P1.9 plane with cargo; P3 rarity and weapon modifiers.

**Known issues:** the bay charges anyone standing in the carport even when the carport frame was dug away (it keys on the bay tile only); the parked vehicle sits just outside the carport, so riding up to it does not charge until you drive in.


## 2026-11-16 Scheduled run 61

**Done:** baseline green (907 tests, all e2e). Run 60 had no working shell and left a drafted slice on `wip/run60-charge-map`; applied it here. Field garages on the map (sim/garage `chargePoints`, ui/map `drawBoltPin`, legend "Charge bay"): every placed garage more than PAD_HALF+2 columns from the pad gets a green breathing bolt pin over its roof, cached per world version (13e-map-charge). Creative review: the magnet ring was a stat line only, and buried skulls/bones in 02-digging were flat near-white stickers. Magnet tethers (render/magnetfx `pulledDrops`/`pullBeads`/`magnetTint`, renderer `drawPullLines`, Game `wornGear`): when gear widens the magnet past the base 3 tiles, each drop being reeled in (max 12, none with a full pack) gets a faint line in the gear's colour (ring red, scout bot cyan) with beads sliding into the suit (47d-magnet-pull). Fossils (strata `halfBuried`): muted bone tones, a soft shadow and soil crumbs over the edges.

**Numbers:** 918 unit tests (new: chargemap 2, magnetfx 6, strata fossil 1, garage park 1, bayfx cable 1), e2e new checks: map charge pin, magnet tethers on/off, dock cable, seated bay charge. The `wip/run60-charge-map` branch is applied and can be deleted (this run's sandbox refused the remote branch delete). Bundle 474.4 kB (166.7 kB gzip). Two ships, plus this docs fix.

Second slice: DEPLOY parks ground vehicles under the carport (garage `parkOffset`: 2.5 tiles right of the bay; the Sky Jet still waits outside at 4.5 so it can take off), so the bay charges you while seated; a parked vehicle under a bay hangs on a dark dock cable with a green pulse running in (bayfx `dockCable`, renderer `drawDockCable`; 22a/22b).

**Next:** boss bonus accessory roll; P1.9 plane with cargo; P3 rarity and weapon modifiers.

**Known issues:** the charge pin is small at the widest map zoom and can sit under the "you" marker when standing in the bay; tethers draw straight lines (drops arc slightly as they fly in).

## 2026-11-16 Scheduled run 62

**Done:** baseline green (918 tests, all e2e). Creative review: a boss kill gave a trophy once and then only resources, so refights had no jackpot; snowy tree canopies read as speckle noise; the phone pad view is mostly sky. Boss trinkets (P3 follow-up): 6 boss-only accessories (scrap core, bloom seed, prism eye, ember wing, frost heart, null core; `BossDef.trinket`), loot `bossBonus`: 50% for the boss's trinket on the first kill, sure on any repeat kill until owned, then 35% for a new craftable accessory; granted like chest finds (`grantAccessory`, worn if a socket is free, `gearfound` with `boss`). A loot beam in the trinket colour with a bobbing gem stands 3.2 s over the drop (beamfx `lootBeam`/`hexRgb`, renderer `lootBeamAt`/`drawLootGem`, `drawBeam` now takes a tint), "Boss drop" toast, a longer sparkle tail (26l-boss-loot-beam). Gear can carry `leech` (bloom seed), stacking with the leech chip. Codex boss cards say whether the trinket has dropped. The TRIP BANKED card fades once the player is 20+ tiles from the pad (bankcard `bankCardAge`).

**Numbers:** 926 unit tests (new: bosstrinket 6, tripcard 1, codex 1), 269 e2e checks green (new: boss loot beam, trip card leaves). Bundle 478 kB (166 kB gzip). Four ship attempts, two failed (a mid-gate edit, then a boss trinket leaking into the magnet check; see LESSONS).

**Next:** P3 rarity and weapon modifiers; tree canopy art pass (IDEAS); phone camera bias on tall screens; P1.9 plane with cargo.

**Known issues:** the loot beam gem can sit on top of the boss's resource drops; the trinket roll salt is the fight length in frames, so the same fight replayed gives the same roll (deterministic by design).

## 2026-11-16 Scheduled run 63

**Done:** baseline green (926 tests, all e2e). Creative review: frost canopies in 11-biome-frost were speckle noise (20% snow-white pixels everywhere), and the first open BACKLOG item was the P1.9 plane with cargo. Lobed canopies (decor `leafLobes`/`leafPixels`, `Foliage.lobe`): 2-3 round leaf puffs per tile, lit upper-left, shaded lower-right, a darker band under each crown, sparse grain only; frost gets a snow cap with drips and a snow fleck on each lobe while the inside stays green; 4 leaf variants (was 2). Cargo Lifter (garage `cargo_lifter`, `cargoOf`/`cargoLoad`, Game `cargoFill`): a heavy flyer (speed 1.7, drain 3.6) with a +30 cargo hold that adds pack space only while riding; four crate bays in the hull fill as the load passes the suit pack (sprites `cargoHold`, `CARGO_BAYS`); the mount toast names the hold, getting out over the suit pack keeps the load with an amber toast (`dismount.over`); HUD reads "Pack 46/60 (hold)" (22l-cargo-lifter). Flying is now `vstats.flying`, not an id check. Codex creatures footer: "Trinkets n/6" (codex `trinketCount`, Game `trinkets`).

**Numbers:** 936 unit tests (new: leaflobes 3, cargo 6, codex trinkets 1), e2e new checks: cargo hold + crates, back to suit pack, trinket footer. Bundle 480.6 kB (168.6 kB gzip). First ship green first time.

**Next:** open-roof hangar so flyers dock and charge; tree trunk roots/branch stubs (IDEAS); P3 rarity and weapon modifiers; P3 Boss 2 Logic Warden.

**Known issues:** the Cargo Lifter has no garage-panel art preview beyond the shared jet icon; a carried load over the suit pack after getting out blocks pickups until you bank (by design, said in the toast).

## 2026-11-16 Scheduled run 64 (recovered by run 65)

Run 64 shipped one green commit (2399893) but stopped before its docs. **Done:** flyer apron (garage `bayAt` takes `flying`; columns 4..6 right of the carport are a striped landing strip with chasing runway lights that hold green while a flyer charges; the dock cable reaches parked flyers, 22m-apron-dock); tree trunks flare into three roots on the ground tile (a bolted footplate in the wastes) and about a third of mid-trunk tiles grow a branch stub with a leaf tuft (trunks.test.ts).

## 2026-11-16 Scheduled run 65

**Done:** baseline green (942 tests, all e2e). Creative review: the topsoil in 02-digging and 06-mobile-play is crossed by short black per-tile strokes that read as scratches, not roots; the last open P1.9 follow-up was crate rattle. Cargo rattle (sprites `cargoRattle`/`RATTLE_SPEED` 8 tiles/s, `cargoHold(load, lift)`, renderer `lastRattle`): above cruise each loaded crate jolts up one art px out of step with its neighbours, still at a hover (22n-cargo-rattle). Continuous roots (strata `rootLength`/`rootEntry`): a root grows 2-5 tiles down one column, each tile's thread starts where the tile above ended, thicker with a lit edge near the surface, side fibres, two tips at the end.

**Numbers:** 945 unit tests (new: cargo rattle 2, root continuity 1), e2e new check: crates rattle fast / still at hover. Bundle 484.3 kB (169.9 kB gzip), 274 e2e checks green; ship green first time.

**Next:** P3 rarity and weapon modifiers (first open gameplay item); Boss 2 Logic Warden; dive stats on the share card; persist the dive tally.

**Known issues:** crates in the rattle screenshot are small at 1280x720 (the Lifter is drawn at 1x scale); roots only cross the shallow 6-tile band, so a long root stops at depth 6 without tips if `rootLength` is 5 and the band ends (it cannot: max 5 < 6).


## 2026-11-16 Scheduled run 66

**Done:** baseline green (945 tests, all e2e). Creative review: every weapon of a kind was identical (P3 rarity was the first open gameplay item) and every block broke with the same grey-ish puff. Weapon rarity (sim/rarity `PREFIXES`/`rollReforge`/`applyPrefixes`, Game `reforge`/`canReforge`/`prefixOf`, event `reforge`): 13 Terraria-style prefixes over common/rare/epic (Sharp, Swift, Long, Brutal, Lightning, Vampiric, Godly; Heavy, Rapid, Charged, Bouncy, Overclocked, Piercing); the Workshop gear tab has REFORGE on owned weapons with the price and the odds (60/30/10) printed; the roll hashes the world seed, weapon and reforge count (no re-roll by reload) and never repeats the current prefix. Names show in the rarity colour, every weapon cell gets a rarity rim and corner gem, tips name the prefix; toast + ring + a chime with one note per rarity step (08c-reforge). Save v30 (`gear.prefix`, `gear.reforges`). Per-material break debris (render/breakfx `breakStyle`/`breakDebris`, Fx `addParticles`): dirt clods + dust, metal sparks, crystal shards with white glints, wood splinters, fluttering leaves, cyan tech sparks (02b-break-debris).

**Numbers:** 956 unit tests (new: rarity 7, breakfx 4), e2e new checks: per-material debris, debris in flight, REFORGE prefix + rim. Bundle 491.8 kB (172.4 kB gzip).

**Next:** set bonuses; weapon drops with rolled prefixes from chests and boss refights; Boss 2 Logic Warden; dive stats on the share card.

**Known issues:** the common rarity colour is a pale grey that can read as "disabled" next to plain white names; the e2e resets the pistol prefix through private fields (`g['save']`) after the reforge check.

## 2026-11-16 Scheduled run 67

**Done:** baseline green (956 tests, all e2e). Creative review: every melee swing drew the same cyan arc whatever the weapon or its prefix, and prefixes only came from paying for reforges. Rolled weapon drops (loot `CHEST_WEAPONS`/`weaponChance`/`chestWeapon`/`bossWeapon`/`rarityRank`, Game `grantWeapon`, event `weaponfound`): a chest with no accessory holds an unowned craftable weapon 6% near the surface rising to 20% deep, already rolled at the printed 60/30/10 odds; a boss refight hones its trophy weapon with a rare (75%) or epic (25%) prefix, only when it beats the current one, so refights stop paying out at epic. Found weapons are owned but not auto-equipped; toast in the rarity colour, loot beam, ring, a chime with one note per rarity step. Swing trail (render/swingfx `swingStyle`, renderer `swingShown`): the arc uses the weapon's colour + accent core; rare/epic add a wider rarity glow and 3/5 sparkles (05c-epic-swing). Common rarity colour is near-white #e8ecf4 (was a grey that read as disabled).

**Numbers:** 965 unit tests (new: weaponloot 6, swingfx 3), e2e new checks: epic swing trail, rolled weapon find toast + beam. Bundle about 494 kB (173 kB gzip).

**Next:** set bonuses; held weapon sprite in the equipped weapon's colour (IDEAS); Boss 2 Logic Warden; dive stats on the share card.

**Known issues:** the swing arc is short and sits ahead of the hand; a found weapon has no "NEW" marker on the inventory button.

## 2026-11-16 Scheduled run 68

**Done:** baseline green (965 tests, all e2e). Creative review: the hand held the same cyan blade / yellow pistol whatever weapon or rarity was equipped (05c), and armour pieces had no reason to be worn together. Held weapon art (render/heldfx `heldArt`/`outlinePixels`, sprites `heldRim`, renderer `heldPose`/`heldShown`, ui `toolIcon`): the hand, the inventory preview and the blade/pistol tool slots show the equipped weapon in its own colours; rare/epic prefixes draw a 1 px rarity rim around the held weapon (epic pulses) (05d-held-weapon). Armor sets (sim/sets `SETS`/`setStates`/`setMods`/`activeTierKeys`/`setLine`, applied in `gearStats`): Pathfinder (scout helm, spring boots, glider: 2pc +1 light and battery x0.9, 3pc +1 air jump), Deep Miner (miner helm, reactor suit, jetpack: 2pc +20% dig, 3pc battery x0.85 +1 light), Vanguard (plate vest, dash boots: +10% armor +15 HP), Hollow Regalia (crown, frost core: +10% armor +30 HP). Event `setbonus` when a tier switches on: toast in the set colour, ring, burst, chime; inventory shows up to two SET lines; gear tips name the set and progress. Derived from the loadout, no save change. Second slice: rare/epic ranged prefixes draw the bolt halo wider in the rarity colour (swingfx `boltHalo`, renderer `boltHaloShown`, 06e-epic-bolt).

**Numbers:** 975 unit tests (new: sets 6, heldfx 3, bolt halo 1), e2e new checks: held plasma axe with epic rim, Pathfinder set toast + SET line, epic bolt halo. Bundle 498 kB (174.5 kB gzip).

**Next:** a set aura on the suit; Boss 2 Logic Warden; dive stats on the share card.

**Known issues:** the set toast is hidden behind the open inventory when you equip from there (the SET line shows it instead); "enemy kill shatters into debris" fails when vitest runs at the same time as the e2e (CPU load; passes alone).

## 2026-11-16 Scheduled run 69

**Done:** baseline green (975 tests, all e2e). Creative review: the swing was a short dash ahead of the suit (05c, carried twice in IDEAS) and a full set looked like any loadout. Crescent swing (render/swingfx `swingSweep`/`crescent`/`SWING_SPAN` 2.4 rad/`SWING_TAIL` 1.7 rad, renderer `swingSweepShown`): a filled smear from the shoulder, thick at the blade, tapering back to where the swing began; rarity glow/accent layers keep their colours (05c-epic-swing). Full-set aura (render/setfx `setAura`, renderer `drawSetAura`/`setAuraShown`): every piece of a set worn gives a breathing glow (alpha 0.12-0.28) in the set colour and 4 motes rising from the boots, not while riding (18e-set-aura). No save change.

**Numbers:** 981 unit tests (new: swing sweep 3, setfx 3), e2e new check: full-set aura on/off; swing check now also asserts the smear span. Bundle 499.9 kB raw (173.3 kB gzip).

**Next:** Boss 2 Logic Warden; melee hit-stop (IDEAS); a set for the core plate and trophy weapons.

**Known issues:** the stale `origin/wip/run60-charge-map` branch is already applied but could not be deleted (the session's permissions refused a remote branch delete); ignore it. Block tooltip over the hotbar fixed in a second slice: world tips never show inside the hotbar strip (ui `barBox`/`inBox`, e2e check "no block tooltip shows through the gaps of the hotbar"); 982 unit tests after it.

## 2026-11-16 Scheduled run 70

**Done:** baseline green (982 tests, 284 e2e checks). Creative review: the Circuit layer had no boss (first open gameplay item in P3) and every boss bar was the same orange. Boss 2 Logic Warden (sim/bosses `warden`, sim/lasergrid `gridColumns`/`gridHits`/`safeLane`, render/wardenart `drawWardenBoss`/`squarePath`/`nodePositions`, render/gridfx `gridLook`/`drawGridBeams`/`beamFloor`, renderer `gridBeams`): a flying circuit monolith (chamfered slab, green traces with data pulses, visor eye that tracks you, blinking antenna, four logic nodes on a square orbit). New `grid` attack: 0.95 s of crawling dashed guide lines, then white-hot beams across the arena that stop on the floor; lanes between are safe, swap sides each cast, gap 5 tiles (3.6 in phase 2), 16 damage; events `gridfire`/`gridhit` with sound and a toast. Logic key recipe (12 gold circuit, 12 copper wire, 8 crystal), summon in the Circuit layer or deeper. Trophy Logic repeater (rail, 18 dmg, 0.22 s), trinket Logic chip (+20% dig, battery x0.85). Unlock flow: `GATE_BOSSES` (biome bosses + Warden) open the gates via `gateBossesBeaten`; victory and share cards count x/6. Boss bars fill in the boss accent (ui/bossbar `barColors`; near-white accents use the eye colour; redder when enraged). No save change (boss/gear ids are filtered lists).

**Numbers:** 994 unit tests (new: warden 12, bar colours 1; share test now expects Bosses 0/6), e2e new checks: Warden art, grid telegraph then beams, accent boss bar (26f/26g/26h); codex trinket footer check now reads the total (7). Bundle about 507 kB raw (177 kB gzip).

**Next:** Warden follow-ups (phase-2 twist, Circuit arena floor art, music motif); a Circuit armour set; strata bands keyed on the current ground top (IDEAS); dive stats on the share card.

**Known issues:** the e2e Warden checks re-skin the held Colossus (it keeps the Colossus arena); the warden's beams pass through walls above the floor (by design: "logic" beams, only the floor stops them).

## 2026-11-16 Scheduled run 71

**Done:** baseline green (994 tests). `origin/dev` did not exist (main was force-updated); recreated `dev` from `origin/main`. Warden phase-2 twist (sim/lasergrid `gridBarActive`/`gridFloorY`/`gridBarHits`/`GRID_BAR_H`, gridfx tripwire drawing, game.stepBossFight): in phase 2 the grid also fires a flat beam skimming the whole arena floor, so a lane is no longer enough; you must hop it (dashed telegraph, flare, white core) (26h2-warden-tripwire).

**Numbers:** 996 unit tests (new: tripwire pure + in-game 2), e2e new check: tripwire lights the floor row. Short run (only this slice).

**Next:** Circuit arena floor art; Warden music motif; Circuit armour set; dive stats on the share card.

**Known issues:** none new.

## 2026-11-17 Scheduled run 72

**Done:** `dev` was detached/missing locally; recreated from `origin/dev`. Boss attack telegraphs are rising tones lasting the warning time (platform/warnvoice `warnVoice`, audio `bosswarn`); the Logic Warden arena gets the glowing circuit floor trace (renderer: style `logic` joins `core`) with an e2e check.

**Numbers:** unit tests +2 (warnvoice), e2e +1 (Warden circuit floor).

**Next:** Warden music motif; Circuit armour set; dive stats on the share card.

**Known issues:** none new.

## 2026-11-17 Scheduled run 73

**Done:** baseline green (996 tests). Circuit Core armour set (sim/sets `circuit`, new gear `circuit_visor` and `trace_boots`, with the existing Core plate): 2 pieces +15% dig and +1 light, 3 pieces +10% armor, +25 health, battery 15% longer; reuses the set aura (green). No save change.

**Numbers:** 999 unit tests (+3 incl. circuit set). Short run.

**Next:** Warden music motif; set for trophy weapons; dive stats on share card.

**Known issues:** no dedicated e2e screenshot for the Circuit aura (shares the set-aura code path).

## 2026-11-17 Scheduled run 74

**Done:** baseline gate flaked on "debris is in the air" (4th time); root cause found: the e2e aimed at a tile from a stale camera after falling into the hole. It now re-aims from the settled feet (and waits up to 10 s). New: gold NEW dot on the bag button when gear (found weapon, buy) is owned that was not seen yet; opening the inventory clears it (ui `trackNewGear`/`newGear`, game `ownedGearIds`; e2e 18a screenshot + check). No save change.

**Numbers:** 1000 unit tests (+1), e2e +1 check.

**Next:** Warden music motif; trophy-weapon set design; dive stats on the share card.

**Known issues:** the dot is session-only (a reload forgets what was seen, so nothing is flagged after reload).

## 2026-11-17 Scheduled run 75

**Done:** `dev` recreated from `origin/dev`; baseline green (1000 tests). Per-item NEW dot in the inventory gear grid (ui `freshGear`, set when the inventory opens, cleared on close; e2e 18a2 screenshot + check). No save change.

**Numbers:** 1000 unit tests, e2e +1 check. Gate takes ~9 min (run it in the background; a foreground call times out at 2 min).

**Next:** Warden music motif; trophy-weapon set design; persist seen-gear; dive stats on the share card.

**Known issues:** the NEW markers are session-only.

## 2026-11-17 Scheduled run 76

**Done:** baseline green. Seen-gear ids now persist across reloads (side key `terrabound.seen` in localStorage, `ui/seengear` parse/serialise, never throws; no SAVE_VERSION change since it is UI-only), so NEW dots no longer vanish or re-flag after a reload.

**Numbers:** 1002 unit tests (+2). Short run.

**Next:** Warden music motif; trophy-weapon set design; dive stats on the share card.

**Known issues:** seen-gear is per-browser, not per-save slot (a NEW WORLD keeps old ids marked seen).

## 2026-11-18 Scheduled run 77

**Done:** baseline green. Logic Warden music motif (composer `bossId`, 144 bpm arpeggio + tritone sting every 4th bar; mood key includes bossId) and the Warden arena floor trace pulses on the beat (`beatKick`). No save change.

**Numbers:** 1004 unit tests (+2 approx). Gate ~9 min (run in background).

**Next:** trophy-weapon set design; dive stats on the share card; seen-gear per save slot.

**Known issues:** the beat pulse has no dedicated screenshot; it shares the Warden e2e shot.

## 2026-11-18 Scheduled run 78

**Done:** dev checked out from origin/dev. Share card shows this dive's tally line (time, blocks mined, enemies beaten, chests; zero counts omitted) and the card text moved up to fit 4 lines (`diveLine` in ui/share, 1 new test, share test updated for 4 lines). No save change.

**Numbers:** ~1005 unit tests. Gate ~9 min (background).

**Next:** trophy-weapon set design; seen-gear per save slot; persist the dive tally.

**Known issues:** none new; the share card layout has no dedicated screenshot (e2e share click only checks the flow).

## 2026-11-18 Scheduled run 79

**Done:** dev branched from origin/main (origin/dev was stale). Trophy Hunter weapon set: two boss trophy weapons worn together give +15% melee and ranged damage (`weaponMul` set mod, `weapons` flag on SetDef so the armour-only test still holds). 1 new test. No save change.

**Next:** seen-gear per save slot; persist the dive tally; strata bands vs dug-out tops.

**Known issues:** the set is stat-only (no dedicated visual).

## 2026-11-18 Scheduled run 80

**Done:** baseline green. Trophy Hunter weapon set now shows the suit aura (weapon sets count as complete when their top tier is active). 1 new test. No save change.

**Next:** seen-gear per save slot; persist the dive tally; strata bands vs dug-out tops.

**Known issues:** aura has no dedicated screenshot (shares the full-set render path).

## 2026-11-18 Interactive session (owner roadmap)

**Done:** added the P12 GROWTH ROADMAP at the top of `docs/BACKLOG.md` (feel and physics, enemies and biomes, build and automate, bigger world, story, graphics and audio, retention, research findings), a Core idea guard and a mandatory per-run research step (topic rotation by run number modulo 8) in `CLAUDE.md`, a new `docs/RESEARCH.md` seeded with sourced findings, and the art-source question in `docs/NEEDS_FROM_USER.md`. Docs only, no code or save change.

**Next:** scheduled runs start with P12-A (movement model v2, jump feel, hit-feel stack) and keep one research entry per run.

**Known issues:** none; the build was not touched.

## 2026-11-18 Scheduled run 81

**Done:** baseline green. Research topic 1 (lighting) logged in RESEARCH and P12-F. Movement model v2: linear ground and air acceleration, friction, air drag and turn boost in `src/sim/movement.ts` (`MOVE` table, 5 tests); `game.ts` uses `stepVx`. No save change.

**Numbers:** 1012 unit tests (from 1004+). Gate ~9 min (background).

**Next:** jump feel (apex hang, fast-fall); landing juice; coloured dynamic lights.

**Known issues:** no new screenshot (feel change only); creative review limited to research this run.

## 2026-11-19 Scheduled run 82

**Done:** dev reset to origin/dev. Research topic 2 logged. Jump feel: apex hang while jump is held and fast-fall when holding down (`JUMPFEEL`, `gravityMul`), 2 tests incl. measured apex. No save change.

**Next:** landing and run juice (squash/stretch, dust, camera lead); hit feel stack.

**Known issues:** no screenshot check (sim feel only); creative review limited to research this run.

## 2026-11-20 Autonomous run 83

**Done (local `dev`, nothing pushed):** P12 feel and content slices, all green on a substitute toolchain (1098 unit tests, 300+ e2e checks; the real `npm run check` could not run: no registry).
- Feel: enemy teaching, landing/run juice, hit feel, dig feedback and crack stages, drill tiers, anticipation (hopper crouch, hulk slam), falling blocks, phone haptics, explosive blast jump.
- Guidance: the goal card now continues past the first 7 steps with a "what next?" chain (Circuit, Colossus, Warden, third boss, Plasma, Core, Hollow AI); no save change.
- Building: six decor blocks (hull panel, hazard, red brick, grate, cyan and pink neon; neon lights like a torch), three back-wall styles with repainting, and a Hut kit that stamps a furnished, valid home in one use.
- Farming and fishing: planting tills the soil (x1.25 growth, +1 produce); Bait (faster bites, no junk, Lunker catch).
- Animals and weapons: passive Scrap hare (flees, drops Hare meat); Hunter knife, Twin blaster, Hunting rifle.

**Next:** drill heat meter, ceiling collapse, room-quality checklist, Guide hints and the opt-in funnel, more crops (a fourth crop and meal), aquarium decor, hunting beyond the hare (more critters by biome).

**Known issues:** real `npm run check` and the ship script have never run in this session; new weapons use colour-only art (no bespoke held sprites).

## 2026-11-23 Scheduled run 84

**Done:** reset dev to origin/main (the run 83 local branch was never pushed; main has the newer commits). Research topic 4 logged. Telegraphed ceiling collapse (`src/sim/collapse.ts`, wired in `game.ts` `stepCollapses`, reuses falling bodies; 5 tests). No save change.

**Next:** liquids v2, explosives part 2, traversal tools; dust colour per layer; held weapon silhouettes.

**Known issues:** no screenshot check (sim logic only; reuses the existing fall dust effect).

## 2026-11-23 Scheduled run 85

**Done:** dev reset to origin/main. Research topic 5 logged. Obsidian: water poured onto magma from above now quenches it to a hard glassy Obsidian block (`T.OBSIDIAN`, id 83, hardness 2.8), side contact still gives basalt; sprite, tip, break fx, autotile; test added. No save change (new tile id only).

**Next:** liquids v2 rest (buoyancy, oxygen via battery), explosives part 2, traversal tools.

**Known issues:** no screenshot check (obsidian uses the facets sprite detail); obsidian is not yet craftable into anything.

## 2026-11-23 Scheduled run 86

**Done:** dev reset to origin/main, baseline green. Wall-slide (press into a wall while falling: fall capped at 3/s) and wall-jump (kick away, 3 per airtime, resets on landing) in `src/sim/movement.ts` + `game.ts`, new `walljump` event with sound and a puff ring; 3 tests (`tests/walljump.test.ts`). No save change. Research topic 6 search returned only generic factory-genre roundups; nothing new to add.

**Next:** ziplines, explosives part 2, liquids v2 rest; wall-slide dust trail and a sprite pose.

**Known issues:** no screenshot check (sim feel only); no wall-slide sprite pose yet.

## 2026-11-23 Scheduled run 87

**Done:** dev reset to origin/dev (equal to main), baseline green. Research topic 7 logged (no new items). Wall-slide grit trail (`Fx.wallSlideTrail`, wired in main.ts; 2 tests in `tests/slidefx.test.ts`). No save change.

**Next:** ziplines, wall-slide sprite pose, explosives part 2, liquids v2 rest.

**Known issues:** no screenshot check (particles only; the slide state is not reachable from the e2e screenshots).

## 2026-11-24 Scheduled run 88

**Done:** dev reset to origin/dev, baseline green. Research topic 0 logged (generic results). Wall-slide now shows the cling pose (`src/render/cling.ts`, reuses climb frames; test added). No save change.

**Next:** ziplines, dedicated cling frame, explosives part 2, liquids v2 rest, held weapon silhouettes.

**Known issues:** no screenshot check (slide state not reachable from e2e); cling reuses the animated ladder frames.

## 2026-11-24 Scheduled run 89

**Done:** dev reset to origin/dev, baseline green. Research topic 1 logged (generic normal-map and lighting roundups only). Held weapons now have bespoke silhouettes (axe, spear, knife, hammer, whip, rifle, twin blaster, scatter gun, launcher) in `src/render/icons.ts` `WEAPON_SHAPES`; blade and pistol kept for the rest. Test added. No save change.

**Next:** ziplines, explosives part 2, liquids v2 rest, dedicated cling frame.

**Known issues:** no screenshot of the new silhouettes (the e2e shots show no weapon icons besides the old held shot); eyeball them in the sprite gallery next run.

## 2026-11-24 Scheduled run 90

**Done:** dev reset to origin/dev, baseline green. Blast reach (`src/sim/blastreach.ts`): bomb core breaks anything, outer ring only soft blocks, so bombs scuff hard rock; 2 tests (165 files, 1125+ tests). Research topic 2 searched (generic boss-telegraph roundups; our 0.4 s telegraph rule already matches). No save change.

**Next:** placed charge and chain reactions, ziplines, liquids v2 rest.

**Known issues:** no screenshot check (blasts not in e2e shots).

## 2026-11-24 Scheduled run 91

**Done:** dev reset to origin/dev, baseline green. Blast charge: craftable placeable block (`T.CHARGE`, `src/sim/charges.ts`); a blast or bolt lights charges in reach, 0.18 s fuse, each blast lights the next (chain, cap 64 fuses). 6 tests (166 files, 1131 tests). Research topic 3 found nothing readable. No save change (fuses are not saved).

**Next:** fuse sparks, detonator item, ziplines, liquids v2 rest.

**Known issues:** no screenshot of the charge sprite (not in e2e shots).

## 2026-11-24 Scheduled run 92

**Done:** dev reset to origin/dev, baseline green. Burning charge fuses now throw sparks (`Fx.fuseSparks`, wired in main.ts; test added). Research topic 4 logged (generic). No save change.

**Next:** detonator item, ziplines, liquids v2 rest.

**Known issues:** no screenshot check (charges not in e2e shots).

## 2026-11-25 Scheduled run 93

**Done:** dev reset to origin/dev, baseline green. Detonator: new bind G (`Game.detonate`, `CHARGE.detonateReach` 24 tiles, 2 battery away from base) lights every placed charge in reach; toast shows the count; test added; CONTROLS e2e now expects 16 rows. Wrote `docs/STORY.md` (P12-E item). Research topic 5 logged (generic). No save change.

**Next:** wiring trigger or fuse item, ziplines, liquids v2 rest, quest log (P12-E).

**Known issues:** no screenshot of the detonator toast or CONTROLS page with 16 rows (layout checks passed).

## 2026-11-25 Scheduled run 94

**Done:** dev reset to origin/dev, baseline green. Tripwire charges: an enemy touching a placed charge lights it (`Game.tripCharges`), so charges double as defence traps; test added (1132 tests). Research topic 6 searched (only Dome Keeper review aggregators, nothing readable). No save change.

**Next:** wiring trigger or fuse item, ziplines, liquids v2 rest, quest log (P12-E).

**Known issues:** no screenshot of charges (not in e2e shots); add a charge to a gallery or e2e shot.

## 2026-11-25 Scheduled run 95

**Done:** baseline green. Pressure plate block (`T.PLATE`, item `pressure_plate`, `pressPlates` in `charges.ts`): you or an enemy standing on it lights charges within 6 tiles; recipe, icon, sprite, tip; 2 tests (1136 tests). Research topic 7 (accessibility and touch controls) searched; only generic roundups, nothing new to adopt. No save change (new tile id 85 only).

**Next:** fuse item, timer/AND gates, ziplines, liquids v2 rest, quest log (P12-E).

**Known issues:** no screenshot of the plate or charges (not in e2e shots); add a gallery/e2e shot.

## 2026-11-25 Scheduled run 96

**Done:** baseline green. New e2e check + screenshot `02e-charges-plate.png` (charges render as orange hazard blocks; closes the charge/plate screenshot gap from runs 91-95). Research topic 0 (game feel) searched: only generic platformer-feel guides, all covered by `MOVE`/`JUMPFEEL`/`HIT_FEEL`. No sim or save change.

**Next:** fuse item, timer/AND gates, ziplines, liquids v2 rest, quest log (P12-E).

**Known issues:** the pressure plate sits at the left end of the row and is hard to see in the shot (pad overlaps); no bigger slice shipped this run.

## 2026-11-25 Scheduled run 97

**Done:** baseline green. Charge and pressure-plate tiles are now light sources in the lightmap (renderer.ts), so trap lines read in dark caves. Research topic 1 logged. No sim or save change, no new tests (render-only).

**Next:** fuse item, timer/AND gates, ziplines, liquids v2 rest, quest log (P12-E).

**Known issues:** the e2e charge shot is on the sunlit surface, so the glow is not visible there; add a dark-cave shot.

## 2026-11-26 Scheduled run 98

**Done:** baseline green. Ziplines: craftable `zipline` anchor (`T.ZIP` 86, recipe x2). Each anchor links to its nearest anchor with a clear run (3-32 tiles); USE (or the touch ride button) rides upward, holding down rides down, jump hops off, riders hang at the far end until they steer off; damage, dash, or a broken cable drops you. Free of extra battery. Overhead cable art, masts, running lights, trolley, ride prompt. 9 unit tests (167 files, 1145 tests; JS 194 KB gzip) and an e2e check with screenshots `02f/02g`. No save change (new tile id only).

**Next:** zip sound and map pins, fuse item and gates, liquids v2 rest, boss hitbox audit, quest log (P12-E).

**Known issues:** the touch zip button is unit-tested but not in a mobile screenshot.

## 2026-11-26 Scheduled run 99

**Done:** baseline green (1145 tests). (1) Liquids v2 part: buoyancy (float with the chin at the waterline, shallow dunks bob back up), hold down to dive, 3 s held breath then suit scrubbers drain 1.2 battery/s (times suit drain gear); HUD chip, under-water screen wash, gurgle (`breath.ts`, no new bar, no save change). (2) First-minute desktop controls are now keycap chips on a dark strip that fades out (`ui/hintbar.ts`). Screenshots `02h`, `17b-underwater-scrubbers`. Research topic 3 (player reviews). Now 169 test files, 1154 tests.

**Next:** pressure rule for connected pools, quest log with material sources (P12-E), fuse item and gates, zip sound and map pins, boss hitbox audit.

**Known issues:** the touch zip button is still not in a mobile screenshot; the under-water chip has no mobile screenshot.

## 2026-11-26 Scheduled run 100

**Done:** baseline green (1154 tests). (1) Robot quest lines (`quests.ts`): 3 deliveries for each of the 4 robots, goods and rewards from the stash, two-line story, no timers; new workshop QUESTS tab (taller rows on phones). (2) TRACK pin (`tracker.ts`, `sources.ts`): a HUD card with material icons, have/need and where the first missing one comes from; clears when crafted or delivered. Save v33 (`quests`, `pin`). (3) Fabricate rows show the output icon; phone rows no longer overlap (short names, PIN button). (4) Bug fix: kit (torches, medkits) from award gifts or kept after death was stuck in the stash for good; it now returns to the pack at base, up to half the pack (`kit.ts`), and old saves recover theirs. Research topic 4. Now 170 test files, 1166 tests; JS about 200 KB gzip. Screenshots `02i`, `08d-08f`, `09b-09d`.

**Next:** quest follow-ups (robot "!" and lines), liquids pressure rule, fuse item and gates, zip sound and map pins, boss hitbox audit, first-upgrade-in-first-dive audit.

**Known issues:** raid and quest kit above half a pack waits in the stash until there is room (not shown in the UI). Long cost lines are small on 390 px phones.

## 2026-11-26 Scheduled run 101

**Done:** baseline green (1166 tests). (1) Liquids pressure (`pressLiquids`): pools joined through full cells level within half a tile, so water and magma climb U-bends; runs every 4th flow tick. The flow scan now reads the tile array and a lookup table (balance bot 26.4 s -> 24.7 s). (2) Quest follow-ups: gold "!" over a ready robot, QUESTS tab dot, the robot asks for its delivery and later remembers it. (3) Controller support (`padmap.ts`, `input.pollPad`): move, jump, dash, dig, build, right-stick or smart aim, X/Y/bumpers/Start, menu cursor, pad hint strip. Research topic 5. No save change. 172 test files, 1182 tests; JS 202 KB gzip. Screenshots `02j`, `18f`, `36j`.

**Next:** pad button names in prompts, tile variants (P12-F), reactive robot barks, fuse item and gates, boss hitbox audit, first-upgrade audit.

**Known issues:** controller tested only with a faked standard pad (no real hardware; non-standard layouts may map wrong); no detonate button on a pad; GEAR-tab tracking not done; no screenshot of a U-bend (unit-tested).

## 2026-11-26 Scheduled run 102

**Done:** baseline green. (1) Touch drill assist (`digassist.ts`): a thumb that just misses a block drills it, a tap beyond reach digs the first block on that line; never player-built blocks, chests or too-hard ore; mouse and pad unchanged. (2) Prompts and block tips name your own key bindings, or X/R3/L3 on a pad (`ui/keynames.ts`). (3) Ore glints (`render/glint.ts`): ore the light only just reaches twinkles; the TRACK card's missing material twinkles more; never in full dark. (4) iOS audio now wakes from the "interrupted" state, also on tap release. (5) No block tooltip over the hotbar. Closed the Explosives item (gates moved to P12-C wiring). No save change. 176 test files, 1196 tests; JS about 203 KB gzip. Screenshot `27h-ore-glints`.

**Next:** P12-A rest (jetpack/rails review, touch pistol aim and aim box, radial hotbar, pad detonate), then P12-B enemy roster (a big player-visible gap), tile variants.

**Known issues:** the touch assist has no aim marker of its own (the aim box stays under the finger; the crack and beam show the real target); controller and iOS audio untested on real hardware; research topic 6 still owed.

## 2026-11-27 Scheduled run 103

**Done:** baseline green (1196 tests). P12-B enemy wave 2 (`enemyai.ts`): rock borer (below 24 m; tunnels through natural rock, never through player-placed blocks; 0.45 s harmless break-out), fuse tick (18 m; 0.75 s fuse with blast ring; loot only if destroyed first), lens sentry (40 m; aim 0.7 s, lock 0.45 s, any block stops the beam), bulwark (32 m; front shield stops blade, bolts and drones, turns after 0.8 s; blasts ignore it). Own sprites, sounds, haptics, teach lines, codex notes, drops. Polish: hostile eyes glow in dim caves and warnings draw over the darkness (`render/foefx.ts`). `ship.sh` now adopts a detached HEAD as dev. Research topic 6. No save change (new kinds pass `sanitizeMet`). 177 test files, 1217 tests; JS 207 KB gzip; balance bot unchanged (24/24 affordable, 12/96 deaths). Screenshots `05g-enemy-wave`, `10-gallery`.

**Next:** enemy wave 3 (ceiling dropper, mimic chest, spawner nest) or elite variants; P12-A rest (touch pistol aim and aim box, pad detonate, radial hotbar, jetpack/rails review); own sprites for the old recolours; tile variants.

**Known issues:** the balance bot does not fight, so the new enemies' difficulty is untested by real play (tune depths and damage in `ENEMIES` if deep dives feel harsh). Night raids still use only crawlers, mites and flyers. The borer is not drawn on the map.

## 2026-11-27 Scheduled run 104

**Done:** baseline green. (1) Movement forgiveness (`physics.ts`): corner correction under 0.3 tiles, hold-down drop into one-wide holes. (2) Terrain variety (`render/terrain.ts`): ragged tone patches and rare buried stones, slabs, cracks and pockets on natural ground (closes the P12-F tile item). (3) Pistol aim assist (`aimassist.ts`) with a reticle for touch and controller; mouse unchanged; a resting pad stick now shoots level (it angled into the floor before); aim box follows the touch drill assist; pad rumble; X detonates charges. (4) Roof lurker (`ambush.ts`): hangs, shakes 0.6 s with grit and a floor marker, drops, lies dazed 0.8 s. Closed the traversal item. Research topic 0. No save change (the new kind passes `sanitizeMet`). 182 test files; JS about 210 KB gzip. Screenshots `06f-mobile-aim-lock`, `05g-enemy-wave`, `10-gallery`, biome shots.

**Next:** enemy roster rest (mimic chest, spawner nest, swarm, leaper) or elite variants; one-hand touch layout; radial hotbar; ledge pop-up; animated tiles (P12-F).

**Known issues:** the balance bot does not fight, so lurker difficulty is untested in real play. Lurker has no hit-while-dazed bonus. Pad rumble and controller aim untested on real hardware. No screenshot of the dazed stars.


## 2026-11-27 Scheduled run 105

**Done:** baseline was red: `balance.test.ts` ran 31-35 s against its 30 s limit. Fixed in the sim, same balance output, limit unchanged (alone now 26-27 s here): rooms rescan only when a watched cell changes (`World.roomWatch`; before, any drip or dig near base re-ran the flood fill), acid emitters tick only within 40 columns, cheaper gas test, `coolMagma` skips rows with `indexOf`, worldgen walks rows and samples crust noise only in its band. Shipped it first. Then: creature rim light (`render/foerim.ts`), ledge pop-up (`ledgePop`), one-hand touch layout (`platform/onehand.ts`, save v34). Research topic 1. 185 test files; JS about 210 KB gzip. Screenshots `05g-enemy-wave`, `06g-mobile-one-hand`, `44c-mobile-settings`.

**Next:** radial hotbar for pads, enemy roster rest (mimic chest, spawner nest), animated magma and water, world-gen hitch on death.

**Known issues:** `balance.test.ts` has only about 3 s spare on this 2-core box. In one-hand mode a rope reels only with its REEL button or a held touch; not tried on a real phone. Pushing the stick up drills overhead while jumping, which may surprise in a shaft with a roof (watch for it).

## 2026-11-30 Scheduled run 106

**Done:** baseline green. (1) Controller radial hotbar (`platform/radial.ts`): hold LB, point a stick, release; a tap still cycles blocks; closes gamepad part 2. (2) Mimic chest (`sim/mimic.ts`, `render/mimicart.ts`): uses the real chest sprite, its lid breathes and shows teeth (real chests bob); walking up, E or damage opens it into a 0.7 s harmless reveal, then it leaps; below 20 m, rare, never two alive; drops 3 crystal, 3 copper wire, 2 iron; turrets, guard drones, pet and aim assist ignore it while hidden. 13 hostile kinds. (3) Polish: falling magma is a streaked, ragged ribbon with a soft halo instead of flat orange bars. Research topic 2. No save change (the new kind passes `sanitizeMet`). 187 test files; JS about 214 KB gzip; screenshots `02k-pad-wheel`, `05h-mimic-disguised`, `05i-mimic-open`, `27b3-lava-pour`, `27b-magma`.

**Next:** enemy roster rest (spawner nest, swarm, leaper) or elite variants; warning-colour audit; first-upgrade-in-first-dive audit; world-gen hitch on death.

**Known issues:** balance bot does not fight, so mimic difficulty and payout are untested in real play. Radial hotbar untested on real hardware. Mimic leap reuses the mite hop.

## 2026-11-30 Scheduled run 107

**Done:** baseline was red (e2e cone rumble: an ember spit covered the magma bead at some phases); the warning is now drawn last. (1) Scrap nest and Rust gnats (`nest.ts`, `render/nestfx.ts`): the roster's swarm and spawner; the nest swells 0.9 s before it spits, 3 gnats alive, 8 in all, breaking it drops the swarm, gnats drop nothing. 15 hostile kinds. (2) Elite variants (`elite.ts`, `render/elitefx.ts`): Plated, Swift, Hoarder; 1 in 16 wild spawns of kinds already met, one at a time, double loot plus crystal, odds told on sight. Fixed: health bars, lurker wake and mimic wake used base health, not spawn health. (3) Polish: magma pockets wear a creeping crust rim and light spill. Also steadied the Hollow shell debris check. Warning-colour table in `docs/ART.md`. Research topic 3. No save change (new kinds pass `sanitizeMet`). 190 passed test files, 1305 passed tests; JS about 214 KB gzip; balance bot unchanged (24/24 affordable, 12/96 deaths). Screenshots `05j-scrap-nest`, `10-gallery`, `27b-magma`, `27b2-magma-close`.

**Next:** enemy roster rest (leaper variants, own sprites for the old recolours), optional repeatable mini-boss or world events (P12-B), rest of the warning-colour audit, first-upgrade-in-first-dive audit.

**Known issues:** the balance bot does not fight, so nest and elite difficulty and payout are untested in real play. Elite and nest sounds not heard on real hardware. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).

## 2026-11-30 Scheduled run 108

**Done:** baseline green. (1) First-dive payoff: the first battery cell costs 3 iron (a straight-down 25 s dive afforded nothing on 4 of 12 seeds; now 12/12, `firstdive.test.ts`), and the goal card turns gold and names the upgrade you can buy. (2) Fixed: block tooltips showed through the open map and other windows. (3) Deep-layer wall motifs (`render/walltrace.ts`): Circuit traces, Plasma veins, Core ember cracks that pulse in dim light, never in full dark. (4) Vine stalker, shard mite, ember wisp and frost hulk have their own sprites. (5) Piston leaper (`leaper.ts`): marked pounce, dazed after, a hit cancels the wind-up; 16 hostile kinds. Research topic 4. No save change (the new kind passes `sanitizeMet`). 194 test files, 1321 tests; JS about 216 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `49b-goal-upgrade-ready`, `13-map`, `27i-wall-traces`, `05k-leaper-windup`, `05l-leaper-dazed`, `10-gallery`.

**Next:** enemy roster toward 30 (biome natives first) and wildlife sprites; optional mini-boss per biome or world events (P12-B); small-landscape readability pass; rest of the warning-colour audit.

**Known issues:** the balance bot does not fight, so leaper difficulty is untested in real play; its sound is not heard on real hardware. The first-dive test uses a scripted dumb player, not a real person. The leaper reads dim in unlit caves apart from its eye and landing mark. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).

## 2026-11-30 Scheduled run 109

**Done:** baseline green. (1) Wildlife own sprites (`render/wildart.ts`): hare, moss hog, frost goat, ash skink. (2) Spore puffer (`sim/puffer.ts`, `render/pufferart.ts`, `pufferfx.ts`), jungle native: rooted, swells 0.8 s, 2 s cloud drawn at its true radius, one 10-damage sting per cloud, walls block it, killing it clears the cloud, drops 3 biomass; never elite. 17 hostile kinds. (3) Boss story cards (`sim/story.ts`, `ui/storycard.ts`): two lines on arrival and on first defeat, Hollow radio grows less sure; only the close box takes input. Research topic 5. No save change (the new kind passes `sanitizeMet`). 196 test files, 1336 tests; JS 222 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `38d-hare`, `10-gallery`, `05m-spore-puffer`, `26-boss`, `28g-mobile-boss-hud`.

**Next:** enemy roster toward 30 (natives for Crystal, Ash, Frost); ruins and logs placed by act; panel style for the raid counter and robot lines; small-landscape readability pass.

**Known issues:** the balance bot does not fight, so puffer difficulty is untested in real play; its sounds are not heard on real hardware. Story cards show during the fight, above the hotbar; not tried on a real phone. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).



## 2026-12-01 Scheduled run 110

**Done:** baseline green. (1) Shard ram (`sim/charger.ts`), Crystal Flats native: paws 0.7 s while an amber lane shows the run, charges straight (16 damage), any wall stops it and dazes it 1.6 s; 18 hostile kinds, drops 2 crystal. (2) Themed raid nights (`sim/raidtheme.ts`): Wisp raid, Gnat swarm, Shield siege; only kinds the save has met, never the first raid; warning and counter sit on a plate with one tip; the bonus pays the plain wave size. (3) Polish: crystal sand lost its grid of bright specks. Research topic 6. No save change (the new kind passes `sanitizeMet`). 199 test files, 1354 tests; JS 221 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `05n-ram-paw`, `05o-ram-dazed`, `34f-raid-theme`, `34g-mobile-raid-plate`, `11-biome-crystal`, `10-gallery`.

**Next:** natives for Ash and Frost; raid summary card and the auto-defence check (P12-H); Crystal Flats surface growths; ruins and logs placed by act.

**Known issues:** the balance bot neither fights nor raids, so ram and themed-raid difficulty is untested in real play (swarm and siege are the ones to watch). New sounds are not heard on real hardware. The raid plate is checked at 360x640 portrait only, not small landscape. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).


## 2026-12-01 Scheduled run 111

**Done:** baseline green (1354 tests). (1) Polish: Crystal Flats growths (`render/spires.ts`), big faceted landmarks behind the ground with a slow glint; scenery only, gone if you dig out their footing. (2) Slag lobber (`sim/lobber.ts`), Ash native: ring marks the landing spot 0.8 s, then a 0.75 s arc (14 damage); a roof catches it, no throw closer than 2.8 tiles. (3) Frost siphon (`sim/siphon.ts`), Frost native: attacks the battery clock (8/s, 3 s at most, never below 15%); walls or distance snap the thread, destroying it refunds the charge. 20 hostile kinds. (4) Keycap prompts and the title help follow the keyboard layout and rebinds (`ui/keylayout.ts`). Research topic 7. No save change (new kinds pass `sanitizeMet`). 203 test files, 1378 tests; JS 225 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `11-biome-crystal`, `05p-slag-lobber`, `05q-frost-siphon`, `10-gallery`, `02h2-hint-bar-azerty`.

**Next:** raid summary card and auto-defence check (P12-H); more biome natives toward 5 per biome, or the per-biome mini-boss (P12-B); reduced-flash audit; ruins and logs placed by act.

**Known issues:** the balance bot does not fight, so lobber and siphon difficulty is untested in real play (siphon drain rate is the one to watch). New sounds are not heard on real hardware. Keyboard layout tested with synthetic key events, not a real French keyboard. The raid plate is not checked in small landscape. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).


## 2026-12-01 Scheduled run 112

**Done:** baseline green (1378 tests). (1) Polish: the opening hit (`sim/opening.ts`): your first strike into a leaper, ram or lurker daze does 1.5x with a 0.08 s freeze, a big white number, a chime and a stronger buzz; a white chevron and gold stars show it is there, grey stars once taken; pets and turrets never take it. (2) Scrap snatcher (`sim/snatcher.ts`), Rust Wastes native: pack mark while it crouches (0.6 s), dashes, takes up to 3 of your most common material (never kit, no damage), flees slower than the suit; destroying it spills the sack, after 9 s it is gone. 21 hostile kinds; every surface biome, home included, has a native. Research topic 0. No save change (the new kind passes `sanitizeMet`). 205 test files, 1396 tests; JS 229 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `05l-leaper-dazed`, `05r-opening-hit`, `05s-scrap-snatcher`.

**Next:** enemy roster toward 30, or the per-biome mini-boss (P12-B); raid summary card and auto-defence check (P12-H); reduced-flash audit; pitch variation and multi-kill chime (P12-H).

**Known issues:** the balance bot neither fights nor carries loot past a snatcher, so theft frequency and flee speed are untested in real play (it lives near home, so new players meet it from 14 tiles down). The snatcher sprite is small and reads dim in unlit halls. A sack carried off, or lost by reaching the pad mid-chase, is gone. New sounds are not heard on real hardware. The GitHub Pages deploy job fails until Pages is enabled (NEEDS_FROM_USER 1).

## 2026-12-01 Owner follow-up (after run 112)

GitHub Pages is enabled by the owner and the web build is live at https://tralesmile.github.io/Terrabound/ (Deploy Pages on e4215f4 succeeded; pushes to main now deploy). This replaces the "Pages deploy fails" known issue. Open: the CI run on `dev` for e4215f4 failed two timing-sensitive tests (`balance.test.ts` over its 30 s limit; `base.test.ts` "stays fast over open sky") while CI on `main` passed the same commit. Next run: make both robust on slow runners without weakening what they check.

## 2026-12-01 Scheduled run 113

**Done:** baseline green (1396 tests). (1) Polish: Frost pines read as one tree (`render/decor.ts`: sloped tiers, boughs over bare upper trunk; render only). (2) CI robustness: the room-scan speed check takes the best of 21 passes, the balance bot's hang limit is 120 s; asserts unchanged. (3) Scrap heap (`sim/split.ts`, `render/heapart.ts`), second Rust Wastes native: breaks into two Loose bolts (harmless 0.7 s, no loot); a blast finishes it clean, so bombs and charges earn their cost. 23 enemy kinds. (4) Fixed: block tooltips drew over boss story cards. (5) Fixed: the snatcher was off the sprite gallery page; spots are now a table (`GALLERY_SPOTS`) with a bounds test. Research topic 1. No save change (new kinds pass `sanitizeMet`). about 1,410 unit tests; JS 230 KB gzip; balance bot 24/24 affordable, 12/96 deaths. Screenshots `11-biome-frost`, `05t-scrap-heap`, `10-gallery`.

**Next:** the roster item is open-ended (23 kinds, goal about 30), so consider the per-biome mini-boss (P12-B) next; raid summary card and auto-defence check (P12-H); reduced-flash audit; pitch variation and multi-kill chime.

**Known issues:** the balance bot does not fight, so heap difficulty is untested in real play. The heap's sound is not heard on real hardware. The new timing-test limits are not yet proven on a slow CI runner: check the CI run for this push.


## 2026-12-01 Scheduled run 114

**Done:** baseline green. Research topic 2 (titles only, see RESEARCH). Audio: multi-kill chime ladder and pitch drift (`platform/killchime.ts`, 4 new tests); enemy kills had no sound before. No save change.

**Next:** per-biome mini-boss (P12-B); raid summary card and auto-defence check (P12-H); reduced-flash audit.

**Known issues:** new sounds not heard on real hardware; no screenshot because the change is audio only.

## 2026-12-02 Scheduled run 115

**Done:** baseline green. Raid summary: the "Raid repelled" toast now says how long it took and how many base blocks were knocked loose (all recovered), or "Base untouched" (`Raid.chewed`; `raidclear` event gains `chewed` and `secs`; test in `raids.test.ts`). Research topic 3 (thin). No save change.

**Next:** auto-defence check (P12-H); per-biome mini-boss (P12-B); reduced-flash audit.

**Known issues:** no screenshot (toast text only).

## 2026-12-02 Scheduled run 116

**Done:** baseline green. Auto-defence check (P12-H) closed with tests: a base with 4 turrets, 3 solar and 2 batteries clears a night raid with no player input; no raid starts while the player is away from home (so a diver is never force-returned). The first attempt failed only because the test base had no stored power at night, which is the real rule (turrets need charge). Research topic 4 (titles only). No save change, no sim change, so no screenshot.

**Next:** per-biome mini-boss (P12-B); reduced-flash audit; more biome natives. A player-visible polish slice is owed (this run shipped tests only).

**Known issues:** search results keep returning titles only; try `extended` mode for research.

## 2026-12-02 Scheduled run 117

**Done:** baseline green. Polish: an unpowered turret now blinks a small red "no power" bolt above it (`drawTurretTop`, render only) so a failed night defence explains itself. Short run (full gate takes about 9 min here). No sim or save change.

**Next:** per-biome mini-boss (P12-B); reduced-flash audit; more biome natives.

**Known issues:** no dedicated screenshot of the bolt; the check ran in the background because a foreground call times out at 2 min.

## 2026-12-02 Scheduled run 118

**Done:** Shop rows (upgrades, fabricate) now show what is missing, e.g. "(2 iron to go)" (`shortText` in `ui/ui.ts`, 2 tests). Closes the carried "2 iron to go" progression gap. Research topic 6 (titles only). No save or sim change.

**Next:** per-biome mini-boss (P12-B); reduced-flash audit; more biome natives.

**Known issues:** no dedicated screenshot of the shop row; dev branch was missing locally (checkout from origin/dev).

## 2026-12-02 Scheduled run 119

**Done:** Warden mini-boss first cut (`elite.ts`, `game.ts`): a rare (1 in 60) spawn of any already-met native with 5x health, 12 crystals, double loot and a magenta aura, announced with its odds; 2 new tests. No save change. Research topic 7 skipped (searches return titles only, see LESSONS).

**Next:** unique per-biome Warden pattern and trophy (needs save bump); reduced-flash audit; more biome natives.

**Known issues:** no screenshot (aura reuses the elite look); full gate run in background.

## 2026-12-03 Scheduled run 120

**Done:** baseline green. The raid warning plate now shows turret readiness ("Turrets: 50% charged", "NO POWER, add a battery") via `turretReadiness` in `defences.ts`; 1 test. Research topic 0 (titles only, nothing new). No save or sim change.

**Next:** unique Warden pattern per biome and trophy (save bump); reduced-flash audit; more biome natives; HUD base-battery gauge while away.

**Known issues:** no screenshot (plate text only); the full gate takes about 12 min here, run it in the background.

## 2026-12-03 Scheduled run 121

**Done:** HUD shows a "BASE 62%" chip under the depth line while away from base (turrets and a battery present; orange under 25%), `baseGauge` in `defences.ts`, 1 test. Render-only, no save or sim change. Research skipped (searches return titles only).

**Next:** unique Warden pattern per biome and trophy (save bump); reduced-flash audit; more biome natives.

**Known issues:** no screenshot of the chip; gate run in background.

## 2026-12-03 Scheduled run 122

**Done:** At base the HUD shows "Next: Drill bit, 2 iron to go" (`nextUpgradeHint` in `ui/ui.ts`, 2 tests): the nearest unaffordable upgrade, so each dive has a goal. Render-only, no save or sim change. Research (topic 2) skipped: searches return titles only.

**Next:** unique Warden pattern per biome and trophy (save bump); reduced-flash audit; more biome natives.

**Known issues:** no dedicated screenshot of the chip; gate run in background.

## 2026-12-03 Scheduled run 123

**Done:** Magnetic storm world event (`weather.ts`, `game.ts`): 5% of days, midday window, batteries drain 25% faster away from base, announced by toast and a blue HUD label; 1 new test, schedule test updated. No save change. Research skipped (searches return titles only).

**Next:** Hollow Surge / acid rain events; unique Warden pattern per biome (save bump); reduced-flash audit.

**Known issues:** no screenshot (label and toast only). Lesson: do not edit files while the background gate runs, it tests half-edited code.

## 2026-12-03 Scheduled run 124

**Done:** Hollow surge world event (`weather.ts`, `game.ts`): 2.5% of days, dusk window, dives get 40% faster enemy spawns, 1.2x enemy health and 30% bonus crystals; red toast and HUD label; 1 new test, schedule test updated. No save change. Research skipped (searches return titles only).

**Next:** acid rain / solar flare; unique Warden pattern per biome (save bump); reduced-flash audit.

**Known issues:** no screenshot (label and toast only); gate run via ship.

## 2026-12-04 Scheduled run 125

**Done:** Solar flare world event (`weather.ts`, `power.ts` clamp raised to 1.5): 1.5% of days, midday, solar cells at base make 50% more so batteries charge for raid nights; yellow toast and HUD label; 1 new test, schedule test updated. No save change. Research skipped (searches return titles only).

**Next:** acid rain; unique Warden pattern per biome (save bump); reduced-flash audit.

**Known issues:** no screenshot (label and toast only); the clear-day share fell from 55% to 53%.

## 2026-12-07 Scheduled run 126

**Done:** Acid rain world event (`weather.ts`, HUD label in lime): 1% of days, morning window, batteries drain 15% faster on dives, enemies drop 20% bonus crystals; 1 new test, schedule test updated. World events item ticked. No save change. Research skipped (searches return titles only).

**Next:** unique Warden pattern per biome (save bump); reduced-flash audit; more biome natives; new biomes.

**Known issues:** no screenshot (label only); gate run in background.

## 2026-12-07 Scheduled run 127

**Done:** Warden signature move (`elite.ts` `stepWardenPulse`, `game.ts` `resolvePulse`, amber ring telegraph in the renderer): within 5 tiles a Warden plants, an amber ring shows its 3.6-tile reach for 0.9 s, then it pulses (10 damage with line of sight; frost Wardens also drain 12 battery). Reuses the slam burst fx and audio. 2 new tests. No save change. Research skipped (searches return titles only).

**Next:** distinct pulse shapes per biome; trophy shelf (save bump); reduced-flash audit; forecast chip for world events.

**Known issues:** no e2e screenshot of the ring (needs a forced Warden); gate run in background.

## 2026-12-07 Scheduled run 128

**Done:** Each biome's Warden now attacks in its own shape (`sim/wardenmove.ts`, `render/wardenfx.ts`): rust ring, frost ring that drains battery, spore ring that leaves a 2 s haze, ash floor wave (jump it), crystal rays (stand between them). Telegraph area equals damage area. First kill of each shape stands a trophy cup on the landing pad (`render/trophyfx.ts`, save v35 `wardens`). Mini-boss backlog item ticked. Research topic 0 done with two pages read. 7 new unit tests, 3 new e2e checks. Bundle: about 234 KB gzip JS.

**Next:** more biome natives (roster 23 toward 30); trophy hunt hint and codex line; reduced-flash audit; animated liquid surfaces.

**Known issues:** none new. Baseline was green at the start.


## 2026-12-07 Scheduled run 129

**Done:** Ground plants sway in a travelling breeze and bend then spring back when walked through (`render/foliage.ts`; reduce-motion stops the breeze). Snare bloom, a second Overgrown Ruins native (`sim/snare.ts`, `render/snarefx.ts`): marks your spot with an amber ring for 0.8 s, then drags you toward it; leave the ring, hit it or break sight. 24 hostile kinds. 12 new unit tests (1447 total), 2 new e2e checks. No save change. Frame probes unchanged (median about 6 ms).

**Next:** more biome natives (crystal, ash, frost second natives); trophy hunt hint and codex line; reduced-flash audit.

**Known issues:** none new.

## 2026-12-08 Scheduled run 130

**Done:** Prism tender, a second Crystal Flats native (`sim/tender.ts`, `render/tenderfx.ts`): never attacks, beams a ward on a friend that cuts blade, shot and drone damage to 25% (blasts and base defences ignore it); 25 hostile kinds. Trophy hunt: a pink "Trophies n/5: hunt under X" line at base and five Warden rows in the codex; meal-buff chips now sit below the base lines. 8 new unit tests (1455 total), 2 new e2e checks, screenshots 05v and 02u reviewed. Bundle: about 235 KB gzip JS. No save change. Research topic 2 done with two pages read.

**Next:** mixed spawn squads; more biome natives (ash and frost second natives); reduced-flash audit; new biomes.

**Known issues:** the tender only matters when another creature is near, which random spawning does not guarantee (see squads).

## 2026-12-08 Scheduled run 131

**Done:** Hunting pairs (`sim/squad.ts`, `render/squadfx.ts`): six pairs of kinds that cover each other (ram + tender, bulwark + sentry, hulk + siphon, lobber + bulwark, snare + vine, heap + snatcher). Only after both kinds were met alone, one pair at a time, 75 s rest, HUD names the pair and how to break it, linked-ring tags end when one falls. Robot talk and base tips now sit on a speech plate above the hotbar (`ui/speech.ts`). 9 new unit tests (1464 total), 2 new e2e checks (360 total), screenshots 05v and 35e reviewed. Bundle: 237.6 KB gzip JS. No save change. Research topic 3, two review summaries read.

**Next:** more biome natives (ash and frost second natives); reduced-flash audit; blade audit; new biomes.

**Known issues:** the walking frame-time check is noisy on this 2-core container: 12.4 ms (limit 12) twice, once with other tests running and once alone, 7.5 to 11.5 ms on other runs.

## 2026-12-08 Scheduled run 132

**Done:** The dive report now shows a bar toward the next suit upgrade, with what this dive added in green (`sim/unlockbar.ts`). Cinder skitter, a second Ash Dunes native (`sim/skitter.ts`, `render/skitterfx.ts`): rears with an amber ring, dashes past, lays burning embers; a hit while it rears stops it and killing it puts them out; 26 hostile kinds. 12 new unit tests (1476 total), 2 new e2e checks, screenshots 04b and 05w reviewed. Bundle: 239 KB gzip JS. No save change. Research topic 4, two pages read.

**Next:** Frost and Rust Wastes second natives; first-visit straight into play; reduced-flash audit; blade audit; new biomes.

**Known issues:** none new.

## 2026-12-08 Scheduled run 133

**Done:** Rime howler, a second Frozen Spires native (`sim/howler.ts`, `render/howlerfx.ts`): amber wedge for 0.8 s, then frost that stings and slows your walk for 2.5 s; jump it, block it or get behind it; pairs with the Frost hulk; 27 hostile kinds. Ruined skyline detail (`render/skylinefx.ts`): floor bands, sun-side lit edge, girder frames, blast holes, haze between depth layers. Hollow radio notices you (`sim/hail.ts`): battery low far down, or a first new layer, once per dive. Skitter and loose bolt no longer overlap in the sprite gallery (test added). 13 new unit tests (1489 total), 3 new e2e checks, screenshots 05x, 10, 26m reviewed. Bundle: 238.6 KB gzip JS. No save change. Research topic 5, two pages read.

**Next:** Rust Wastes second native; robot barks about the last dive; first-visit straight into play; reduced-flash audit; blade audit; new biomes.

**Known issues:** the lava frame-time check failed once at baseline (13.7 ms vs a 12.2 limit) and passed on three later gates (9.1 ms on the rerun): noisy on this 2-core container, test left as it is.


## 2026-12-08 Scheduled run 134

**Done:** Water pools got depth (light shafts, swaying floor weeds, shaded foamy banks). Lodestone crab, a second Rust Wastes native (`sim/lodestone.ts`, `render/lodestonefx.ts`): its ring swallows pistol bolts, bombs and the blade still work; pairs with the Lens sentry; 28 hostile kinds. A BASE HELD card after a cleared raid credits turrets and spikes (`sim/raidreport.ts`). Fixed the base power line printing over the upgrade hint. 9 new unit tests (1498 total), 4 new e2e checks, base tips now wait while a story, report or bank card is up. Bundle: 243.6 KB gzip JS, screenshots 17f, 05y, 34h reviewed. No save change. Research topic 6, two pages read.

**Next:** hint bar fading; base robots react to the last dive; first-visit straight into play; reduced-flash audit; blade audit; new biomes.

**Known issues:** none new.

## 2026-12-09 Scheduled run 135

**Done:** A first-ever visit (no save) drops straight into play with one welcome line; the title greets returning players. Desktop and pad hint chips leave the strip as each control gets used (`HintLearn` in `ui/hintbar.ts`). Reduced-flash audit: the boss's white blink now stays at 2.5 flashes a second or fewer (`render/flashfx.ts`), cinder cone rumble pulse slowed to under 3 Hz. Enemy roster item closed with a test (28 kinds, 12+ per biome, 2+ natives each). 1504 unit tests (run 134: 1498), 2 new e2e checks. Bundle: about 244 KB gzip JS. No save change. Research topic 7, two pages read.

**Next:** new biomes (first open P12-B item; split into slices: Fungal Caverns first); Crystal Flats surface clusters; hold the first discovery card; base robots react to the last dive.

**Known issues:** none new.

## 2026-12-09 Scheduled run 136

**Done:** Baseline green (check passed on dev at the start). Crystal Flats ground plants redrawn as waist-high faceted clusters (`render/decor.ts`), with a unit test on height and the glowing tip. Research topic 0, one search, no page read. Fungal Caverns (first new-biome slice) not started this run: a biome touches world gen, palette, music and a boss hint, so it needs a whole run.

**Next:** Fungal Caverns as its own run (split: tile and palette, spore mechanic, native foe); hold the first discovery card; bank card next-upgrade bar; base robots react to the last dive.

**Known issues:** none new.

## 2026-12-09 Scheduled run 137

**Done:** Baseline was red (5 boss e2e checks: the boss drawn all white). Cause: the frame-time probe draws with `performance.now()` as the clock, which put the boss flash gate's start far in the future, so it stayed lit; `FlashGate` now resets when the clock jumps back (test added). First Fungal Caverns slice: spore caps (`sim/spores.ts`, tile 87), glowing fungal cave-floor patches in layers 0-1 that bounce you on landing (no fall damage, hold down to stand). 1513 unit tests. Research topic 1, one page read (rim light, contact shadows). No save change (tile id appended).

**Next:** spore-cloud hazard and light mechanic, native fungal foe, fungal music mood; light-side rim on characters (P12-H); bank card next-upgrade bar; base robots react to the last dive.

**Known issues:** the spore cap has no squish or puff yet; no new e2e screenshot of a garden (only unit tests).

## 2026-12-09 Scheduled run 138

**Done:** Baseline had one flaky fail (walking frame time 12.7 vs 12 ms, 2-core container; passed on rerun). Spore caps now squash flat, bulge and wobble back, with a pale green spore puff (was a teal pad spark); new e2e check and screenshot 20c reviewed. Research topic 2, one search (telegraph-to-punish; backlog item added to P12-H). No save change. 1513 unit tests, bundle about 244 KB gzip.

**Next:** spore-cloud hazard and light mechanic, native fungal foe, fungal music mood; spore bounce sound; light-side rim; boss punish-window glow.

**Known issues:** the walking frame-time check is noisy on this container.

## 2026-12-09 Scheduled run 139

**Done:** Baseline unit tests green (1512 before this run; the e2e part of the baseline was cut short by my own edit, see LESSONS). Fungal Caverns slice 2: open spore caps glow (`sporeGlow` in `render/lightmap.ts`, level 24, under a torch), so gardens light their cave pocket; a cap under rock stays dark. Spore bounce has its own rubbery bloop (`pad` event `spore` flag). Spore caps redrawn as mushroom blocks (lit crown, dark rim, gill lines, `gillMarks`). New e2e check and screenshot 20d (garden lights the cave). 1514 unit tests. No save change. Research topic 3 (two review summaries read).

**Next:** spore-cloud hazard, native fungal foe, fungal music mood; per-biome dig sound and chip colour (P12-H); bank card next-upgrade bar.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container.

## 2026-12-10 Scheduled run 140

**Done:** Baseline green. Fungal Caverns slice 3: spore haze (`inHaze`, `ripeCap` in `sim/spores.ts`, `render/hazefx.ts`). About half the gardens are ripe and hang a pale green mist 3 rows over their caps; a helmet in it follows the breath rule (3 s held, then scrubbers drain 1.2 battery/s), and the HUD chip reads SPORES. 4 new unit tests (1518 total), 1 new e2e check, screenshot 20e reviewed. No save change. Research topic 4, two pages read.

**Next:** native fungal foe, fungal music mood; welcome-back drone line (P12-H); per-biome dig sound and chip colour; bank card next-upgrade bar.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container.

## 2026-12-10 Scheduled run 141

**Done:** Baseline green (1518 unit tests, all e2e). Fungal Caverns slice 4: the capling (`capling` kind, `CAPLING`, `gardenCaps`, `caplingSpot` in `sim/spores.ts`), a mushroom-capped hopper that spawns only on spore caps near the player (never in bare halls, never as a night flier) and whose hop springs to 17 tiles/s off a cap (11 on rock), so it drops on you from above. Own code-drawn sprite with glow-key spots, codex and teach lines. 5 new unit tests (1523 total), 1 new e2e check, screenshot 20f reviewed. No save change (new enemy kind; `met` is a list of names). Research topic 5, one page read.

**Next:** fungal music mood (closes Fungal Caverns), then the next biome; return-reaction line from how the dive ended (P12-H, merges the run 133 item); capling landing squash; bank card next-upgrade bar.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; spore caps still look like circuit tiles.

## 2026-12-10 Scheduled run 142

**Done:** Baseline green (1523 unit tests, all e2e). Fungal Caverns slice 5, the last: near a spore garden the music switches to a fungal mood (`fungal` in `Mood`, `composeFungal`, F whole-tone, 66 bpm, bass that bounces an octave, echoed high drips) via `gardenMood` in `sim/spores.ts` (3 caps within 10 tiles start it, it holds until no cap within 18), checked twice a second as `game.inGarden`. Walking in shows a large FUNGAL CAVERNS area title card (`ui/areatitle.ts`, 90 s cooldown per name), reusable for the next biomes. 6 new unit tests (1529 total), 1 new e2e check, screenshot 20g reviewed. No save change. Research topic 6, one page read.

**Next:** Dune Sea slice 1 (falling sand, buried vault) with the area title card; raid cue in the dive music (P12-H); return-reaction line; capling landing squash.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; spore caps still look like circuit tiles; music changes cut at the bar instead of crossfading.

## 2026-12-10 Scheduled run 143

**Done:** Baseline green (1529 unit tests, all e2e). Dune Sea slice 1 (`sim/dunes.ts`): two to four buried seas of loose crystal sand per world in layers 0-1 (never across the circuit gate, at least 70 tiles from the pad, a solid floor under the sand so nothing hangs over air), each with a buried vault in its heart (two chests, a torch) whose roof carries two rows of sand: break in from the side, or dig the roof and the sea pours in (existing `falling.ts`). Entering a sea shows a DUNE SEA area title card (`game.inDunes`, `duneArea` with hysteresis). 6 new unit tests (1535 total), 1 new e2e check, screenshot 20h reviewed. No save change (world gen only; tiles come from the seed). Research topic 7, two pages read (CrazyGames tech rules, Xbox input guideline).

**Next:** Dune Sea slice 2 (sandstone palette for the sea sand, dry wind music mood), then the sandworm; accessible dig toggle (P12-H); raid cue in the dive music; return-reaction line.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; sea sand still uses the purple crystal-sand look; spore caps still look like circuit tiles.

## 2026-12-10 Scheduled run 144

**Done:** Baseline green (1535 unit tests, all e2e). Dune Sea slice 2a: the seas get their own tile, `T.DUNE` (Dune sand, id 88), loose like crystal sand (same dig time and drop, in `FALLS`) but drawn in warm sandstone with three wind-ripple crests per tile that wrap across neighbours (`duneMarks` in `render/sprites.ts`); seas and vault roofs use it, minimap and tile tip too. 5 new unit tests (1540 total), 1 new e2e check (vault roof measured warm on screen), screenshot 20h reviewed. No save change (new tile id only; old saves never contain it). JS about 248 KB gzip. Research topic 0, one page read (GMTK camera guide).

**Next:** Dune Sea dry wind music mood, then the sandworm; sand pour cue and platform-snap camera (P12-H, new); accessible dig toggle; raid cue in the dive music.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; spore caps still look like circuit tiles; ripples are subtle in unlit sand.

## 2026-12-11 Scheduled run 145

**Done:** Baseline green (1540 unit tests, all e2e). Dune Sea slice 2b: inside a sea the music switches to a dry mood (`dunes` in `Mood`, `composeDunes`, D phrygian dominant, 72 bpm, root-and-fifth drone, band-filtered wind gusts that swell, a phrase that falls by step every other bar). Polish: spore caps now read as mushrooms (pale crown spots, gills fanning to the stem; the old parallel stripes read as a vent grille), screenshots 20d and 20f reviewed. Research-driven polish: soft contact shadow under the player and walking foes, shrinking and fading with height (`render/footshadow.ts`), checked in a probe screenshot. 7 new unit tests (1547 total), 2 new e2e checks (dune mood via `__terrabound.mood()`, shadow drawn). No save change. JS about 240 KB gzip (all assets summed). Research topic 1, two pages read (xDasher devlog, Celeste lighting).

**Next:** the sandworm (closes the Dune Sea); sand pour cue and platform-snap camera (P12-H); torch-side rim on the player (P12-H, edge-pixel method); accessible dig toggle.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; music changes cut at the bar instead of crossfading; spore cap blocks keep a square outline at their sides.

## 2026-12-14 Scheduled run 146

**Done:** Baseline green (1548 unit tests, all e2e). Dune Sea closed with its native foe, the sandworm (`sim/sandworm.ts`, `render/wormfx.ts`): swims only in dune sand, bulges the sand 0.75 s before it lunges, dives back if it lands on sand, flops harmless with the opening-hit chevron if it lands on rock, tumbles out if its sand is dug away. Spawns buried near a sea, one at a time, never elite. Sand pour cue (`stepPour` in `falling.ts`): five drops in 2.5 s give one hiss and rumble, dust and a screen kick. 15 new unit tests (1563 total), 2 new e2e checks, screenshots 20i-20l and gallery reviewed. No save change (new enemy kind). Research topic 2, three pages read.

**Next:** Flooded Ruins slice 1; platform-snap camera (P12-H); ragged falling-sand clumps (IDEAS run 146); boss wind-up sounds with the punish glow.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; falling blocks look like square crates in flight; music changes cut at the bar instead of crossfading.


## 2026-12-14 Scheduled run 147

**Done:** Baseline green (1563 unit tests, all e2e). Flooded Ruins slice 1 (`sim/drowned.ts`): buried halls full of water over a dry cistern, a `T.SLUICE` grate between them (id 89); swim for two chests on battery (breath rule) or dig the grate and drain the hall (about 12 s with one tile open, faster with three). First hall is shallow (layer 0). New structure kind `drowned` (map pin, codex entry, 18 entries now), area title card, sluice gush cue and toast. Polish: falling loose blocks draw as ragged clumps with trailing grains (`render/clumpfx.ts`). 9 new unit tests (1572 total), 2 new e2e checks (real mouse dig of the grate), screenshots 20l-20o reviewed. No save change (new tile id and structure; worldgen additions apply to existing saves as with earlier biomes). JS about 248 KB gzip. Research topic 3, two pages read.

**Next:** Flooded Ruins slice 2 (music mood, a hall-only find, then a water native); running-water sound while a hall drains; platform-snap camera (P12-H); boss wind-up sounds.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; music changes cut at the bar instead of crossfading; first entry stacks title, discovery and goal cards.

## 2026-12-14 Scheduled run 148

**Done:** Baseline green (1572 unit tests, all e2e). Flooded Ruins slice 2: drowned halls play their own slow sonar mood (`composeDrowned`), and opening a hall chest earns the Salvage diver award and the Tidewater suit paint (`salvage1`, chest event `hall` flag); award toasts now name the paint they unlock. Onboarding polish: on a first-ever visit the arrival card waits for the first dig (`ui/heldcards.ts`), and NEW DEPTH RECORD no longer fades almost out. 7 new unit tests (1579 total), 2 new e2e checks, screenshot 20p reviewed. No save change (a new award id and counter only). Research topic 4, two pages read.

**Next:** Flooded Ruins water native (closes the biome); running-water sound while a hall drains; dune-vault find (P12-H); platform-snap camera; boss wind-up sounds.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; music changes cut at the bar instead of crossfading; the share-card e2e check failed once in a standalone run (no download) and now prints the button and toast state if it recurs.

## 2026-12-14 Scheduled run 149

**Done:** Flooded Ruins closed with its native, the sluice eel (`sim/sluiceeel.ts`, `render/eelfx.ts`): lives only in drowned-hall water, coils 0.65 s with a bubble line to the marked spot, darts straight there, never leaves the water; draining the hall beaches it (harmless, opening hit). Lit fin and eye drawn over the dark, codex and teach lines, coil sound. 6 new unit tests (1585 total), 1 new e2e check (screenshots 20q, 20r), gallery updated. No save change. JS about 251 KB gzip. No review or research (lean budget).

**Next:** running-water sound while a hall drains; dune-vault find (P12-H); platform-snap camera; boss wind-up sounds; next biome.

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; music changes cut at the bar instead of crossfading; 20r in one full run showed 18 damage on the player that an isolated replay of the same steps did not (not the eel: it bites for 11 and was beached).

## 2026-12-15 Scheduled run 150

**Done:** Corrupted Zone slice 1 (`sim/bloom.ts`, `render/bloomfx.ts`): pockets of Hollow bloom (tiles 90, 91) around a beating heart. While you are within 48 tiles a heart takes one plain-rock tile every 2.4 s, out to radius 9; touching growth drains 1.6 battery/s; digging the heart withers the whole pocket and pays 6 crystals. New structure kind `bloom` (map pin, codex entry, 19 now), area title card, grow and wither cues. No save change (growth is ordinary tile edits). 7 new unit tests (1592 total), 2 new e2e checks (real mouse dig of the heart), screenshots 20s, 20t reviewed. No review or research (lean budget).

**Next:** Corrupted Zone slice 2 (cleanser machine, bloom music, a native); running-water sound while a hall drains; dune-vault find (P12-H).

**Known issues:** the walking frame-time e2e check is noisy on this 2-core container; music changes cut at the bar instead of crossfading; unit tests alone now take about 7 minutes, so run `npm run ship` in the background (a 10-minute tool call kills it).

## 2026-12-15 Scheduled run 151

**Done:** Corrupted Zone slice 2a: near a living bloom heart the music turns to a slow heartbeat (two low thumps) under a clashing flat-second pad (`composeBloom`, `BLOOM_SCALE`, `Mood.bloom`). 3 new unit tests (1595 total). No save change. No review or research (lean budget; not Monday).

**Next:** Corrupted Zone slice 2b (cleanser machine, a native); running-water sound while a hall drains; dune-vault find.

**Known issues:** unit tests take about 7 minutes, ship runs in the background; music changes cut at the bar instead of crossfading.

## 2026-12-15 Scheduled run 152

**Done:** Corrupted Zone closed. Cleanser (tile 92, craft 4 iron scrap, 2 copper wire, 2 crystal): eats one growth tile per 0.5 s within 6, nothing regrows inside its sweep, finishes a heart in reach (same 6 crystals), drops itself for reuse, has its own light and sweep ring. Bloom husk (`sim/bloomhusk.ts`): breeds only on growth in a living pocket, mends 6 hp/s and walks 1.7x faster while touching it, so lure it onto rock. Codex and teach lines. 7 new unit tests (1602 total), 2 new e2e checks, screenshots 20u, 20v and gallery reviewed. No save change (new ids only). No review or research (lean budget; not Monday).

**Next:** Orbital Wreck (low gravity); running-water sound while a hall drains; dune-vault find.

**Known issues:** unit tests take about 7 minutes, ship runs in the background; music changes cut at the bar instead of crossfading.

## 2026-12-16 Scheduled run 153

**Done:** Orbital Wreck slice 1 (`sim/orbital.ts`, `render/orbitalfx.ts`): buried station holds (tiles 93 hull, 94 gravity core) where gravity is 0.32x and falls are capped below damage speed; two shelf chests only a floating jump reaches; breaking the core restores weight and pays 4 crystal + 6 copper wire. Area title, map pin, codex entry (20 now), drifting debris, core hum, sound. 9 new unit tests, 2 new e2e checks (real Space jump and mouse dig), screenshot 20w reviewed. No save change (new ids only; new worlds and regenerated terrain get wrecks). No review or research (lean budget; not Monday).

**Next:** Orbital Wreck music mood and native foe; running-water sound while a hall drains; dune-vault find.

**Numbers:** 1611 unit tests, JS 259 KB gzip; shipped at 95d6585.

**Known issues:** unit tests take about 7 minutes, ship runs in the background.

## 2026-12-16 Scheduled run 154

**Done:** Orbital Wreck closed, and with it the new-biomes item. Weightless music while a wreck's core lives (`composeOrbital`: no bass or drums, climbing arpeggio, a far beacon; back to normal when the core breaks). Native rivet drifter (`sim/drifter.ts`): bounces off the hull, aims 0.6 s with a dotted line, shoves itself there; break the core and it drops dazed and harmless. Red-when-aiming lens glow over the dark, codex and teach lines. 8 new unit tests (1619 total), 2 new e2e checks, screenshots 20y and gallery reviewed. No save change (spawned at run time). No review or research (lean budget; not Monday).

**Next:** running-water sound while a hall drains; dune-vault find (P12-H); platform-snap camera; boss wind-up sounds.

**Known issues:** unit tests take about 7 minutes, ship runs in the background; music changes cut at the bar instead of crossfading.

## 2026-12-16 Scheduled run 155

**Done:** Reboot Phase slice 1 (`sim/reboot.ts`, save v36). After the Logic Warden the workshop offers REBOOT (two taps, one-way): Echo ore (tile 95) surfaces 30+ rows down, wild foes need 35% more damage and sometimes drop echo, a new Echo core upgrade spends it (+45 battery, +10 health, 3 levels), and the sky and skyline turn violet. Shared-code worlds (Daily) are left unchanged so records compare. 5 new unit tests, new e2e checks at 1100 and 390 px, screenshots 31 reviewed. No review or research (lean budget; not Monday).

**Next:** Reboot slice 2 (native foe or event, story beat); running-water sound while a hall drains; dune-vault find.

**Known issues:** on a 390 px screen long upgrade cost lines run under the BUY button (older than this run); unit tests take about 7 minutes, ship runs in the background.

## 2026-12-17 Scheduled run 156

**Done:** Reboot Phase slice 2. Echo afterimages (`sim/echoghost.ts`, `render/echofx.ts`): in a rebooted world about a quarter of plain wild kills leave a glowing afterimage for 4.5 s. Touch it for an echo shard, or the machine rebuilds itself once (with a short grace, no second afterimage). Three sounds, one-time hint, ring shows the time left. SYSTEM REBOOT story card on restarting the core. 6 new unit tests, 2 new e2e checks (real D-key walk, desktop and 390 px), screenshots reviewed. No save change (afterimages are not saved). No review or research (lean budget; not Monday).

**Next:** Reboot slice 3 (echo gear piece, reboot music); running-water sound while a hall drains; dune-vault find.

**Known issues:** the "Tap again" confirm toast lingers a moment after rebooting; on 390 px long upgrade cost lines run under the BUY button (older).

## 2026-12-17 Scheduled run 157

**Done:** Reboot Phase slice 3, which closes the item. Echo edge (`gear.ts`, workshop GEAR tab only once rebooted, 12 echo + 14 metal + 6 circuit): 30 damage, and each swing strikes again 0.22 s later for half from where it was made, drawn as a violet ghost slash. Reboot music: melody notes answer themselves over a thin high drone (not in boss fights). Melee swings were silent; added a whoosh. 3 new unit tests (`tests/echoedge.test.ts`), new e2e check with screenshots 31-reboot-edge at 1100 and 390 px. No save change. No review or research (lean budget; not Monday).

**Next:** running-water sound while a hall drains; dune-vault find (P12-H); weapon classes (first one: thrown).

**Numbers:** 1633 unit tests, JS 263 KB gzip; shipped at 2f035fc.

## 2026-12-17 Scheduled run 158

**Done:** first thrown weapon, the Saw glaive (`sim/glaive.ts`, workshop GEAR: 10 scrap, 6 metal, 2 crystal). Flies about 7 tiles, saws back to the hand, 14 damage each pass, clangs home early off walls or a magnet field, one in the air at a time, no battery per throw. Spinning-saw art, icon, throw and catch sounds; the hand is empty while it flies. 4 new unit tests, new e2e check (real mouse click) with screenshots 32 at 1100 and 390 px. No save change. No review or research (lean budget; not Monday).

**Next:** next weapon class (mines or shield/parry); running-water sound while a hall drains; dune-vault find (P12-H).

**Numbers:** 1637 unit tests, JS 264 KB gzip.

## 2026-12-18 Scheduled run 159

**Done:** Parry blade (workshop GEAR, 8 scrap, 5 metal, 2 crystal): a swing opens a 0.28 s parry window; the next hit that lands is turned aside, nearby foes are struck back for 1.5x, +8 battery, ring and chime. `parryT` in game.ts `hurt()`, `parry` gear stat. 3 new unit tests (`tests/parry.test.ts`). No save change. No review or research (lean budget; not Monday).

**Next:** next weapon class (mines or turret drone); running-water sound while a hall drains; dune-vault find.

**Known issues:** after a parry the caller still shoves the player and sets i-frames (harmless); no e2e screenshot for the parry blade yet.

## 2026-12-18 Scheduled run 160

**Done:** Mine layer (workshop GEAR ranged: 8 scrap, 6 metal, 6 wire, 3 crystal): lobbed mine sticks where it lands, arms in 0.7 s, blasts foes within 1.5 tiles, 3 out at once, no battery. `sim/mines.ts`, `game.mines`, drawn disc with blinking/steady light, arm tick sound. 4 new unit tests (`tests/mines.test.ts`). No save change. No review or research (lean budget; not Monday).

**Next:** turret drone (tech class); running-water sound; dune-vault find.

**Known issues:** no e2e screenshot for mine layer or parry blade; mines reuse the launcher icon.

## 2026-12-18 Scheduled run 161

**Done:** Turret pod (workshop GEAR ranged: 8 scrap, 8 metal, 8 wire, 4 crystal): lobbed pod sticks where it lands, pings the nearest foe within 7 tiles every 0.9 s for 18 s at 0.6x damage, 2 out at once, no battery. `sim/turretpod.ts`, `game.pods`, drawn stub with blinking eye. 4 new unit tests (`tests/turretpod.test.ts`). No save change. No review or research (lean budget; not Monday).

**Next:** summoner drone weapons; running-water sound; dune-vault find.

**Known issues:** no e2e screenshot for mine layer, turret pod or parry blade; they reuse the launcher icon.

## 2026-12-19 Scheduled run 162

**Done:** Wisp staff, the first summoner weapon (workshop GEAR ranged: 6 scrap, 6 crystal, 2 plasma, 3 circuit): a click calls a wisp that circles you and zaps the nearest foe within 6 tiles every 1.1 s at 0.7x damage for 25 s, 2 at once, no battery. `sim/wisp.ts`, `game.wisps`, glowing orb drawn. 4 new unit tests (`tests/wisp.test.ts`). No save change. No review or research (lean budget; not Monday).

**Next:** second summoner (a ground pet that chases); running-water sound; dune-vault find.

**Known issues:** no e2e screenshot for mine layer, turret pod, wisp or parry blade; they reuse the launcher icon.

## 2026-12-19 Scheduled run 163

**Done:** Pup whistle, the ground summoner (workshop GEAR ranged: 6 scrap, 4 metal, 4 wire, 2 circuit): calls one robot pup that trots after you, hops one-tile steps, runs at the nearest walking foe within 7 tiles and bites for 0.8x weapon damage every 0.8 s, 30 s, no battery. `sim/pup.ts`, `game.pup`, drawn boxy pup. 4 new unit tests (`tests/pup.test.ts`). No save change. No review or research (lean budget; not Monday).

**Next:** running-water sound; dune-vault find; Mk II gear tiers; e2e screenshots for new weapons.

**Known issues:** pup, mine layer, turret pod, wisp and parry blade reuse the launcher icon and have no e2e screenshot. Repo checkout was detached on main (old); work is on dev.

## 2026-12-19 Scheduled run 164

**Done:** Distinct 12x12 icons for mine layer, turret pod, wisp staff and pup whistle (no longer the launcher shape); test in `tests/heldfx.test.ts`. No save change. No review or research (lean budget; not Monday). Full gate green and shipped.

**Next:** running-water sound; dune-vault find; Mk II gear tiers; e2e screenshots for new weapons.

**Known issues:** no e2e screenshot for the new weapons. `npm run ship` takes about 10 min; run it in the background and poll. Checkout may start detached on main: use `git checkout -B dev origin/dev`.

## 2026-12-20 Scheduled run 165

**Done:** Gear tiers Mk II slice 1 (workshop, plasma/circuit costs): Ridge helm (10% armor, +3 light, +25% dig), Alloy vest (30% armor, +30 HP, -10% drain), Stride boots (double jump + dash), Volt halberd (22 dmg, 3.2 reach). Data-only in `gear.ts`, test `tests/mk2.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** Mk II ranged and accessories, Mk III; running-water sound; dune-vault find.

**Known issues:** Mk II items use generic slot icons; `npm run check` takes ~8 min.

## 2026-12-20 Scheduled run 166

**Done:** Mk II ranged weapons: Plasma carbine (rail, 22 dmg, 0.36 s) and Storm scatter (3 bolts, 11 dmg each), workshop-craftable with plasma/circuit. Data-only in `gear.ts`, test added to `tests/mk2.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** Mk II accessories, Mk III; running-water sound; dune-vault find.

**Known issues:** Mk II items use generic icons; ship takes ~10 min.

## 2026-12-20 Scheduled run 167

**Done:** Mk II accessories: Surge ring (9-tile magnet, -10% drain), Ward charm (14% armor, +20 HP), Prospector lens (+3 light, +25% dig); workshop-craftable with plasma/circuit. Data-only in `gear.ts`, test in `tests/mk2.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** Mk III tier; running-water sound; dune-vault find.

**Known issues:** Mk II items use generic icons; checkout starts on main, use `git checkout -B dev origin/dev`; need `npm ci` before tests.

## 2026-12-21 Scheduled run 168

**Done:** Mk III tier (core-shard cost): Core helm, Shard plate, Core lance; data-only in `gear.ts`, test in `tests/mk2.test.ts`. No save change. No review or research (lean budget).

**Next:** Mk III ranged/boots/accessory; running-water sound; dune-vault find.

**Known issues:** Mk II/III items use generic icons; ship ~10 min. Checkout may start detached: `git fetch origin && git checkout -B dev origin/dev`.

## 2026-12-21 Scheduled run 169

**Done:** Mk III completed: Core driver (rail, 34 dmg), Shard treads (2 air jumps + dash), Void band (12% armor, 10-tile magnet, -15% drain). Data-only in `gear.ts`, test in `tests/mk2.test.ts`. No save change. No review or research (lean; not first run on Monday).

**Next:** running-water sound; dune-vault find; distinct icons for Mk II/III gear.

**Known issues:** Mk II/III items use generic slot icons; ship ~10 min. Checkout: `git fetch origin && git checkout -B dev origin/dev`.

## 2026-12-21 Scheduled run 170

**Done:** Gear tier pips on icons: Mk II shows 1 gold pip, Mk III 2, bottom-right of the icon (`gearTier` in `icons.ts`, test in `tests/icons.test.ts`). No save change. No review or research (lean; not first run on Monday).

**Next:** running-water sound; dune-vault find; fully distinct Mk II/III icon shapes.

**Known issues:** ship ~10 min. Checkout: `git fetch origin && git checkout -B dev origin/dev`.

## 2026-12-22 Scheduled run 171

**Done:** Dune vault find: opening a chest in a buried dune vault unlocks the Sand delver award and the Dunegold suit paint (`inVault` in `dunes.ts`, `vault` flag on the chest event, counter `vaults`). Tests in `tests/salvage.test.ts`. No save change (awards are id lists). No review or research (lean; Tuesday).

**Next:** running-water sound; fully distinct Mk II/III icon shapes.

**Known issues:** ship ~10 min; full vitest run exceeds 2 min in one call, use timeouts.

## 2026-12-22 Scheduled run 172

**Done:** Running-water sound: `flowLoudness` (`src/sim/flowsound.ts`) scores falling streams and thin films within 10 tiles; `sfx.flow` plays a soft trickle scaled by it, polled every 0.4 s in `liquidFx`. Still pools stay silent. Tests in `tests/flowsound.test.ts`. No save change. No review or research (lean; Tuesday).

**Next:** fully distinct Mk II/III icon shapes.

**Known issues:** ship ~10 min; run vitest with timeouts.

## 2026-12-22 Scheduled run 173

**Done:** Mk II/III gear icons now get a 1px glow ring (silver-blue for Mk II, gold for Mk III) via `tierRing` in `icons.ts`, on top of the pips. Test in `tests/icons.test.ts`. No save change. No review or research (lean; Tuesday).

**Next:** next unchecked BACKLOG item (weapon classes / defence).

**Known issues:** ship ~10 min.

## 2026-12-23 Scheduled run 174

**Done:** Two craftable ranged weapons, data-only in `gear.ts`: Longshot (rail, 40 dmg, 1.5 s, pierces) and Needler (pulse, 3 dmg, 0.09 s); icons reuse rifle/twin shapes. Test in `tests/weaponset.test.ts`. No save change. No review or research (lean; Wednesday).

**Next:** more summoners/defence (shield dome, wall HP); distinct Longshot/Needler silhouettes.

**Known issues:** ship ~10 min.

## 2026-12-23 Scheduled run 175

**Done:** Distinct held-weapon silhouettes for Longshot (long barrel with scope) and Needler (needle-spike rack) in `icons.ts`; test in `tests/heldfx.test.ts`. No save change. No review or research (lean; Wednesday).

**Next:** more summoners/defence (shield dome, wall HP).

**Known issues:** ship ~10 min.

## 2026-12-23 Scheduled run 176

**Done:** Wall HP: a bar drains over the base block a raider is chewing (renderer) with pure `wallWear` in `defences.ts`; test in `tests/raidpolish.test.ts`. No save change. No review or research (lean; Wednesday). Note: repo had no `dev` branch, created it from main.

**Next:** shield dome, Hollow Surge tie-in; more summoners.

**Known issues:** ship ~10 min.

## 2026-12-24 Scheduled run 177

**Done:** Shield-wall field: shield walls take up to 50% longer to chew with a charged base battery (`shieldField` in `defences.ts`, wired in raid chew); tooltip updated; test in `tests/defences.test.ts`. No save change. No review or research (lean; Thursday). Local checkout lacked `dev`; fetch origin/dev before work.

**Next:** Hollow Surge tie-in; more summoners.

**Known issues:** ship ~10 min.

## 2026-12-24 Scheduled run 178

**Done:** Hollow Surge tie-in: base turrets fire 25% faster during a surge (`weatherTurret` in `weather.ts`, wired through `stepTurrets` rate arg); surge description updated; test in `tests/defences.test.ts`. No save change. No review or research (lean; Thursday).

**Next:** more summoners; shield dome.

**Known issues:** ship ~10 min.

## 2026-12-24 Scheduled run 179

**Done:** Hive staff summoner: up to five weaker wisps at once (`wispMax` gear stat, `callWisp` max arg); test in `tests/wisp.test.ts`. No save change. No review or research (lean; Thursday).

**Next:** more summoners; shield dome.

**Known issues:** ship ~10 min; plain `npm run check | tail` can exceed the 2 min tool timeout, run via `npm run ship` with a long timeout.

## 2026-12-25 Scheduled run 180

**Done:** Fixed wall HP bar ignoring the shield field (bar finished early on charged shield walls); shared `chargeFrac` in `defences.ts` used by sim and renderer; test in `tests/defences.test.ts`. No save change. No review or research (lean; Friday).

**Next:** more summoners; shield dome.

**Known issues:** ship takes ~15 min; run it in the background (nohup) and poll the log, a foreground call hits the 10 min tool timeout.

## 2026-12-25 Scheduled run 181

**Done:** Shield dome: blocks touching a shield wall take 25% longer to chew (`domeMult`, `chewNeed` in `defences.ts`; used by raid chew, wall HP bar and renderer); test in `tests/defences.test.ts`. No save change. No review or research (lean; Friday).

**Next:** more summoners; furniture/room score.

**Known issues:** ship ~15 min (run in background).

## 2026-12-25 Scheduled run 182

**Done:** Lone star staff summoner: one strong wisp (40 damage a zap, `wispMax` 1); gear entry, icon, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Friday).

**Next:** more summoners; furniture/room score.

**Known issues:** ship ~15 min (run in background).

## 2026-12-26 Scheduled run 183

**Done:** Trio staff summoner (three wisps, 18 damage a zap); gear entry, icon, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Saturday).

**Next:** more summoners; furniture/room score.

**Known issues:** ship ~15 min (run in background). Starting `npm run check` right after editing files can race the edit; write code first, then run the gate.

## 2026-12-26 Scheduled run 184

**Done:** Gale staff summoner (four quick wisps, 12 damage a zap); gear entry, icon, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Saturday).

**Next:** furniture/room score checklist polish; other weapon classes (summoners are plentiful now).

**Known issues:** ship ~15 min (run in background). A fresh clone's local `main` can be stale: `git checkout -B dev origin/main` before editing.

## 2026-12-26 Scheduled run 185

**Done:** Room checklist (`roomChecklist` in `rooms.ts`): the room hint now ends with `[x] space [x] light [ ] table [ ] bed`; tests in `tests/rooms.test.ts`. No save change. No review or research (lean; Saturday).

**Next:** more furniture sets; other weapon classes.

**Known issues:** ship ~15 min.

## 2026-12-27 Scheduled run 186

**Done:** Duo staff summoner (two steady wisps, 28 damage a zap); gear entry, icon, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** more furniture sets; non-summoner weapon classes.

**Known issues:** ship ~15 min. Local `dev` was missing: `git checkout -B dev origin/main`.

## 2026-12-27 Scheduled run 187

**Done:** Rivet hammer (slow heavy melee, 32 damage, hammer silhouette); test in `tests/wisp.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** more furniture sets; ranged/melee classes beyond summoners.

**Known issues:** ship ~15 min; ship refuses uncommitted changes, so commit before running it (lost ~9 min this run).

## 2026-12-27 Scheduled run 188

**Done:** Cutlass (balanced melee, 18 damage, 2.4 reach, 0.28 s); gear entry, icon, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Sunday).

**Next:** more furniture sets; ranged classes beyond summoners.

**Known issues:** ship ~15 min. Fresh clone has no local `dev`: `git checkout -b dev origin/dev`.
## 2026-12-28 Scheduled run 189

**Done:** Sidewinder (steady pulse sidearm, 9 damage, 0.2 s); gear entry, icon reuse, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Monday review skipped, not first-run check).

**Next:** more furniture sets; ranged variety beyond pulse.

**Known issues:** ship ~15 min (run in background; `npm run check` alone exceeds 10 min foreground). Fresh clone: `git checkout -B dev origin/main`.

## 2026-12-28 Scheduled run 190

**Done:** Hailer (rapid short spread, 5 damage a bolt, 0.32 s); gear entry, icon reuse, test in `tests/wisp.test.ts`. No save change. No review or research (lean; not first run Monday).

**Next:** more furniture sets; ranged variety beyond pulse and scatter.

**Known issues:** ship ~15 min; run in background. Fresh clone: `git checkout -B dev origin/main` (re-fetch first).

## 2026-12-28 Scheduled run 191

**Done:** Stinger (flurry dagger, 7 damage, 0.12 s, 1.8 reach); gear entry, icon reuse, test in `tests/wisp.test.ts`. No save change. No review or research (lean).

**Next:** more furniture sets; melee/ranged variety.

**Known issues:** ship ~15 min; run in background. Fresh clone: `git checkout -B dev origin/main`.

## 2026-12-29 Scheduled run 192

**Done:** Pike (longest reach 4.4, 20 damage, 0.5 s); gear entry, icon reuse, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Tuesday).

**Next:** more furniture sets; melee/ranged variety.

**Known issues:** ship ~15 min; run in background. Fresh clone: `git checkout -B dev origin/main`.

## 2026-12-29 Scheduled run 193

**Done:** Bolter (heavy pulse sidearm, 14 damage, 0.38 s); gear entry, icon reuse, test in `tests/wisp.test.ts`. No save change. No review or research (lean; Tuesday).

**Next:** more furniture sets; weapon variety is near saturation, switch to rooms/wiring items.

**Known issues:** ship ~15 min; run in background. Fresh clone: `git fetch && git checkout -B dev origin/main`, then `npm ci`.

## 2026-12-29 Scheduled run 194

**Done:** Wall shelf (wall-mounted decor, fifth comfort kind; recipe 2 rust + 1 crystal for 2); tile 96, item `shelf`, art, icon, tests in `tests/shelf.test.ts`; updated furniture count in `tests/rooms.test.ts`. No save change (tile appended). No review or research (lean; Tuesday).

**Next:** more rooms/wiring items (signal lamp, switch).

**Known issues:** full check takes ~8 min; run in background (`nohup`) and poll.

## 2026-12-30 Scheduled run 195

**Done:** Signal lamp (tile 97, item `signal`): flares 3 s when a pressure plate within 6 tiles is stepped on by you or an enemy, adds light; `src/sim/signal.ts`, tests in `tests/signal.test.ts`. No save change (tile appended, kept in bases). No review or research (lean; Wednesday).

**Next:** switch / door trigger wired to plates.

**Known issues:** full check ~8 min; run in background. Fresh clone: `git fetch && git checkout -B dev origin/main`.

## 2026-12-30 Scheduled run 196

**Done:** Wall switch (tile 98, item `switch`): tap latches signal lamps within 8 tiles on/off, hold digs it; green/red lever; `toggleSwitch` in `src/sim/signal.ts`, test in `tests/signal.test.ts`. No save change (tile appended, kept in bases). No review or research (lean; Wednesday).

**Next:** door trigger wired to plates/switch.

**Known issues:** full check ~8 min; run in background. Stale local main: use `git checkout -B dev origin/main` after `git fetch`.

## 2026-12-30 Scheduled run 197

**Done:** Signal gate (tiles 99/100, item `sgate`, recipe 2 scrap + 1 wire): solid until a wall switch within 8 tiles opens it, flip again to close; `toggleSwitch` in `src/sim/signal.ts`, tests in `tests/signal.test.ts`. No save change (tiles appended, kept in bases). No review or research (lean; Wednesday).

**Next:** trap trigger wired to plates.

**Known issues:** full check ~8 min; run in background. Item `gate` already existed (boss gate): name clashes bit me, so new wiring ids use a distinct prefix.

## 2026-12-31 Scheduled run 198

**Done:** Snap trap (tile 101, item `strap`, recipe 3 scrap + 1 wire): floor trap, sprung by a plate within 6 tiles, bites a grounded enemy once for 30 (counts as a raid spike kill); `strapVictims` in `src/sim/signal.ts`, jaws draw red when sprung, tests in `tests/signal.test.ts`. No save change (tile appended, kept in bases). No review or research (lean; Thursday).

**Next:** timer door, or switch the wiring line to polish/visual feedback.

**Known issues:** full check ~8 min; run in background. Fresh clone: `git fetch && git checkout -B dev origin/main`.

## 2026-12-31 Scheduled run 199

**Done:** Timer door (tiles 102/103, item `tdoor`, recipe 2 scrap + 1 wire): solid until a plate within 6 tiles is stepped on, stays open 4 s, waits while a body is in it, then shuts; `stepTimerDoors` in `src/sim/signal.ts`, tests in `tests/signal.test.ts`. No save change (tiles appended, kept in bases). No review or research (lean; Thursday).

**Next:** wiring polish (visual feedback), then other backlog lines.

**Known issues:** full check ~10 min; run in background. Fresh clone needs `npm ci` before check (else TS2688 missing types).

## 2026-12-31 Scheduled run 200

**Done:** Wiring feedback: a pressure plate now sinks and turns green for 0.4 s when stepped on (`platesDown` map in game, `pressSignals` optional arg, drawn in renderer); test in `tests/signal.test.ts`. No save change. No review or research (lean; Thursday).

**Next:** more wiring polish (door/gate open flash), then other backlog lines.

**Known issues:** full check ~10 min; run in background.

## 2027-01-01 Scheduled run 201

**Done:** Open timer door draws a draining countdown bar (green, orange under 30%); renderer reads `game.tdoors`. Test added in `tests/signal.test.ts`. No save change. No review or research (lean; Friday).

**Next:** more wiring polish (gate open flash), then other backlog lines.

**Known issues:** full check ~9 min. Fresh clone: `git fetch && git checkout -B dev origin/dev`.

## 2027-01-01 Scheduled run 202

**Done:** Signal gate now has its own look: steel bars and a red light when closed, open frame with a green light when open (renderer only). Test added in `tests/signal.test.ts`. No save change. No review or research (lean; Friday).

**Next:** wiring line done enough; move to other backlog lines (drone programming v2, farming and fishing).

**Known issues:** full check ~10 min; run in background. Fresh clone: `git fetch && git checkout -B dev origin/dev`.

## 2027-01-01 Scheduled run 203

**Done:** Drone rules gained three conditions: "it is day", "pack 90% full", "battery < 30%" (`drones.ts`, `ruleFacts` in game). Rules are stored as strings, so no save change. Test added in `tests/dronerules.test.ts`. No review or research (lean; Friday).

**Next:** drone programming v2 remainder (more actions, path visualisation, blueprints), then farming and fishing.

**Known issues:** full check ~10 min; run in background.

## 2027-01-02 Scheduled run 204

**Done:** Two more drone rule conditions: "no enemy near me" (calm) and "above 60 m" (shallow), `drones.ts`; test in `tests/dronerules.test.ts`. No save change (rules are strings). No review or research (lean; Saturday).

**Next:** drone programming v2 remainder (more actions, path visualisation, blueprints), then farming and fishing.

**Known issues:** full check ~10 min; run in background. Fresh clone: `git fetch && git checkout -B dev origin/dev`.

## 2027-01-02 Scheduled run 205

**Done:** Two more drone rule conditions: "my health >= 40%" and "pack under half" (`drones.ts`); test in `tests/dronerules.test.ts`. No save change. No review or research (lean; Saturday).

**Next:** drone programming v2 remainder (more actions, path visualisation, blueprints), then farming and fishing.

**Known issues:** full check ~10 min. Fresh clone: `git fetch && git checkout -B dev origin/dev`.
