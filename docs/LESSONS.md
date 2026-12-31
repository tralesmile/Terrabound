# Lessons (mistakes made and the guard added; read before starting)

- **Test setup bugs look like game bugs.** Five early failures were test-world issues (side walls above the surface, unminable pad tiles, auto-bank emptying test loot). Guard: use the `standOnSurface` helper and set state explicitly in tests.
- **Vitest swallows console.log.** Use `process.stdout.write` when debugging; delete debug files after.
- **Never use sed to rewrite files with complex content.** It mangled a file once; rewrite with Write instead.
- **Mobile layout needs a screenshot.** Text overflow and footer overlaps only showed in the 360 px screenshot. Guard: e2e saves mobile screenshots; look at them after any UI change.
- **Touch detection must happen at boot**, not on first touch, or the title shows desktop hints. Guard: e2e touch check.
- **`gh` auth may be broken.** Use plain `git push`; do not rely on PRs.
- **Typecheck with `@types/node`** is required for tests that use Buffer; `types` in tsconfig lists it.
- **Commit after every green slice** so a usage-limit stop never loses work.
- **Branch setup:** a fresh clone is on `main`; the runbook's `git checkout dev` fails until `git checkout -b dev origin/dev`. Use that.
- **Tool names are case-sensitive** (`Bash`, not `bash`).
- **Test worlds are solid rock.** Projectile/enemy tests need an open corridor; use `openCorridor` in tests/enemies.test.ts instead of assuming air.
- **Auto-bank eats crafted items.** Crafting at the base put items in the pack, which the base banked straight back. Guard: `kit` flag on ItemDef (banking skips kit items) plus a unit test; any new craftable gear must set `kit: true`.
- **Shop panel text can clip under buttons.** Pass a `maxW` to `text()` for any row with a right-side button.
- **Adding items widens the hotbar and stash row.** Slot sizes are now computed from the item count, but adding more than ~10 placeables will need a scrolling bar. Guard: always view 06-mobile-play.png and 09-mobile-shop.png after adding an item.
- **Sim bots need latches, not float thresholds.** A balance bot flipped between "walk" and "dig" at a 10.0-tile boundary because centring jitter crossed it every frame, silently resetting mining. Guard: one-way `leftPad` latch; when a bot test shows 0 progress, print per-frame state before touching game numbers.
- **Check whether a number is a game problem or a bot problem before tuning.** Balance changes only after the bot was verified to dig correctly.
- **`git stash` ignores untracked files**; do not rely on it to isolate a new test file.
- **The repo moved to `tralesmile/Terrabound`** (git prints a redirect warning on push; pushes still work).
- **Tests that name upgrade ids must use real `UpgradeId`s** (`pick`, not `drill`); tsc catches it, so run `npx tsc --noEmit` before the full gate.
- **Hotbar width is now bounded by owned items**, not the PLACEABLE table; keys 4+ still index the full table, so a key for an unowned item selects it (shows slot with 0).
- **Jump height is ~2-3 tiles.** A test placing a platform 5 tiles above the feet never lands; derive geometry from a measured jump apex, not a guess.
- **Sprite maps drift in width.** Guard: tests/sprites.test.ts checks row widths and palette keys; review `e2e/out/10-gallery.png` after art edits.
- **A piped gate lies.** `npm run check 2>&1 | grep ... && git commit && git push` pushed a red build to main because the `&&` saw grep's exit code. Guard: `npm run ship` (scripts/ship.sh, `set -euo pipefail`) is the only push path; if you capture logs, redirect to a file and check `$?`.
- **Long sims need an explicit timeout.** The balance bot ran ~4-5 s against vitest's 5 s default and flaked under parallel load. Guard: heavy simulation tests pass a timeout (30 s) as the third `it` argument; never shrink their assertions instead.
- **Odd sprite heights break chunk maths.** Debris chunk centres for a 7-row sprite landed below the feet; use `min(h, r0 + chunk)` and test bounds on every sprite.
- **Check light/occlusion maths before writing the test.** A 1-tile pillar costs only 2x air, so light bleeds through it by design; occlusion tests need walls thicker than SOLID_COST/AIR_COST allows.
- **Bigger worlds break fixtures that hard-code rows.** Tests used `body.y = 40` and "no torches in a fresh world". Guard: derive positions from `world.padY` / `surface[x]` and compare counts relative to a baseline.
- **A bot that targets unreachable ore stands still forever.** The balance bot "got worse" when the world changed only because it locked onto ore out of reach. Guard: the bot filters by REACH and retreats at low HP; check the bot's own behaviour (print per-dive time/depth) before blaming the game.
- **Structures that extend in one direction need side-aware offsets.** Left-side ruins overlapped the pad clear zone. Guard: test asserts every surface structure is outside PAD_CLEAR.
- **E2e that teleports the player must wait for the camera.** The camera eases; aiming the mouse right after a teleport hits the wrong tile. Guard: `waitForFunction` on camX before converting tiles to screen.
- **Shared-VM timings are noisy (2x swings).** Perf checks are coarse regression guards (12 ms/frame headless), not the 60 fps budget; measure with a warm cache and repeat before optimising.
- **Commit messages with double quotes break `git commit -m "..."`.** Guard: write the message to a file and use `git commit -F`.
- **Cellular liquid rules can settle into staircases or stranded puddles.** Guard: tests assert volume conservation, flat-within-1 settling and draining into a dug hole; the row scan only moves to strictly lower spots so settled pools never jitter.
- **A screenshot caught "Cost: 3 undefined"** after adding items. Guard: a test renders a cost label for every item id.
- **Test loops must cover the simulated time they assert on.** My smelter test ran 6.5 s of a 6 s/unit process and expected 2 units; derive the loop length from the constants (`SMELT_TIME * n`).
- **Check that a backlog item has a purpose before building it.** "Storage chest" had no job because the stash is unlimited; I dropped it and wrote down why instead of shipping a dead feature. Guard: read DESIGN rules for the thing a feature would change before slicing it.
- **Sim must stay clock-free even for offline progress.** `Game` never calls `Date.now`; the wall clock is passed into `applyOffline(now)`/`toSave(now)` from main.ts, and the stamp is consumed once so a reload cannot double-pay. Guard: tests for skew, cap, and double application.
- **Worldgen-heavy tests flake at vitest's 5 s default on slow VMs.** Guard: global `testTimeout: 30000` in vite.config.ts (assertions untouched).
- **A growing shop list silently clipped rows.** Guard: row height shrinks to fit; always view 09-mobile-shop.png after adding upgrades or recipes (next step: tabs/scroll past ~20 rows).
- **Shop panel is at capacity (18 rows at 360 px).** Guard: add tabs or scrolling before the next recipe/upgrade; view 09-mobile-shop.png each time.
- **Fresh clones may be detached with no local `dev`.** Guard: `git checkout -B dev origin/dev` before working (ship.sh requires branch dev).
- **Shop tabs added; limit is now ~12 rows per tab.** (now scrolls); view 09b-mobile-shop-fab.png.
- **Fabricator tab is now full (12 rows at 360 px).** Guard: add scrolling before the next recipe; view 09b-mobile-shop-fab.png.
- **Adding a field to `scanMachines` breaks `toEqual` fixtures.** Optional offline fields (`drones?`) keep old callers compiling; update exact-equality tests deliberately.
- **Check codes must use odd weights.** A first draft weighted positions 1..7, so even weights are not invertible mod 32 and some typos passed. Guard: the test now tries every single-character substitution and expects null.
- **Shop panel scrolls now (9 rows).** Adding rows is safe; still view 09/09b screenshots.
- **Duplicate `const` names in one long UI method fail tsc.** Guard: run `npx tsc --noEmit` before the full gate (already noted); use distinct names (`tbw`) for per-row widths.
- **Tile ids are shared across parallel work.** A new tile collided with ids another run had added (SAPLING vs SOLAR=27). Guard: tests/icons.test.ts asserts tile ids are contiguous and TILES has one entry per id; always append new ids at the end of `T`.
- **New surface features break fixed e2e spots.** Recall checks used `padX + 90`, which became a pond. Guard: e2e searches for a dry, open column instead of a fixed offset.
- **A Playwright `mouse.click` or `keyboard.press` can fall between two sim frames** (the sim only sees held state). Guard: in e2e, press, wait ~60-80 ms, then release for anything the sim must see as a press.
- **`npm run ship` is rejected when a parallel run pushed first.** Fix: `git fetch origin && git rebase origin/main` (dev and main are the same commit after every ship), then ship again.
- **`npm run check` takes over 2 minutes.** The default Bash timeout (120 s) killed it on run 12. Guard: run the gate and ship with an explicit 600000 ms timeout and log to a file.
- **New liquids need four touch points:** tile def (with `dps`), renderer liquid branch + light source, sprites TILE_COLORS, map colours. Grep `ACID_POOL` before adding one.
- **Rotating noise coordinates by a position-dependent angle shreds the pattern.** `x * cos(a(x, y))` changes by ~x * da/dx per tile, so seams turned into speckle. Guard: pick a fixed angle per region (SEAM_DIRS) and test shape (component elongation) rather than eyeballing; dump a region to PNG with PIL to look at worldgen.
- **E2e that stands the player in a deep layer can lose the world** (heat/magma death regenerates it). Guard: build the fixture right next to the player in the same evaluate, and restore HP first.
- **Order of liquid passes matters.** Cooling after flow let water slide off magma before reacting; reactions run before flow.
- **Liquid fixtures drain before the screenshot.** A found magma pocket had flowed away by the time the e2e looked at it, so the clip showed empty rock. Guard: build a sealed basin fixture right beside the player in the same evaluate, then screenshot.
- **E2e fixtures in the base leak into later checks.** Solar cells added for the drone check changed the smelter check's numbers. Guard: remove every tile a check placed in the base before moving on.
- **Tests that pin `SAVE_VERSION` with `toBe(n)` break on every bump.** Run 15 had to edit the v12 drone test. Guard: migration tests assert `toBeGreaterThanOrEqual(n)` and test the migration itself with an old fixture.
- **Sprite rows over the width are easy to type** (a 17-char drone rotor). The width test caught it; add every new sprite map to tests/sprites.test.ts the moment you write it.
- **Rule/role systems need a per-frame "acting" field** (`FieldDrone.act`) so the renderer and panel show what the drone does now, not its saved role; switching acts must drop half-finished targets.

