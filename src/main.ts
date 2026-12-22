import type { Mood } from './platform/composer';
import { HeldCards } from './ui/heldcards';
import { paintNews } from './sim/paints';
import { ELITES, eliteNotice } from './sim/elite';
import { ENEMIES } from './sim/enemies';
import { SQUAD_COLOR } from './render/squadfx';
import { WARDEN_FORMS, WARDEN_FORM_IDS } from './sim/wardenmove';
import { capLabel, loadLayout } from './ui/keylayout';
import { TEACH } from './sim/teach';
import { Haptics, padRumble } from './platform/haptics';
import { digChips } from './render/digfx';
import { OPENING } from './sim/opening';
import { HIT_FEEL } from './sim/hitfeel';
import { SETS } from './sim/sets';
import { PREFIXES, RARITY, prefixedName } from './sim/rarity';
import { breakDebris, breakStyle } from './render/breakfx';
import { hitSparkSpec } from './render/hitspark';
import { giftText } from './sim/achievements';
import { PAINT_SLOT_NAMES } from './sim/paints';
import { VEHICLES } from './sim/garage';
import { dropAt } from './sim/drops';
import { itemTip } from './ui/itemtip';
import { TileDwell, tileTip } from './ui/tiletip';
import { promptKeys } from './ui/keynames';
import type { HintId } from './ui/hintbar';
import { GOAL_STEPS } from './sim/ftue';
import { RAID_THEMES } from './sim/raidtheme';
import { raidCard } from './sim/raidreport';
import { audioGains, shakeMul, uiScale } from './sim/settings';
import { CROPS } from './sim/farming';
import { drawDecorGallery } from './render/decor';
import { slamShards } from './render/bossart';
import { charging } from './render/bosstele';
import { dailyCode } from './sim/daily';
import { clock as mmss } from './sim/records';
import { Input } from './platform/input';
import { wheelEntries } from './platform/radial';
import { readInsets } from './platform/safearea';
import { Sfx } from './platform/audio';
import { loadRaw, saveRaw } from './platform/storage';
import { Fx, splashColor, splashPower } from './render/fx';
import { scorchK } from './render/scorchfx';
import { isLiquid } from './sim/liquids';
import { flowLoudness } from './sim/flowsound';
import { BODY_H } from './sim/physics';
import { Renderer } from './render/renderer';
import { ENEMY_ART_UNIT, ENEMY_LOOKS, ENEMY_W, TILE_COLORS, drawGallery, enemyFrame, spriteDebris } from './render/sprites';
import { FIXED_DT, Game, NO_CONTROLS, TOOLS, type GameEvent, type Tool } from './sim/game';
import { parseSave, serializeSave } from './sim/save';
import { WORLD_H, WORLD_W, biggerWorldPitch } from './sim/worldsize';
import { ITEMS, T, TILES, visiblePlaceables, type ItemId } from './sim/tiles';
import { codexEntry } from './sim/explore';
import { GEAR } from './sim/gear';
import { isNight } from './sim/daynight';
import { WEATHER } from './sim/weather';
import { shareCard } from './ui/share';
import { BOSSES, GATE_BOSSES, SLAM_RADIUS } from './sim/bosses';
import { introCard, outroCard, rebootCard } from './sim/story';
import { hailCard } from './sim/hail';
import { ROLE_INFO, nextAct, nextCond } from './sim/drones';
import { UI, entryNpc, tradeEntries, type UiAction } from './ui/ui';
import { RESEARCH } from './sim/research';
import { MODS } from './sim/mods';
import { NPC_INFO } from './sim/npcs';

const TOOL_NAMES: Record<Tool, string> = { drill: 'Mining drill', blade: 'Energy blade', pistol: 'Pulse pistol', rod: 'Fishing rod: click water to cast', hook: 'Grappling hook: click a ceiling, swing, jump to let go' };

const FIRST_WORDS = 'TERRABOUND: Drill for loot and bank it at the pad before your battery dies';

function fatal(err: unknown): void {
  console.error('Terrabound fatal error', err);
  const el = document.getElementById('fatal');
  if (el) el.style.display = 'flex';
}

