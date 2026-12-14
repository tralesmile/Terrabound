# Research log (what players love and complain about; keep short, newest first)

Rules: one dated entry per run, 3-6 lines, paraphrased (no long quotes), with the source URL. Merge or drop entries that were acted on or are weak. Anything worth building goes to `docs/BACKLOG.md` section P12-H (or straight into P12-A..G) and a one-line note in `docs/IDEAS.md`. Every idea must pass the Core idea guard in `CLAUDE.md`.


## 2026-12-08 run 132 (topic 4: retention and onboarding)

- CrazyGames launch metrics: play of 1+ minute counts as conversion, strong games reach 10+ minute plays and 10-15% day-1 return; players should always know what to do next. https://docs.crazygames.com/resources/basic-launch-metrics/
- Poki onboarding: skip menus for new players, teach visually, reveal buttons gradually, support portrait. https://developers.poki.com/guide/easy-access
- Kept: next-upgrade bar (shipped), two onboarding items in P12-H. Skipped: daily login bonuses (punishing-streak risk).

## 2026-12-08 run 131 (topic 3: reviews and complaints)

- Dome Keeper review summary: top complaints are repetition, thin content and weak progression. https://vaporlens.app/app/1637320/dome_keeper.md
- Necesse review summary: uneven boss fights, thin story and progression, weak melee, controller and UI issues. https://vaporlens.app/app/1169040/necesse
- Taken: hunting pairs (variety from kinds we already have). Queued in P12-H: blade audit, progress on the dive report.

## 2026-12-01 run 112 (topic 0: game feel)
- Tier hit feedback: ordinary hits stay light, strong hits get a clearly longer stop (about 0.05-0.08 s) so the difference reads; keep heavy shake for finishers, not every combo hit.
- Small random pitch on repeated sounds helps; trauma-squared shake (already ours) is the common camera pattern.
- Used: the opening hit is the one strong tier (0.08 s, once per daze). Sources: https://uhiyama-lab.com/en/notes/unity/unity-game-feel-hit-feedback/ , https://forum.godotengine.org/t/game-feel-checklist-for-godot-4-hit-stop-trauma-shake-coyote-time-and-more/145340

## 2026-11-30 (run 108, topic 4: retention, onboarding, ethical monetization)

- Apple's games onboarding guidance: teach one step at a time, let the player act early, keep launch free of menus and asks, show purchases only after normal play. Source: https://developer.apple.com/app-store/onboarding-for-games/
- CrazyGames: new players must reach gameplay at once or within one click; same physics at any refresh rate; readable at small iframe sizes; no custom fullscreen button; PEGI 12. Source: https://docs.crazygames.com/requirements/gameplay/
- EU Digital Fairness Act proposal (Nov 2026, not law yet): features that push regular use (such as login rewards) must be switchable off; false scarcity banned; paid currency must show real prices; loot boxes and pay-to-progress banned for minors. Sources: https://www.lewissilkin.com/insights/2026/11/12/come-on-now-play-fair-what-the-digital-fairness-act-means-for-video-games-102o9e6 and https://massivelyop.com/2026/11/11/eu-digital-fairness-act-proposes-major-regulation-on-gaming-lockboxes-subscriptions-and-dark-patterns/
- Filter: all fit. Shipped a guaranteed first upgrade after the first dive and a goal card that names it. Streaks are dropped from the daily contract item.

## 2026-11-30 (run 106, topic 2: enemy and boss design)

- Mimic design (opinion feature, 2016): fair only if a player who pays attention can spot it; give hints before the reveal and use it sparingly. Source: https://www.avclub.com/the-four-habits-of-highly-effective-mimics-1798247722
- Readable combat: one cue should always mean the same outcome, damage should match how dangerous it looks, and patterns should be learned before they are combined. Source: https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs
- Boss phases: telegraph then counterplay; raise speed or density, not randomness; keep hit areas a little generous to the player. Source: https://molbv.github.io/blog/2025-07-08-boss-phases.html
- Filter: all fit the loop. Shipped the mimic with a breathing-lid tell, a harmless reveal, one alive at most and a bigger payout.

## 2026-11-20 (run 83, topic 3: recent reviews and complaints)