- **Check a tile's `solid` flag before writing path/dock tests.** I assumed drone bays were solid; they are not (T.DRONE is minable, non-solid). Guard: tests that need a solid block place T.RUST themselves.
- **The world is open above row 0** (`get` returns air off the top, rock off the sides), so A* can route over a wall's top. Guard: path tests assert "detour" (length), not a specific route.
- **Hopping walkers jump over the thing they should attack.** Raiders hopped over a 1-tile block instead of chewing it. Guard: raiders with a chew target hold still (game.stepEnemies) and a test checks the block comes loose.
- **The pad clears all enemies every frame** (`atBase`). Any enemy meant to threaten the base must be exempt (raiders keep `e.raid`).
- **Ran `npm run check` without the 600000 ms timeout again (run 17)** and the shell killed it at 2 min. Guard: only ever run the gate through `npm run ship` or with `timeout: 600000` on the Bash call; never bare.
- **`damageEnemy` sets hit-stop**, so every automated hit (turrets, spikes) would stutter the game. Guard: pass `stop = false` for anything that is not the player's own hit.
- **A turret in MACHINE_TILES would grow the raid** (machines count double in baseValue) and punish defending. Defences are in BASE_KEEP only; a test asserts a turret leaves baseValue at 0.
- **Stale toasts contradicted each other** ("Raid repelled!" under a new "RAID!"). Guard: related messages share a toast group (`ui.toast(..., group)`), a test asserts replacement and the TOAST_MAX cap.
- **Locked shop rows still lit the SHOP ! badge** once a gate (raid blueprints) was added to buy(). Guard: any new purchase gate must be applied in `affordableUpgrades` too; the blueprint test checks buy is refused before the gate.
- **New gameplay gates belong in derived data when possible.** Blueprints derive from `stats.raids`, so no save bump; a test ties recipe/upgrade gates to `blueprintRaids`.
- **Ran `npm ci && npm run check` bare again (run 19)** and the shell killed it at 2 min, despite two lessons. Guard: the run prompt's step "npm ci && npm run check" must be issued as two calls, the gate with `timeout: 600000` and output to a log.
- **Derived state that announces itself needs a "first sync is silent" rule.** NPCs are derived from rooms each frame; without it every load would toast "moved in". Tests that expect the arrival event must step the game once before finishing the room.

- **Derived assignment by scan order reshuffles on change.** Rooms are scanned top-down, so a new room upstairs became "room 0" and the Trader moved house. Guard: syncNpcs keeps a robot's own room first, then hands free rooms to newcomers; tests/npcs "never makes the Trader move house".
- **"At base" is a 13-tile strip, but rooms can be wider or upstairs.** Anything a robot offers must use `canShop()` (pad or next to a robot), not `isAtBase()`; the workshop auto-close in main.ts uses it too.
- **Loose pack items vanish in e2e when an earlier check left a hauler drone running** (fish got banked, so a quick-heal check looked like a double eat). Guard: e2e fixtures that need pack items use kit items (medkit), or remove drone bays first.
- **Base HP regen (40/s on the pad) and repair drones hide heal amounts in e2e.** Guard: assert which item was consumed, not the exact HP.
- **Multi-cell tiles need every removal path to clear the partner.** Mining and raid chewing go through `removeTile` (wide.ts); explosions skip non-solid tiles. Any new removal path must call it too.

- **`Game` has no event subscription; tests read `g.drainEvents()`** after the steps (run 22 wrote `g.on(...)`). Also placing a tile in the player's own column is refused (`overlapsPlayer`), so placement tests stand the player off to the side.
- **Light tests need a source bright enough to reach the probe** (AIR_COST 4, SOLID_COST 8 per tile; TORCH_LEVEL 40). A level-24 source 6 tiles away reads 0 either way and the comparison is meaningless.

- **A plain Playwright `mouse.click` flaked the fishing check** (the lesson about frame-sampled input applied to clicks too). Guard: `holdClick(page, x, y)` in e2e/smoke.mjs; use it for any click the sim must see.
- **Anything new at the pad competes for E and the hint line.** The merchant took E from the drone bay and broke 4 drone checks. Guard: new interactables go after bays/chests in `interact()` and after base hints in `hintAutomation`; run the full e2e after adding one.
- **Two posted rates can loop into free goods** (5 biomass -> 3 seed, 4 seed -> 8 biomass = 1.2x). Guard: tests/merchant.test.ts checks every A -> B -> A pair over all robot and merchant rates loses.
- **Disabled buttons are not in `ui.rects`.** An e2e that counts TRADE buttons must give the stash enough to afford every row first.


- **The base strip is only 15 x 10 tiles (BASE_HALF 7, BASE_ROWS 10).** A third room stacked on two others is outside `findRooms`, so the Gunsmith test never saw it. Guard: tests build rooms side by side with `rowHomes` (tests/mods.test.ts); any 4th robot needs a wider strip first.
- **Things drawn before `drawDarkness` are dimmed by it.** Bolts looked dull in caves; anything that should glow (bolts, sparks) goes in a pass after the darkness (`drawBolts`).

- **Widening the base strip pulls natural terrain into "base" scans.** Hills inside the wider strip would have followed the player into new worlds, swelled raids and been chewed. Guard: every base scan that means "player-built" checks `isBuilt` (world.edits); tests/base.test.ts writes natural tiles straight into `world.tiles` and asserts they are ignored.
- **`findRooms` was already 1.8 ms per call** and runs on every world edit; Set-based flood fills were the cost. Guard: stamped visited buffer + leaked-pocket skip, and a perf assertion (< 2 ms) in tests/base.test.ts.
- **Tests that pin a growing list with `toEqual` break on content growth** (NPC_ORDER in mods.test). Pin the prefix you care about (`slice(0, 3)`).

- **New happiness discounts silently changed an existing e2e price check** (8 rust -> 7 at comfort 4). Guard: the e2e now reads the mood price through `game.tradeNow` and asserts both posted and mood price; any future price modifier must go through `tradeNow` / `npcPrice` so UI, sim and tests agree.
- **Crop timers reuse the sapling diff instead of a new save field.** It works because the tile at each index says which map it belongs to; tests/farming.test.ts reloads a save with both a sapling and a crop. Any new "growing" tile must be routed in `applyDiff` too, or it stalls with no timer (applyDiff restarts a growing crop without one).
- **Retro:** the run stayed fast by doing pure sim + unit tests first, then one e2e block per slice with its own fixture cleanup. Raw tile ids in e2e (57-67) are brittle; next time expose `T` on `window.__terrabound`.

- **E2e polls for periodic visuals must cover a full period plus margin.** The heart shows 1.4 s of every 4.5 s; a 3 s poll missed it sometimes. Guard: poll for two periods and print the state that gates the visual on failure.
- **Base positions are pad-relative and every world has its own pad height.** A test that checked `padY - 3` of the old world in the new one read air. Guard: recompute `padX/padY` from the new world after any world change.
- **Retro:** four small slices each shipped through `npm run ship` (one gate each, ~3-4 min) kept every step safe; the run's slowest part is the full gate, so batch e2e edits before the gate and run `npm run e2e` alone while iterating.

- **Rounded tile corners are 1 px cut-outs on edge tiles.** A full-tile overlay painted on an edge tile darkens the transparent corner and the backdrop behind it. Guard: overlays on edge tiles (`mask !== 0`) use a cross shape that skips the 4 corner pixels (renderer `drawStrata`).
- **The surface dirt layer is only 3-4 tiles thick; the scrap layer rock (T.METAL) is right under it** and is also a player build block. Guard: natural-only visuals check `world.edits` (placed tiles are in it), not the tile id.
- **Disabled buttons are not in `ui.rects` (again):** the settings e2e expected 10 steppers but maxed ones were disabled. Count with the current values in mind.
- **Retro:** three slices, each gated by `npm run ship` (~4 min each). Writing the mobile fit check first would have caught the squeezed labels before the screenshot review.

- **Tiles are drawn at 1 px per art px into cached chunks, then scaled up.** A glyph outline at half-pixel offsets ((x - 0.5) * u) blurred into a grey smudge. Guard: overlays drawn into chunks use whole art px only (glyphs.ts comment); crop-and-zoom the screenshot (PIL, NEAREST) to check small marks.
- **Anything chunk-cached must clear the chunk cache when a setting changes it** (`setOreMarks` clears `chunks`); a plain field toggle would only show on newly built chunks.
- **`applyPrefs` ran before `input` existed** once it touched input (TDZ). Guard: the first `applyPrefs()` call now comes after `new Input`.
- **Retro:** three slices, three ships (~4 min each). Adding a settings row means updating the two stepper counts in e2e (desktop rows, phone n); derive them from PREFS next time instead of hard numbers.

- **Moving a HUD element breaks pixel-sampling e2e checks elsewhere.** The night-sky check read pixel (20,140), right where the new toast column sits (and "Night falls" toasts there). Guard: sky samples come from right of centre with a comment; any HUD move should grep e2e for `getImageData`.
- **Keyword regexes need word boundaries.** "follows" matched `low` and gave a harmless drone toast a red warning icon. Guard: toastfx rules use `\b...\b` and tests/toast.test.ts pins a "follows" case.
- **Tests that pin `SAVE_VERSION` or whole `settings` objects must change with every save bump** (settings.test v18/v19). That is expected, not weakening: update the pinned value and add the new field's default to the expectation.
- **Retro:** three slices, three ships (~4 min each). Full `npx vitest run` takes over 2 min here, so run it with a 5-minute timeout or filter to the touched test files while iterating.

- **The swimmer hid the water crest in a 1-tile e2e sample** (same frame for 4 draw times). Guard: sample a 5-tile strip around the pool; any e2e that samples pixels near the player must look wider than the player sprite.
- **Pinned `SAVE_VERSION` in settings.test broke again on a bump.** It now asserts `>= 22`; the exact pin lives only in the newest migration test (achievements.test.ts). Next bump: update that one test.
- **New systems that only listen to events stay cheap:** awards and goals hook `Game.emit` (countEvent) plus one depth high-water mark, so no other system changed. Prefer that over sprinkling counters through game.ts.
- **Retro:** three slices, three ships (~4-5 min each). Writing the phone-fit e2e with the first UI draft caught nothing this time but cost little; keep doing it.
- **Deployed vehicles must not spawn under a roof:** the Sky Jet parked inside the carport frame and hit the metal roof on take-off. Vehicles now deploy 4.5 tiles out (the frame spans +-3). Any new structure that spawns things checks the spawn spot against its own frame.
- **Right-click placement in e2e can land one tile off** after the camera moves. Find the placed tile near the aim instead of asserting the exact aimed tile.
- **The e2e water-crest check is flaky:** it failed in two runs and passed in the next two with no related change. If it fails again, make the strip sample deterministic (fixed pool, fixed camera).