function boot(): void {
  if (new URLSearchParams(location.search).has('gallery')) {
    const gc = document.getElementById('game') as HTMLCanvasElement | null;
    if (gc) {
      gc.width = 1100;
      gc.height = 1040;
      gc.style.width = '1100px';
      gc.style.height = '1040px';
      drawGallery(gc);
      const gctx = gc.getContext('2d');
      if (gctx) drawDecorGallery(gctx, 8, 660, 3);
    }
    return;
  }
  const canvas = document.getElementById('game') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d', { alpha: false });
  if (!canvas || !ctx) {
    fatal(new Error('Canvas 2D is not available'));
    return;
  }

  let dpr = 1;
  const raw = loadRaw();
  const game = new Game(parseSave(raw));
  const ui = new UI();
  // First ever visit: straight into play, no title to click past. The title greets returning players.
  if (raw === null) {
    ui.screen = 'play';
    ui.toast(FIRST_WORDS, '#36e0e8', 7);
  }
  const arrivals = new HeldCards(raw === null);
  const away = game.applyOffline(Date.now());
  if (away) {
    const h = Math.floor(away.seconds / 3600);
    const m = Math.floor((away.seconds % 3600) / 60);
    const parts = [`${away.rust} rust`, `${away.scrap} scrap`, `${away.metal} metal`, `${away.wire} wire`, `${away.crystal} crystal`].filter((x) => !x.startsWith('0 '));
    ui.toast(`While you were away (${h > 0 ? h + ' h ' : ''}${m} min): ${parts.join(', ')}`, '#7dffb0', 6);
  }
  const pitch = biggerWorldPitch(game.worldSize);
  if (pitch) ui.toast(pitch, '#9ff6a0', 7);
  if (game.offlineRipe > 0) ui.toast(`Your farm grew while you were away: ${game.offlineRipe} crop${game.offlineRipe === 1 ? ' is' : 's are'} ripe`, '#ffe36a', 6);
  const fx = new Fx();
  const tileDwell = new TileDwell();
  const sfx = new Sfx();
  sfx.muted = game.muted;
  sfx.musicOn = game.musicOn;
  const renderer = new Renderer(ctx);
  // Phones vibrate on hits, breaks and banking (VIBRATION setting); a no-op without navigator.vibrate.
  const haptics = new Haptics(typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? (p) => navigator.vibrate(p) : null, padRumble);
  /** Push settings-screen prefs into audio, renderer and UI. */
  const applyPrefs = (): void => {
    const p = game.prefs;
    sfx.setVolumes(audioGains(p, false));
    const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.shakeMul = shakeMul(p, reduceMotion);
    renderer.setOreMarks(p.oreMarks === 1);
    renderer.reduceFlash = p.flashes === 1;
    renderer.reduceMotion = reduceMotion;
    input.stickSide = p.stickSide;
    input.keymap = game.keys;
    ui.stickSide = p.stickSide;
    ui.uiScale = uiScale(p);
    haptics.enabled = p.haptics === 1;
  };
  ui.touch = window.matchMedia?.('(pointer: coarse)').matches === true || 'ontouchstart' in window;
  loadLayout(navigator as unknown as Parameters<typeof loadLayout>[0]);
  const input = new Input(canvas, ui, renderer, () => dpr);
  applyPrefs();
  input.padWorld = {
    body: () => ({ x: game.body.x, y: game.body.y, h: BODY_H, face: game.facing }),
    solid: (tx, ty) => game.world.isSolid(tx, ty),
    stickTarget: (tx, ty) => game.stickDiggable(tx, ty),
  };

  const resize = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    renderer.resize(w, h);
    // Notch / home bar: the UI draws inside the safe area. `?inset=t,r,b,l` fakes one (e2e).
    const fake = new URLSearchParams(location.search).get('inset');
    if (fake) {
      const [t = 0, r = 0, b = 0, l = 0] = fake.split(',').map(Number);
      ui.insets = { top: t, right: r, bottom: b, left: l };
    } else ui.insets = readInsets();
  };
  resize();
  // Map: drag to pan.
  let mapDrag: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    const r = ui.mapRect;
    if (ui.mapOpen && e.offsetX >= r.x && e.offsetX <= r.x + r.w && e.offsetY >= r.y && e.offsetY <= r.y + r.h) mapDrag = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!mapDrag || !ui.mapOpen) return;
    ui.mapView.dragBy(e.clientX - mapDrag.x, e.clientY - mapDrag.y);
    mapDrag = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointerup', () => {
    mapDrag = null;
  });
  canvas.addEventListener('wheel', (e) => {
    if (ui.mapOpen) {
      ui.mapView.zoomBy(e.deltaY > 0 ? -1 : 1);
      e.preventDefault();
    } else if (ui.shopOpen) {
      ui.scrollShop(e.deltaY > 0 ? 1 : -1);
      e.preventDefault();
    } else if (ui.screen === 'play' && !ui.mapOpen && !ui.invOpen) {
      // Mouse wheel cycles tools, like a hotbar.
      const i = TOOLS.indexOf(game.tool);
      act({ k: 'settool', t: TOOLS[(i + (e.deltaY > 0 ? 1 : TOOLS.length - 1)) % TOOLS.length] });
      e.preventDefault();
    }
  }, { passive: false });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(canvas);

  const saveNow = (): void => {
    saveRaw(serializeSave(game.toSave(Date.now())));
  };

  /** UI actions that show the player knows a control (hintbar.ts). */
  const LEARNS: Partial<Record<UiAction['k'], HintId>> = { settool: 'tools', tool: 'tools', barslot: 'blocks', barnext: 'blocks', sel: 'blocks', wheelpick: 'blocks', inv: 'pack', interact: 'use', settings: 'menu' };
  const act = (a: UiAction): void => {
    sfx.unlock();
    const learns = ui.screen === 'play' ? LEARNS[a.k] : undefined;
    if (learns) ui.learned.use(learns);
    switch (a.k) {
      case 'start':
        ui.screen = 'play';
        break;
      case 'shop':
        if (game.isAtBase() && !ui.settingsOpen) ui.shopOpen = true;
        break;
      case 'settings':
        ui.settingsOpen = !ui.settingsOpen;
        ui.settingsPage = 'main';
        ui.rebinding = null;
        if (ui.settingsOpen) {
          ui.mapOpen = false;
          ui.shopOpen = false;
          ui.invOpen = false;
          ui.dronesOpen = false;
        } else saveNow();
        applyPrefs();
        break;
      case 'keyspage':
        ui.settingsPage = a.open ? 'keys' : 'main';
        ui.rebinding = null;
        break;
      case 'bindarm':
        ui.rebinding = ui.rebinding === a.id ? null : a.id;
        break;
      case 'bindkey':
        input.keymap = game.rebindKey(a.id, a.code);
        ui.rebinding = null;
        saveNow();
        break;
      case 'resetkeys':
        input.keymap = game.resetKeys();
        ui.rebinding = null;
        saveNow();
        break;
      case 'pref':
        game.stepPref(a.key, a.d);
        applyPrefs();
        if (a.key === 'sfxVol' || a.key === 'master') sfx.preview();
        break;
      case 'close':
        if (ui.settingsOpen) saveNow();
        // Esc on the CONTROLS page goes back to the option rows first.
        if (ui.settingsOpen && ui.settingsPage === 'keys') {
          ui.settingsPage = 'main';
          ui.rebinding = null;
          break;
        }
        ui.dive = null;
        ui.settingsOpen = false;
        applyPrefs();
        ui.shopOpen = false;
        ui.mapOpen = false;
        ui.invOpen = false;
        ui.dronesOpen = false;
        if (game.chestOpen || game.garageOpen) game.interact();
        break;
      case 'map':
        if (ui.screen === 'play' && !ui.shopOpen) ui.mapOpen = !ui.mapOpen;
        break;
      case 'recall':
        if (!game.startRecall() && game.recallT === 0) ui.toast(game.isAtBase() ? 'Already at the pad' : 'Beam home works on the surface only', '#ff9a3c');
        ui.mapOpen = false;
        break;
      case 'mode':
        ui.placeMode = !ui.placeMode;
        ui.toast(ui.placeMode ? 'Build mode' : 'Dig mode', '#ffcf4a');
        break;
      case 'mute':
        // SOUND button cycles: everything on -> music off -> all off -> everything on.
        if (!game.muted && game.musicOn) game.setMusic(false);
        else if (!game.muted) game.setMuted(true);
        else {
          game.setMuted(false);
          game.setMusic(true);
        }
        sfx.muted = game.muted;
        sfx.musicOn = game.musicOn;
        ui.toast(game.muted ? 'Sound off' : game.musicOn ? 'Sound and music on' : 'Music off', '#c9d0e4', 1.2);
        saveNow();
        break;
      case 'buy':
        if (game.buyUpgrade(a.id)) saveNow();
        break;
      case 'tab':
        ui.setShopTab(a.t);
        break;
      case 'copyseed':
        void navigator.clipboard?.writeText(game.seedCode).then(
          () => ui.toast('World code copied', '#9ff6a0'),
          () => ui.toast(`World code: ${game.seedCode}`, '#ffcf4a', 6),
        );
        if (!navigator.clipboard) ui.toast(`World code: ${game.seedCode}`, '#ffcf4a', 6);
        break;
      case 'enterseed': {
        const code = typeof window.prompt === 'function' ? window.prompt('Paste a world code (e.g. 7K2M-9QXA)') : null;
        if (code) {
          if (game.newDive(code)) {
            ui.shopOpen = false;
            saveNow();
          } else ui.toast(game.isAtBase() ? 'That code is not valid' : 'Return to the pad first', '#ff8a8a');
        }
        break;
      }
      case 'daily':
        // Same two-tap guard as NEW WORLD: the Daily Dive replaces the world you are in.
        if (ui.dailyArmed <= 0) {
          ui.dailyArmed = 3;
          ui.toast(`Tap DAILY again to leave this world for today's Daily Dive (${dailyCode(Date.now())})`, '#ff9a3c');
        } else if (game.newDive(dailyCode(Date.now()))) {
          ui.dailyArmed = 0;
          ui.shopOpen = false;
          saveNow();
          ui.toast(`Daily Dive ${dailyCode(Date.now())}: same world for everyone today`, '#36e0e8', 5);
        } else ui.toast('Return to the pad first', '#ff8a8a');
        break;
      case 'scroll':
        ui.scrollShop(a.d);
        break;
      case 'craft':
        if (game.craft(a.id)) saveNow();
        break;
      case 'pin':
        if (game.togglePin(a.id)) saveNow();
        break;
      case 'quest':
        if (game.deliverQuest(a.npc)) saveNow();
        break;
      case 'trade':
        if (game.trade(a.id)) saveNow();
        break;
      case 'modbuy':
        if (game.buyMod(a.id)) saveNow();
        break;
      case 'research':
        if (game.research(a.id)) saveNow();
        break;
      case 'modfit':
        if (game.fitMod(a.id)) {
          const fit = game.fittedMod(MODS[a.id].slot) === a.id;
          ui.toast(fit ? `${MODS[a.id].name} fitted` : `${MODS[a.id].name} taken out`, fit ? '#ffb23a' : '#8a90a2', 1.6, 'mod');
          saveNow();
        }
        break;
      case 'dive':
        // Abandoning a world you have explored is a big step: ask for a second tap within 3 s.
        if (ui.newWorldArmed <= 0) {
          ui.newWorldArmed = 3;
          ui.toast(game.legacyWorld ? `Tap again for a new ${WORLD_W} x ${WORLD_H} world (your stash, base and upgrades come along)` : 'Tap again to abandon this world for a new one', '#ff9a3c');
        } else if (game.newDive()) {
          ui.newWorldArmed = 0;
          ui.shopOpen = false;
          saveNow();
        }
        break;
      case 'tool':
        game.toggleTool();
        ui.toast(TOOL_NAMES[game.tool], '#36e0e8');
        break;
      case 'settool':
        game.setTool(a.t);
        ui.toast(TOOL_NAMES[a.t], '#36e0e8');
        break;
      case 'storyskip':
        ui.storyCard = null;
        break;
      case 'share': {
        // Share the world view, not the menu on top of it.
        const wasMap = ui.mapOpen;
        ui.mapOpen = false;
        ui.victory = false;
        ui.dive = null;
        renderer.draw(game, fx, null, clock);
        void shareCard(game, canvas).then((r) => ui.toast(r === 'shared' ? 'Shared!' : r === 'downloaded' ? 'Card saved as an image' : 'Could not create the card', '#ffcf4a'));
        ui.mapOpen = wasMap;
        break;
      }
      case 'victoryclose':
        ui.victory = false;
        break;
      case 'diveclose':
        ui.dive = null;
        break;
      case 'mapzoom':
        ui.mapView.zoomBy(a.d);
        break;
      case 'mapcenter':
        ui.mapView.center();
        break;
      case 'heal': {
        const r = game.quickHeal();
        if (r === 'full') ui.toast('Already at full health', '#c9d0e4', 1.5, 'heal');
        else if (r === 'none') ui.toast('Nothing to heal with: fish, glowfish or medkits', '#ff9a3c', 2, 'heal');
        break;
      }
      case 'detonate': {
        const n = game.detonate();
        if (n === 0) ui.toast('No charges in range', '#c9d0e4', 1.5, 'detonate');
        else ui.toast(`Detonated ${n} charge${n > 1 ? 's' : ''}`, '#ffb347', 1.5, 'detonate');
        break;
      }
      case 'zip':
        game.startZip(input.downHeld);
        break;
      case 'ride':
        game.toggleRide();
        break;
      case 'buildveh':
        if (game.buildVehicle(a.id)) saveNow();
        break;
      case 'deploy':
        if (game.deployVehicle(a.id)) saveNow();
        break;
      case 'part':
        if (game.upgradePart(a.id, a.part)) saveNow();
        break;
      case 'dash':
        input.dashTap = true;
        break;
      case 'craftgear':
        if (game.craftGear(a.id)) saveNow();
        break;
      case 'reforge':
        if (game.reforge(a.id)) saveNow();
        break;
      case 'equip':
        game.equipGear(a.id);
        saveNow();
        break;
      case 'inv':
        if (ui.screen === 'play' && !ui.shopOpen) {
          ui.invOpen = !ui.invOpen;
          ui.mapOpen = false;
          ui.invPage = 'items';
        }
        break;
      case 'awards':
        ui.invPage = a.open ? 'awards' : 'items';
        break;
      case 'awardpage':
        ui.awardPage(a.d);
        break;
      case 'codex':
        ui.invPage = a.open ? 'codex' : 'items';
        break;
      case 'codexsec':
        ui.codexSec = a.sec;
        ui.codexFirst = 0;
        ui.logOpen = null;
        break;
      case 'codexpage':
        ui.codexPage(a.d);
        break;
      case 'logread':
        ui.logOpen = a.i;
        break;
      case 'paint': {
        const pt = game.cyclePaint(a.slot);
        const what = PAINT_SLOT_NAMES[a.slot];
        ui.toast(pt ? `${what} paint: ${pt.name}` : `${what} paint: default`, pt ? pt.c1 : '#c9d0e4', 1.6);
        saveNow();
        break;
      }
      case 'reboot':
        if (ui.rebootArmed <= 0) {
          ui.rebootArmed = 6;
          ui.toast('Reboot the planet? Tougher machines and a new ore, for good. Tap again.', '#ff9ae8', 3);
        } else if (game.startReboot()) {
          ui.rebootArmed = 0;
          sfx.handle({ t: 'bossspawn', id: 'warden' });
          ui.showStory(rebootCard(), '#ff6ad5');
          ui.toast('REBOOT PHASE: echo ore has surfaced below. Wild machines hit harder to kill.', '#ff6ad5', 6);
          saveNow();
        }
        break;
      case 'raids':
        game.setRaids(!game.raidsOn);
        ui.toast(game.raidsOn ? 'Night raids on: defend the base for rewards' : 'Night raids off', '#c9d0e4', 2);
        saveNow();
        break;
      case 'drones':
        if (ui.screen === 'play' && !ui.shopOpen && !ui.invOpen) ui.dronesOpen = !ui.dronesOpen && game.isAtBase() && game.bays().length > 0;
        break;
      case 'baynext':
        ui.bayIdx += a.d;
        break;
      case 'bayrole': {
        const bay = game.bays()[ui.bayIdx];
        if (bay) game.setDroneRole(bay.key);
        break;
      }
      case 'ruleadd':
      case 'rulecond':
      case 'ruleact':
      case 'ruledel': {
        const bay = game.bays()[ui.bayIdx];
        if (!bay) break;
        const rules = game.droneRules(bay.key).map((r) => ({ ...r }));
        if (a.k === 'ruleadd') rules.push({ when: 'enemy', then: 'guard' });
        else if (a.k === 'rulecond' && rules[a.i]) rules[a.i].when = nextCond(rules[a.i].when);
        else if (a.k === 'ruleact' && rules[a.i]) rules[a.i].then = nextAct(rules[a.i].then);
        else if (a.k === 'ruledel') rules.splice(a.i, 1);
        game.setDroneRules(bay.key, rules);
        saveNow();
        break;
      }
      case 'interact':
        if (ui.screen === 'play' && !ui.invOpen && !game.interact(input.downHeld) && !game.chestOpen) {
          // A controller has no workshop key: X with nothing else to use opens it at base.
          if (input.padMode && game.canShop()) {
            ui.shopOpen = true;
            break;
          }
          // Nor a free button for the detonator: X with nothing else to use lights charges in reach.
          const lit = input.padMode ? game.detonate() : 0;
          if (lit > 0) ui.toast(`Detonated ${lit} charge${lit > 1 ? 's' : ''}`, '#ffb347', 1.5, 'detonate');
          else ui.toast('No chest within reach', '#8a90a2');
        }
        break;
      case 'invsel':
        ui.invSel = a.id;
        break;
      case 'use':
        if (!game.useItem(a.id)) ui.toast('Cannot use that', '#ff9a3c');
        break;
      case 'drop':
        if (game.dropItem(a.id) > 0) ui.toast(`Dropped ${ITEMS[a.id].name}`, '#c9d0e4');
        ui.invSel = null;
        break;
      case 'take':
        game.takeFromChest(a.id);
        saveNow();
        break;
      case 'put':
        game.putInChest(a.id);
        saveNow();
        break;
      case 'breakchest':
        if (game.breakChest()) ui.toast('Chest picked up (contents dropped)', '#ffcf4a');
        break;
      case 'sel':
        game.selectPlaceable(a.i);
        break;
      case 'barhold':
        if (ui.screen === 'play' && !ui.shopOpen) {
          ui.invOpen = true;
          ui.mapOpen = false;
          ui.invPage = 'items';
          ui.invSel = (game.carried[a.id] ?? 0) > 0 ? a.id : null;
        }
        break;
      case 'barslot':
        game.selectBarSlot(a.n);
        break;
      case 'barnext':
        game.cycleBar();
        break;
      case 'wheelpick': {
        const e = wheelEntries(wheelShown())[a.i];
        if (e?.k === 'tool') {
          game.setTool(e.tool);
          ui.toast(TOOL_NAMES[e.tool], '#36e0e8');
        } else if (e) game.selected = e.id;
        break;
      }
      case 'barmove':
        game.moveHotbar(a.id, a.d);
        break;
    }
  };
  input.onAction = act;
  const wheelShown = () => visiblePlaceables(game.carried, game.selected, game.hotbar);
  input.wheelSize = () => wheelEntries(wheelShown()).length;
  input.onAnyInput = () => sfx.unlock();

  /** Colour of the tile under the player's feet, for dust puffs. */
  const groundColor = (): string => TILE_COLORS[game.world.get(Math.floor(game.body.x), Math.floor(game.body.y + 0.05))] ?? '#9aa3b8';
  let wasGarden = false;
  let wasDunes = false;
  let wasDrowned = false;
  let wasBloom = false;
  let wasOrbital = false;
  let echoTaught = false;
  /** The music mood last sent to the synth (exposed to e2e). */
  let musicMood: Mood | null = null;
  // Splash on entering/leaving a pool and air bubbles from the helmet while under (cosmetic only).
  let prevLiquid = 0;
  let flowT = 0;
  const liquidKind = (t: number): 'water' | 'acid' | 'magma' => (t === T.ACID_POOL ? 'acid' : t === T.MAGMA ? 'magma' : 'water');
  const liquidTop = (x: number, y: number): number => {
    const tx = Math.floor(x);
    let ty = Math.floor(y);
    for (let k = 0; k < 12 && isLiquid(game.world.get(tx, ty - 1)); k++) ty--;
    return ty;
  };
  const liquidFx = (dt: number): void => {
    const b = game.body;
    const now = game.riding ? 0 : game.inLiquid;
    if (now !== prevLiquid) {
      const entering = now !== 0;
      const kind = liquidKind(entering ? now : prevLiquid);
      const top = liquidTop(b.x, entering ? b.y - BODY_H / 2 : b.y + 0.2);
      const p = splashPower(b.vy, entering);
      if (fx.splash(b.x, top, p, splashColor(kind)) > 0) sfx.splash(p);
    }
    prevLiquid = now;
    flowT -= dt;
    if (flowT <= 0) {
      flowT = 0.4;
      sfx.flow(flowLoudness(game.world, b.x, b.y - BODY_H / 2));
    }
    const head = game.world.get(Math.floor(b.x), Math.floor(b.y - BODY_H + 0.3));
    fx.bubbles(dt, now !== 0 && isLiquid(head), b.x, b.y - BODY_H + 0.4, game.facing, liquidKind(now) === 'water' ? '#cfeeff' : splashColor(liquidKind(now)).foam);
  };
  const handle = (e: GameEvent): void => {
    haptics.touch = ui.touch;
    haptics.pad = input.padMode;
    haptics.fire(e, performance.now());
    sfx.handle(e);
    switch (e.t) {
      case 'dig':
        // Chips knocked off the face toward the player on every drill tick (digfx.ts).
        fx.addParticles(digChips(e.x, e.y, e.tile, TILE_COLORS[e.tile] ?? '#888888', game.body.x, game.body.y, Math.random));
        break;
      case 'toohard':
        // The bit skids off: sparks at the face and the level it takes (drilltier.ts).
        fx.burst(e.x + 0.5, e.y + 0.5, '#fff6c8', 5, 4);
        ui.toast(`${TILES[e.tile]?.name ?? 'This block'} needs Drill bit Lv ${e.need}: upgrade it at the pad workshop`, '#ff9a3c', 2.6, 'toohard');
        break;
      case 'break':
        arrivals.release();
        fx.addParticles(breakDebris(e.x + 0.5, e.y + 0.5, e.tile, TILE_COLORS[e.tile] ?? '#888888', Math.random), breakStyle(e.tile));
        fx.addShake(0.12);
        if (e.tile === T.SLUICE) {
          // The hatch gives way: one gush, a kick and a line, so opening it reads as a plan working.
          sfx.splash(1);
          fx.burst(e.x + 0.5, e.y + 0.5, '#8fd4ff', 18, 6);
          fx.addShake(0.35);
          ui.toast('Sluice open: the water is draining', '#8fd4ff', 2.6, 'sluice');
        }
        break;
      case 'enemyhit':
        if (e.open) fx.opening(e.x, e.y, e.dmg);
        else {
          fx.burst(e.x, e.y, '#ffd24a', 6, 5);
          fx.text(e.x, e.y - 0.5, String(e.dmg), '#ffd24a');
        }
        // Screen trauma by attack class (hitfeel.ts): a rapid-fire burst stays readable, a bomb kicks.
        fx.addShake(HIT_FEEL[e.cls ?? 'melee'].trauma + (e.open ? OPENING.trauma : 0));
        break;
      case 'enemykill':
        // e.y is mid-body (feet - 0.5); shatter wants the feet.
        fx.shatter(e.x, e.y + 0.5, spriteDebris(enemyFrame(ENEMY_LOOKS[e.kind].sprite, 0), ENEMY_W, false), ENEMY_ART_UNIT * ENEMY_LOOKS[e.kind].size, ENEMY_LOOKS[e.kind].burst);
        fx.addShake(0.25);
        break;
      case 'pickup':
        fx.pickup(e.x + 0.5, e.y, e.item, ITEMS[e.item].name, ITEMS[e.item].color);
        {
          const at = renderer.worldToScreen(e.x + 0.5, e.y + 0.5);
          ui.flyPickup(e.item, at.x / dpr, at.y / dpr);
        }
        break;
      case 'hurt':
        fx.addShake(0.5);
        fx.hurt(game.body.x, game.body.y - 2.2, e.amount, game.derived.maxHp);
        fx.burst(game.body.x, game.body.y - 1, '#ff5a5a', 8, 5);
        break;
      case 'sizzle':
        fx.sizzle(e.x, e.y);
        break;
      case 'steam':
        fx.burst(e.x + 0.5, e.y + 0.5, '#ff8a3c', 4, 2);
        fx.smoke(e.x + 0.5, e.y + 0.5, '#d8dde8', 6);
        break;
      case 'splash':
        fx.burst(e.x, e.y, e.kind === 'acid' ? '#8aff4a' : '#9aa3b8', 6, 3);
        break;
      case 'jump':
        fx.jump(game.body.x, game.body.y, groundColor());
        break;
      case 'land':
        fx.land(game.body.x, game.body.y, e.speed, groundColor());
        break;
      case 'bank':
        ui.showBank(e.trip);
        saveNow();
        break;
      case 'goal': {
        const next = GOAL_STEPS[e.next];
        ui.toast(next ? 'Goal done! Next goal below' : 'Goal done! That is every guided goal: the AWARDS page in your inventory has more', '#7dffb0', 3, 'goal');
        break;
      }
      case 'award':
        ui.toast(`Award: ${e.name}! Gift in stash: ${giftText(e.gift)}${paintNews(e.id)}`, e.tier === 3 ? '#ffd23a' : e.tier === 2 ? '#d8e4f0' : '#e0a060', 3.5, 'award');
        ui.awardFlash(e.id);
        saveNow();
        break;
      case 'record': {
        const what = e.beat === 'deep' ? `${e.value}m deep` : e.beat === 'loot' ? `${e.value} loot banked` : `boss down in ${mmss(e.value)}`;
        ui.toast(`New personal best on ${e.code}: ${what}!`, '#ffd23a', 4, 'record');
        fx.addShake(0.3);
        break;
      }
      case 'death':
        ui.storyCard = null;
        ui.toast(`SIGNAL LOST - ${e.lost} items lost${e.medic ? ' (Patch saved 3/4 of your pack)' : ''}`, '#ff5a5a');
        ui.dive = e.report;
        fx.addShake(1);
        saveNow();
        break;
      case 'full':
        ui.toast('Pack full! Return to the pad', '#ff9a3c');
        break;
      case 'lowbattery':
        ui.toast('Battery low!', '#ff9a3c');
        break;
      case 'baycharge':
        if (game.battery < game.derived.maxBattery - 1) ui.toast('Charging at the garage bay', '#9ff6a0');
        break;
      case 'upgrade':
        ui.toast('Upgrade installed', '#36e0e8');
        break;
      case 'newdive':
        ui.toast('New world - good luck', '#ffcf4a');
        break;
      case 'chest':
        fx.burst(e.x + 0.5, e.y + 0.5, '#ffcf4a', 12, 4);
        break;
      case 'deploy':
        ui.toast(`${VEHICLES[e.id].name} is parked by the bay: walk up and ride`, '#36e0e8', 2.5);
        break;
      case 'part':
        ui.toast(`${VEHICLES[e.id].name}: ${e.part} Lv ${e.level}`, '#9ff6a0');
        break;
      case 'novehicle':
        ui.toast(e.reason, '#ff9a3c', 2);
        break;
      case 'airjump': {
        const g = e.by ? GEAR[e.by] : null;
        fx.airJump(e.x, e.y, g?.color ?? '#9aa3b8', g?.accent ?? '#e8eef8', e.by === 'feather_charm');
        break;
      }
      case 'walljump':
        fx.ring(e.x + e.side * 0.4, e.y - 0.9, 0.8, '#cfd8e8', 0.25);
        break;
      case 'gearfound': {
        const g = GEAR[e.id];
        const where = e.worn ? 'Worn on your belt' : 'Sockets full: swap it in from the inventory';
        ui.toast(e.boss ? `Boss drop: ${g.name}! ${where}` : `Found ${g.name}! ${where}`, '#ffd23a', e.boss ? 4.5 : 3.5);
        if (e.boss) renderer.lootBeamAt(game, e.x, e.y, g.color, g.accent);
        fx.ring(e.x + 0.5, e.y + 0.5, 1.4, g.color, 0.5);
        fx.burst(e.x + 0.5, e.y + 0.3, g.color, 14, 4);
        break;
      }
      case 'weaponfound': {
        const g = GEAR[e.id];
        const rc = RARITY[PREFIXES[e.prefix].rarity];
        const name = prefixedName(g.name, e.prefix);
        ui.toast(e.boss ? `Trophy honed: ${name} (${rc.name})!` : `Found ${name} (${rc.name})! Equip it in the inventory`, rc.color, 4);
        renderer.lootBeamAt(game, e.x, e.y, rc.color, g.color);
        fx.ring(e.x + 0.5, e.y + 0.5, PREFIXES[e.prefix].rarity === 'epic' ? 2.2 : 1.4, rc.color, 0.5);
        fx.burst(e.x + 0.5, e.y + 0.3, rc.color, 18, 4);
        break;
      }
      case 'setbonus':
        {
          const d = SETS[e.id];
          const tier = d.tiers.find((t) => t.n === e.n);
          ui.toast(`Set bonus: ${d.name} ${e.n}/${d.pieces.length} - ${tier?.desc ?? ''}`, d.color, 3);
          fx.burst(game.body.x, game.body.y - 1, d.color, 22, 5);
          fx.ring(game.body.x, game.body.y - 1, 1.8, d.color, 0.45);
        }
        break;
      case 'accfull':
        ui.toast(`Accessory sockets full: take one off to wear ${GEAR[e.id].name}`, '#ff9a3c', 2.5);
        break;
      case 'eat':
        ui.toast(`Ate ${ITEMS[e.item].name}`, '#9ff6a0');
        fx.burst(game.body.x, game.body.y - 1.2, '#9ff6a0', 10, 3);
        break;
      case 'cast':
        fx.burst(e.x + 0.5, e.y, '#9fd8ff', 8, 3);
        break;
      case 'pad':
        // A spore cap puffs pale green spores that drift up; a jump pad sparks teal.
        fx.burst(e.x + 0.5, e.y, game.world.get(e.x, e.y) === T.SPORE ? '#9ff5d8' : '#36e0e8', 12, 5);
        renderer.padBoing(e.x, e.y);
        break;
      case 'bite':
        ui.toast('Bite! Click now!', '#ffcf4a', 1);
        fx.addShake(0.15);
        break;
      case 'catch':
        ui.toast(`Caught: ${e.n > 1 ? `${e.n} ` : ''}${ITEMS[e.item].name}!`, '#9fd8ff');
        break;
      case 'reel':
        ui.toast('Reeled in. Wait for the bite, then click.', '#8a90a2', 1.6);
        break;
      case 'nosoil':
        ui.toast('Seeds need soil underneath', '#ff9a3c');
        break;
      case 'nospace':
        ui.toast('Needs flat open ground, 7 wide and 5 tall', '#ff9a3c');
        break;
      case 'nomount':
        ui.toast('Hang it on a wall: needs a back wall or a block beside it', '#ff9a3c');
        break;
      case 'bossspawn':
        ui.toast(`${BOSSES[e.id].name} approaches!`, '#ff5a5a', 3);
        ui.showStory(introCard(e.id, BOSSES[e.id].name), BOSSES[e.id].accent);
        fx.addShake(0.8);
        ui.invOpen = false;
        break;
      case 'echorise':
        fx.burst(e.x, e.y, '#ff9ae8', 6, 3);
        if (!echoTaught) {
          echoTaught = true;
          ui.toast('An echo lingers. Touch it before the machine rebuilds.', '#ff9ae8', 3.5);
        }
        break;
      case 'echograb':
        fx.burst(e.x, e.y, '#ff6ad5', 12, 6);
        break;
      case 'echorebuild':
        fx.burst(e.x, e.y, '#c86bff', 14, 5);
        fx.addShake(0.2);
        break;
      case 'hail':
        // A boss or recovery card already on screen is not talked over.
        if (!ui.storyCard) ui.showStory(hailCard(e.why, e.layer, GATE_BOSSES.filter((b) => game.beatenBosses().includes(b)).length, game.runs), '#ff55ee');
        break;
      case 'bossslam':
        fx.slamImpact(e.x, e.y, e.halfW, SLAM_RADIUS, TILE_COLORS[game.world.get(Math.floor(e.x), Math.floor(e.y + 0.05))] ?? '#c9a35a', e.accent, game.boss ? slamShards(game.boss.id) : null);
        break;
      case 'zapwarn':
        fx.burst(e.x, e.y - 0.2, '#ff3a4a', 8, 3);
        break;
      case 'zappad':
        fx.burst(e.x, e.y - 0.1, '#7af0e0', 6, 3);
        break;
      case 'gridfire':
        fx.addShake(0.15);
        break;
      case 'gridhit':
        fx.burst(e.x, e.y - 0.8, '#eaffd0', 12, 6);
        fx.addShake(0.3);
        ui.toast('Burned! Stand in the gaps between the beams', '#5aff9a', 1.6);
        break;
      case 'zaphit':
        fx.burst(e.x, e.y - 0.3, '#fff4f8', 10, 6);
        fx.addShake(0.3);
        ui.toast('Zapped! Jump the floor wave', '#ff3a4a', 1.4);
        break;
      case 'bosshit':
        fx.text(e.hx, e.hy - 0.4, `${Math.round(e.dmg)}`, '#ffd24a');
        fx.bossSparks(e.hx, e.hy, e.dir, hitSparkSpec(e.id, e.dmg));
        break;
      case 'bossdown':
        ui.toast(`${BOSSES[e.id].name} defeated!`, '#ffcf4a', 4);
        {
          const card = outroCard(e.id, e.first, game.beatenBosses());
          if (card) ui.showStory(card, '#ffcf4a');
          else ui.storyCard = null;
        }
        if (e.first) ui.toast(`Trophy: ${GEAR[BOSSES[e.id].gear].name} (equip it in GEAR)`, '#9ff6a0', 5);
        fx.addShake(1);
        saveNow();
        break;
      case 'weather':
        if (e.kind !== 'clear') ui.toast(`${WEATHER[e.kind].name}: ${WEATHER[e.kind].desc}`, e.kind === 'eclipse' ? '#ff5aff' : e.kind === 'meteors' ? '#ffcf4a' : e.kind === 'magnetic' ? '#7ad0ff' : e.kind === 'surge' ? '#ff6a4a' : e.kind === 'flare' ? '#ffe14a' : '#c9a35a', 4);
        else ui.toast('The sky clears', '#c9d0e4', 2);
        break;
      case 'turretshot':
        fx.tracer(e.x, e.y, e.tx, e.ty, '#ff8a5a');
        fx.burst(e.tx, e.ty, '#ffb03a', 4, 3);
        break;
      case 'spikehit':
        fx.burst(e.x, e.y - 0.2, '#e6eeff', 4, 3);
        break;
      case 'zap':
        fx.burst(e.tx, e.ty, '#ffcf4a', 6, 3);
        break;
      case 'dronerole':
        ui.toast(`Drone bay: ${e.name} - ${ROLE_INFO[e.role].desc}`, ROLE_INFO[e.role].color, 3);
        saveNow();
        break;
      case 'dronebank':
        ui.toast(`${ROLE_INFO[e.role].name} drone banked ${e.n} items`, ROLE_INFO[e.role].color, 1.6);
        break;
      case 'dronetake':
        ui.toast(`Hauler took ${e.n} items home`, ROLE_INFO.hauler.color, 1.6);
        break;
      case 'dronemine':
        fx.burst(e.x + 0.5, e.y + 0.5, ROLE_INFO.miner.color, 6, 3);
        break;
      case 'rumble':
        fx.smoke(e.x, e.y - 0.5, '#4a403c', 10);
        break;
      case 'erupt':
        fx.burst(e.x, e.y - 0.3, '#ffb347', 18, 8);
        fx.burst(e.x, e.y - 0.3, '#ff5a1a', 12, 6);
        fx.smoke(e.x, e.y - 0.8, '#2e2622', 14);
        if (Math.abs(e.x - game.body.x) < 30) fx.addShake(0.5);
        break;
      case 'bombhit':
        fx.burst(e.x, e.y, '#ff8a3c', 12, 5);
        fx.smoke(e.x, e.y - 0.3, '#2e2622', 5);
        if (Math.abs(e.x - game.body.x) < 14) fx.addShake(0.2);
        break;
      case 'meteor':
        fx.burst(e.x, e.y, '#ffcf4a', 20, 7);
        fx.addShake(0.4);
        break;
      case 'gateopen':
        ui.toast('A layer gate has opened below!', '#36e0e8', 4);
        break;
      case 'victory':
        ui.victory = true;
        break;
      case 'bossgone':
        ui.storyCard = null;
        ui.toast('The boss withdrew (you left the arena)', '#8a90a2');
        break;
      case 'nosummon':
        ui.toast(e.reason, '#ff9a3c');
        break;
      case 'modbuy':
        ui.toast(`Rook built a${/^[aeiou]/i.test(MODS[e.id].name) ? 'n' : ''} ${MODS[e.id].name.toLowerCase()} and fitted it`, '#ffb23a', 3, 'mod');
        fx.burst(game.body.x, game.body.y - 1, MODS[e.id].color, 24, 6);
        break;
      case 'research':
        ui.toast(`Nova cracked ${RESEARCH[e.id].name.toLowerCase()}: ${RESEARCH[e.id].desc.toLowerCase()}`, '#c08aff', 3, 'research');
        fx.burst(game.body.x, game.body.y - 1, RESEARCH[e.id].color, 28, 6);
        fx.ring(game.body.x, game.body.y - 1, 2.2, '#c08aff', 0.4);
        break;
      case 'shoot':
        // Muzzle flash: a quick bright puff at the barrel.
        fx.ring(e.x + game.facing * 0.55, e.y, 0.35, '#fff0a0', 0.08);
        fx.burst(e.x + game.facing * 0.55, e.y, '#fff0a0', 3, 3);
        break;
      case 'parry':
        fx.ring(e.x, e.y, 1.1, '#bfeaff', 0.2);
        fx.addShake(0.35);
        break;
      case 'glaivecatch':
        fx.ring(e.x, e.y, 0.5, '#d6dde8', 0.12);
        break;
      case 'shothit':
        fx.burst(e.x, e.y, '#ffe8a0', 3, 3);
        break;
      case 'leech':
        fx.text(e.x, e.y - 0.3, `+${e.n}`, '#7dffb0');
        break;
      case 'ricochet':
        fx.burst(e.x, e.y, '#7dffb0', 4, 4);
        break;
      case 'reforge':
        {
          const rc = RARITY[PREFIXES[e.prefix].rarity];
          ui.toast(`Reforged: ${prefixedName(GEAR[e.id].name, e.prefix)} (${rc.name})`, rc.color);
          fx.burst(game.body.x, game.body.y - 1, rc.color, e.prefix && PREFIXES[e.prefix].rarity === 'epic' ? 36 : 18, 6);
          fx.ring(game.body.x, game.body.y - 1, PREFIXES[e.prefix].rarity === 'epic' ? 2.2 : 1.4, rc.color, 0.4);
        }
        break;
      case 'craftgear':
        ui.toast(`Built: ${GEAR[e.id].name}`, '#ffcf4a');
        fx.burst(game.body.x, game.body.y - 1, '#ffcf4a', 24, 6);
        break;
      case 'mount':
        ui.toast(e.cargo > 0 ? `Riding: cargo hold +${e.cargo} (V to get off)` : 'Riding (V to get off)', '#36e0e8', 1.4);
        break;
      case 'dismount':
        if (e.over > 0) ui.toast(`Pack over by ${e.over}: fly the hold home to bank it`, '#f0b43c', 2.4, 'cargo');
        break;
      case 'boom':
        fx.burst(e.x, e.y, '#ff9a3c', 30, 9);
        fx.burst(e.x, e.y, '#ffcf4a', 14, 5);
        fx.addShake(0.6);
        break;
      case 'grow':
        ui.toast('A sapling grew into a tree', '#7fcf5a');
        break;
      case 'plant': {
        const m = Math.floor(e.secs / 60);
        const sec = String(e.secs % 60).padStart(2, '0');
        ui.toast(`Planted ${CROPS[e.crop].name.toLowerCase()}: ripe in ${m}:${sec}${e.wet ? ' (watered, 2x)' : ' (a sprinkler or pond nearby doubles speed)'}`, '#9fe07a', 2.4, 'plant');
        break;
      }
      case 'harvest':
        fx.burst(e.x + 0.5, e.y + 0.5, ITEMS[CROPS[e.crop].produce].color, 10, 4);
        fx.ring(e.x + 0.5, e.y + 0.5, 1.2, '#9fe07a');
        break;
      case 'fell':
        fx.addShake(0.35);
        ui.toast('Timber! +biomass', '#7fcf5a');
        break;
      case 'discover': {
        const entry = codexEntry(e.id);
        const gift = entry ? Object.entries(entry.reward).map(([k, n]) => `${n} ${ITEMS[k as ItemId].name}`).join(', ') : '';
        arrivals.show(() => {
          ui.toast(`Discovered: ${e.name}`, '#ffcf4a');
          if (gift) ui.toast(`Codex reward: ${gift}`, '#9ff6a0');
          fx.burst(game.body.x, game.body.y - 1.5, '#ffcf4a', 16, 6);
        });
        saveNow();
        break;
      }
      case 'trophy':
        ui.toast(`${WARDEN_FORMS[e.form].title} trophy set on your pad (${e.n}/${WARDEN_FORM_IDS.length}).`, '#ffd36a', 6, 'award');
        saveNow();
        break;
      case 'elitespot':
        ui.toast(eliteNotice(e.kind, e.mod, e.form), ELITES[e.mod].color, 5, 'teach');
        fx.ring(e.x, e.y, 1.6, ELITES[e.mod].color);
        break;
      case 'squadspot':
        ui.toast(`${ENEMIES[e.kinds[0]].name} + ${ENEMIES[e.kinds[1]].name}: ${e.tip}`, SQUAD_COLOR, 5, 'teach');
        fx.ring(e.x, e.y, 1.6, SQUAD_COLOR);
        break;
      case 'teach':
        // First sight of a new enemy kind: name its pattern once, ring it so the eye finds it.
        ui.toast(TEACH[e.kind], '#ffcf4a', 5, 'teach');
        fx.ring(e.x, e.y, 1.4, '#ffcf4a');
        break;
      case 'fallwarn':
        // Grains trickle from under a loose block before it drops (the telegraph).
        fx.dust(e.x + 0.5, e.y + 1, TILE_COLORS[e.tile] ?? '#c9b48a', 4, 0.8);
        break;
      case 'pour':
        // A whole drift is coming down: a cloud at the lip and one rolling kick.
        fx.dust(e.x, e.y + 1, TILE_COLORS[e.tile] ?? '#c9b48a', 24, 3.5);
        fx.addShake(0.3);
        break;
      case 'bloomgrow':
        fx.burst(e.x + 0.5, e.y + 0.5, '#d86cff', 6, 2);
        break;
      case 'bloomclean':
        // A green spark where the growth goes, and a puff at the machine that ate it.
        fx.burst(e.x + 0.5, e.y + 0.5, '#6affd8', 7, 2.5);
        fx.burst(e.cx + 0.5, e.cy, '#d8fff4', 2, 1.5);
        break;
      case 'gravon':
        // The field dies: a flash at the core, a thump and a line.
        fx.burst(e.x + 0.5, e.y + 0.5, '#8fa8ff', 26, 7);
        fx.addShake(0.45);
        ui.toast('Core broken: gravity is back', '#b4c4ff', 2.6, 'gravon');
        break;
      case 'bloomwither':
        // The heart gives out: every strand bursts to dust at once.
        for (const c of e.cells) fx.burst(c.x + 0.5, c.y + 0.5, '#d86cff', 3, 3);
        fx.addShake(0.45);
        ui.toast('Heart broken: the bloom withers', '#e79cff', 2.8, 'bloom');
        break;
      case 'falland':
        fx.dust(e.x + 0.5, e.y + 1, TILE_COLORS[e.tile] ?? '#c9b48a', 6, 2.5);
        fx.addShake(0.12);
        break;
      case 'fallbreak':
        fx.burst(e.x + 0.5, e.y + 0.5, TILE_COLORS[e.tile] ?? '#c9b48a', 10, 4);
        if (e.player) fx.addShake(0.3);
        break;
      case 'enemyslam':
        // The hulk's slam lands: a frost shockwave as wide as its reach so the dodge reads.
        fx.slamImpact(e.x, e.y, 0.55, e.radius, TILE_COLORS[game.world.get(Math.floor(e.x), Math.floor(e.y + 0.05))] ?? '#c9e8ff', '#9fe8ff', null);
        fx.addShake(e.hit ? 0.45 : 0.25);
        break;
      case 'surface':
        // A borer breaks out: grit sprays from the hole.
        fx.dust(e.x, e.y, '#c9a37a', 10, 3);
        fx.burst(e.x, e.y - 0.3, '#ffd27a', 8, 4);
        fx.addShake(0.15);
        break;
      case 'rampaw':
        fx.dust(e.x, e.y, '#b9a6d8', 6, 2);
        break;
      case 'heapsplit':
        // The pile bursts: rust grit and bright shavings.
        fx.burst(e.x, e.y, '#d98a4a', 12, 5);
        fx.burst(e.x, e.y, '#e4ecfa', 8, 6);
        fx.addShake(0.15);
        break;
      case 'ramcrash':
        // Head first into the wall: chips, grit and a jolt.
        fx.dust(e.x, e.y + 0.3, '#b9a6d8', 12, 3);
        fx.burst(e.x, e.y, '#e8dcff', 10, 5);
        fx.addShake(0.2);
        break;
      case 'beamfire':
        fx.tracer(e.x, e.y, e.tx, e.ty, '#ff3a5a');
        fx.burst(e.tx, e.ty, '#ff8aa0', 6, 4);
        if (e.hit) fx.addShake(0.25);
        break;
      case 'snatch':
        fx.text(e.x, e.y - 0.3, `-${e.n} ${ITEMS[e.item].name}`, '#ff9a3c');
        fx.burst(e.x, e.y + 0.8, ITEMS[e.item].color, 8, 4);
        ui.toast(`Snatched ${e.n} ${ITEMS[e.item].name}! Catch it to get them back`, '#ff9a3c', 3, 'snatch');
        break;
      case 'snatchback':
        fx.text(e.x, e.y - 0.3, `${e.n} ${ITEMS[e.item].name} freed`, '#7ff4ff');
        fx.burst(e.x, e.y, ITEMS[e.item].color, 14, 5);
        break;
      case 'snatchgone':
        fx.burst(e.x, e.y, '#c49a62', 14, 4);
        ui.toast('The snatcher dug away with the sack', '#c9a37a', 2.4, 'snatch');
        break;
      case 'wardclank':
        fx.burst(e.x, e.y, '#d8bcff', 6, 3);
        break;
      case 'siphonback':
        fx.text(e.x, e.y - 0.3, `+${e.n} BAT`, '#7ff4ff');
        fx.burst(e.x, e.y, '#7ff4ff', 14, 5);
        break;
      case 'lobthrow':
        fx.burst(e.x, e.y, '#ff8a2a', 8, 3);
        break;
      case 'lobsplat':
        // Molten spatter as wide as the reach, so the dodge reads.
        fx.burst(e.x, e.y - 0.2, '#ff8a2a', 18, 6);
        fx.burst(e.x, e.y - 0.2, '#ffe27a', 8, 4);
        fx.ring(e.x, e.y, e.radius, '#ff9a3c', 0.25);
        fx.addShake(e.hit ? 0.35 : 0.15);
        break;
      case 'tickburst':
        fx.burst(e.x, e.y, '#ff9a3c', 22, 7);
        fx.burst(e.x, e.y, '#ffe14a', 10, 4);
        fx.ring(e.x, e.y, e.radius, '#ffb02a', 0.3);
        fx.addShake(e.hit ? 0.5 : 0.3);
        break;
      case 'shieldblock':
        // Sparks fly back at the attacker, with a word the first-time player understands.
        fx.burst(e.x - e.dir * 0.1, e.y, '#e6eefc', 6, 5);
        fx.text(e.x, e.y - 0.5, 'BLOCKED', '#c9d6f0');
        break;
      case 'teachtouch':
        ui.toast('That one was a warning: next touch hurts', '#ff9a3c', 2.4, 'teach');
        fx.ring(e.x, e.y, 1, '#ff9a3c');
        break;
      case 'lore':
        ui.toast(e.text, '#9ff6ff', 6);
        fx.burst(game.body.x, game.body.y - 1.5, '#36e0e8', 10, 4);
        break;
      case 'nightfall':
        ui.toast('Night falls: drones hunt the surface', '#b06bff');
        break;
      case 'dawn':
        ui.toast('Dawn breaks', '#ffcf4a');
        break;
      case 'raidstart':
        ui.toast(`${RAID_THEMES[e.theme].name.toUpperCase()}! ${e.n} raiders from the ${e.side < 0 ? 'west' : 'east'}: defend the base`, '#ff5a5a', 4, 'raid');
        break;
      case 'raidwarn':
        ui.toast(`${RAID_THEMES[e.theme].name} tonight: ${e.n} raiders from the ${e.side < 0 ? 'west' : 'east'} in ${e.secs} s`, '#ff9a3c', 4, 'raid');
        break;
      case 'raidchew':
        fx.burst(e.x + 0.5, e.y + 0.5, TILE_COLORS[e.tile] ?? '#888', 8, 4);
        ui.toast('A raider knocked a block loose', '#ff9a3c', 1.5, 'raidchew');
        break;
      case 'raidclear': {
        ui.showStory(raidCard(e), '#7dffb0');
        if (e.blueprint) ui.toast(`Blueprint found: ${e.blueprint} (workshop)`, '#ffcf4a', 6, 'blueprint');
        fx.burst(game.body.x, game.body.y - 1.5, '#7dffb0', 16, 5);
        saveNow();
        break;
      }
      case 'npcarrive':
        ui.toast(`${NPC_INFO[e.kind].name} the ${NPC_INFO[e.kind].title} moved in!`, '#ffd23a', 4);
        break;
      case 'npcleave':
        ui.toast(`${NPC_INFO[e.kind].name} moved out: the room is no longer a home`, '#ff9a3c', 4);
        break;
      case 'npctalk':
        if (ui.screen === 'play' && !ui.shopOpen) {
          ui.invOpen = false;
          ui.shopOpen = true;
          ui.setShopTab('trade');
          // Jump to the rows this robot posts (the Medic's sit below the Trader's).
          ui.shopScroll = Math.max(0, tradeEntries(game).findIndex((t) => entryNpc(t) === e.kind));
        }
        break;
      case 'trade':
        break;
      case 'quest':
        ui.toast(`${NPC_INFO[e.npc].name}: "${e.quest.done}"`, '#7dffb0', 6, 'goal');
        ui.toast(`Quest done: ${e.quest.title}. Reward: ${giftText(e.quest.reward)}`, '#ffd23a', 5, 'award');
        break;
      case 'merchant':
        if (e.here) ui.toast(`${NPC_INFO.merchant.name} the merchant drone landed on the pad: today's stock is in TRADE`, '#5ad8ff', 5);
        else ui.toast(`${NPC_INFO.merchant.name} flew off. New stock tomorrow morning`, '#8a90a2', 3);
        break;
      case 'roomready':
        ui.toast('Room complete! A robot can move in here soon', '#7dffb0', 4);
        fx.burst(e.x + 0.5, e.y + 0.5, '#ffe08a', 14, 4);
        break;
      case 'raidend':
        ui.toast('The raiders retreat', '#c9d0e4', 2, 'raid');
        break;

      case 'recallstart':
        ui.toast('Beaming home... hold still', '#36e0e8');
        break;
      case 'recallcancel':
        ui.toast('Beam cancelled', '#ff9a3c');
        break;
      case 'recall':
        fx.burst(game.body.x, game.body.y - 1, '#36e0e8', 30, 8);
        renderer.beamArrive(game.body.x, game.body.y);
        fx.dust(game.body.x, game.body.y - 0.1, '#9fdfe8', 8, 5, -1);
        fx.dust(game.body.x, game.body.y - 0.1, '#9fdfe8', 8, 5, 1);
        fx.addShake(0.25);
        ui.toast('Back at the pad', '#36e0e8');
        break;
      default:
        break;
    }
  };

  let last = performance.now();
  let acc = 0;
  let clock = 0;
  let errors = 0;
  let saveTimer = 0;

  /** The controller's menu cursor: a cyan ring with a dot, dark-edged so it reads on any panel. */
  const drawPadCursor = (c: CanvasRenderingContext2D, x: number, y: number): void => {
    for (const [color, width] of [['#05070d', 5], ['#7df0ff', 2]] as const) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.arc(x, y, 10, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#ffffff';
    c.fillRect(x - 2, y - 2, 4, 4);
  };

  const frame = (now: number): void => {
    try {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      clock += dt;
      const menu = ui.screen !== 'play' || ui.shopOpen || ui.invOpen || ui.mapOpen || ui.settingsOpen || ui.dronesOpen || !!game.chestOpen || !!game.garageOpen;
      if (input.pollPad(dt, menu)) ui.toast('Controller on: right stick aims, X uses, Start opens settings', '#5ad8ff', 5);
      ui.padMode = input.padMode;
      ui.wheel = ui.screen === 'play' && !menu && input.wheel?.open ? input.wheel : null;
      if (ui.screen === 'play') {
        acc += dt;
        let steps = 0;
        while (acc >= FIXED_DT && steps < 6) {
          // The map pauses the dive (single player, no reason to punish looking).
          if (!ui.mapOpen && !ui.settingsOpen) {
            const c = ui.shopOpen || ui.invOpen || ui.dronesOpen ? NO_CONTROLS : input.read();
            ui.learned.held('move', c.moveX !== 0);
            ui.learned.held('jump', c.jump);
            ui.learned.held('dig', c.dig);
            ui.learned.held('build', c.place);
            game.step(FIXED_DT, c);
          }
          acc -= FIXED_DT;
          steps++;
        }
        if (steps === 6) acc = 0;
        if (ui.shopOpen && !game.canShop()) ui.shopOpen = false;
        if (ui.dronesOpen && !game.isAtBase()) ui.dronesOpen = false;
      }
      for (const e of game.drainEvents()) handle(e);
      if (ui.screen === 'play' && !ui.mapOpen) {
        const b = game.body;
        fx.scorchSmoke(dt, scorchK(game.scorch), b.x, b.y - BODY_H + 0.3);
        fx.footsteps(dt, b.onGround && Math.abs(b.vx) > 2 && !game.riding && !game.inLiquid, b.x, b.y, game.facing, groundColor());
        const bc = game.boss;
        if (bc) {
          const bd = BOSSES[bc.id];
          fx.bossCharge(dt, charging(bc), bc.x, bc.y, bc.facing, bd.flying, bd.h, TILE_COLORS[game.world.get(Math.floor(bc.x), Math.floor(bc.y + 0.05))] ?? '#c9a35a', bd.accent);
        } else fx.bossCharge(dt, false, 0, 0, 1, false, 0, '', '');
        fx.vehicleTrail(dt, game.riding ? game.vehicle : null, b.x, b.y, game.facing, b.vx, b.vy, b.onGround, groundColor());
        fx.wallSlideTrail(dt, game.wallSlide, b.x, b.y, groundColor());
        fx.fuseSparks(dt, game.fuses);
        liquidFx(dt);
        // A rumbling cone shakes the ground harder as it nears erupting.
        const rs = game.rumbleState();
        if (rs && Math.abs(rs.x - b.x) < 30) fx.shake = Math.max(fx.shake, 0.1 + 0.25 * rs.k);
        if (rs && Math.random() < dt * 6) fx.smoke(rs.x, rs.y - 0.4, '#3a3230', 2);
      } else prevLiquid = game.inLiquid;
      fx.update(dt);
      ui.update(dt);
      ui.learned.tick(dt);
      renderer.follow(game, dt);
      if (ui.screen === 'play') {
        // Walking into a spore garden names the place once (area title card, areatitle.ts).
        if (game.inGarden && !wasGarden) ui.areaTitle.show('Fungal Caverns', 'Spore garden: caps bounce, haze steals breath', '#b6f39a');
        wasGarden = game.inGarden;
        if (game.inDunes && !wasDunes) ui.areaTitle.show('Dune Sea', 'Buried sand: break in from the side, or it pours in', '#f0d08a');
        wasDunes = game.inDunes;
        if (game.inDrowned && !wasDrowned) ui.areaTitle.show('Flooded Ruins', 'Drowned hall: swim, or dig the sluice to drain it', '#8fd4ff');
        wasDrowned = game.inDrowned;
        if (game.inOrbital && !wasOrbital) ui.areaTitle.show('Orbital Wreck', 'Weak gravity: leap high. The core holds it off', '#b4c4ff');
        wasOrbital = game.inOrbital;
        if (game.inBloom && !wasBloom) ui.areaTitle.show('Corrupted Zone', 'Hollow bloom: it creeps and drains. Break the heart', '#e79cff');
        wasBloom = game.inBloom;
        const col = Math.max(0, Math.min(game.world.w - 1, Math.floor(game.body.x)));
        musicMood = { biome: game.world.biome[col] ?? 0, layer: game.depth > 8 ? game.layer : 0, night: isNight(game.time), boss: !!game.boss, bossId: game.boss?.id, fungal: game.inGarden, dunes: game.inDunes, drowned: game.inDrowned, bloom: game.inBloom, orbital: game.orbitalHum, echo: game.rebooted };
        sfx.updateMusic(musicMood);
      }
      renderer.zipLabel = ui.touch ? 'RIDE' : `${input.padMode ? 'L3' : capLabel(game.keys.interact)} RIDE`;
      const mouseAim = input.mouse.has && ui.screen === 'play' && !ui.touch ? renderer.screenToTile(input.mouse.x * dpr, input.mouse.y * dpr) : null;
      renderer.draw(game, fx, input.padMode ? input.padTarget : mouseAim ?? input.autoTarget, clock);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ui.hover = input.mouse.has && !ui.touch ? { x: input.mouse.x, y: input.mouse.y } : null;
      // Items lying in the world name themselves under the mouse.
      // Not under an open window: the map, bag or workshop covers the world, so its blocks stay quiet.
      const wp = ui.hover && ui.screen === 'play' && !menu ? renderer.screenToWorld(input.mouse.x * dpr, input.mouse.y * dpr) : null;
      const hd = wp ? dropAt(game.drops, wp.x, wp.y) : null;
      ui.worldTip = hd ? itemTip(hd.item, hd.n) : null;
      // A block or machine names itself once the mouse rests on it (never while a button is held,
      // nor during a boss fight, a raid or a story card, which it would cover).
      // A button under the mouse covers the world: no block tip on top of the hotbar.
      const ht = wp && !ui.hit(input.mouse.x, input.mouse.y) ? { x: Math.floor(wp.x), y: Math.floor(wp.y) } : null;
      const seen = ht && ht.x >= 0 && ht.y >= 0 && ht.x < game.world.w && ht.y < game.world.h && game.fog.isSeen(ht.x, ht.y) ? ht : null;
      if (tileDwell.update(dt, seen, input.pressing || !!game.boss || !!game.raid || !!ui.storyCard) && !hd && seen) ui.worldTip = tileTip(game.world.get(seen.x, seen.y), game.derived.digPower, game.upgrades.pick ?? 0, promptKeys(game.keys, input.padMode));
      ui.draw(ctx, game, canvas.clientWidth, canvas.clientHeight, clock);
      if (input.padCursor) drawPadCursor(ctx, input.padCursor.x, input.padCursor.y);
      const st = input.stick();
      if (st) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(st.ox, st.oy, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(54,224,232,0.45)';
        ctx.beginPath();
        ctx.arc(st.ox + Math.max(-36, Math.min(36, st.x - st.ox)), st.oy + Math.max(-36, Math.min(36, st.y - st.oy)), 18, 0, Math.PI * 2);
        ctx.fill();
      }

      saveTimer += dt;
      if (saveTimer > 5) {
        saveTimer = 0;
        saveNow();
      }
      errors = 0;
    } catch (err) {
      errors++;
      console.error(err);
      if (errors > 5) {
        fatal(err);
        return;
      }
    }
    requestAnimationFrame(frame);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveNow();
    else last = performance.now();
  });
  window.addEventListener('pagehide', saveNow);
  window.addEventListener('error', (e) => console.error('Uncaught', e.error ?? e.message));

  if (new URLSearchParams(location.search).has('e2e')) {
    (window as unknown as { __terrabound: unknown }).__terrabound = { game, ui, renderer, input, act, fx, mood: () => musicMood };
  }
  requestAnimationFrame(frame);
}

try {
  boot();
} catch (err) {
  fatal(err);
}