- Core Keeper (93% positive, ~65k reviews): the review-analysis site ranks "no tutorial" as the single biggest refund-risk complaint, and only 64% of first-2-hour reviews are positive versus 89-94% later. Sources: https://vaporlens.app/app/1621690/core_keeper/stats/analysis and https://vaporlens.app/app/1621690/core_keeper/stats/details
- Dome Keeper (92%, the closest loop to ours): players love the dig-then-defend rhythm; the common complaint is repetition and thin long-term content (few unlocks, two keepers, little customisation). Sources: https://vaporlens.app/app/1637320/dome_keeper and https://shacknews.com/article/132448/dome-keeper-review
- Necesse (93%): its biggest 2026 update reworked tutorial and onboarding alongside new content, a sign that onboarding is still where these games lose players. Source: https://www.gamespress.com/Announcement-Sandbox-Survival-Gem-Necesse-show-players-love-with-the-l
- Filter: all three point at the first hour. Teaching enemies in a safe first encounter (shipped this run) and an objective tracker (P12-E) fit the loop; for Dome Keeper's repetition complaint, cosmetic suit unlocks and run mutators (P12-G) fit too.

## 2026-11-18 (interactive session, seed entry)

**Survival-crafting player complaints (topic 3)**
- Terraria: grind and low drop rates are the most common complaint; class variety (melee, ranged, mage, summoner) is the most praised. Source: https://vaporlens.app/app/105600/terraria
- Core Keeper: praised for atmosphere, boss fights and exploration; criticised for difficulty imbalance and thin weapon and armour variety. Source: https://vaporlens.app/app/1621690/core_keeper/stats/analysis
- Starbound: praised for worldbuilding, criticised for a weak first-player experience and for planets that differ only by palette. Sources: https://www.trueachievements.com/game/Starbound/reviews and https://community.playstarbound.com/threads/thoughts-on-how-to-better-starbound.140831/
- Core Keeper's 2026 "Void & Voltage" update added automation, new biomes, a giant boss and mod support, so automation is no longer unique to us. Source: https://www.gamespark.jp/article/img/2024/09/08/144871/911755.html (and the linked update articles)

**Game feel (topic 0)**
- A hit feels heavy when hit-stop freezes both attacker and target; knockback should move fast in the first 100 ms then settle; stack hit-stop, flash, shake, particles, sound layers and anticipation. Source: https://freegamesprites.com/ar/news/game-feel-2d-combat-juice-tricks
- Short audio dip before a boss attack builds tension; vary SFX pitch so repeats do not sound robotic. Sources: https://gamedo-live.pages.dev/news/game-feel-juice-guide-indie-devs and https://exekite-web.pages.dev/blog/seven-invisible-details-addictive-games
- Effects that stack (trauma shake, hit-stop, squash) break each other unless they are designed together. Source: https://forum.godotengine.org/t/game-feel-effects-that-stack-without-fighting-your-code-trauma-shake-real-time-hit-stop-and-apply-the-difference/146379

**Design lessons from adjacent games (topic 2 and 6)**
- Dome Keeper: a few simple systems that feed into one another beat a pile of separate features; easy to pick up. Source: https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another
- Noita: depth and experimentation are loved, but cryptic secrets and chaotic physics that only hurt the player are not. Keep physics fun and readable. Source: https://www.virtualcuriosities.com/?p=5607

**Mobile retention and ethics (topic 4)**
- Average mobile retention is about 29 percent on day 1, 8.7 percent on day 7 and 3.2 percent on day 30; D30 killers are progression walls and content droughts. Sources: https://www.globalgamesforum.com/ctv/mobile-gamings-spend-to-grow-model-is-evolving and https://gamegrowthadvisor.com/blog/2026-03-17-mobile-game-retention-strategies-2026/
- Rewarded ads remain a stable opt-in channel; trust and transparent monetization are now a competitive advantage; store commission is 15 percent for small developers. Sources: https://studiokrew.com/blog/?p=1608 and https://nbot.ai/curator/impsyolv/highlights/5ac5c51b-94d7-406d-b519-1e2d361ac39e
- Social and community features and live events are what developers say help retention most (74 percent and 71 percent). Source: https://zbdpay.com/blog/mobile-game-retention-in-2026-4-key-insights-from-developers

**Code-drawn art and lighting (topic 1, run 81)**
- Search results were mostly engine docs; useful takeaways: cheap 2D lighting is a dark overlay with additive light sprites (radial gradients) per torch, and dithered falloff reads as retro and hides banding. Sources: https://slembcke.github.io/2D-Lighting-Overview and https://alexjgriffith.itch.io/until-the-morning-breaks/devlog/213702/a-simple-retro-lighting-system and https://www.gamedeveloper.com/design/art-design-deep-dive-dynamic-2d-lighting-in-dwerve
- Filter: Terrabound already has per-layer ambient and AO; coloured torch light pools with dithered falloff would deepen the dive mood at low cost (P12-F).