- **Two sessions bumped `SAVE_VERSION` to the same number** (the interactive garage took v24 while this run's paints also used v24). Guard: on a ship rejection, rebase and re-number your migration to the next free version, and move the exact `SAVE_VERSION` pin to your own newest fixture test (paints.test.ts pins 25); older tests use `toBeGreaterThanOrEqual`.
- **An e2e that reads liquids at a fixed cell is flaky:** water settles while the sim runs, so the pool's top moved a row and the crest strip sampled rock. Guard: the water check searches for the live surface from the start cell; any liquid check must re-find the surface at sample time.
- **Overlay text placed by slot index breaks when a list grows** (the held-tool label sat after slot 4 and overprinted the 5th tool). Guard: labels go in headers, not after the Nth cell.
- **Derived knowledge beats new save fields:** codex kills and logs live in the award counters (sanitised generically), so the codex needed no migration. Prefer that when the data is a count or a seen-flag.
- **Retro:** three slices, three ships (~4-5 min each) plus one rebase. Editing files while `npm run ship` runs in the background is unsafe (the gate builds the working tree); only read code while it runs.

- **Cave pools are not fixtures:** after the swim check the found pool had drained, so bubble/splash checks saw `inLiquid: 0`, and landing dust looked like splash droplets. Guard: liquid e2e checks build a sealed bedrock tank (fixed surface) and clear fx particles before sampling; assert on a fact only the new effect produces (the splash ring), not on generic particles.
- **Translating the UI for safe areas would break every e2e that clicks `ui.rects`.** Guard: `UI.draw` translates the context but shifts the rects back to canvas CSS px after drawing, so hit tests and e2e coordinates never change; `?inset=` fakes a notch for the check.
- **Hold buttons cannot go through `onAction` (one-shot).** Guard: Input turns a press on a `reel` rect into a held pointer kind, read every frame like the stick.
- **Retro:** two slices, two ships (~4 min each), no rebase needed. Building the e2e fixture deterministically from the start (tank) would have saved one e2e round.

- **Drawing order is the only depth there is.** "Pilot inside a vehicle" needs three passes: vehicle, player clipped above the floor pan, then the hull rows again clipped below the cab line. Guard: e2e samples the pilot's waist pixel on the drill tank (must be hull colour) via `worldToScreen` + canvas readback in device px.
- **Cosmetic animation state keyed by object identity** (the rope twang restarts when `game.hook` is a new object) needs no sim field; prefer that over new events for render-only timers.
- **Retro:** three slices, three ships (~4 min each), no rebase. The repo dir existed on a detached HEAD without a local dev branch; `git fetch && git checkout -B dev origin/dev` fixed it. Content-growth tests (codex row count) were updated to include the new section, not loosened.

- **Rules encoded as tests need updating on purpose, not weakening:** "magma only in Plasma/Core" became "or under the Ash Dunes". Update the test to the new rule, and keep the old guarantee where it still holds (non-Ash columns).
- **Velocity-based poses need weighting:** a raw atan2 of the swim velocity pointed the swimmer head-down, because gravity sinking dominated. Weight passive motion less than input-driven motion. Vehicle slope tilt likewise had to treat walls as at most a one-tile step.

- **Gifts change stash totals that other tests pin.** The first mod chip unlocks Tinkerer, so tests/mods.test.ts saw +10 copper wire. Guard: that test now adds `awardGift(mod1)` explicitly; any test asserting an exact stash after a "first X" action must account for the award gift (or pre-mark the award done).
- **A run can stop between its code and its docs** (run 35 shipped 09debea with no PROGRESS entry). Guard: on start, `git log` since the last "Docs for run" commit and document any undocumented commits first.
- **Same-canvas drawImage works for cheap distortion** (heat shimmer): copy thin rows of the canvas onto itself with whole-art-px offsets; merge cells into runs so it is one call per row per run.
- **Retro:** three slices, three ships (~4-5 min each) plus one red gate (the gift changed a pinned stash count). Running the full `npx vitest run` before `ship` would have caught it 4 minutes earlier.

- **Anything that raises the ground must give the new cells a back wall.** The lavafall crag raised `surface[x]` and tests/walls.test.ts (everything at or below the surface has a natural wall) went red in `ship`. Guard: the crag sets `W.CAVE_ROCK` per cell; any structure that changes `world.surface` must also set walls. Ran only the touched test files first; the full suite caught it (cost one 4-minute gate).
- **Pixel-sampling e2e must avoid the HUD panels** (goal/toast column top-left, buttons top-right): the first lavafall sample read the goal panel and failed. Guard: stand the player so the sampled thing sits just left of centre, and sample its lower part.
- **A teleport far from the camera needs a camX and camY wait** before a screenshot (the pet-swim shot was empty sky). The camera eases; wait for both axes.
- **Retro:** two slices, three ships (~5-6 min each), one red gate (walls). Drafting the next slice's patch in the scratchpad while `ship` ran kept the working tree safe and saved time; keep doing it.

- **`renderer.draw()` time alone lies:** canvas calls are recorded and rastered later, so a plain frame "took" 0.2 ms. Guard: the e2e frame-time probe forces the raster with a 1 px `getImageData` after each draw and compares a scene against a plain scene in the same browser (ratio, not absolute ms).
- **Drawing a canvas onto itself forces a flush and full copy per call.** The heat shimmer did it once per row (8 calls) and cost 12 ms a frame. Guard: snapshot once into a scratch canvas per frame; the probe fails if lava costs > 1.5x plain + 2 ms.
- **The e2e camera eases after a teleport;** a before/after pixel comparison must wait ~1 s and assert both samples framed the same spot (box check in the charred-suit test).
- **Retro:** three slices, three ships (~6-7 min each), no red gate, no rebase. Profiling with a scratch script (prof.mjs: variants with methods stubbed out) pinned the cost in two runs; keep that pattern for perf work.

- **Look at the close-up before deciding what to fix.** The idea said "ruin bricks look identical"; the zoomed screenshot showed the bricks were fine and the plate back wall was the flat grid. Guard: for any art pass, crop and 2x-zoom the e2e shot (PIL, NEAREST) first and fix what dominates the area.
- **Moving the player off a boss arena despawns the boss.** The first boss frame probe teleported to the pad for a plain reference and broke the next check (trophy). Guard: probes compare against the same spot with the feature switched off (boss hidden, weather clear), never by moving away mid-fight.
- **Renderer draw counters are cumulative across the e2e run.** A count check after visiting five biomes passes for the wrong reason. Guard: reset the counter and `renderer.chunks.clear()` right before the scene you are checking.
- **`flowLiquids(world, cx, cy, tick)` takes a centre.** A test called it with two args and "passed" while flowing nothing. Guard: the cinder test flows around each crater and also asserts the cell above stays air.
- **Retro:** two slices, two ships (~6-7 min each), no red gate. The full gate and e2e need background runs (`nohup ... &` + sleep) because one tool call times out at 2 min; never edit `src` while a background build has not finished.

- **Merging toasts changes what layout checks count.** The e2e toast layout check fed "Discovered" + "Codex reward" and expected two pills; after the merge they are one. Guard: the layout check now uses two non-arrival messages, and a separate check asserts the merged pill (one pill, two follow-up lines) on desktop and mobile.
- **Screenshots of projectiles need the right moment.** The first eruption shot caught the bombs at the top of their arcs, off the top of the screen. Guard: the e2e waits until every bomb is falling and one is below the crater line before shooting; arcs were lowered (up 10-13, gravity 18) so they stay in view.
- **Retro:** three slices, two ships (~6 min each), no red gate, no rebase. Editing src while the baseline check ran meant the baseline built my change too; it was green, but start edits only after the baseline finishes (or work in the scratchpad).

- **Out-of-range neighbours differ between the test grid and the world.** World edges count as rock, the test `grid()` helper returns air, so a staircase drawn at column 0 had an "open" west side and no slope. Guard: test grids keep a solid column to the left of the shape under test.
- **A transparent cut at the surface shows the cell's own back wall** (natural walls fill everything at or below the surface), which read as a dark notch above the hill line. Guard: surface slope caps skip `drawBack`; the 11c-slopes crop is checked zoomed.
- **`game.events` is not cleared by `step()`** (the app drains it). A sim test counting events must clear it each step or it counts the same event 60 times.
- **Retro:** two slices, two ships (~7 min each), no red gate, no rebase. Starting edits only after the baseline finished and drafting the e2e while vitest ran in the background kept every gate clean.

- **Check the actual tile id before blaming the art.** The ceiling caps were drawn (counter > 0) but the cave in the shot stayed square: the Scrap layer's rock is `T.METAL`, which the slope set excluded as "built". Guard: "built" is now decided by `world.edits` (player-placed), not by tile id, and a unit test pins natural metal sloping and edited cells staying square.
- **A 2-minute tool timeout kills `npx vitest run` with `timeout 115`.** Guard: always run vitest and e2e with `nohup ... &` and poll the log; never wrap them in `timeout`.
- **Retro:** three slices, two ships (~7 min each), no red gate, no rebase. Patching from a scratchpad script while `ship` built, and applying it only after the e2e step started (e2e reads `dist/`), kept the gate clean.

- **A visual offset that stacks with another eased offset can double-dip.** The auto-step lift (drawn below, easing to 0) and the new slope sink both push the feet down right after a step-up onto a cap; adding them would dip a whole tile. Guard: the renderer uses `max(stepEase(lift), footSink)`, and `nextSink` never draws the feet below the floor under the centre (unit-tested).
- **Changing a returned shape breaks `toEqual` tests on purpose.** `logParts` gained `more`; the old test was updated to the new shape with the same values, not loosened.
- **Retro:** three slices, three ships (~7 min each), no red gate, no rebase. Drafting each next slice in the scratchpad and applying it only once the ship log showed the build finished (e2e reads dist) kept every gate clean; `sleep` over 2 min in one call times out, poll in <=110 s chunks.

- **A sim entity without `onGround` needs its own grounded test for render effects.** Enemies have no `onGround`; the slope sink uses "vy ~ 0 and feet on a whole row" instead. Guard: the e2e places a crawler on a real cap and asserts its drawn sink.
- **Private fields block test setup; build the state through the constructor.** `game.save` is private, so the lore test builds a save with the awards it needs and reads through the public `awards` getter.
- **Retro:** five slices, five ships (~6 min each), no red gate, no rebase. Drafting each slice as a scratchpad `apply.py` and applying it once the ship log reached e2e kept the pipeline full; a node e2e already running is unaffected by edits to smoke.mjs.

- **Never run CPU work (tsc, vitest) while a ship's e2e is running.** The lava frame-time probe failed (12.8 ms vs 7.1 plain) only because a unit test ran beside it; the same build passed alone. Guard: apply the next slice's patch while e2e runs, but test it only after the ship log shows EXIT.
- **`ship` refuses any modified tracked file**, including docs drafted mid-run. Guard: `git stash` docs drafts before `npm run ship`, pop after it exits.
- **Text tables have length rules** (codex notes <= 70 chars, tests/codex.test.ts). Run the codex test after touching `POI_NOTES`.
- **Retro:** three slices, two ships (~8 min each) plus one red gate from CPU contention. Landing two finished slices in one commit was fine but makes bisecting harder; commit each slice as soon as its unit tests pass.


- **Editing src/tests while a background `ship` runs corrupts that ship.** Run 46: I committed two green slices, launched `npm run ship` in the background, then started editing strata files for the next slice. vitest reads test files at run time, so ship picked up the half-written new tests and failed (2 failures) — nothing was pushed (good), but the ship was wasted. Guard: a background `ship` owns the whole tree until it prints EXIT; draft the next slice only in the scratchpad (not in `src/`/`tests/`) while it runs, and apply it after EXIT. (The older lesson said this for e2e; it holds for the whole ship.)
- **New exported helper used before its `type` alias is fine; a rect that can overflow the tile is not.** `rootThreads` pushed an offshoot at `x+1` with width 2, which reached pixel 17 on a 16-wide tile and a bounds test caught it. Guard: clamp any decal rect's `x+w <= 16` (and `y+h <= 16`) in the generator, and unit-test the bound over a few hundred tiles.
- **Retro:** three slices, two ships (one wasted by the edit-during-ship slip above, re-shipped clean), ~7 min each. The three P1.10 art/UI follow-ups (slam impact, topsoil, toast ghost) are now done; only deep-cave rim-light edge remains on that line.

- **A swap in the full order is not a move to the front of the full list.** The build bar shows only owned placeables, so moving ladder to bar slot 1 swaps it with torch somewhere mid-list; the saved full order still starts with unowned rust/metal. A unit test and an e2e check both asserted `saved[0]` and failed for the wrong reason (one ship wasted). Guard: assert on the *visible* bar (`visiblePlaceables(inv, sel, order)`) or relative order, never on raw indices of a filtered list's backing array.
- **Tests that pin `SAVE_VERSION` to a literal break on every bump** (paints.test.ts). Updating the literal with the bump is expected; the new hotbar test pins 27 the same way, so the next bump touches both.
- **Retro:** two slices, three ships (one red from the wrong-index e2e assertion above, caught before push). Starting the verification e2e while writing the next slice's code (no tsc/vitest during it) saved ~5 min.
- **"Fits the phone" is not "fits the panel".** The mobile inventory's item details (HOLD/DROP) had drawn below the panel since they were added; the screen-bounds check passed. Guard: the mobile arrange check bounds detail buttons by the panel's bottom (from the CLOSE row), not the viewport.

- **The pad banks carried non-kit items every frame.** The first bar-slot e2e filled the pack with rust/metal at the pad; they vanished into the stash between key presses and the "slot 2" check compared against a moving bar (and setting `selected` to an unowned item also inserts it into the bar). Guard: e2e that rely on the carried pack at the pad use kit items only (torch, ladder, scaffold, platform, door, wall) and select an owned item.
- **Retro:** three slices, two ships (first red from the banking slip above, caught before push). Drafting slice 3 + its e2e as scratchpad patch scripts while ship 1 ran made the fix-and-reship cheap.

- **A green gate can still fail to push (GitHub 503 / disconnect).** Run 49: `npm run ship` passed the whole gate (802 tests, all e2e) but `git push` died with "unexpected disconnect" and a 503. The work was committed locally and safe; the fix is to retry the push, not re-run the gate. Guard: on a ship failure, first check whether the failure was the gate or the push (`git log origin/dev` vs local HEAD); if the commit is sound, just re-push dev and fast-forward main when GitHub recovers, don't rebuild.
- **Retro (run 49):** two slices, two gates green; second ship blocked only by a transient GitHub 503. Rendering the bosses into a standalone probe (reskinning the held boss id) before touching the rig let me iterate art in seconds without the full e2e.

- **Telegraph art drawn before the boss is hidden by the boss.** The volley muzzle orb sits at chest height; drawn under the art it was invisible and the e2e found 0 white pixels. Guard: telegraphs split into under-art (lanes, streaks, ground cracks) and over-art (muzzle) passes, and each has a pixel e2e.
- **Pixel checks over a boss must diff against an idle sample.** The summon sprout region overlaps the green Vine Queen's legs, so an absolute green count would pass with no sprouts. Guard: sample idle and wind-up at the same spot and require a margin.
- **Retro (run 50):** three slices, two ships. Applying slice 3 on top of slice 2 and running one e2e for both (separate commits) saved a full gate (~8 min).


- **A colour-count check must not include parts that change colour with the state you are testing.** The Hollow AI "hurt glows more pink" check counted the iris, which turns red when enraged, so a hurt boss counted *fewer* pinks (3956 -> 871) although seams and cracks were drawn. Guard: sample only the annulus where the new art lives (outside the iris), and look at the screenshot before trusting a pixel count.
- **Net particle deltas are flaky; count your own particles.** The shell-debris check used `parts after - parts before`, but other particles died in the same 60 ms window (passed once with +18, failed next gate with +8). Guard: the renderer records the debris colour and a break counter (`shellDebris`, `shellBreaks`), and the e2e counts particles of that colour.
- **Retro (run 51):** three slices, one combined gate. Drafting each slice (code + unit test) in the scratchpad while the previous e2e ran, then applying after EXIT, kept CPU free for the frame probes.

- **Wall-clock-held boss attacks move the boss a load-dependent distance.** The e2e dash check holds a charge for ~330 ms of real time; on a busier run the Vine Queen dashed to the arena edge, off screen, and the next three checks (volley orb, summon, bolt trail) sampled empty pixels (0 vs 0). Guard: the dash check now saves the boss position before and restores it after. Any e2e that lets the sim run under a held state must restore position before the next pixel sample.
- **Measure short-lived UI state before a screenshot, not after.** The harvest flyer check read flyers after a screenshot that took longer than the flight under load. Guard: read first, screenshot second.
- **Retro (run 52):** two slices in one commit and one gate; one ship rejected because an overlapping run pushed docs; `git rebase origin/dev` was clean (docs only).
- **Never edit files while `npm run ship` runs:** the gate typechecks and tests the working tree, so a ship started before edits failed on half-done code (safely). Ship only from a clean, finished tree.
- **origin/dev can be ahead of origin/main** while another run is mid-ship; rebasing on main alone left the push rejected after a 10-minute gate. ship.sh now fetches both and fails fast.
- **Whole-tile liquids cannot level:** a pool with one spare row of water stood in a 1-tile step forever. Liquids now hold levels (World.fill). Tests count volume (volumeOf), not cells.
- **Bigger worlds move e2e fixtures:** fixed waits after long teleports missed (wait for the camera instead), and the e2e's own tank landed on a cinder cone (pick structures away from earlier edits).
- **Single-sample frame-time probes flip:** the same scene measured 7 to 14 ms between runs. Alternate the compared scenes three times and compare medians.
- **Retro:** worldgen was 60% noise hashing; precomputing lattices gave 1.7x with identical output (checksum before and after). Profile before deciding a feature is too expensive.
- **Read the whole failure list before fixing:** the first big-world unit run listed 5 failures and I fixed 4. The fifth (farming: a pond beside the fixture spot) only showed up again in the 10-minute ship gate. Re-run the full suite after fixing, not just the touched files.


- **A file dropped into `src/` during the baseline gate can fail that gate's later `tsc` (build runs tsc again).** I wrote a new sim module that referenced fields not added yet while `npm run check` was still in vitest; caught and moved it to the scratchpad before the build step. Guard: during any gate, new files go to the scratchpad only (the older lesson covered edits; it holds for new files too).
- **A new periodic hazard must be pinned off in existing e2e scenes.** The zap would fire on its own during the phase-2 arena pixel checks and could hop the player mid-sample. Guard: the e2e sets `zapCd = 99` when it reskins to the Hollow AI and holds `zap` explicitly (marked `hit`) for its own check.
- **Retro (run 53):** two slices, one gate, green first time. Running the slice-1 e2e alone while drafting slice 2 (pure table + test) in the scratchpad, then applying it with a ~2 s unit test, let both ship in one gate.
- **Back-to-back e2e hits race boss iframes.** "defeating the boss grants its trophy" failed once: the spark check's hit left 0.12 s of boss iframes and the kill came ~110 ms of wall time later, so the 9999 hit was ignored. Guard: the e2e clears `boss.iframes` before any hit that must land.

- 2026-11-13 run 54: a pool cell drawn after the stream that pours into it painted over the splash foam (rows draw top-down). Per-frame effects that sit on a later row's surface must be queued and drawn after the cell loop (renderer `splashes` -> `drawSplashes`). Also: the "glitter strip" in 02-digging looked like water but was the landing pad; probe tile ids (world.get around the player) before redesigning what you think a strip is.

- **An e2e that moves the player during a boss fight must restore the boss too, not only the player and camera.** Run 55: standing the player on a pad for ~1 s let the flying Hollow AI drift toward it; restoring only the player (then also the camera) still broke the next pixel check (charge lane) because the boss was in a new spot. Guard: the pad test saves and restores player, camera and boss position, then waits for the camera to settle.
- **A boss withdraws when the player is at base (`isAtBase`).** A boss made at the pad in an e2e probe vanishes on the next step. Teleport ~70 tiles from the pad first.
- **Overlapping runs took the same BACKLOG item (phone boss bar) in the same hour; one run's work was thrown away.** Guard: `git fetch && git log HEAD..origin/dev` before starting each slice (not only at the start of the run), and pick a different item if another run's commit touches it.

- **A teleport needs a camera cut.** The arrival pillar was drawn but off screen: the camera eased 90+ tiles after the recall, so the first e2e found 0 beam pixels at the pad. Guard: `beamArrive` resets the camera snap, and the e2e samples beam pixels at the player right after `isAtBase()`.
- **Check the code before logging an idea as missing.** Run 55 listed "surface strata" as the weakest graphics; strata.ts already draws bands and topsoil. Guard: grep src/render for the idea's noun before writing it into IDEAS.md.
- **Retro (run 56):** two slices, one combined gate; e2e alone (~4 min) after each slice, the full ship gate once at the end.


## 2026-11-16 run 57

- A unit test for a pure edge function had a wrong hand-computed distance (pad edge 92 is 8 tiles from 100, not 9). Guard: when a test asserts geometry, derive the expected numbers from the same constants in a comment line before writing the expectation.
- A screenshot showing a clipped toast was an animation caught mid-slide, not a layout bug. Before logging a visual bug from a single frame, check whether the element is animating (age/slide) at capture time.

## 2026-11-16 run 58

- **Loose colour classes match the scenery.** The Vine Queen lane check counted "red" as r>180, g<140, b<120; the dusk sky through a gap in the ruin wall is (216,105,81) and passes, so when the boss ended a little further from the wall (my extra e2e steps shifted timing) idle had 3700 "reds" and the translucent lane even lowered the count. Guard: the check counts chevron red only (g < 90, measured from the screenshot). Before writing a colour check, sample the real pixels of the mark and of the background in the PNG (PIL getpixel) and set thresholds between them. My first theory (time of day) was wrong: pinning `game.time` changed nothing, the sky is dusk-red there at any hour.
- **An e2e that presses jump right after another jump must wait for `onGround`.** Air jumps refill only on the ground, so my feather-charm presses landed mid-fall and fired nothing (n 0). Guard: waitForFunction(onGround) before the sequence.
- **Old tests hard-coded the current SAVE_VERSION** (`expect(s.v).toBe(28)` in hotbar and paints tests), so every save bump breaks unrelated tests. Guard: those now compare against `SAVE_VERSION`; write new fixture tests the same way.
- **`npm run build 2>&1 | grep 'index-.*js'` hid a failed build** (tsc error in a test: `g.save` is private), so the e2e ran against the old dist and a new check failed for no visible reason. Guard: after a build, confirm the new code is in dist (`grep -c <new event name> dist/assets/*.js`) or run the build unfiltered; tests must use public API (`toSave()`), not `save`.
- **Retro (run 58):** two slices, two ships. Most time went to two e2e false failures (a loose colour class, a jump pressed mid-fall) and one stale dist. Measuring the real pixels in the PNG with PIL found the colour cause in a minute; do that first next time.
- **The eruption check failed twice in the ship gate but passed in a standalone e2e (same code):** it waited for bombs to be falling, then counted bombs drawn; from a tall cone 3 of 4 arcs were still above the view (drawn 1). Guard: the wait also requires `renderer.bombsShown >= 2` (timeout 8 s). When a check flips between gate and standalone, the wait condition is missing the thing the check counts.

## 2026-11-16 run 59

- **An event fired by the setup step is gone before the assertion.** The bay test drained events after placing the garage, but the place step itself stood the player under the new roof and emitted `baycharge`, so the "once per visit" check saw 0. Guard: when a fixture helper can trigger the event under test, count events from before the helper, not after.
- **New status must override the old nag, not sit beside it.** The first bay screenshot showed "BATTERY LOW - RETURN TO THE PAD" over a charging player. Guard: the centre alert is one slot (`ui.alertLine`), the e2e asserts it reads CHARGING under a bay.
- **Stale backlog notes:** the lava 11 ms note had been fixed two runs earlier. Read the latest probe line in the baseline log (`grep "frame-time probe"`) before profiling.
- **Retro (run 59):** whole `vitest run` now takes over 2 minutes; run it in the background (or let the ship gate do it) instead of a foreground call that times out.


## 2026-11-16 run 61

- **A run without a shell can still save its work:** run 60 drafted the whole slice (code as patch text + a test) on a `wip/` branch with apply steps; this run applied it in minutes. Guard: when tools fail mid-run, push a `wip/runNN-*` branch with a `docs/wip/*.md` apply recipe; the next run checks `git branch -r | grep wip/` at start, applies, then deletes the branch.
- Small fix to the draft: its pad-distance test used `x + 0.5` on both sides (a no-op); keep geometry predicates in the plainest form so test comments match the code.
- **A run-60 comment held a rule the code did not enforce:** "just outside the carport, so jets can take off". Moving the parking spot broke the Sky Jet take-off e2e. Guard: the rule is now code (`parkOffset` by `flying`) with a unit test; when a comment explains a magic number, read it before changing the number.

## 2026-11-16 run 62

- **Editing files while a gate runs poisons it.** The baseline `npm run check` ran while I edited sources (it passed against a half-edited tree), and my first `npm run ship` failed because I added a codex test and code mid-gate: vitest loaded the new test with the old module. Guard: once `npm run ship` (or a baseline check) starts, touch only docs/ until it exits; start the next slice after. The ship script already refuses uncommitted tracked changes at start, but not changes made during the run.
- **Retro (run 62):** the whole gate is ~10 minutes; batch two small slices per ship and write docs while it runs.
- **New loot leaks into later e2e checks.** Boss kills in the e2e now roll boss trinkets (the salt is fight length in frames, so wall-time dependent); a worn null core (magnet 8, tint #ff5aff) broke the magnet tether check's "none without it" half in the second ship. Guard: the magnet check takes off every worn accessory first and restores them after. Any e2e check that depends on gear stats must start from a known loadout, not inherit one.

## 2026-11-16 run 63

- **Tests reached for `g.save` again** (private; tsc fails the build, see run 58). Guard in practice: build the fixture save first (`const s = defaultSave(); s.gear.owned.push(...); new Game(s)`) and use public getters; the NaN parked placeholder resolves beside the pad via `parkedVehicle()`.
- **Preview pixel art before the 10-minute gate.** A throwaway vitest that dumps `leafPixels` to JSON plus a PIL upscale gave a canopy preview in seconds and caught that the first lobe pass was too faint. Delete the temp test before committing (`tests/_preview*` must not be committed).
- **Check an idea against the screenshot before building it.** The carried "phone camera bias" idea was wrong once I looked at 06-mobile-play (HUD on top, dark rock below); dropped it in IDEAS instead of shipping a change nobody would feel.
- **Retro (run 63):** three slices, two ships; docs written while the gate ran. The gate is ~10 minutes, so batching small slices per ship stays the right call.

## 2026-11-16 run 65

- **A run can ship code and lose its docs:** run 64's last commit had no PROGRESS/BACKLOG entry. Guard in practice: at start compare `git log -1` against the newest PROGRESS run number; recover the entry from the commit body (this run did). Write the PROGRESS entry before the final ship, not after.
- **Setting `body.vx` from `page.evaluate` does nothing for a ridden vehicle:** the sim pulls vx back to input speed every step, so the renderer saw ~0. Guard: drive speed in e2e with `page.keyboard.down`, and report the measured max speed in the check JSON.
- **Retro (run 65):** two small slices, one ship. The PIL preview from a throwaway vitest dump (run 63 lesson) again caught the art in seconds.


## 2026-11-16 run 66

- **Debris in the dig screenshot was already gone** (02-digging is taken 1.5 s into a hold, particles live ~0.7 s). Guard: the new 02b check waits on `fx.breaks` with `polling: 'raf'` and shoots 60 ms after the break; for any short-lived effect, wait on a counter, not a fixed delay.
- **Rolled gear changes later e2e checks** (run 62 lesson again): a Bouncy/Piercing pistol would change bolt checks. Guard: the reforge check clears the prefix right after its screenshot.
- **Retro (run 66):** two slices, one ship; a partial `timeout 100 npm run e2e` run reached the new early checks in under 2 minutes, which is a fast way to iterate on checks near the top of smoke.mjs.

## 2026-11-16 run 67

- **Drafting in the scratchpad while the baseline gate runs works:** new code went to `/tmp/claude-0/s/*.ts` and was copied into `src/` after the gate exited (run 62 lesson: no `src/` edits mid-gate). This saved ~8 minutes of idle waiting.
- **New loot touches every chest/boss test:** before shipping, ran just the tests that call `chestContents`/`damageBoss` (`grep -l` into vitest, 37 s) instead of the 2+ minute full suite; all green. Guard: e2e checks that grant gear (the weapon find) remove it again and clear prefixes, per the run 62 rule.

## 2026-11-16 run 68

- **Running vitest and the e2e at the same time flakes timing checks** ("enemy kill shatters into debris" read 12 particles and 0 rings under load; 62/1 alone). Guard: run them in parallel only to find real failures fast, then re-run any timing-check failure alone before chasing it.
- **`timeout N npm run e2e | grep` prints nothing when killed** (grep's buffer dies with the pipe). Write to a file, then grep the file.
- **Retro (run 68):** drafting the new modules + tests in the scratchpad during the baseline gate again saved the wait; two slices, one ship.

## 2026-11-16 run 69

- **Deleting a remote branch is refused in scheduled runs** (permission classifier). Guard: the run-63 "delete the wip branch after applying" step is replaced by: note in PROGRESS that it is applied (`git branch -r --contains` + grep the feature) and leave it.
- **`equipGear` toggles** a worn piece off; e2e that "re-equips" to restore can take it off instead. Read `g.loadout` first and restore by toggling back only what changed.
- **Retro (run 69):** two visual slices verified with a 150 s partial e2e (early check) and one full e2e before the single ship; zoomed PIL crops of the screenshot made the art judgement quick.
- **"debris is in the air right after a break" flaked once in a full e2e** (caught false, live 0) and passed on the re-run; per the run-68 rule, re-run a timing failure alone before chasing it. If it flakes again, widen its wait window.

## 2026-11-16 run 70

- **A carried idea was already done:** run 69's IDEAS asked for melee hit-stop, which has existed for many runs (`HITSTOP`). Guard: `grep` for the mechanic before carrying or building an idea; noted in IDEAS.
- **Hard-coded content counts in checks break when content grows** (share test "Bosses 0/5", e2e "Trinkets n/6"). Guard: the e2e codex check now reads `tk.total` and asserts it equals the boss count; new count-bearing checks should derive from the table (`BOSS_IDS.length`), not a literal.
- **Retro (run 70):** new modules drafted in the scratchpad during the baseline gate (run 67 lesson) again saved ~8 minutes; e2e is built from `dist`, so `src/` edits are safe once the gate has passed its build step.
- **A UI colour change broke an art probe:** the Hollow AI ring count included the (now pink) boss bar once a flying boss hovered up into it. Guard: the probe skips pixels under `ui.bossRect`, and the Warden check puts the held boss back where it stood. Pixel probes near the top of the screen should exclude HUD rects.

## 2026-11-17 run 74

- **"debris is in the air right after a break" flaked a second time in the gate** (caught false, live 0; passed on rerun). Guard: the wait window for the next break is now 10 s (was 4 s), so slow CI/CPU load can't fail it.
- **Root cause of the debris flake:** e2e computed the next tile's screen position before the player fell into the hole, so the camera had moved and the mouse aimed at air. Guard: re-aim after the player settles (feet tile + 1). A flaky check is a stale-coordinate bug until proven otherwise.

## 2026-11-17 run 75

- The full gate takes ~9 min but a foreground Bash call dies at 2 min. Start `npm run check`/`npm run ship` with `&` and poll the log with short sleeps (each under 2 min).

## 2026-11-17 run 76

- UI-only state (seen flags) goes in a side localStorage key, not `SaveData`, to avoid a save bump; parse functions return null on corrupt data and the caller falls back to a safe default.

## 2026-11-18 run 79

- **Editing `src/` or `tests/` while `npm run check` runs makes vitest fail mid-edit** (a half-written test failed once, passed alone). Guard: draft in the scratchpad during the gate and copy into the repo only after the gate finishes (or just rerun the failing test alone before chasing it).
- `origin/dev` can be stale versus `origin/main`; start from `git checkout -B dev origin/main`.

## 2026-11-18 run 81
- `npx vitest run` takes ~3 min: always start it with `&` and poll; a foreground call dies at 2 min (same as the gate).

## 2026-11-20 run 83

- **The npm registry was unreachable in this session** (ENOTFOUND on registry.npmjs.org), so `npm ci`, `npm run check` and `npm run ship` could not run. Workaround used (outside the repo, nothing committed): node_modules symlinks to preinstalled TypeScript and playwright-core, a ~90-line vitest-compatible shim (describe/it/expect with the matchers the suite uses) run through tsx, and an esbuild bundle in place of `vite build`. All 1014 baseline tests and 291 e2e checks passed under it. Guard: a run that cannot reach the registry commits locally and does NOT push; the owner (or the next normal run) runs the real `npm run check` before shipping.
- **A tag on `fx.addParticles` counts as a block break** (`fx.breaks`, `lastBreak`): passing one for non-break particles (dig chips) made the debris e2e catch the wrong event. Guard: only `break` events pass a tag; a unit test pins it.
- **Decaying values (screen trauma) read after a wait flake**: main adds and decays trauma in the same frame, and a slow headless frame (dt capped at 0.1 s) zeroes a 0.15 trauma before any sample. Guard: the hit-feel e2e wraps `fx.addShake` to record what a hit adds; measure the input, not a decayed output.
- **New live toasts can leak into layout checks**: the enemy-teaching toast fired during the toast-merge e2e (a wild Drone wisp met the player) and made 2 pills. Guard: toast layout checks clear enemies and hold spawns (`spawnCd`) before injecting their own toasts.
- **Retro (run 83):** drafting the next slice in a scratch folder while the ~10 min gate ran (run 67/79 lesson) kept the pipeline full; committing once unit tests and build are green and the e2e is still going, then fixing forward, saved several waits without ever pushing red.
- Run 83: a new placeable tile touches ~10 places (tiles T/TILES/ITEMS/PLACEABLE, recipes, base BASE_KEEP, autotile BLOCKS, sprites LOOK + colour, breakfx, tiletip, icons). The icons test enforces 12-wide rows; generate rows in code, do not hand-type them.
- Run 83: an e2e that depends on a random spawn (trySpawnWild) flaked once ("spawned:false"). Retry the spawn in a loop (up to 40) and put time, depth and flags in the failure detail so the next failure explains itself.

- 2026-11-23: the checked-out clone was a detached HEAD on main with no `dev` branch, and PROGRESS lagged main. Guard: start with `git fetch origin && git checkout -B dev origin/main` when `git checkout dev` fails.
- 2026-11-23 run 87: editing src/ while the baseline gate ran was harmless this time because the edits were small and the gate had passed unit tests; still prefer scratch drafts.

- 2026-11-24 run 91: `tests/base.test.ts` has a timing assertion (<2 s) that failed at 2.01 s when two checks ran at once. Do not run a second `npm run check` while another runs; rerun the file alone to confirm a timing flake.

- 2026-11-25 run 93: adding a key bind changes the CONTROLS row count asserted in e2e/smoke.mjs. Guard: grep `rowsK.n ===` when adding to `BINDS`.

- 2026-11-25 run 95: a new item id can clash with an existing recipe id (`plate` was already a recipe); check `grep "id: 'x'" src/sim/recipes.ts` before naming. Every new item also needs an icon in `src/render/icons.ts` (icons test catches it).

## 2026-11-26 run 98
- A ride or other scripted movement can pass every sim and e2e check and still look wrong: the first zipline drew the cable through the rider's legs. Guard: take a mid-action screenshot in e2e (02g) and look at it before shipping.
- A traversal that ends in a vertical shaft needs a hold at the far end, or the player drops straight back down; the unit test uses a floorless shaft top to pin this.

## 2026-11-26 run 99
- A new movement force can pass its own tests yet flicker at a boundary: the first buoyancy bounced a body in a two-deep pool in and out of the water (only the e2e real cave caught it). Guard: `breath.test.ts` holds a floating body for 240 frames and checks it never leaves the water, plus a two-deep pool case.
- `vitest` swallows `console.log`; debug traces need `process.stdout.write` with `--disableConsoleIntercept`.

## 2026-11-26 run 100
- Kit items could enter the stash (award gifts, death) but nothing could take them out; unit tests asserted "gift is in the stash" and so protected the bug. Guard: `kit.ts` plus `quests.test.ts` (a save with stranded medkits gets them back). When adding a new way into an inventory, test the way out too.
- Adding buttons to a workshop row looked fine on desktop and overlapped on a 390 px phone while the "inside the screen" check passed. Guard: look at the 09* phone shots after any workshop row change; a narrow layout (`pw < u * 30`) exists.
- A hard-coded `SAVE_VERSION` assertion came back (haptics test), against the run 58 rule. Compare with `SAVE_VERSION`.
- The flooded-cave swim check failed once in a full e2e (inLiquid 0 after a blind 500 ms wait; a floating body sits on the waterline). It now waits for an in-water frame.

## 2026-11-26 run 101
- A new sim pass that scans the flow window pushed `balance.test.ts` over its 30 s limit (it sits at 25-28 s). Guard: run `npx vitest run tests/balance.test.ts` alone after any per-tick sim change, before the 14 min gate; make the code faster, never raise the limit.
- A helpful shortcut (talking to a ready robot jumped to QUESTS) hid trade and research; existing e2e checks caught it. New hints must add to an interaction, not replace it.
- The swim e2e flaked because the first "2-deep water cell" in a world is often a draining stream. Guard: the fixture now needs a basin that holds water.
- Controller: replacing "previous buttons" before computing edges meant no press ever fired, and unit tests of the pure mapping could not see it. Guard: the e2e drives a faked `navigator.getGamepads` through the real polling path.
- A bulk `sed` rename in `e2e/smoke.mjs` hit an older identical line too. Scope new e2e blocks in `{ }` from the start and restore any UI state they change.
- Never start a second background e2e while one is running into the same log (`pgrep -af smoke.mjs` first); mixed output looked like a failure. Chain `S=...` assignments before `&&` chains that use them: a skipped assignment left an empty `$S` and wrote a stray `/ship.log` at the filesystem root. Use full paths for logs.

## 2026-11-26 run 102
- An e2e that depends on "what is still missing" inherits whatever earlier checks banked: the glint check saw no tracked ore because the stash already held it. Guard: the fixture empties the wanted items and restores them.
- A browser state check against one spec value ("suspended") missed iOS's non-standard "interrupted". Guard: test for the good state (`needsResume`, tested).
- Screenshots catch UI overlap that checks miss: the new glint shot showed a block tooltip drawn over the hotbar. Read every new shot, including its edges.

## 2026-11-27 run 103
- `npm run ship` failed at once with "not on dev": the clone was a detached HEAD again (predicted 2026-11-23), and a `checkout -b dev origin/dev 2>/dev/null` before the first fetch had failed silently. Guard: `ship.sh` now adopts a detached HEAD as dev when no dev commits can be lost. Never hide a checkout's stderr; read `git status` after step 1.
- A background ship that fails in one second looks like a long gate. Check the log about 20 s after starting it.
- `cat > file` with no input hangs a shell call until the timeout. Run vitest's whole suite (about 4.5 min) with a 600 s limit or in the background.

## 2026-11-27 run 104
- The pad base is a safe zone that deletes wild enemies each step, so a sim test that puts an enemy beside a new `Game()` loses it silently. Move the player far from `world.padX` first (see `aimshot.test.ts`).
- The sim entry point is `game.step(dt, controls)`.
- Writing the controller aim test showed an old bug: with the aim stick at rest the pistol aimed at the tile by your feet and shot into the floor. Controller checks must look at what a shot does, not only the aim tile.
- A new enemy kind needs: `ENEMIES`, `TEACH`, codex note, `ENEMY_LOOKS` plus sprite frames, the gallery row, spawn rule, sound and haptic, and the expected list in `biome_enemies.test.ts`. The type checker catches only the Record tables.
- Run e2e on its own (about 5 min) after each slice, so the 10 min `ship` gate only confirms.


## 2026-11-30 run 108
- An e2e that read `carried.torch === 2` after crafting failed or passed by timing: a depth award (earned by an earlier check that teleports to 52 m) delivers 6 torches on a later frame. Guard: the check counts the change inside the same synchronous `evaluate`. Count what the action did, not the total.
- `npm run build | tail` hides a failed typecheck, and an e2e chained after it tests the old `dist`. Run `npm run build >/dev/null; echo $?` before e2e.
- A "dumb player" sim found a real onboarding hole that the older balance bot (which seeks ore) could not: test first-session promises with the least skilled player.
- Sprite rows over 16 px are easy to type; `biomesprites.test.ts` now checks width, palette letters and eyes for the new sprites. To review art, render the row strings large (the gallery's rows overlap).

## 2026-11-30 run 106
- A `git worktree` in the scratchpad (with `node_modules` symlinked) let the next slice be written and unit-tested while `npm run ship` gated; export it with `git diff --cached --binary` and `git apply --index` after the push. Do not run its e2e while the gate runs (shared CPU, timing tests).
- A fresh clone again had no local `dev` (detached HEAD). `git fetch origin && git checkout -B dev origin/dev` works.
- A full liquid cell resting on a full cell is not "falling": an e2e that wants falling lava needs a gap under each packet.

## 2026-11-27 run 105
- The balance bot crept over 30 s as the sim grew (run 101 predicted it). Profile with `npx vitest run tests/balance.test.ts --pool=forks --execArgv=--cpu-prof --execArgv=--cpu-prof-dir=DIR` and fix the hot spots; guard: `simperf.test.ts` pins the shortcuts' behaviour. World generation is about half its time.
- `world.version` changes on every drip, so anything cached on it is recomputed constantly. Cache on a narrower counter (see `roomVersion`).
- I edited files while a background `npm run ship` was gating, so the gate would have tested code other than the commit being pushed; I stopped it and restarted. Guard: `ship.sh` now refuses to push if tracked files changed or HEAD moved during the gate.
- Adding a third value to a stepper broke an e2e that relied on the old clamp (`d: 1` at the top was a no-op). In e2e, set a pref to a value with a loop, not one step.

## 2026-11-30 run 107
- Baseline e2e was red on a pixel sample: an ember spit crossed the cone's magma bead at some animation phases, so it passed or failed by timing (CI showed one pass and one fail). Guard: telegraphs are drawn last, above their own particles. When a pixel check flakes, ask what else draws on that pixel.
- The Hollow shell check counted debris still alive after a wait (11 of 14 on a slow frame). Guard: it now records the `fx.burst` call itself (the 2026-11-20 "measure the input" rule).
- Spawn code scales `hp` by layer and weather, but the health bar, lurker wake and mimic wake compared against the base `ENEMIES` hp. Guard: every spawn path sets `maxHp`; `elite.test.ts` checks spawns have `maxHp === hp`. A new spawn path must set it too.
- Hit-stop freezes the whole sim, so a test that kills something and steps 2 frames sees nothing happen; step 0.3 s.

## 2026-11-30 run 109
- Hand-typed sprite rows ran 17 px wide three times. The width test caught it but names no row; render the frames large with a small PIL script and print any row over 16 before running e2e.
- The gallery's enemy row is full: new kinds added to it drew off-canvas or under a boss. Give new art its own spot and crop the gallery to check it.
- A new helper repeated a name that already existed (`wrapText` in `toastfx.ts`). Grep for the export before writing a text or layout helper.
- A non-blocking overlay must not take whole-card input: only the story card's close box is a hit rect, so aiming and the touch stick still work over it.


## 2026-12-01 run 110
- The centred raid text had covered the HP bars and buttons on a 360 px phone ever since raids shipped; only desktop had a raid screenshot. Guard: the raid plate now uses `bossBarSlot` and a 360x640 e2e check. Any new top-centre HUD element must use that slot and get a small-phone check.
- A new constant `CHARGE` clashed with `charges.ts` in `game.ts` (now `RAM`). Grep exports before naming a tuning table.
- Drafting the next slice in a `git worktree` during a ship worked again (run 106); drafting new modules in the scratchpad during the baseline gate saved the wait.

## 2026-12-01 run 111
- A flying enemy joins the night surface fliers automatically (`spawnableKinds(..., flyingOnly)` ignores depth). A cave-only flier needs `deepOnly`; `siphon.test.ts` pins it.
- `$TMPDIR` here is `/tmp`, not the scratchpad; a log written to one path and tailed at another looks like a ship that never started. Use one literal log path.
- The worktree flow works end to end for several slices: after a ship, `git reset --hard <main HEAD>` in the worktree, write the slice, `git add -A -- . ':!node_modules'`, `git diff --cached --binary > patch`, `git apply --index` in the repo, then run e2e there. Gate and drafting never touch the same files.
- Lesson lines in `TEACH` are capped at 80 characters (`teach.test.ts`).


## 2026-12-01 run 112
- A heredoc-less `cat > /dev/null` in a command chain waits on stdin and hung the call; the steps after it silently never ran (the e2e check was missing from a shipped commit). After a timed-out command, `grep` for every edit it was meant to make.
- `a && b && (long) &` backgrounds the WHOLE chain, so the next command raced the patch and commit. Run the quick steps in the foreground; background only the gate, on its own line.
- I read only the tail of a vitest run with 3 failures, fixed 2 and shipped into the third (a 17 px sprite row, again). Read the `×` lines and the `Tests N failed` count: `... | grep -E "Tests +[0-9]|×"`.
- The full gate now takes about 10 minutes, past the Bash limit: always start `npm run check` / `ship` in the background with a log and `EXIT $?` line.
- In `drawFoeSigns`, count with the local `signs++`; `this.foeSigns` is overwritten at the end of the pass.

## 2026-12-01 Pages go-live
- Re-running the old failed Deploy Pages job failed again ("No artifacts named github-pages"); a fresh `workflow_dispatch` of `pages.yml` on main worked.

## 2026-12-01 run 113
- The sprite gallery is 1100 px wide; run 112's snatcher (and my first heap spot) were drawn at x=1130 and never seen, although run 109 had already noted the full row. Guard: `GALLERY_SPOTS` + `tests/gallery.test.ts`. Place new gallery art only through that table.
- A timing assert on an average also times the CI runner's noise; take the best of N for "this stays fast" checks.
- Tile data can be right while the picture is wrong (frost pines): dump the tiles as ASCII before changing worldgen; the fix was render only.


## 2026-12-01 run 114
- Search results often return titles only; read one page with WebFetch if a finding is needed, and say so when none was read.
- Check for a missing event case before assuming a sound exists: `enemykill` had no audio case at all.

## 2026-12-02 (run 115)
A fresh clone's local `main` was stale (older than `origin/main`), so a slice built on it conflicted at ship time. Guard: at the start of a run use `git checkout -B dev origin/main` (after `git fetch`), never plain `git checkout main`.

## 2026-12-02 run 116
- A defence test that ignores power fails at night: turrets draw from the grid, so a test base needs batteries charged by day first. Guard: the 'auto-defence' test in `raids.test.ts` builds that setup.
- Research searches return titles only; do not count them as findings. Use extended mode or skip.

## Run 117
- `npm run check` takes about 9 min in this container and a foreground Bash call dies at 2 min. Run it with nohup in the background and poll the log; ship likewise (`nohup npm run ship > /tmp/ship.log &`).

## Run 119
- Start with `git fetch && git checkout -B dev origin/dev` (local dev was missing again).

## Run 121
- Local dev was missing again: `git fetch && git checkout -B dev origin/dev` works from a detached HEAD.

## 2026-12-03 run 122
- Running a background `npm run check` and `npm run ship` at the same time makes the e2e fight over the same port and output (debris and zap checks failed in both). Guard: run only one gate at a time; never start a baseline check and a ship together.

## Run 123: editing during a background gate
Edited source while `npm run check` ran in the background; the gate tested half-edited files and failed. Guard: wait for the gate to finish (or work in a separate worktree) before editing.

## 2026-12-07 run 128
- Draft in a worktree (`git worktree add ../tb-wt -b wt`, symlink node_modules) while the baseline gate runs: two slices were written and unit-tested in that time without touching the gated files.
- `Game.save` is private: renderer and tests need a getter (`game.wardens`), and `tsc` catches it only on the whole project, so run it before e2e.
- An e2e screenshot of something on the pad must first stand the player on the pad, or the HUD cards cover it.


## 2026-12-07 run 129
- Adding one enemy kind shifts every later random spawn, so e2e scans that pick "the first matching spot" can land elsewhere. The swim check picked a capped one-tile slot and 27 later checks fell with it. Guard: the pool scan now requires open space above; any new scan must state every property its check relies on.
- To bisect a late e2e failure fast, write a temporary copy of smoke.mjs cut off after the failing check (keep the final catch/finally).

## 2026-12-08 run 130
- Hand-typed sprite rows went over 16 wide again, three edits in a row. Guard: the sprite test now lists every offending row by name, so one run shows them all.
- A new enemy kind needs: `EnemyKind`, `ENEMIES`, codex note, teach line, `EnemySpriteKind`, `ENEMY_FRAMES`, `ENEMY_LOOKS`, `GALLERY_SPOTS`, audio cases, an e2e shot. Support foes also need a glow drawn over the darkness, or the thing to kill is the hardest to see.

## 2026-12-08 run 131
- Running vitest or tsc in the worktree while the e2e gate runs failed the frame-time check (2 cores). While a gate runs, write code only; run tests after it.
- Read the clock (`date`) before deciding a background gate is stuck; polling messages feel longer than they are.
- A taller bottom-edge HUD element collides with the hotbar, which sits only 2.2u above the edge. Guard: the speech e2e check asserts the plate ends above `ui.barBox`.

## 2026-12-08 run 132
- `Enemy` is one flat bag of per-kind fields: a new field name can collide (`dashT` was the snatcher's). Grep `enemies.ts` for the name first; `tsc` catches it, vitest does not.
- A sim module is quick to draft in a worktree during a gate, but run `tsc` and the whole vitest suite after applying it, before starting ship.

## 2026-12-08 run 133
- The gallery table had two creatures on one spot (skitter on bolt) and the screenshot looked plausible. Guard: `gallery.test.ts` now rejects shared spots.
- For an art check before shipping, cut `smoke.mjs` to its server header plus the one new block and run that against a worktree build: seconds instead of a 10-minute gate.
- `npm run ship` takes about 11 minutes here; one `sleep 560` then a short second wait avoids a pile of polls.


## 2026-12-08 run 134
- The power line was drawn at a fixed y and printed over the upgrade hint added later. Guard: every status line stacks on `hudLow` and records its baseline in `ui.statusLines`; an e2e check rejects rows closer than 10 px. A new HUD text line must do the same.
- A new gallery spot hid behind the hand-placed final boss. Guard: `gallery.test.ts` rejects bottom-row spots in the boss band.
- A quick art probe works: server header of `smoke.mjs` plus one scene block, run from `e2e/`, then delete it. Seconds instead of a gate.

## 2026-12-09 run 135
- A new e2e check with a 1 s wait was placed while the test still held the mouse to dig, so the first goal finished early and two later checks failed (it passed once by timing luck). Guard: add new steps after `mouse.up()`, never inside another check's held-input window.

## 2026-12-09 run 136
- The baseline gate plus a ship is about 22 minutes here, so one run realistically carries one small slice plus docs. Plan a big item (a new biome) as its own run, not as an add-on to polish.
- A search that returns only a result list is not research; read at least one page or say so in RESEARCH.md.

## 2026-12-09 run 137
- Boss art checks failed in the gate because a test probe called `renderer.draw` with a different time base (`performance.now()`), which froze the rate-limited flash on. Guard: `FlashGate` resets when time goes backwards, with a test. Any time-gated render state must tolerate a clock that jumps.
- A probe script in `e2e/` against the built `dist` reproduces a render question in seconds; delete it after.

## 2026-12-09 run 139
- `npm run check` and `npm run ship` test the working tree, not the commit: two gates went red because I edited a test file while vitest was loading it. Guard: during a gate, write new code only in the scratchpad (or a worktree) and copy it in after the gate ends.
- An e2e light probe right after teleporting reads the old camera region; wait ~700 ms for the camera to settle before reading `renderer.light`.

## 2026-12-10 run 140
- The repo clone started on a detached HEAD with no local `dev`; `git checkout dev` failed. Use `git fetch origin && git checkout -B dev origin/dev`.
- Drafting the new module, test and render file in the scratchpad during the baseline gate, then copying in, kept the gate clean and saved most of a gate's wait.
- Full vitest alone takes about 6.5 minutes here: run only the touched test files while iterating, and leave the full run to `npm run ship`.

## 2026-12-10 run 141
- A unit test hall near real world-gen content picked up wild spore caps and gave nonsense numbers (rock hop "higher" than cap hop). Guard: test halls that measure a tile mechanic clear that tile type from the surrounding area first (`capling.test.ts` hall).
- Building the whole slice in a `git worktree` (with node_modules symlinked) while the baseline gate ran in the main tree worked well: no gate pollution, and a probe e2e ran against the worktree build.
- I recoloured the capling's cap spots with the `e` letter after running its tests; `e` is reserved for the eye (`eyeOffset` finds the first `e`), so the ship gate went red. Guard: after any sprite edit, rerun `biomesprites`, `gallery` and the kind's own test before committing; glow details that are not the eye use `b`.
- The capling's gallery spot passed the spot tests but sat on the wildlife row, which is drawn as a line, not as spots. Guard: `gallery.test.ts` rejects spots on that row; always look at `10-gallery.png` after adding a spot.

## 2026-12-10 run 142
- My new e2e block reused the name `garden`, already declared earlier in `smoke.mjs`; the whole e2e died at load and cost a build-and-run cycle. Guard: `node --check e2e/smoke.mjs` before every e2e run after editing it, and give new blocks a distinct prefix.
- The new garden check assumed the previous check's "home" spot was outside any garden; it was inside one, so the walk-in was not an entry. Guard: checks that test an entry transition first move the player to the pad and wait for the state to settle.
- The worktree's `node_modules` symlink was committed by `git add -A` (`.gitignore` had `node_modules/`, which only matches a directory, not a symlink) and the fast-forward replaced the main tree's real `node_modules` with a symlink loop; tsc then exited 216 with no message. Guard: `.gitignore` now says `node_modules` (no slash); in a worktree, stage files by path, never `git add -A`.

## 2026-12-10 run 143
- A sea placed by noise did not guarantee the mechanic it advertises (vault roofs had iron, not sand, over them). Guard: when a structure exists to show a mechanic, place the tiles that make it work explicitly and pin them in a test (`dunes.test.ts` checks every roof column is sand).
- An ASCII dump test (temporary file in `tests/`, deleted after) showed the world gen result in seconds; faster than guessing from ratios.

## 2026-12-10 run 144
- Adding a tile id touches about ten tables (tiles, falling, autotile BLOCKS and SLOPED, terrain NATURAL, breakfx, sprites LOOK and minimap, tiletip, and any e2e that checks a raw id). Copy the latest similar tile (`grep -rn GRAVEL`) as the checklist, and grep `e2e/smoke.mjs` for the old numeric id (the dune check used `=== 16`).
- Worktree plus research during the 22-minute baseline gate again kept the gate clean; ship from the main tree after a fast-forward.

## 2026-12-11 run 145
- `git add -p` with scripted answers staged the wrong hunk of `smoke.mjs` (hunks are in file order, not the order I wrote them). Guard: after any `add -p`, check `git diff --cached <file>` before committing; prefer separate commits per slice by writing the e2e change only when its slice is ready.
- A 40-line probe script in `e2e/` (own server, two screenshots, crop with PIL) judged a subtle render change in under a minute, without the 12-minute full e2e. Reuse the pattern, delete it after.
- A first-pass contact shadow centred on the surface line lost half its area against the dark backdrop; zoomed crops caught it. Centre ground decals slightly below the surface line.

## 2026-12-14 run 146
- The gate is longer than the 10-minute command limit: a foreground `npm run check` is killed and looks like an e2e failure ("page has been closed"). Guard: start gates with `nohup bash -c "... ; echo EXIT \$? >> log" &` and poll for `EXIT`.
- `node --check e2e/smoke.mjs && npm run build && node probe` skipped the build when the check failed, so the next probe ran a stale `dist` and looked like a sim bug. Guard: after fixing the syntax, rebuild explicitly before trusting a probe.
- `g.hitStop = 9` freezes the whole sim, which makes a screenshot of a 0.5 s pose exact (used for 20i-20k). Reset it to 0 after.

- A blanket `sed s/const pour = .../` on `smoke.mjs` also renamed an older lava check's variable; `node --check` passed and only the full gate caught it, costing a ship cycle. Guard: rename with the Edit tool (unique match), and after any scripted edit of `smoke.mjs` read `git diff` for hunks outside your own block.

## 2026-12-14 run 147
- A non-solid tile that is not air (a chest, a torch) is a wall to liquids (`open()` in `liquids.ts`): a chest one cell in from the wall trapped a full cell of water behind it. Guard: chests in pools stand against the walls, and `drowned.test.ts` runs the drain and checks every hall cell ends below swim depth.
- Flow tests on a generated world count other liquids in the default 48x32 window. Pass a narrow `rx, ry` to `flowLiquids` in set-piece tests.
- Vitest hides `console.log` from passing tests here; use `process.stdout.write` with `--disableConsoleIntercept` for quick probes.
- A new structure kind broke `cinder.test.ts`, which compares footprints by column against every surface kind; touched test files alone did not show it and it cost a ship cycle. Guard: after adding a `StructureKind`, run the full `npm test` before `npm run ship`.

## 2026-12-14 run 148
- `a && b && (nohup ...) &` backgrounded the whole chain again and hid its output (an earlier lesson already said so). Start background gates on their own line.
- A foreground `npm run check` was killed twice at the 10-minute tool limit before this lesson was read. Read docs/LESSONS.md before running the baseline.

## 2026-12-14 run 149
- The baseline `npm run check` takes over 10 minutes here (unit tests alone 5). Run it and `npm run ship` with `setsid nohup ... &` on their own line and poll the log.
- A test used a tile name that does not exist (`T.STONE`); `world.set(..., undefined)` failed silently. Run `npm run typecheck` before vitest on new tests.
- A new enemy kind needs a `GALLERY_SPOTS` entry inside 1100x1040 (tests/gallery.test.ts).

- 2026-12-15 (run 150): `npm ci && npm run check` in one foreground call was killed at the 10-minute tool limit (unit tests ~7 min, then build and e2e). Guard: run check and ship in the background with output to a log file ending in `EXIT n`, and do not edit `src` while the gate runs.

- 2026-12-15 (run 152): a new placeable tile is invisible underground unless it has a light source in `renderer.ts` (`TileDef.glow` does not light it); check a screenshot of it in the dark. Do not edit tests while a baseline `npm run check` is still running: it picks up half-made edits and reads as a red baseline.

- 2026-12-16: a new `StructureKind` also touches the codex count and uniqueness tests (`explore.test.ts`), the 70-character note limit (`codex.test.ts`) and the cone overlap test (`cinder.test.ts`). Before the ~10 minute ship, run `npx vitest run tests/explore tests/codex tests/cinder` (about 20 s) after adding one.

- 2026-12-16 (run 154): started the baseline gate in the background and then edited `src` under it, against the run 152 lesson, so it had to be stopped. Start editing only after the baseline has finished, or do not start one and let `npm run ship` be the gate when `main` was shipped green by the previous run.

## 2026-12-17 run 157
- A test imported `FIXED_DT` from the wrong module, got `undefined`, and `game.step` silently did nothing. Guard: import step constants from `sim/game`, and run `npm run typecheck` before debugging a test that "does nothing".
- Editing while the baseline gate ran in the background made the baseline meaningless (it tested half-edited files). Finish the baseline first, or skip it when main was just shipped and run the gate once via `ship`.
- (run 158) The full gate is longer than the 10-minute tool limit: start `npm run ship` (and the baseline check) with `nohup ... &` and poll the log. A new `GameEvent` name can collide with an existing one (`catch` is fishing's); run `tsc` right after adding one. Bolts fly at chest height and skim low foes: give a new projectile its own hit size and test it on a crawler.

- 2026-12-20: new accessories must have desc starting "Accessory" (tests/accessories.test.ts). Run `npx vitest run` fully before `npm run ship` (cheap) so a 10-min gate is not wasted.

- 2026-12-25: renderer recomputed chew time without the battery charge, so the HP bar disagreed with the sim. Guard: both now call `chargeFrac`+`chewTime`; derive display values from the same helper as the sim.

- **Lava frame-time probe is flaky on a loaded box** (run 181: failed twice at 14 vs 8 ms with no code near it, passed the third time at 13.3 vs 10.5). Guard: if only that probe fails and nothing touched lava/renderer draw cost, rerun ship once or twice before profiling; do not weaken it.

- Run 184: local `main`/detached HEAD was behind origin; edits silently missed files. Guard: start with `git fetch && git checkout -B dev origin/main`.

- Run 187: started `npm run ship` before committing; it exits at once on a dirty tree. Guard: `git commit` first, then ship.

- Run 197: reused tile name `GATE` that already existed; typecheck caught it but a blanket sed rewrote the old usages too. Guard: grep the name before adding a tile, and review `git diff` removals after any sed.

- 2026-12-31: a fresh clone failed `npm run check` with TS2688 (missing node/vite types) because `npm ci` had not run. Guard: runbook step 3 already says `npm ci` first; always do it before the gate.