**Enemy, boss and weapon design (topic 2, run 82)**
- Searches returned mostly generic boss-design blogs: a good boss teaches its own pattern in a safe first use, and weapon variety matters only when each weapon changes how you play (not just numbers). Sources: https://bugnet.io/blog/how-to-design-a-boss-that-teaches-its-own-pattern and https://bugnet.io/blog/how-to-design-weapon-variety-that-matters
- Filter: both fit the roster and weapon-class items in P12-B; one-liner added there.

**Not yet researched (next runs, in rotation order):** mobile retention and onboarding (4, run 84), story in sandbox games (5), automation and defence (6), web performance and accessibility (7).

**Retention check (topic 4, run 84)**
- 2026 roundups repeat the same levers: a fast first session that teaches by playing, a clear next goal at every point, and no progression walls or content droughts around day 7 to 30. Sources: https://appfollow.io/blog/mobile-game-retention and https://gamegrowthadvisor.com/blog/2026-03-17-mobile-game-retention-strategies-2026/
- Filter: already covered by the goal-card chain and the P12-G items; no new item. Deep roofs that shake loose add a readable danger to the dive with no wall.

**Story delivery (topic 5, run 85)**
- Search returned mostly roundups; the recurring point is that roguelikes and sandboxes land best with hands-off lore: story told through places, found logs and NPC lines the player can ignore, never a gate on play. Sources: https://www.killscreen.com/irresistible-appeal-roguelike-storytelling/ and https://www.gamesradar.com/games/roguelike/
- Filter: fits P12-E as optional found logs and ruins; no new item beyond that.

**Web performance, input and platform rules (topic 7, run 87)**
- Portals (CrazyGames, Poki) judge on time to first frame, small initial download and stable mobile frame rate; CrazyGames has a dedicated "getting to the first frame" guide. Accessibility roundups: reduced-motion support, colour-independent cues, remappable and touch-friendly controls. Sources: https://docs.crazygames.com/requirements/technical/ and https://docs.crazygames.com/resources/getting-to-the-first-frame/ and https://poki.com/blog/building-web-browser-games-2026 and https://developer.mozilla.org/en-US/docs/Games/Techniques/Control_mechanisms
- Filter: our budgets (500 KB gzip, 2 s first interactive) already match; reduced motion already caps shake. No new item; colour-independent cues are covered by P12-F UI polish.

## 2026-11-24 run 88 (topic 0, game feel)
Search returned only generic juice roundups (dvdfu "practical juicing", Amazon GameMaker "juicing your movements"); both agree a distinct wall-cling pose plus particles sells the slide. Applied: wall-slide now uses the cling frame. No new backlog items.

## 2026-11-24 run 89 (topic 1, pixel art and lighting)
Search gave normal-map pixel-art lighting writeups (Sandfox devlog, DynaPix paper, itch devlogs). Needs authored normal maps, so not worth it for our code-drawn art; our dithered coloured light pools already cover the mood. No new backlog items. Sources: https://gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i- and https://pixel-beef.itch.io/xdasher/devlog/192949/4-things-we-did-to-add-light-and-depth-to-our-pixel-art-game

## 2026-11-24 run 90 (topic 2, enemy and boss design)
Generic boss-design roundups agree on readable telegraphs and learnable phases; already our rule. No new items. Source: https://molbv.github.io/blog/2025-07-08-boss-phases.html

## 2026-11-24 run 91 (topic 3, Steam reviews)
Searches for Core Keeper, Necesse and Dome Keeper reviews returned only store pages and aggregators with no readable complaints; no new items. Sources: https://steambase.io/games/core-keeper/reviews , https://vaporlens.app/app/1169040/necesse

## 2026-11-24 run 92 (topic 4, retention and monetization)
Only generic 2026 monetization roundups (adapty, appfollow); all favour opt-in rewarded ads and cosmetic IAP, which matches our rules. No new items. Source: https://adapty.io/blog/mobile-game-monetization/

## 2026-11-25 run 93 (topic 5, story and lore)
Searches returned generic roguelike storytelling and environmental-storytelling roundups (Kill Screen, Game Developer 'weaving narratives into procedural worlds'); all favour breadcrumb lore found in the world over exposition, which matches our logs and ruins. Applied: wrote docs/STORY.md with the two-line rule. No new items. Source: https://gamedeveloper.com/design/weaving-narratives-into-procedural-worlds

## 2026-11-25 run 94 (topic 6, automation and defence)
Only Dome Keeper review aggregators came back, no readable detail; no new items. Source: https://vaporlens.app/app/1637320/dome_keeper

## 2026-11-25 run 95 (topic 7)
Searched touch-control and web-game accessibility guides (accessiblegames.com Tags and Criteria 2025, simplified.media touch controls guide). Generic: remappable controls, reduced motion, large targets; all already covered by our settings. No new backlog items.

## 2026-11-25 run 96 (topic 0, game feel)
Platformer game-feel roundups (anchitsh.github.io/platformer.html, Celeste dev notes on GameSpot) list coyote time, jump buffer, hit-stop, camera lead: all already in movement.ts, hitfeel.ts and camlead.ts. No new items.

## 2026-11-25 run 97 (topic 1, code-drawn lighting)
Search returned generic tile-lighting tutorials (flood-fill light, emissive tiles, simple retro lighting: https://alexjgriffith.itch.io/until-the-morning-breaks/devlog/213702/a-simple-retro-lighting-system, https://slembcke.github.io/2D-Lighting-Overview). Our flood-fill lightmap already matches; adopted only the emissive-tile idea (charges and plates glow in dark caves).

## 2026-12-01 run 111 (topic 7, performance, input, accessibility, portal rules)
CrazyGames quality rules: reach play fast, skippable onboarding, show controls visually, adapt key bindings to the keyboard layout (AZERTY), avoid Escape and Ctrl+W for game actions. A flash-safety proposal citing WCAG 2.3.1 and XAG 118: no more than 3 large-area flashes per second, take care with saturated red. Done now: keycaps follow the layout (bindings were already physical keys; Escape only closes windows). Added: flash-rate audit (P12-H). Sources: https://docs.crazygames.com/requirements/quality/ https://github.com/nsgo-dev/game/issues/1775

## 2026-12-01 run 110 (topic 6, automation and defence)
Dome Keeper's developers: mining should visibly fund defence and the wave timer should set the pace of mining. An AI digest of its Steam reviews says waves grow repetitive and the forced return without auto-defence can feel like work. A Necesse digest: players like settler automation that removes chores, and dislike weak settler AI and confusing management. Done now: themed raid nights with a stated counter, only for foes already met, still opt-out. Added: raid summary card and an auto-defence check (P12-H). Sources: https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another https://vaporlens.app/app/1637320/dome_keeper https://vaporlens.app/app/1169040/necesse

## 2026-11-30 run 109 (topic 5, story and quests)
Supergiant's Hades interview: death should feel like story progress, and short lines that react to what just happened (low health, repeat death) make the game seem to notice you. A PC Gamer column argues against over-explaining: give pieces and let players wonder. Done now: two-line boss cards that hint, and a Hollow radio that changes with each loss. Added: a one-line state-triggered radio mid-dive (P12-H). Dome Keeper and Core Keeper boss-story searches returned nothing usable. Sources: https://www.gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death https://www.pcgamer.com/games/we-cant-keep-making-videogame-stories-for-players-who-arent-paying-attention-to-them

## 2026-11-26 run 98 (topic 2, enemy and weapon design)
Re-Logic's April 2026 plan targets aggro, invisible hitboxes, weapon ranges, boss attacks and enemies shooting from off-screen, plus evening out the four weapon classes. Our regular enemies are contact-only, so the survivor is a boss hitbox vs telegraph audit (added to P12-H). Traversal searches (zipline, return trips) found nothing readable. Source: https://www.pcgamesn.com/terraria/state-of-the-game-april-2026-combat-fixes

## 2026-11-26 run 99 (topic 3, player reviews)
Third-party AI summaries of Steam reviews (not raw reviews). Terraria: confusing start, little in-game guidance, grind. Dome Keeper: repetition, thin progression, slow mining. Necesse: weak story and progression, bosses, controller support. Survivors: quest log with material sources (P12-H); gamepad stays on P12-A. Done now: first-minute controls as readable keycaps. Sources: https://vaporlens.app/app/105600/terraria https://vaporlens.app/app/1637320/dome_keeper https://vaporlens.app/app/1169040/necesse

## 2026-11-26 run 100 (topic 4, retention and onboarding)
Apple's game onboarding page: get into play fast, teach one step at a time with short goals, keep a rereadable reference, hold back non-essential asks. Meta's (VR-focused) guide adds visible growth before the tutorial ends. Crafting games' forums keep asking for pinned recipes on the HUD (Icarus, Planet Crafter, Enshrouded has it). Done now: TRACK pin with material sources. Sources: https://developer.apple.com/app-store/onboarding-for-games/ https://developers.meta.com/horizon/blog/growth-insights-series-best-practices-user-onboarding-recall-progression/ https://icarus.featureupvote.com/suggestions/255040/suggestion-ingame-todo-list-and-recipe-pin https://allthings.how/enshrouded-how-to-pin-a-crafting-recipe/

## 2026-11-26 run 101 (topic 5, story and quests)
Hades coverage (Kasavin interview, GDC podcast): story advances on every return, failure included, through short reactive lines. PC Gamer on Elden Ring: a marker helps players find who has something, but must not replace the writing. Done now: "!" on ready robots and lines that remember finished quests. Added: reactive dive barks (P12-H). Sources: https://gdconf.com/news/roguelikes-and-narrative-design-hades-creative-director-greg-kasavin-gdc-podcast-ep-16 https://www.screenhub.com.au/?p=1429512 https://www.pcgamer.com/uk/elden-rings-npc-quest-markers-are-just-a-band-aid/

## 2026-11-26 run 102 (platform rules, topic 7; rotation said 6)
Rotation 102 mod 8 = 6 (automation and defence) had two near-empty rounds before (run 94), so the searches went to platform rules (topic 7). CrazyGames: initial download 20 MB for mobile homepage, relative paths, no touch sniffing, user-select none, and iOS audio can sit in an "interrupted" state that only a gesture resume wakes. Poki: portrait must work, keep overlays clear of notches. We meet size, paths and portrait; fixed the interrupted-audio case. Topic 6 is still owed (do it next run). Sources: https://docs.crazygames.com/requirements/technical/ https://poki.com/blog/building-web-browser-games-2026 https://bugs.webkit.org/show_bug.cgi?id=263627

## 2026-11-27 run 103 (topic 6, automation and defence; owed from run 102)
Dome Keeper's director: keep each mechanic simple and let them feed each other; combat works as a clock on mining; every monster should demand a different response; upgrades should be felt at once. Terraria and tower-defence searches returned nothing usable. Done now: four enemies with four different counters, and the borer makes built walls a real defence (build feeds survive). Added to P12-H: show built-wall defence in a base tip. Source: https://www.gamedeveloper.com/road-to-igf-2023/how-dome-keeper-focuses-on-systems-that-feed-into-one-another

## 2026-11-27 run 104 (topic 0, game feel)
Thorson's "Celeste and Forgiveness" lists small hidden helps: coyote time and jump buffer (we have both) and corner correction, which slides you round a ledge you barely clip. Godot community checklists repeat hit-stop and trauma shake (already ours). A 2D aim-assist devlog favours gentle assist that leaves the player in charge. Done now: corner correction, a drop-in assist for one-wide shafts, and pistol lock-on only when the tap or aim is already close. Added to P12-H: ledge pop-up when a jump falls just short. Sources: https://maddymakesgames.com/articles/celeste_and_forgiveness/ https://forum.godotengine.org/t/game-feel-checklist-for-godot-4-hit-stop-trauma-shake-coyote-time-and-more/145340 https://chuteapps.itch.io/rogue-star-rescue/devlog/68507/effective-aim-assist-in-2d-shooters


## 2026-11-27 run 105 (topic 1, code-drawn art and lighting)
A 2026 article on 2D lighting advises keeping ambient as a tint, adding a tight rim to silhouettes scaled by how much the player must read it, and not relying on red/green rims alone. A 2D water write-up pre-draws frames and cycles them about every 0.15 s, which suits our canvas chunks. Searches on Core Keeper darkness gave only forum titles. Done now: lamp-side creature rim, softer for harmless critters. Added: animated liquid surfaces first (P12-H). Sources: https://gamineai.com/blog/lighting-2d-action-game-silhouettes-rim-ambient-shader-basics-2026 https://injuly.in/blog/water-shader/index.html

## 2026-11-30 run 107 (topic 3, player reviews)
VaporLens summaries (AI digests of Steam reviews, not raw reviews). Core Keeper: missing tutorial or guidance is the biggest complaint, then grind, awkward controls, broken controller support, multiplayer bugs. Dome Keeper: repetition, thin content and depth, little customisation, weak unlocks; loved for the loop, pixel art and music. Done now: elites and the scrap nest add new decisions to a repeat dive. Added: elite codex trophies and a controller menu walk-through (P12-H). Sources: https://vaporlens.app/app/1621690/core_keeper/stats/analysis https://vaporlens.app/app/1637320/dome_keeper

## 2026-12-01 run 113 (topic 1, code-drawn art and lighting)
Four standard searches (lighting and liquid surfaces, pixel-art backgrounds, cave atmosphere, modular foliage). Only result titles and links came back and no page was read, so there is no sourced finding this round. Leads for next time: https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds (landscape depth) and https://zahni.itch.io/overworld/devlog/809069/tricks-for-tile-based-terrain (tile terrain). Our own screenshot review drove this run's art fix (frost pines).


## 2026-12-01 run 114 (topic 2, enemy and boss design)
Three standard searches (Terraria-like telegraphs, Core Keeper bosses, Dome Keeper waves). Only titles and links came back, no page was read, so no sourced finding. Leads: https://molbv.github.io/blog/2025-07-08-boss-phases.html (readable, learnable boss phases), https://www.gamedeveloper.com/business/how-dome-keeper-focuses-on-systems-that-feed-into-one-another, https://scoutski.github.io/posts/boss-design/.

## 2026-12-02 run 115 (topic 3, thin)
One search returned only review-aggregator pages (steambase.io/games/core-keeper/reviews, vaporlens.app/app/1637320/dome_keeper, vaporlens.app/app/1169040/necesse) with no readable text; nothing new learned. Earlier findings still stand. Next time use `extended` mode for this topic.

## 2026-12-02 run 116 (topic 4, retention and ethical monetization)
One standard search returned only titles (globalgamesforum rewarded ecosystem, pocketgamer.biz retention, unity rewarded-ad guide, sensortower best practices); no page read, no new finding. Standing rule holds: rewarded ads opt-in only. Next time use `extended` mode.

## 2026-12-02 run 118 (topic 6, automation and defence)
One extended search, titles only (wiki.supercraft.host core-keeper advanced base building; steamcommunity Dome Keeper 'Didn't like the turret section'; himeb.com Core Keeper turret guide). No page read, no new finding. Lead: read the Dome Keeper turret thread for what players dislike.

## 2026-12-03 run 120 (topic 0: game feel, titles only again)
- Sources (titles only): https://gmtk.substack.com/p/how-to-make-a-good-2d-camera, https://freegamesprites.com/en/news/game-feel-2d-combat-juice-tricks, https://www.tekminewe.com/cheatsheets/game-feel
- Nothing new versus runs 83 (hit-stop, trauma shake, look-ahead already shipped). Survivor: show state at the moment of decision (raid plate now shows turret charge).

## 2026-12-07 run 128 (topic 0, game feel: telegraphs and readability)
Two pages read. A 2026 telegraph audit advises one shape per attack, shape matching the hazard (circle for radial, line for directional), stable colour meaning, and longer wind-ups (about 900 ms+) for heavy hits. A Hades II critique names effects that reach past their drawn area and previews that move differently from the attack. Done now: five Warden shapes, always amber, 0.9 s, damage area equal to the drawn area. Sources: https://gamineai.com/blog/enemy-telegraph-shape-language-top-down-boss-fights-fast-visual-consistency-audit-2026 https://nex-3.com/blog/hades-ii-has-a-legibility-problem/

## 2026-12-07 run 129 (topic 1, code-drawn pixel art and lighting)
One page read (https://www.slynyrd.com/blog/2018/10/12/pixelblog-10-water-in-motion): short seamless loops, slow low-amplitude motion that travels one way, and a splash synced to its fall. Applied to plants: a one-way travelling breeze of at most 1.5 art px, root pinned. Water and lava here already animate. A second search (lighting) returned titles only.

## 2026-12-08 run 130 (topic 2, enemy and weapon design)
Two pages read. A Death of a Wish design write-up advises one clear job per enemy, pairs that cover each other's weaknesses, and readable, punishable threats. A turret devlog advises making a still target interesting through timing and defence. Applied: Prism tender, a support foe that changes target priority; next, spawn such pairs together. Sources: https://www.gamedeveloper.com/design/enemy-design-in-death-of-a-wish https://akela-morse.itch.io/seed-of-life/devlog/303588/making-enemies-that-are-engaging-and-fun-to-fight

## 2026-12-08 run 133 (topic 5, story and quests)
Two pages read. A Game Developer piece on Hades: lines are picked by what is happening in the run (such as low health), with weighting, and story takes the sting out of dying. A Core Keeper review summary: players report early confusion and progression going stale mid-game. Applied: the Hollow radios on low battery deep down and on a first new layer; next, robots that react to the last dive. Sources: https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death https://vaporlens.app/app/1621690/core_keeper


## 2026-12-08 run 134 (topic 6, automation, base building and defence)
Two pages read. A Defender's Quest design article: show what is coming and what is happening in concrete numbers, and cut busywork that is not a choice. A Dome Keeper review summary: repetition is the top complaint, and having to run home because nothing defends itself feels like work. Applied: a report card after each raid that credits turrets and spikes. Sources: https://gamedeveloper.com/design/optimizing-tower-defense-for-focus-and-thinking---defender-s-quest https://vaporlens.app/app/1637320/dome_keeper

## 2026-12-09 run 135 (topic 7, platform rules and accessibility)
Two pages read. CrazyGames gameplay rules: new players land in play at once (one click at most), and text must read in an 800x450 frame. Xbox XAG 118: no more than three flashes a second over about a fifth of the screen or more; watch saturated red. Applied: first visit skips the title, boss blink rate limit. The small-frame pass is already queued in P12-H. Sources: https://docs.crazygames.com/requirements/gameplay/ https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118

## 2026-12-09 run 136 (topic 0, game feel)
One search only; results were generic juice checklists (hit-stop, coyote time, camera easing, squash and stretch) and no page was read. Every item on them already ships (runs 81-83). Nothing new to filter; next time pick a primary source (a developer postmortem) instead of a listing. Source: https://www.manuelsanchezdev.com/blog/game-feel-principles-animated-godot

## 2026-12-09 run 137 (topic 1: code-drawn pixel art and lighting)
- Rim light (light the outermost sprite pixels on the side facing a light) and painted drop shadows under characters are the cheap depth tricks 2D pixel games lean on. https://pixel-beef.itch.io/xdasher/devlog/192949/4-things-we-did-to-add-light-and-depth-to-our-pixel-art-game
- Survivors: rim light and contact shadows can be done in canvas with no assets. Added to BACKLOG P12-H: a light-side rim on the player and enemies near torches and glow tiles.

## 2026-12-09 run 138 (topic 2: enemy, boss and weapon design)
- One search, no page read. Common advice in boss-design write-ups (https://gamedeveloper.com/design/enemy-attacks-and-telegraphing, https://scoutski.github.io/posts/boss-design/): give every attack a readable wind-up and a distinct silhouette, vary phases by changing the pattern not just the numbers, and make the punish window obvious. We already do the 0.4 s telegraph rule. Survivor for BACKLOG: show a short "punish window" glow on a boss after a missed slam (feel, fits P12-A/B).

## 2026-12-09 run 139 (topic 3: reviews and complaints)
- Core Keeper review analysis: top risk is weak early guidance (no tutorial), plus controller bugs, uneven classes and grindy repetitive progression; charm and cozy building are the draw. https://vaporlens.app/app/1621690/core_keeper/stats/analysis
- Dome Keeper (rechecked): repetitive and tedious mining after a few hours, few unlocks, little tutorial. https://vaporlens.app/app/1637320/dome_keeper
- Kept: make each cave pocket feel different (spore gardens now glow; P12-H item on biome-specific dig textures). Already covered: hint bar, unlock bar.

## 2026-12-10 run 140 (topic 4: retention, onboarding, ethical monetization)
- Apple's onboarding guide: start play at once, teach in short pieces at the moment a mechanic matters, defer non-essentials, keep a replayable how-to-play, greet returning players with something that serves the main goal. https://developer.apple.com/app-store/onboarding-for-games/
- Unity on rewarded ads: keep them opt-in and in-app, tied to progress the player already wants, never blocking play. https://unity.com/blog/rewarded-ads-how-value-exchange-shapes-mobile-monetization
- Kept: new hazards are taught by the HUD chip when they first bite (spore haze reuses the breath chip with a SPORES label). Backlog: a welcome-back line about what base drones did while you were away (no streaks); how-to-play page stays queued. Dropped: daily login rewards (streak pressure).

## 2026-12-10 run 141 (topic 5: story, quests and lore delivery)
- Supergiant on Hades (one page read): lines are picked from the state of the run (low health at a meeting, which encounters came first) with weights, and the stated goal is to take the sting out of dying so a death still feels like time well spent. https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death
- Other listings found but not read: https://gamedeveloper.com/design/weaving-narratives-into-procedural-worlds , https://gamedeveloper.com/design/design-postmortem-story-driven-roguelike-sproggiwood
- Kept: a one-line return reaction chosen from how the dive ended, weighted to avoid repeats (P12-H). Fits the loop: it rewards a bank or a death without a timer or a wall of text. Dropped: nothing.

## 2026-12-10 run 142 (topic 6: automation, logistics, base building and defence)
- Dome Keeper devs (one page read): mining and defence must feed each other; the wave timer is what makes digging choices matter; upgrades must feel big at once; a gadget that removes a chore (the resource lift) frees attention; sound cues carry information from one phase into the next. https://www.gamedeveloper.com/business/how-dome-keeper-focuses-on-systems-that-feed-into-one-another
- Core Keeper automation (drills, conveyors, robot arms) listings found, page not reachable: https://www.supercraft.host/wiki/core_keeper/automation_conveyor_systems/
- Kept: an audio raid cue during the dive (P12-H); our drones already do the lift's job. Dropped again: conveyors (shared stash, no real decision).

## 2026-12-10 run 143 (topic 7: web performance, mobile input, accessibility, platform rules)
- CrazyGames technical rules: initial download under 50 MB (20 MB for the mobile homepage), playable within 20 s, Chrome/Edge required, Safari games that break get disabled, `user-select: none` on body, and on iOS the AudioContext must be resumed inside a touchend/click, not only on visibility change. We already pass all of these (about 245 KB gzip; `sfx.unlock` runs on every input). https://docs.crazygames.com/requirements/technical/
- Xbox accessibility guideline 107 (input): remap actions not buttons, offer toggles instead of long holds, avoid simultaneous presses, touch targets at least about 15 mm on phones with spacing, activate on release. Our weakest point is hold-to-dig: added a toggle item to P12-H. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107

## 2026-12-10 run 144 (topic 0: game feel, camera and physics)
- GMTK "How to make a good 2D camera" (one page read): look-ahead by direction or speed, small dead zones against jitter, ease lightly (a slow camera lets the hero outrun it), and do not follow jump arcs upward: rise only after landing on a higher ledge (DKC Tropical Freeze); cinematic framing at key moments. https://gmtk.substack.com/p/how-to-make-a-good-2d-camera
- Noita GDC talk and 80.lv article (listings only, not read): falling sand works because each grain is visible and the pour is readable. https://gdcvault.com/play/1025695/Exploring-the-Tech-and-Design , https://80.lv/articles/noita-a-game-based-on-falling-sand-simulation/
- Kept: platform-snap vertical camera (we already have look-ahead and fall lead in `camlead.ts`, but jumps still pull the view up); a pour rumble cue when a sea starts falling. Both are render/audio only and fit the loop.

## 2026-12-11 run 145 (topic 1: code-drawn pixel art, lighting and shader tricks)
- Pixel Beef devlog, xDasher (one page read): four cheap depth tricks: point lights for torches with cookies for shadow shapes, a rim light that relights only each sprite's outermost pixels from the nearest light, shadows painted into sprites, and a drop shadow under characters. https://pixel-beef.itch.io/xdasher/devlog/192949/4-things-we-did-to-add-light-and-depth-to-our-pixel-art-game
- Noel Berry, remaking Celeste's lighting (one page read): each light draws its cone into one colour channel of a shared atlas cell (four lights per cell, 256 lights on one 2048 texture), walls cut shadows with quads, then one composite pass; little CPU and GPU cost. https://medium.com/@NoelFB/remaking-celestes-lighting-3478d6f10bf
- Rim-light shader listings (not read): Godot 2D rim light, PixFX. https://godotshaders.com/shader/2d-rim-light/
- Kept: rim light by edge pixels (sharpens the run 137 item, canvas: outline mask tinted by the nearest glow colour); soft contact shadow under the player and enemies on ground. Dropped for now: per-light occlusion atlas (needs WebGL, waits for the optional post-process item).

## 2026-12-14 run 146 (topic 2: enemy, boss and weapon design)
- Sunderfolk "how we made the wurm" (one page read): testers found the burrow rules confusing until thresholds were cut; dust on emergence and livelier motion made the dive and surface states readable. https://dreamhaven.com/sunderfolk/how-we-made-the-wurm
- Necesse review summary (one page read): bosses praised for mechanics to dodge, faulted for difficulty spikes; melee widely called underpowered. https://vaporlens.app/app/1169040/necesse
- Game Developer on telegraphing (one page read): a short delay plus animation, sound, effects or rumble. https://gamedeveloper.com/design/enemy-attacks-and-telegraphing
- Kept: the worm has one rule (sand), dust on every surface and dive, a sound tell; boss wind-up sounds (P12-H). Blade audit already queued (run 131).


## 2026-12-14 run 147 (topic 3: reviews and complaints)
- Dome Keeper review summary (one page read): praised for pixel art and music; most repeated complaints are repetition, thin content and weak unlocks. https://vaporlens.app/app/1637320/dome_keeper
- Terraria State of the Game, April 2026 (one page read): planned combat fixes name unclear hitboxes, boss attacks and off-screen shooters (already queued, run 98). https://www.pcgamesn.com/terraria/state-of-the-game-april-2026-combat-fixes
- Kept: set-pieces should pay a find of their own (P12-H). Core Keeper search gave nothing specific.

## 2026-12-14 run 148 (topic 4: retention and onboarding)
- CrazyGames basic launch now measures click-through, conversion (a visit that reaches one minute of play), play time and day-1 retention: goals must be clear at once and mechanics paced. Login bonuses are suggested there; we skip them (no-pressure rule). https://docs.crazygames.com/resources/basic-launch-metrics/
- Poki: no title screen for first-timers, teach by showing rather than text, reveal buttons gradually, portrait support. https://developers.poki.com/guide/easy-access
- Applied: first-visit arrival card waits for the first dig.
