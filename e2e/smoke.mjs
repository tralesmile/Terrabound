// End-to-end smoke test: serves ./dist, drives the real game in headless Chrome with real input events.
// Run with: npm run build && npm run e2e   (CHROME_PATH overrides the browser binary)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'e2e', 'out');
fs.mkdirSync(out, { recursive: true });
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/ missing - run `npm run build` first');
  process.exit(2);
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = path.join(dist, decodeURIComponent(url.pathname));
  if (!p.startsWith(dist)) {
    res.writeHead(403).end();
    return;
  }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/?e2e=1`;

const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
  if (!ok) failures.push(name);
};

/** Shows two toasts (one long) and checks the pills sit left of every HUD button and below the bars. */
async function toastCheck(page, label, shot) {
  await page.evaluate(() => {
    const { ui, game: g } = window.__terrabound;
    // Keep live toasts (a teacher enemy's lesson) out of the layout checks below.
    g.enemies = [];
    g['spawnCd'] = 30;
    ui.toasts = [];
    ui.toast('Banked 128 items', '#9ff6a0', 6);
    ui.toast('Pack full: drop or bank 2 Crystal, 3 Iron scrap, 1 Plasma cell and a long tail of other loot', '#ff9a3c', 6);
  });
  await page.waitForTimeout(450);
  const r = await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    const pills = ui.toastRects;
    const btns = ui.rects.filter((b) => ['mute', 'map', 'recall', 'settings'].includes(b.a.k));
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const overlap = pills.some((p) => btns.some((b) => hit(p, b)));
    const overlapEach = pills.length === 2 && !hit(pills[0], pills[1]);
    return { n: pills.length, overlap, apart: overlapEach, left: pills.every((p) => p.x >= 0), top: Math.min(...pills.map((p) => p.y)), btns: btns.length };
  });
  check(`${label}: two toast pills, left-aligned, clear of the buttons and of each other`, r.n === 2 && !r.overlap && r.apart && r.left && r.btns >= 2 && r.top > 40, JSON.stringify(r));
  await page.screenshot({ path: path.join(out, shot) });
  // Arrival: a place, its codex gift and the award it unlocks fold into one pill.
  await page.evaluate(() => {
    const { ui, game: g } = window.__terrabound;
    // Live game toasts (a teacher enemy's first-sight lesson) would add pills: clear enemies, hold spawns.
    g.enemies = [];
    g['spawnCd'] = 30;
    ui.toasts = [];
    ui.toast('Discovered: Overgrown Ruins', '#ffcf4a', 6);
    ui.toast('Codex reward: 2 Crystal, 3 Iron scrap, 1 Plasma cell', '#9ff6a0', 6);
    ui.toast('Award: Scout! Gift in stash: 4 Crystal', '#e0a060', 6);
  });
  await page.waitForTimeout(450);
  const m = await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    const btns = ui.rects.filter((b) => ['mute', 'map', 'recall', 'settings'].includes(b.a.k));
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const p = ui.toastRects;
    return { n: p.length, extras: ui.toasts[0]?.extras?.map((e) => e.text) ?? [], h: p[0]?.h ?? 0, overlap: p.some((q) => btns.some((b) => hit(q, b))) };
  });
  check(`${label}: discovery + codex gift + award show as one pill with two follow-up lines`, m.n === 1 && m.extras.length === 2 && m.extras[0].startsWith('+ 2 Crystal') && m.extras[1] === 'Award: Scout! +4 Crystal' && !m.overlap, JSON.stringify(m));
  await page.screenshot({ path: path.join(out, shot.replace('.png', '-merged.png')) });
  // Ghost: a long toast older than 2.5 s folds to a faint one-line strip under the fresh one.
  await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    ui.toasts = [];
    ui.toast('The Plasma gate has opened: dive deeper to reach the next layer of the planet', '#ffcf4a', 8);
    ui.toasts[0].age = 3.4;
    ui.toast('Banked 12 items', '#9ff6a0', 6);
  });
  await page.waitForTimeout(150);
  const gh = await page.evaluate(() => window.__terrabound.ui.toastRects.map((r) => ({ y: Math.round(r.y), h: Math.round(r.h), w: Math.round(r.w) })));
  check(`${label}: an old toast folds to a slim ghost line below the fresh pill`, gh.length === 2 && gh[1].h < gh[0].h * 0.75 && gh[1].y > gh[0].y, JSON.stringify(gh));
  await page.screenshot({ path: path.join(out, shot.replace('.png', '-ghost.png')) });
  await page.evaluate(() => (window.__terrabound.ui.toasts = []));
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });

/** A click the sim cannot miss: it only samples held state once per frame, so hold for ~4 frames. */
async function holdClick(page, x, y, ms = 70) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/**
 * Frame-time probe: median and p95 ms of 60 renderer.draw calls of the scene as it stands, each
 * forced to raster with a 1 px readback (draw() alone only records commands). With `plain`, the
 * player is first moved to the pad (a quiet reference scene) and put back afterwards. Compare a
 * scene against plain in the same browser so machine speed cancels out.
 */
async function timeFrames(page, plain = false) {
  return page.evaluate(async (atPad) => {
    const { game, renderer, fx } = window.__terrabound;
    const c = document.getElementById('game').getContext('2d');
    const home = { x: game.body.x, y: game.body.y };
    const go = async (x, y) => {
      game.body.x = x;
      game.body.y = y;
      game.body.vx = game.body.vy = 0;
      renderer.camX = x;
      renderer.camY = y;
      for (let i = 0; i < 20; i++) await new Promise((r) => requestAnimationFrame(r));
    };
    const w = game.world;
    if (atPad) await go(w.padX + 0.5, w.surface[w.padX] - 0.01);
    const ms = [];
    let t = performance.now() / 1000;
    for (let i = 0; i < 60; i++) {
      t += 1 / 60;
      fx.update(1 / 60);
      const a = performance.now();
      renderer.draw(game, fx, null, t);
      c.getImageData(0, 0, 1, 1);
      ms.push(performance.now() - a);
    }
    if (atPad) await go(home.x, home.y);
    ms.sort((p, q) => p - q);
    return { median: +ms[30].toFixed(2), p95: +ms[57].toFixed(2) };
  }, plain);
}

async function tileToCss(page, tx, ty) {
  return page.evaluate(
    ([tx, ty]) => {
      const t = window.__terrabound;
      const r = t.renderer;
      const canvas = document.getElementById('game');
      const dpr = r.w / canvas.clientWidth;
      const ts = 16 * r.scale;
      return { x: (r.w / 2 + (tx + 0.5 - r.camX) * ts) / dpr, y: (r.h / 2 + (ty + 0.5 - r.camY) * ts) / dpr };
    },
    [tx, ty],
  );
}

async function openPage(context, errors) {
  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text());
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(base);
  await page.waitForFunction(() => window.__terrabound, null, { timeout: 10000 });
  return page;
}

try {
  // ---------- Desktop ----------
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  let page = await openPage(ctx, errors);
  check('game boots and exposes debug hook', true);
  await page.waitForTimeout(300);
  const firstVisit = await page.evaluate(() => ({ screen: window.__terrabound.ui.screen, hello: window.__terrabound.ui.toasts.some((t) => t.text.startsWith('TERRABOUND')) }));
  await page.screenshot({ path: path.join(out, '01-first-visit.png') });
  check('a first-ever visit drops straight into play with one line of welcome', firstVisit.screen === 'play' && firstVisit.hello, JSON.stringify(firstVisit));
  // The arrival card ("Discovered: ...") waits for the first dig, so the welcome is read alone.
  const arrivalCard = () => page.evaluate(() => window.__terrabound.ui.toasts.some((t) => t.text.startsWith('Discovered')));
  const heldBefore = await arrivalCard();
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.events.push({ t: 'break', x: Math.floor(g.body.x) + 6, y: Math.floor(g.body.y), tile: 1 });
  });
  await page.waitForTimeout(200);
  const heldAfter = await arrivalCard();
  check('the first arrival card is held until the first dig', !heldBefore && heldAfter, JSON.stringify({ heldBefore, heldAfter }));
  // From the second visit the title screen greets you.
  await page.reload();
  await page.waitForFunction(() => window.__terrabound, null, { timeout: 10000 });
  await page.screenshot({ path: path.join(out, '01-title.png') });
  check('a returning visit starts on the title screen', (await page.evaluate(() => window.__terrabound.ui.screen)) === 'title');

  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  check('any key starts the game', (await page.evaluate(() => window.__terrabound.ui.screen)) === 'play');
  await page.waitForTimeout(100);
  const dIcons = await page.evaluate(() => {
    const rs = window.__terrabound.ui.rects.filter((r) => ['settings', 'mute', 'map'].includes(r.a.k));
    return { n: rs.length, square: rs.every((r) => Math.abs(r.w - r.h) < 0.5), right: Math.max(...rs.map((r) => r.x + r.w)), width: Math.max(...rs.map((r) => r.x + r.w)) - Math.min(...rs.map((r) => r.x)) };
  });
  check('desktop HUD: cog, sound and map are square glyph buttons at the right edge', dIcons.n === 3 && dIcons.square && dIcons.right > 1200 && dIcons.width < 160, JSON.stringify(dIcons));
  // Glyphs carry no words: hovering one on desktop names it (with its key).
  const mapR = await page.evaluate(() => { const r = window.__terrabound.ui.rects.find((q) => q.a.k === 'map'); return r && { x: r.x, y: r.y, w: r.w, h: r.h }; });
  await page.mouse.move(mapR.x + mapR.w / 2, mapR.y + mapR.h / 2);
  await page.waitForTimeout(150);
  const hoverMap = await page.evaluate(() => window.__terrabound.ui.hoverShown);
  await page.screenshot({ path: path.join(out, '06e-hud-hover.png'), clip: { x: 900, y: 0, width: 380, height: 160 } });
  await page.mouse.move(640, 420);
  await page.waitForTimeout(150);
  const hoverOff = await page.evaluate(() => window.__terrabound.ui.hoverShown);
  // Hurt flash: the suit tints red (readable shape), never a flat white silhouette.
  const hurtPx = await page.evaluate(async () => {
    const { game, renderer } = window.__terrabound;
    renderer.reduceFlash = true;
    game.iframes = 2;
    await new Promise((r) => setTimeout(r, 120));
    const c = document.querySelector('canvas');
    const p = renderer.worldToScreen(game.body.x, game.body.y);
    const s = renderer.scale;
    const d = c.getContext('2d').getImageData(Math.round(p.x - 10 * s), Math.round(p.y - 26 * s), Math.round(20 * s), Math.round(26 * s)).data;
    let white = 0;
    let red = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 245 && d[i + 1] > 245 && d[i + 2] > 245) white++;
      else if (d[i] > 150 && d[i] > d[i + 1] * 1.5 && d[i] > d[i + 2] * 1.5) red++;
    }
    return { white, red };
  });
  await page.screenshot({ path: path.join(out, '05c-hurt-tint.png') });
  await page.evaluate(() => { const t = window.__terrabound; t.renderer.reduceFlash = false; t.game.iframes = 0; });
  check('the hurt flash tints the suit red instead of a white silhouette', hurtPx.red > 40 && hurtPx.white < 20, JSON.stringify(hurtPx));
  check('hovering a HUD glyph on desktop shows its name and key, moving off hides it', hoverMap.startsWith('Map (') && hoverOff === '', JSON.stringify({ hoverMap, hoverOff }));

  // Walk right with real key input.
  const x0 = await page.evaluate(() => window.__terrabound.game.body.x);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(1100);
  const stepDust = await page.evaluate(() => window.__terrabound.fx.particles.length);
  await page.keyboard.up('KeyD');
  check('running kicks up footstep dust', stepDust > 0, `particles ${stepDust}`);
  const x1 = await page.evaluate(() => window.__terrabound.game.body.x);
  check('walking moves the player', x1 > x0 + 3, `x ${x0.toFixed(1)} -> ${x1.toFixed(1)}`);

  // Jump.
  const y0 = await page.evaluate(() => window.__terrabound.game.body.y);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(150);
  const yUp = await page.evaluate(() => window.__terrabound.game.body.y);
  await page.keyboard.up('KeyW');
  check('jumping lifts the player', yUp < y0 - 0.5, `y ${y0.toFixed(2)} -> ${yUp.toFixed(2)}`);
  const squashed = await page
    .waitForFunction(() => window.__terrabound.fx.squashLeft > 0, null, { polling: 'raf', timeout: 1500 })
    .then(() => true, () => false);
  if (squashed) await page.screenshot({ path: path.join(out, "02a-landing.png") });
  check('landing squashes the sprite', squashed);
  await page.waitForTimeout(600);

  // Dig the tile under the feet with the real mouse.
  const target = await page.evaluate(() => {
    const g = window.__terrabound.game;
    return { tx: Math.floor(g.body.x), ty: Math.floor(g.body.y) };
  });
  const before = await page.evaluate(([tx, ty]) => window.__terrabound.game.world.get(tx, ty), [target.tx, target.ty]);
  const pos = await tileToCss(page, target.tx, target.ty);
  await page.mouse.move(pos.x, pos.y);
  await page.evaluate(() => (window.__terrabound.renderer.crackShown = 0));
  await page.mouse.down();
  // The drilled block cracks in visible stages before it breaks (digfx.ts).
  const cracked = await page
    .waitForFunction(() => window.__terrabound.renderer.crackShown >= 2, null, { polling: 'raf', timeout: 1500 })
    .then(() => true, () => false);
  if (cracked) await page.screenshot({ path: path.join(out, '02c-dig-crack.png'), clip: { x: Math.max(0, pos.x - 96), y: Math.max(0, pos.y - 120), width: 192, height: 192 } });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, '02-digging.png') });
  // First-minute controls: a keycap strip that fits the screen, then gets out of the way.
  const hintAt = async (secs) => {
    await page.evaluate((v) => { window.__terrabound.game.stats.playTime = v; }, secs);
    await page.waitForTimeout(150);
    return page.evaluate(() => ({ bar: window.__terrabound.ui.hintBar, w: window.innerWidth, h: window.innerHeight }));
  };
  const playedWas = await page.evaluate(() => window.__terrabound.game.stats.playTime);
  const early = await hintAt(5);
  await page.screenshot({ path: path.join(out, '02h-hint-bar.png') });
  const late = await hintAt(60);
  // A French keyboard: the same physical keys print Z and Q, and the prompts follow once pressed.
  await page.evaluate(() => {
    const send = (type, code, key) => window.dispatchEvent(new KeyboardEvent(type, { code, key }));
    for (const [code, key] of [['KeyA', 'q'], ['KeyD', 'd']]) {
      send('keydown', code, key);
      send('keyup', code, key);
    }
  });
  const french = await hintAt(5);
  await page.screenshot({ path: path.join(out, '02h2-hint-bar-azerty.png') });
  await page.evaluate(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', key: 'a' }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', key: 'a' }));
  });
  const english = await hintAt(5);
  await hintAt(playedWas);
  check('movement keycaps name what the player keyboard prints', french.bar?.move === 'Q D' && english.bar?.move === 'A D', JSON.stringify({ french: french.bar?.move, english: english.bar?.move }));
  check(
    'the first-minute controls show as keycaps inside the screen, then go away',
    !!early.bar && early.bar.n >= 6 && early.bar.x >= 0 && early.bar.x + early.bar.w <= early.w && early.bar.y + early.bar.h <= early.h && late.bar === null,
    JSON.stringify({ early, late }),
  );
  await page.mouse.up();
  // Chips leave one by one as their controls get used.
  await hintAt(5);
  await page.evaluate(() => {
    const learned = window.__terrabound.ui.learned;
    for (let i = 0; i < 3; i++) learned.use('move');
    for (let i = 0; i < 3; i++) learned.use('dig');
  });
  await page.waitForTimeout(1000);
  const fewer = await hintAt(5);
  await page.screenshot({ path: path.join(out, '02h3-hint-bar-learned.png') });
  check('controls you have used leave the hint strip', !!fewer.bar && !fewer.bar.ids.includes('move') && !fewer.bar.ids.includes('dig') && fewer.bar.ids.includes('pack'), JSON.stringify(fewer.bar?.ids));
  await page.evaluate(() => { const u = window.__terrabound.ui; u.learned.age = {}; u.learned.uses = {}; });
  await hintAt(playedWas);
  const after = await page.evaluate(([tx, ty]) => window.__terrabound.game.world.get(tx, ty), [target.tx, target.ty]);
  const carried = await page.evaluate(() => Object.values(window.__terrabound.game.carried).reduce((a, b) => a + (b ?? 0), 0));
  check('mouse digging removes the block', before !== 0 && after === 0, `tile ${before} -> ${after}`);
  check('the drilled block shows a growing crack before it breaks', cracked);
  check('mined block lands in the pack', carried >= 1, `carried ${carried}`);
  const brk = await page.evaluate(() => ({ n: window.__terrabound.fx.breaks, style: window.__terrabound.fx.lastBreak }));
  check('breaking a block throws per-material debris', brk.n >= 1 && ['dirt', 'stone', 'metal', 'crystal', 'wood', 'leaf', 'tech'].includes(brk.style), JSON.stringify(brk));
  // Catch the debris in flight: dig the next tile down and screenshot as soon as it breaks.
  {
    const n0 = brk.n;
    await page.waitForTimeout(500); // let the player settle into the hole so the camera is still
    const feet = await page.evaluate(() => ({ tx: Math.floor(window.__terrabound.game.body.x), ty: Math.floor(window.__terrabound.game.body.y) }));
    const pos2 = await tileToCss(page, feet.tx, feet.ty + 1); // feet rest on the top of the tile below
    await page.mouse.move(pos2.x, pos2.y);
    await page.mouse.down();
    const caught = await page.waitForFunction((n) => window.__terrabound.fx.breaks > n, n0, { polling: 'raf', timeout: 10000 }).then(() => true, () => false);
    await page.mouse.up();
    await page.waitForTimeout(60);
    if (caught) await page.screenshot({ path: path.join(out, '02b-break-debris.png') });
    const live = await page.evaluate(() => window.__terrabound.fx.particles.length);
    check('debris is in the air right after a break', caught && live >= 6, JSON.stringify({ caught, live }));
  }
  // Dig-power tiers: a core shard under the feet will not budge for a starter drill and says why.
  {
    // Tile id read from the table (no literal ids in checks; see LESSONS run 70).
    const CORE_ORE = Number(fs.readFileSync(path.join(root, 'src/sim/tiles.ts'), 'utf8').match(/CORE_ORE: (\d+)/)[1]);
    await page.waitForTimeout(400);
    const spot = await page.evaluate((id) => {
      const { game: g, ui } = window.__terrabound;
      const tx = Math.floor(g.body.x);
      const ty = Math.floor(g.body.y);
      ui.toasts = [];
      const old = g.world.get(tx, ty);
      g.world.set(tx, ty, id);
      return { tx, ty, old, id, pick: g.upgrades.pick ?? 0, set: g.world.get(tx, ty) };
    }, CORE_ORE);
    const pos3 = await tileToCss(page, spot.tx, spot.ty);
    await page.mouse.move(pos3.x, pos3.y);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    const hard = await page.evaluate(([tx, ty, old]) => {
      const { game: g, ui } = window.__terrabound;
      const r = { tile: g.world.get(tx, ty), toast: ui.toasts.map((t) => t.text).join('|') };
      g.world.set(tx, ty, old);
      return r;
    }, [spot.tx, spot.ty, spot.old]);
    check('a starter drill skids off a core shard and names the Drill bit level it needs', spot.pick < 3 && hard.tile === CORE_ORE && hard.toast.includes('Drill bit Lv 3'), JSON.stringify({ spot, hard }));
  }
  // Charges and pressure plate: placed beside the player, drawn, and a screenshot is kept for review.
  {
    const tilesSrc = fs.readFileSync(path.join(root, 'src/sim/tiles.ts'), 'utf8');
    const id = (n) => Number(tilesSrc.match(new RegExp(`\\b${n}: (\\d+),`))[1]);
    const ids = { CHARGE: id('CHARGE'), PLATE: id('PLATE'), AIR: id('AIR') };
    const placed = await page.evaluate((k) => {
      const { game: g } = window.__terrabound;
      const by = Math.floor(g.body.y);
      const bx = Math.floor(g.body.x);
      const keep = [];
      for (let x = bx - 5; x <= bx - 2; x++) {
        keep.push([x, by, g.world.get(x, by)]);
        g.world.set(x, by, x === bx - 5 ? k.PLATE : k.CHARGE);
      }
      window.__chargeKeep = keep;
      return keep.map(([x, y]) => g.world.get(x, y));
    }, ids);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(out, '02e-charges-plate.png') });
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      for (const [x, y, t] of window.__chargeKeep) g.world.set(x, y, t);
    });
    check('charges and a pressure plate place and draw without errors', placed[0] === ids.PLATE && placed[1] === ids.CHARGE, JSON.stringify(placed));
  }
  {
    const n = await page.evaluate(() => window.__terrabound.renderer.terrainDetails);
    check('natural ground bakes buried details into its chunks', n > 3, `details ${n}`);
  }
  // Movement forgiveness: holding down on the rim of a one-wide hole drops in (real S key).
  {
    const set = await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const bx = Math.floor(g.body.x) + 3;
      const by = Math.round(g.body.y);
      const keep = [];
      for (let y = by - 3; y < by + 5; y++) for (let x = bx - 2; x <= bx + 2; x++) {
        keep.push([x, y, g.world.get(x, y)]);
        const open = y < by || (x === bx && y < by + 4);
        g.world.set(x, y, open ? 0 : 1);
      }
      window.__dropKeep = { keep, body: { x: g.body.x, y: g.body.y } };
      Object.assign(g.body, { x: bx + 0.12, y: by, vx: 0, vy: 0 });
      return { bx, by };
    });
    await page.waitForTimeout(300);
    const rim = await page.evaluate(() => window.__terrabound.game.body.y);
    await page.keyboard.down('s');
    await page.waitForFunction((by) => window.__terrabound.game.body.y > by + 3, set.by, { timeout: 5000 }).catch(() => {});
    await page.keyboard.up('s');
    const inside = await page.evaluate(() => ({ x: window.__terrabound.game.body.x, y: window.__terrabound.game.body.y }));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      for (const [x, y, t] of window.__dropKeep.keep) g.world.set(x, y, t);
      Object.assign(g.body, { ...window.__dropKeep.body, vx: 0, vy: 0 });
    });
    await page.waitForTimeout(300);
    check('holding down on the rim of a one-wide hole drops in', Math.abs(rim - set.by) < 0.05 && inside.y > set.by + 3, JSON.stringify({ set, rim, inside }));
  }
  // Zipline: two anchors string a cable; the real USE key rides it up. Screenshot kept for review.
  {
    const tilesSrc = fs.readFileSync(path.join(root, 'src/sim/tiles.ts'), 'utf8');
    const zipId = Number(tilesSrc.match(/\bZIP: (\d+),/)[1]);
    const set = await page.evaluate((id) => {
      const { game: g } = window.__terrabound;
      const bx = Math.floor(g.body.x);
      const by = Math.ceil(g.body.y) - 1;
      const keep = [];
      for (let y = by - 12; y <= by; y++) for (let x = bx; x <= bx + 8; x++) { keep.push([x, y, g.world.get(x, y)]); g.world.set(x, y, 0); }
      g.world.set(bx, by, id);
      g.world.set(bx + 7, by - 9, id);
      window.__zipKeep = { keep, body: { x: g.body.x, y: g.body.y } };
      Object.assign(g.body, { x: bx + 0.5, y: by + 1, vx: 0, vy: 0 });
      return { top: by - 9, y: by + 1 };
    }, zipId);
    await page.waitForTimeout(600);
    const ready = await page.evaluate(() => ({ n: window.__terrabound.renderer.zipCount, prompt: window.__terrabound.renderer.zipPromptShown }));
    await page.screenshot({ path: path.join(out, '02f-zipline-ready.png') });
    await page.keyboard.press('e');
    await page.waitForTimeout(250);
    const mid = await page.evaluate(() => ({ zip: !!window.__terrabound.game.zip, y: window.__terrabound.game.body.y }));
    await page.screenshot({ path: path.join(out, '02g-zipline-ride.png') });
    await page.waitForFunction((top) => window.__terrabound.game.body.y < top + 1.2, set.top, { timeout: 8000 }).catch(() => {});
    const end = await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const r = { y: g.body.y, hung: !!g.zip };
      g.zip = null;
      for (const [x, y, t] of window.__zipKeep.keep) g.world.set(x, y, t);
      Object.assign(g.body, { ...window.__zipKeep.body, vx: 0, vy: 0 });
      return r;
    });
    await page.waitForTimeout(300);
    check('two zipline anchors string a cable with a ride prompt, and USE rides it up', ready.n === 1 && ready.prompt && mid.zip && mid.y < set.y && end.hung && end.y < set.top + 1.2, JSON.stringify({ set, ready, mid, end }));
  }
  // Falling blocks: loose sand above a dug cell wobbles, drops and piles up on the floor.
  {
    const tilesSrc = fs.readFileSync(path.join(root, 'src/sim/tiles.ts'), 'utf8');
    const id = (n) => Number(tilesSrc.match(new RegExp(`\\b${n}: (\\d+),`))[1]);
    const ids = { SAND: id('SAND'), METAL: id('METAL'), AIR: id('AIR') };
    const fall = await page.evaluate(async (k) => {
      const { game: g, renderer } = window.__terrabound;
      const x = Math.floor(g.body.x) + 3;
      const by = Math.floor(g.body.y);
      const keep = [];
      for (let y = by - 6; y <= by; y++) keep.push([y, g.world.get(x, y)]);
      for (let y = by - 4; y < by; y++) g.world.set(x, y, k.AIR);
      g.world.set(x, by, k.METAL);
      g.world.set(x, by - 5, k.SAND);
      g['loosen'](x, by - 4);
      await new Promise((r) => setTimeout(r, 200));
      const wobbling = renderer.fallsShown;
      return { x, by, wobbling, keep };
    }, ids);
    await page.screenshot({ path: path.join(out, '02d-falling-sand.png') });
    const landed = await page.evaluate(async ([f, k]) => {
      const { game: g } = window.__terrabound;
      await new Promise((r) => setTimeout(r, 1500));
      const r = { rest: g.world.get(f.x, f.by - 1), top: g.world.get(f.x, f.by - 5) };
      for (const [y, t] of f.keep) g.world.set(f.x, y, t);
      return r;
    }, [fall, ids]);
    check('loose sand wobbles, drops and piles up where it lands', fall.wobbling > 0 && landed.rest === ids.SAND && landed.top === ids.AIR, JSON.stringify({ wobbling: fall.wobbling, landed }));
  }
  // Landing pad deck: hazard chevrons at both ends, runway lights chasing toward the centre.
  const padArt = await page.evaluate(async () => {
    const { game, renderer } = window.__terrabound;
    const w = game.world;
    const c = document.querySelector('canvas');
    const s = renderer.scale;
    const ends = [w.padX - 4, w.padX + 4].map((x) => renderer.worldToScreen(x + 0.5, w.padY + 0.4));
    let yellow = 0;
    for (const p of ends) {
      const d = c.getContext('2d').getImageData(Math.round(p.x - 6 * s), Math.round(p.y - 4 * s), Math.round(12 * s), Math.round(6 * s)).data;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 160 && d[i + 2] < 120) yellow++;
    }
    const lit = [];
    for (let k = 0; k < 8; k++) {
      await new Promise((r) => setTimeout(r, 200));
      lit.push(renderer.padLightsLit);
    }
    return { yellow, shown: renderer.padLightsShown, lit, varies: new Set(lit).size > 1 };
  });
  check('the landing pad has hazard chevrons at both ends and chasing runway lights', padArt.yellow > 30 && padArt.shown >= 9 && padArt.varies, JSON.stringify(padArt));
  // Warden trophies: one cup per biome Warden beaten stands on the pad, from its left end.
  {
    const shelf = await page.evaluate(async () => {
      const { game: g, renderer } = window.__terrabound;
      window.__keepWardens = g.save.wardens;
      window.__keepSpot = { x: g.body.x, y: g.body.y };
      g.save.wardens = ['ring', 'chill', 'spore', 'wave', 'shards'];
      g.body.x = g.world.padX + 2.5;
      g.body.y = g.world.padY;
      g.body.vy = 0;
      await new Promise((r) => setTimeout(r, 900));
      const p = renderer.worldToScreen(g.world.padX, g.world.padY);
      return { shown: renderer.trophiesShown, x: p.x, y: p.y };
    });
    const hunt = await page.evaluate(async () => {
      const { game: g, ui } = window.__terrabound;
      g.save.wardens = ['ring'];
      await new Promise((r) => setTimeout(r, 200));
      const line = ui.huntShown;
      await new Promise((r) => setTimeout(r, 50));
      return { line };
    });
    await page.screenshot({ path: path.join(out, '02u-trophy-hunt.png'), clip: { x: 0, y: 0, width: 560, height: 260 } });
    check('with one cup on the pad the HUD names the next Warden to hunt', /^Trophies 1\/5: hunt under /.test(hunt.line ?? ''), JSON.stringify(hunt));
    await page.evaluate(async () => {
      window.__terrabound.game.save.wardens = ['ring', 'chill', 'spore', 'wave', 'shards'];
      await new Promise((r) => setTimeout(r, 300));
    });
    await page.screenshot({ path: path.join(out, '02t-trophy-shelf.png'), clip: { x: Math.max(0, shelf.x - 220), y: Math.max(0, shelf.y - 100), width: 440, height: 140 } });
    check('beaten Wardens leave trophies standing on the landing pad', shelf.shown === 5, JSON.stringify(shelf));
    await page.evaluate(() => {
      window.__terrabound.game.save.wardens = window.__keepWardens;
      Object.assign(window.__terrabound.game.body, window.__keepSpot, { vx: 0, vy: 0 });
    });
  }
  // Guided goals: a fresh game shows GOAL 1 (drill down) under the HUD, clear of the buttons; finishing it moves on.
  const goal1 = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const g = ui.goalRect;
    const btns = ui.rects.filter((r) => ['settings', 'mute', 'map'].includes(r.a.k));
    const clear = !!g && btns.every((b) => g.x + g.w <= b.x || b.x + b.w <= g.x || g.y + g.h <= b.y || b.y + b.h <= g.y);
    const cog = ui.rects.find((r) => r.a.k === 'settings');
    return { id: g?.id, clear, step: game.goal?.step.id, have: game.goal?.have, lines: g?.lines, h: g?.h, cogH: cog?.h };
  });
  check('fresh game shows the first guided goal card, clear of the HUD buttons', goal1.id === 'dig' && goal1.clear, JSON.stringify(goal1));
  check('the goal card is one slim row (shorter than the cog button)', goal1.lines === 1 && goal1.h > 0 && goal1.h < goal1.cogH, JSON.stringify(goal1));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (let i = 0; i < 8; i++) g.emit({ t: 'break', x: 0, y: 0, tile: 1 });
  });
  await page.waitForTimeout(250);
  const goal2 = await page.evaluate(() => ({ id: window.__terrabound.ui.goalRect?.id, toast: window.__terrabound.ui.toasts.some((t) => t.text.startsWith('Goal done')) }));
  await page.screenshot({ path: path.join(out, '49-goal.png') });
  check('finishing a goal toasts and shows the next goal', goal2.id === 'deep' && goal2.toast, JSON.stringify(goal2));

  // First-dive payoff: at the "buy an upgrade" step the card names something the stash can pay for.
  {
    const keep = await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = { n: { ...g.save.awards.n }, stash: { ...g.stash } };
      g.save.awards.n = { ...g.save.awards.n, mined: 99, depth: 99, banked: 99, upgrades: 0 };
      for (const key of Object.keys(g.stash)) delete g.stash[key];
      g.stash.iron_scrap = 20;
      return k;
    });
    await page.waitForTimeout(250);
    const ready = await page.evaluate(() => window.__terrabound.ui.goalRect);
    await page.screenshot({ path: path.join(out, '49b-goal-upgrade-ready.png') });
    check('after the first bank the goal card names an upgrade you can afford', ready?.id === 'upgrade' && /Battery cell is ready/.test(ready.text), JSON.stringify(ready));
    await page.evaluate((k) => {
      const g = window.__terrabound.game;
      g.save.awards.n = k.n;
      for (const key of Object.keys(g.stash)) delete g.stash[key];
      Object.assign(g.stash, k.stash);
    }, keep);
  }

  // Shop flow at the base: grant resources, buy through the real UI action, verify persistence across reload.
  await page.evaluate(() => {
    const t = window.__terrabound;
    const g = t.game;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = 0;
    g.body.vy = 0;
    g.stash.iron_scrap = 100;
  });
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(300);
  check('B opens the workshop at the base', await page.evaluate(() => window.__terrabound.ui.shopOpen));
  await page.screenshot({ path: path.join(out, '03-shop.png') });
  // Legacy-size worlds (pre-v28 saves): the world button offers a BIGGER WORLD and the footer says the size.
  const worldBtn = await page.evaluate(async () => {
    const { game, ui } = window.__terrabound;
    const now = ui.worldBtnLabel;
    const keep = game.save.worldSize;
    game.save.worldSize = { w: 1400, h: 420 };
    await new Promise((r) => setTimeout(r, 120));
    const legacy = ui.worldBtnLabel;
    game.save.worldSize = keep;
    await new Promise((r) => setTimeout(r, 120));
    return { now, legacy, back: ui.worldBtnLabel };
  });
  check('the workshop offers a BIGGER WORLD on a legacy-size world, NEW WORLD otherwise', worldBtn.now === 'NEW WORLD' && worldBtn.legacy === 'BIGGER WORLD' && worldBtn.back === 'NEW WORLD', JSON.stringify(worldBtn));
  await page.evaluate(() => window.__terrabound.act({ k: 'buy', id: 'battery' }));
  check('buying an upgrade raises max battery', (await page.evaluate(() => window.__terrabound.game.derived.maxBattery)) === 300);
  await page.keyboard.press('Escape');
  // Dig a marker hole in the world; the world persists until death, so it must survive the reload.
  const mark = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const x = g.world.padX + 45;
    const y = g.world.surface[x] + 3;
    g.world.set(x, y, 0);
    return { x, y, seed: g.world.seed };
  });
  // Unload saves through pagehide; reload like a player closing and reopening the tab.
  await page.reload();
  await page.waitForFunction(() => window.__terrabound);
  const persisted = await page.evaluate(() => window.__terrabound.game.upgrades.battery);
  check('progress persists across reload', persisted === 1, `battery level ${persisted}`);
  const worldKept = await page.evaluate(({ x, y, seed }) => {
    const g = window.__terrabound.game;
    return g.world.seed === seed && g.world.get(x, y) === 0;
  }, mark);
  check('the world (dug tiles) persists across reload', worldKept, JSON.stringify(mark));

  // Dive and die: loot is halved, a new world starts, nothing crashes.
  await page.keyboard.press('Space');
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried = { iron_scrap: 10 };
    g.body.y = g.world.padY + 30;
    for (let dy = -2; dy <= 0; dy++) g.world.set(Math.floor(g.body.x), Math.floor(g.body.y) + dy, 0);
    g.hp = 0;
  });
  await page.waitForTimeout(500);
  const deaths = await page.evaluate(() => window.__terrabound.game.stats.deaths);
  check('dying is handled and a new dive begins', deaths === 1 && (await page.evaluate(() => window.__terrabound.game.isAtBase())));
  await page.screenshot({ path: path.join(out, '04-after-death.png') });
  // The dive ends with a report card (depth, time, tallies, items lost) instead of a bare toast.
  const diveCard = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const d = ui.dive;
    const btn = ui.rects.find((r) => r.a.k === 'diveclose');
    const share = ui.rects.find((r) => r.a.k === 'share');
    return d ? { lost: d.lost, time: d.time, btn, share: !!share } : null;
  });
  await page.screenshot({ path: path.join(out, '04b-dive-report.png') });
  const unlock = await page.evaluate(() => window.__terrabound.ui.unlockRect);
  check('the dive report shows a bar toward the next upgrade, with what this dive added', !!unlock && unlock.fill > 0 && unlock.gain > 0 && unlock.gain <= unlock.fill && /^Next: /.test(unlock.title) && /this dive/.test(unlock.note), JSON.stringify(unlock));
  check('signal lost shows a dive report card with time, items lost, NEW DIVE and SHARE', !!diveCard && diveCard.lost > 0 && diveCard.time > 0 && !!diveCard.btn && diveCard.share, JSON.stringify(diveCard));
  if (diveCard?.btn) await page.mouse.click(diveCard.btn.x + diveCard.btn.w / 2, diveCard.btn.y + diveCard.btn.h / 2);
  await page.waitForTimeout(100);
  check('NEW DIVE closes the dive report', (await page.evaluate(() => window.__terrabound.ui.dive)) === null);

  // Q swaps drill/blade; an enemy placed beside the player gets hurt by a blade swing.
  await page.keyboard.press('KeyQ');
  check('Q selects the blade', (await page.evaluate(() => window.__terrabound.game.tool)) === 'blade');
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.y = g.world.padY + 30;
    for (let dy = -3; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) g.world.set(Math.floor(g.body.x) + dx, Math.floor(g.body.y) + dy, 0);
    for (let dx = -4; dx <= 4; dx++) g.world.set(Math.floor(g.body.x) + dx, Math.floor(g.body.y), 1);
    g.body.y = Math.floor(g.body.y);
    g.facing = 1;
    g.enemies = [{ id: 1, kind: 'crawler', x: g.body.x + 1.3, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 24, dir: 1, iframes: 0, age: 0, phase: 0 }];
  });
  await page.mouse.move(700, 300);
  await page.mouse.down();
  await page.waitForTimeout(300);
  await page.mouse.up();
  const hurt = await page.evaluate(() => window.__terrabound.game.enemies.every((e) => e.hp < 24));
  check('blade swing damages an enemy', hurt);
  await page.screenshot({ path: path.join(out, '05-blade.png') });
  // Epic swing: an epic prefix on the blade draws the trail with a purple glow and sparkles.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g['save'].gear.prefix[g.equipped('melee')] = 'godly';
    g['gearCache'] = null;
    g.enemies = [];
    window.__terrabound.renderer.swingShown = null;
  });
  await page.waitForTimeout(350);
  await page.mouse.down();
  const epicSwing = await page
    .waitForFunction(() => {
      const { game, renderer } = window.__terrabound;
      const s = renderer.swingShown;
      const sw = renderer.swingSweepShown;
      return game.swing > 0.06 && game.swing < 0.11 && s && s.sparkles > 0 && sw ? { sparkles: s.sparkles, glow: s.layers[0].color, layers: s.layers.length, span: Math.abs(sw.head - sw.tail) } : null;
    }, null, { polling: 'raf', timeout: 3000 })
    .then((h) => h.jsonValue())
    .catch(() => null);
  await page.screenshot({ path: path.join(out, '05c-epic-swing.png') });
  await page.mouse.up();
  check('an epic blade swings a glowing purple crescent smear with sparkles', !!epicSwing && epicSwing.sparkles === 5 && epicSwing.layers === 3 && epicSwing.span > 0.8, JSON.stringify(epicSwing));
  // Held weapon: the hand shows the equipped weapon in its own colours with an epic rim (was a generic cyan blade).
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    if (!g.ownsGear('plasma_axe')) g['save'].gear.owned.push('plasma_axe');
    g.equipGear('plasma_axe');
    g['save'].gear.prefix.plasma_axe = 'godly';
    g['gearCache'] = null;
  });
  await page.waitForTimeout(250);
  const held = await page.evaluate(() => {
    const { game: g, renderer: r } = window.__terrabound;
    const h = r.heldShown;
    return { icon: h?.icon, rim: h?.rim, alpha: h?.rimAlpha, px: Math.round(r.sx(g.body.x, 0)), py: Math.round(r.sy(g.body.y, 0)) };
  });
  await page.screenshot({ path: path.join(out, '05d-held-weapon.png'), clip: { x: Math.max(0, held.px - 120), y: Math.max(0, held.py - 140), width: 240, height: 180 } });
  check('the hand holds the equipped weapon (plasma axe) with an epic rarity rim', held.icon === 'plasma_axe' && held.rim === '#c070ff' && held.alpha > 0.15, JSON.stringify(held));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.equipGear('energy_blade');
    g['save'].gear.owned = g['save'].gear.owned.filter((id) => id !== 'plasma_axe');
    delete g['save'].gear.prefix.plasma_axe;
  });
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g['save'].gear.prefix = {};
    g['gearCache'] = null;
  });
  // Rolled weapon find: a chest weapon arrives with its prefix, a rarity-coloured toast and a loot beam.
  const wfind = await page.evaluate(async () => {
    const { game: g, ui, renderer } = window.__terrabound;
    ui.toasts = [];
    g['grantWeapon']('arc_spear', 'vampiric', Math.floor(g.body.x) + 1, Math.floor(g.body.y) - 1, false);
    await new Promise((r) => setTimeout(r, 250));
    const out = { toast: ui.toasts.map((t) => t.text).join('|'), beams: renderer.lootShown, prefix: g.prefixOf('arc_spear'), equip: g.equipped('melee') };
    g['save'].gear.prefix = {};
    g['save'].gear.owned = g['save'].gear.owned.filter((id) => id !== 'arc_spear');
    g['gearCache'] = null;
    return out;
  });
  check('a found weapon arrives rolled with a rarity toast and a loot beam, not auto-equipped', wfind.toast.includes('Vampiric Arc spear (Epic)') && wfind.beams > 0 && wfind.prefix === 'vampiric' && wfind.equip !== 'arc_spear', JSON.stringify(wfind));
  // Hit squash: freeze the sim on the hit frame (long hit-stop) and check the crawler draws squashed flat.
  const squash = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    g.enemies = [{ id: 9, kind: 'crawler', x: g.body.x + 2, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 24, dir: -1, iframes: 0, age: 0, phase: 0 }];
    g.damageEnemy(g.enemies[0], 1, 1);
    g.hitStop = 5;
    await new Promise((r) => setTimeout(r, 120));
    return { left: g.enemies[0]?.iframes ?? 0 };
  });
  await page.screenshot({ path: path.join(out, '05b-hit-squash.png') });
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.hitStop = 0;
    g.enemies = [];
  });
  check('a hit squashes the enemy sprite on the hit frame', squash.left > 0.1, JSON.stringify(squash));
  // Pattern teaching: the first mite this save meets names its move once and wears the amber "!".
  const teach = await page.evaluate(async () => {
    const { game: g, ui } = window.__terrabound;
    g['save'].met = g['save'].met.filter((k) => k !== 'mite');
    ui.toasts = [];
    g.enemies = [{ id: 31, kind: 'mite', x: g.body.x + 3.5, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 16, dir: -1, iframes: 0, age: 1.35, phase: 0, teach: true }];
    await new Promise((r) => setTimeout(r, 150));
    g.hitStop = 5;
    await new Promise((r) => setTimeout(r, 60));
    return { toast: ui.toasts.map((t) => t.text).join('|'), met: g.metKinds.includes('mite'), teach: !!g.enemies[0]?.teach };
  });
  await page.screenshot({ path: path.join(out, '05e-teach.png') });
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.hitStop = 0;
    g.enemies = [];
  });
  check('first sight of a new enemy kind names its pattern once and marks it as a teacher', teach.toast.includes('Shard mite') && teach.met && teach.teach, JSON.stringify(teach));
  // The second enemy wave in a dark cave: eyes glow, and every attack shows its warning over the darkness.
  {
    const wave = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, enemies: g.enemies, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -12; dx <= 12; dx++) {
        for (let dy = -3; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          const solid = dy <= 0 || (dx >= -9 && dx <= -6) || (dy === 4 && dx >= 4 && dx <= 7);
          g.world.set(bx + dx, by - dy, solid ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      const mk = (id, kind, dx, extra) => ({ id, kind, x: bx + dx, y: by - 0.01, vx: 0, vy: 0, hp: 40, dir: dx > 0 ? -1 : 1, iframes: 0, age: 0.2, phase: 0, ...extra });
      g.enemies = [
        mk(61, 'tick', 2.6, { fuseT: 0.4 }),
        mk(62, 'sentry', 8.5, { aimT: 0.9, aimX: bx + 0.5, aimY: by - 0.9 }),
        mk(63, 'bulwark', -3.5, {}),
        mk(64, 'borer', -7.5, { buried: true }),
        mk(65, 'sentry', 11.5, {}),
        mk(66, 'lurker', 5.5, { y: by - 3 + 0.65, hang: true, dropT: 0.4 }),
      ];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 450));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__waveKeep = keep;
      return { ...renderer.foeSigns };
    });
    await page.screenshot({ path: path.join(out, '05g-enemy-wave.png') });
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__waveKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.hitStop = 0;
    });
    check('the second enemy wave shows glowing eyes, a dust mound, an aim line, a blast ring and a roof lurker warning in the dark', wave.signs >= 4 && wave.eyes >= 1, JSON.stringify(wave));
    check('creatures in a dim cave near the lamp get a rim light', wave.rimmed >= 1, JSON.stringify(wave));
  }
  // The piston leaper: it winds down with the amber landing mark showing, pounces, then sits dazed.
  {
    const posed = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.enemies = [{ id: 71, kind: 'leaper', x: bx + 5.5, y: by, vx: 0, vy: 0, hp: 22, dir: -1, iframes: 0, age: 1, phase: 0, crouchT: 0.45, leapX: bx + 0.5, leapY: by }];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 450));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__leapKeep = keep;
      return { signs: renderer.foeSigns.signs };
    });
    await page.screenshot({ path: path.join(out, '05k-leaper-windup.png') });
    const landed = await page.evaluate(async () => {
      const g = window.__terrabound.game;
      g.hitStop = 0;
      let dazed = false;
      for (let i = 0; i < 40 && !dazed; i++) {
        await new Promise((r) => setTimeout(r, 40));
        dazed = (g.enemies[0]?.stunT ?? 0) > 0;
      }
      g.hitStop = 30;
      await new Promise((r) => setTimeout(r, 80));
      return { dazed };
    });
    await page.screenshot({ path: path.join(out, '05l-leaper-dazed.png') });
    // The opening hit: a strike into the daze reads big and white and takes half again as much.
    const opening = await page.evaluate(async () => {
      const { game: g, renderer } = window.__terrabound;
      const e = g.enemies[0];
      if (!e || !(e.stunT > 0)) return { missing: true };
      e.hp = e.maxHp = 200;
      e.iframes = 0;
      g.damageEnemy(e, 10, -1, 'melee');
      // The sim is held in hit-stop; the effects still play.
      g.hitStop = 30;
      await new Promise((r) => setTimeout(r, 120));
      const t = renderer.fx?.texts.find((x) => x.big);
      return { taken: 200 - e.hp, text: t?.text ?? null, spent: e.openSpent === true };
    });
    await page.screenshot({ path: path.join(out, '05r-opening-hit.png') });
    check('a hit into a daze is an opening: half again the damage and a big number', opening.taken === 15 && opening.text === '15!' && opening.spent, JSON.stringify(opening));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__leapKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.hitStop = 0;
    });
    check('a winding leaper marks its landing spot, pounces and lands dazed', posed.signs >= 1 && landed.dazed, JSON.stringify({ ...posed, ...landed }));
  }
  // The slag lobber: one stoking with its landing ring showing, one with a glob in the air.
  {
    const lob = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('lobber');
      const mk = (id, x, extra) => ({ id, kind: 'lobber', x, y: by - 0.01, vx: 0, vy: 0, hp: 30, dir: x < bx ? 1 : -1, iframes: 0, age: 0.1, phase: 0, lobX0: x, lobY0: by - 0.8, ...extra });
      g.enemies = [mk(61, bx + 6, { lobX1: bx + 0.5, lobY1: by - 0.2, lobT: 0.45 }), mk(62, bx - 5.5, { lobX1: bx - 1.5, lobY1: by - 0.2, stokeT: 0.6 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      const signs = renderer.foeSigns.signs;
      window.__lobKeep = keep;
      return { signs };
    });
    await page.screenshot({ path: path.join(out, '05p-slag-lobber.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a slag lobber marks where its glob will land and the glob is visible in flight', lob.signs >= 2, JSON.stringify(lob));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__lobKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.save.met = k.met;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The scrap snatcher: the pack mark while it crouches, the sack while it runs.
  {
    const theft = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, battery: g.battery, tiles: [], met: [...g.save.met], carried: { ...g.carried } };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('snatcher');
      const mk = (id, x, extra) => ({ id, kind: 'snatcher', x, y: by, vx: 0, vy: 0, hp: 18, dir: x < bx ? 1 : -1, iframes: 0, age: 0.1, phase: 0, ...extra });
      g.enemies = [mk(61, bx + 4.5, { eyeT: 0.45 }), mk(62, bx - 4, { dir: -1, sack: { item: 'crystal', n: 3 }, fleeT: 1 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      const signs = renderer.foeSigns.signs;
      window.__snatchKeep = keep;
      return { signs };
    });
    await page.screenshot({ path: path.join(out, '05s-scrap-snatcher.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a scrap snatcher marks your pack, and its stolen sack shows in the dark', theft.signs >= 2, JSON.stringify(theft));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__snatchKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.battery = k.battery;
      g.carried = k.carried;
      g.save.met = k.met;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The scrap heap: the standing pile, then the two loose bolts it falls into.
  {
    const heap = await page.evaluate(async () => {
      const { game: g, ui } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, battery: g.battery, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('heap', 'bolt');
      const mk = (id, x) => ({ id, kind: 'heap', x, y: by, vx: 0, vy: 0, hp: 30, dir: x < bx ? 1 : -1, iframes: 0, age: 0.1, phase: 0 });
      g.enemies = [mk(95, bx + 5), mk(96, bx - 3.5)];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 250));
      g.damageEnemy(g.enemies[1], 99, -1, 'melee');
      g.hitStop = 0;
      await new Promise((r) => setTimeout(r, 220));
      g.hitStop = 30;
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 80));
      window.__heapKeep = keep;
      return { bolts: g.enemies.filter((e) => e.kind === 'bolt').length, heaps: g.enemies.filter((e) => e.kind === 'heap').length };
    });
    await page.screenshot({ path: path.join(out, '05t-scrap-heap.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a broken scrap heap falls into two loose bolts', heap.bolts === 2 && heap.heaps === 1, JSON.stringify(heap));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__heapKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.battery = k.battery;
      g.save.met = k.met;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The cinder skitter: its embers and the amber rear ring must read in the dark.
  {
    const fire = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vx = g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('skitter');
      const mk = (id, x, extra) => ({ id, kind: 'skitter', x, y: by, vx: 0, vy: 0, hp: 20, dir: 1, iframes: 0, age: 0.1, phase: 0, ...extra });
      const trail = [0, 1, 2, 3, 4, 5].map((i) => ({ x: bx + 1.6 + i * 0.65, y: by, t: 1.6 - i * 0.3 }));
      g.enemies = [mk(91, bx + 6, { sprintT: 1.2, trail }), mk(92, bx - 4.5, { sprintT: 0.4 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__skitterKeep = keep;
      return { shown: renderer.embersShown };
    });
    await page.screenshot({ path: path.join(out, '05w-cinder-skitter.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a cinder skitter shows its embers and its amber rear ring in the dark', fire.shown === 7, JSON.stringify(fire));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__skitterKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.save.met.length = 0;
      g.save.met.push(...k.met);
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The lodestone crab: its field must read in the dark, and a real bolt fired at it must go nowhere.
  {
    const mag = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx - 3.5;
      g.body.y = by;
      g.body.vx = g.body.vy = 0;
      g.save.met.push('lodestone');
      g.enemies = [{ id: 95, kind: 'lodestone', x: bx + 2.5, y: by, vx: 0, vy: 0, hp: 30, dir: -1, iframes: 0, age: 0.1, phase: 0, magT: 0.6 }];
      g.shots = [{ x: bx - 1.5, y: by - 1.6, vx: 6, vy: 0, life: 2, dmg: 8 }];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 250));
      ui.toasts = [];
      g.hitStop = 30;
      await new Promise((r) => setTimeout(r, 60));
      const shown = renderer.fieldsShown;
      window.__lodeKeep = keep;
      return { shown };
    });
    await page.screenshot({ path: path.join(out, '05y-lodestone.png'), clip: { x: 340, y: 160, width: 640, height: 320 } });
    const after = await page.evaluate(async () => {
      const g = window.__terrabound.game;
      g.hitStop = 0;
      await new Promise((r) => setTimeout(r, 700));
      return { shots: g.shots.length, hp: g.enemies[0]?.hp };
    });
    check('a lodestone crab shows its field and swallows a bolt', mag.shown === 1 && after.shots === 0 && after.hp === 30, JSON.stringify({ mag, after }));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__lodeKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.save.met.length = 0;
      g.save.met.push(...k.met);
      g.enemies = [];
      g.shots = [];
      g.hitStop = 0;
    });
  }
  // The rime howler: the amber wedge, the frost itself and the chill on the suit must all read.
  {
    const frost = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vx = g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('howler');
      const mk = (id, x, dir, howlT) => ({ id, kind: 'howler', x, y: by, vx: 0, vy: 0, hp: 34, dir, iframes: 0, age: 0.1, phase: 0, howlT });
      g.enemies = [mk(93, bx + 5.5, -1, 1), mk(94, bx - 5, 1, 0.6)];
      g.chill = 2;
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__howlerKeep = keep;
      return { shown: renderer.howlsShown };
    });
    await page.screenshot({ path: path.join(out, '05x-rime-howler.png'), clip: { x: 300, y: 180, width: 680, height: 280 } });
    check('a rime howler shows its amber wedge, its frost and the chill on you', frost.shown === 3, JSON.stringify(frost));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__howlerKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.save.met.length = 0;
      g.save.met.push(...k.met);
      g.enemies = [];
      g.chill = 0;
      g.hitStop = 0;
    });
  }
  // The snare bloom: the amber ring on your spot and the vine hauling must both read in the dark.
  {
    const vine = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vx = g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('snare');
      const mk = (id, x, extra) => ({ id, kind: 'snare', x, y: by, vx: 0, vy: 0, hp: 24, dir: x < bx ? 1 : -1, iframes: 0, age: 0.1, phase: 0, ...extra });
      g.enemies = [mk(81, bx + 5.5, { haulT: 0.2 }), mk(82, bx - 4.5, { markT: 0.55, markX: bx + 0.5, markY: by - 0.9 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__snareKeep = keep;
      return { shown: renderer.snaresShown };
    });
    await page.screenshot({ path: path.join(out, '05u-snare-bloom.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a snare bloom shows its amber mark and its hauling vine in the dark', vine.shown === 2, JSON.stringify(vine));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__snareKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.save.met.length = 0;
      g.save.met.push(...k.met);
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The frost siphon: its thread must be visible in the dark while it drinks.
  {
    const thread = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, battery: g.battery, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('siphon');
      const mk = (id, x, up, extra) => ({ id, kind: 'siphon', x, y: by - up, vx: 0, vy: 0, hp: 20, dir: x < bx ? 1 : -1, iframes: 0, age: 0.1, phase: 0, ...extra });
      g.enemies = [mk(63, bx + 4.5, 1.6, { drinkT: 1 }), mk(64, bx - 4, 1.2, { linkT: 0.55 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      const signs = renderer.foeSigns.signs;
      window.__siphonKeep = keep;
      return { signs };
    });
    await page.screenshot({ path: path.join(out, '05q-frost-siphon.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a frost siphon shows its reaching and drinking threads in the dark', thread.signs >= 2, JSON.stringify(thread));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__siphonKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.battery = k.battery;
      g.save.met = k.met;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The prism tender: its beam and the crystal shell on its friend must read in the dark.
  {
    const ward = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, battery: g.battery, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('tender', 'ram');
      const mk = (id, kind, x, up, extra) => ({ id, kind, x, y: by - up, vx: 0, vy: 0, hp: 20, dir: -1, iframes: 0, age: 0.1, phase: 0, ...extra });
      g.enemies = [mk(71, 'ram', bx + 3.5, 0, { squad: 71 }), mk(72, 'tender', bx + 6, 2.2, { wardId: 71, wardT: 1, squad: 71 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__tenderKeep = keep;
      return { signs: renderer.foeSigns.signs, warded: g.isWarded(g.enemies[0]), paired: renderer.pairedShown };
    });
    await page.screenshot({ path: path.join(out, '05v-prism-tender.png'), clip: { x: 360, y: 180, width: 600, height: 280 } });
    check('a prism tender shows its ward beam and the shell on its friend in the dark', ward.signs >= 1 && ward.warded, JSON.stringify(ward));
    check('a hunting pair wears linked-ring tags on both partners', ward.paired === 2, JSON.stringify(ward));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__tenderKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.battery = k.battery;
      g.save.met = k.met;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // The shard ram: it paws with its amber lane showing, charges, and a one-block step stops it dazed.
  {
    const posed = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [], met: [...g.save.met] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      // A one-block step behind the player: the thing that stops the run.
      g.world.set(bx - 2, by - 1, 2);
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.save.met.push('ram');
      g.hitStop = 30;
      g.enemies = [{ id: 72, kind: 'ram', x: bx + 6, y: by, vx: 0, vy: 0, hp: 32, dir: -1, iframes: 0, age: 1, phase: 0, pawT: 0.55 }];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 450));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__ramKeep = keep;
      return { signs: renderer.foeSigns.signs, bx, by };
    });
    await page.screenshot({ path: path.join(out, '05n-ram-paw.png') });
    const hit = await page.evaluate(async ({ bx, by }) => {
      const g = window.__terrabound.game;
      // Step out of the lane (onto a ledge above it) and let the ram run into the step.
      g.body.y = by - 3;
      for (let dx = 0; dx <= 1; dx++) g.world.set(bx + dx, by - 3, 2);
      g.hitStop = 0;
      let crashed = false;
      for (let i = 0; i < 60 && !crashed; i++) {
        await new Promise((r) => setTimeout(r, 40));
        crashed = (g.enemies[0]?.stunT ?? 0) > 0.6;
      }
      await new Promise((r) => setTimeout(r, 60));
      g.hitStop = 30;
      await new Promise((r) => setTimeout(r, 80));
      return { crashed, x: g.enemies[0]?.x - bx };
    }, posed);
    await page.screenshot({ path: path.join(out, '05o-ram-dazed.png') });
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      const k = window.__ramKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.save.met.length = 0;
      g.save.met.push(...k.met);
      g.enemies = [];
      g.hitStop = 0;
    });
    check('a pawing shard ram shows its lane, charges into a block step and sits dazed', posed.signs >= 1 && hit.crashed && hit.x < 1, JSON.stringify({ ...posed, ...hit }));
  }
  // The mimic chest: beside a real chest it gives itself away by its lid, then springs open.
  {
    const posed = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      // A real chest on the left for comparison (22 = chest tile), the mimic on the right mid-breath.
      g.world.set(bx - 3, by - 1, 22);
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.save.met.push('mimic');
      g.enemies = [{ id: 71, kind: 'mimic', x: bx + 3.5, y: by, vx: 0, vy: 0, hp: 30, dir: -1, iframes: 0, age: 0.25, phase: 0, disguised: true }];
      g.hitStop = 30;
      ui.toasts = [];
      window.__mimicKeep = keep;
      await new Promise((r) => setTimeout(r, 300));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      return { ...renderer.mimicsShown, rimmed: renderer.foeSigns.rimmed, eyes: renderer.foeSigns.eyes };
    });
    const clip = { x: 400, y: 260, width: 480, height: 200 };
    await page.screenshot({ path: path.join(out, '05h-mimic-disguised.png'), clip });
    check('a disguised mimic draws as a chest with a gaping lid and nothing that betrays it in the dark', posed.hidden === 1 && posed.gaping === 1 && posed.rimmed === 0 && posed.eyes === 0, JSON.stringify(posed));
    await page.keyboard.press('KeyE');
    const sprung = await page.evaluate(async () => {
      const { game: g, renderer, ui } = window.__terrabound;
      // E may have opened the real chest first if it was nearer; the mimic is the nearer one only after a step.
      if (g.chestOpen) {
        g.chestOpen = null;
        g.body.x += 1.5;
        g.interact();
      }
      g.enemies[0].revealT = 0.45;
      await new Promise((r) => setTimeout(r, 150));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      return { disguised: g.enemies[0].disguised, ...renderer.mimicsShown };
    });
    await page.screenshot({ path: path.join(out, '05i-mimic-open.png'), clip });
    check('using a mimic springs it into its teeth-bared reveal', sprung.disguised === false && sprung.opening === 1 && sprung.hidden === 0, JSON.stringify(sprung));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__mimicKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.chestOpen = null;
      g.hitStop = 0;
    });
  }
  // The scrap nest: swelling with its spore tell beside its own small gnats, in the dark.
  {
    const nest = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('nest', 'gnat');
      const mk = (id, kind, x, y, extra) => ({ id, kind, x, y, vx: 0, vy: 0, hp: 30, dir: -1, iframes: 0, age: 0.2, phase: 0, ...extra });
      g.enemies = [
        mk(81, 'nest', bx + 5.5, by - 0.01, { hatchT: 0.75, brooded: 2 }),
        mk(82, 'gnat', bx + 3.3, by - 1.6, { mother: 81 }),
        mk(83, 'gnat', bx + 4.4, by - 2.6, { mother: 81, age: 0.28 }),
        // A plated elite crawler on the left, hurt, so its aura, tag and bar all show.
        mk(84, 'crawler', bx - 2.7, by - 0.01, { elite: 'plated', eliteSeen: true, hp: 40, maxHp: 58, dir: 1 }),
      ];
      window.__nestKeep = keep;
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      return { ...renderer.foeSigns, elites: renderer.elitesShown };
    });
    await page.screenshot({ path: path.join(out, '05j-scrap-nest.png'), clip: { x: 440, y: 240, width: 480, height: 220 } });
    check('a swelling scrap nest shows its spore tell in the dark, with its gnats readable', nest.signs >= 1 && nest.eyes + nest.rimmed >= 1, JSON.stringify(nest));
    check('an elite wears its modifier aura and tag', nest.elites === 1, JSON.stringify(nest));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__nestKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // Warden shapes: the amber area on screen is the area that will hit (ash floor wave, crystal rays).
  for (const [form, file] of [['wave', '05n-warden-wave.png'], ['shards', '05o-warden-shards.png']]) {
    const warden = await page.evaluate(async (shape) => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 6; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.enemies = [{ id: 97, kind: 'crawler', x: bx + 3.5, y: by - 0.01, vx: 0, vy: 0, hp: 100, maxHp: 120, dir: -1, iframes: 0, age: 0.2, phase: 0, elite: 'warden', eliteSeen: true, form: shape, pulseT: 0.65 }];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__wardenKeep = keep;
      return { ...renderer.foeSigns };
    }, form);
    await page.screenshot({ path: path.join(out, file), clip: { x: 340, y: 160, width: 680, height: 320 } });
    check(`a winding-up ${form} Warden marks the area it will hit`, warden.signs >= 1, JSON.stringify(warden));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__wardenKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // Spore puffer: a hanging cloud with its true edge drawn, beside a swelling bulb, in the dark.
  {
    const spores = await page.evaluate(async () => {
      const { game: g, ui, renderer } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -9; dx <= 9; dx++) {
        for (let dy = -2; dy <= 5; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vy = 0;
      g.hitStop = 30;
      g.save.met.push('puffer');
      const mk = (id, x, extra) => ({ id, kind: 'puffer', x, y: by - 0.01, vx: 0, vy: 0, hp: 28, dir: -1, iframes: 0, age: 0.1, phase: 0, ...extra });
      g.enemies = [mk(95, bx + 4.2, { cloudT: 0.9 }), mk(96, bx - 3.2, { puffT: 0.7, dir: 1 })];
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 350));
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 60));
      window.__puffKeep = keep;
      return { ...renderer.foeSigns };
    });
    await page.screenshot({ path: path.join(out, '05m-spore-puffer.png'), clip: { x: 440, y: 240, width: 480, height: 220 } });
    check('a spore puffer shows its swell tell and its cloud in the dark', spores.signs >= 2, JSON.stringify(spores));
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      const k = window.__puffKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vy = 0;
      g.hp = k.hp;
      g.enemies = [];
      g.hitStop = 0;
    });
  }
  // Anticipation: a Frost hulk rears up (wind-up pose), then its slam lands with a shockwave.
  const rear = await page.evaluate(async () => {
    const { game: g, fx } = window.__terrabound;
    if (!g['save'].met.includes('hulk')) g['save'].met.push('hulk');
    g.iframes = 0;
    g.enemies = [{ id: 41, kind: 'hulk', x: g.body.x + 1.8, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 60, dir: -1, iframes: 0, age: 0, phase: 0, slamT: 0.35 }];
    g.hitStop = 5;
    await new Promise((r) => setTimeout(r, 80));
    return { rings: fx.rings.length };
  });
  await page.screenshot({ path: path.join(out, '05f-hulk-rear.png') });
  const slam = await page.evaluate(async (r0) => {
    const { game: g, fx } = window.__terrabound;
    g.hitStop = 0;
    await new Promise((r) => setTimeout(r, 450));
    const out = { cd: g.enemies[0]?.slamCd ?? 0, rings: fx.rings.length, r0 };
    g.enemies = [];
    g.iframes = 1;
    return out;
  }, rear.rings);
  check('a Frost hulk winds up and its slam lands with a shockwave', slam.cd > 0 && slam.rings > slam.r0, JSON.stringify(slam));
  // Hit feel by attack class: a blast adds more screen trauma than a pistol bolt, and freezes longer.
  const feel = await page.evaluate(async () => {
    const { game: g, fx } = window.__terrabound;
    const hit = async (cls) => {
      fx.shake = 0;
      g.hitStop = 0;
      g.enemies = [{ id: 40, kind: 'crawler', x: g.body.x + 3, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 999, dir: -1, iframes: 0, age: 0, phase: 0 }];
      // Trauma is added and decayed in the same frame (a slow frame can zero a small hit before any
      // sample), so record what the hit adds by wrapping addShake instead of reading fx.shake later.
      let added = 0;
      const orig = fx.addShake;
      fx.addShake = (k) => {
        added = Math.max(added, k);
        orig.call(fx, k);
      };
      g.damageEnemy(g.enemies[0], 1, 1, cls);
      const stop = g.hitStop;
      await new Promise((r) => setTimeout(r, 120));
      fx.addShake = orig;
      return { stop, shake: added };
    };
    const ranged = await hit('ranged');
    const blast = await hit('blast');
    g.enemies = [];
    g.hitStop = 0;
    return { ranged, blast };
  });
  check('a blast hits harder than a bolt (more trauma, longer hit-stop)', feel.blast.shake > feel.ranged.shake && feel.blast.stop > feel.ranged.stop && feel.ranged.shake > 0, JSON.stringify(feel));
  // Run juice: running leads the camera ahead; a jump stretches the sprite on take-off.
  const juice = await page.evaluate(async () => {
    const { game: g, renderer, input } = window.__terrabound;
    const lead0 = renderer.lead.x;
    g.body.vx = 7;
    let peak = 0;
    for (let i = 0; i < 12; i++) {
      g.body.vx = 7;
      await new Promise((r) => setTimeout(r, 50));
      peak = Math.max(peak, renderer.lead.x);
    }
    g.body.vx = 0;
    return { lead0, peak, input: !!input };
  });
  await page.keyboard.down('Space');
  const stretched = await page
    .waitForFunction(() => window.__terrabound.fx.stretchLeft > 0, null, { polling: 'raf', timeout: 1500 })
    .then(() => true)
    .catch(() => false);
  const stretch = await page.evaluate((ok) => ({ ok, onGround: window.__terrabound.game.body.onGround }), stretched);
  await page.keyboard.up('Space');
  await page.waitForTimeout(500);
  check('running leads the camera ahead of the player', juice.peak > 0.5, JSON.stringify(juice));
  check('a jump stretches the player sprite on take-off', stretch.ok, JSON.stringify(stretch));
  await page.keyboard.press('KeyQ');
  check('Q cycles to the pistol', (await page.evaluate(() => window.__terrabound.game.tool)) === 'pistol');
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.facing = 1;
    g.enemies = [{ id: 2, kind: 'crawler', x: g.body.x + 6, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 24, dir: 1, iframes: 0, age: 0, phase: 0 }];
  });
  // An epic pistol's bolts glow wider in the epic colour.
  await page.evaluate(() => {
    const { game: g, renderer } = window.__terrabound;
    g['save'].gear.prefix[g.equipped('ranged')] = 'overclocked';
    g['gearCache'] = null;
    renderer.boltHaloShown = null;
  });
  await page.mouse.move(900, 400);
  await page.mouse.down();
  const halo = await page
    .waitForFunction(() => window.__terrabound.renderer.boltHaloShown, null, { polling: 'raf', timeout: 2000 })
    .then((h) => h.jsonValue())
    .catch(() => null);
  await page.screenshot({ path: path.join(out, '06e-epic-bolt.png') });
  await page.waitForTimeout(300);
  await page.mouse.up();
  check('an epic pistol fires bolts with a wider epic-colour halo', !!halo && halo.color === '#c070ff' && halo.radius > 1.1, JSON.stringify(halo));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g['save'].gear.prefix = {};
    g['gearCache'] = null;
  });
  check('pistol bolt fires', (await page.evaluate(() => window.__terrabound.game.battery)) > 0);
  await page.screenshot({ path: path.join(out, '06-pistol.png') });
  // Killing an enemy shatters it into sprite debris with a shock ring.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.facing = 1;
    g.enemies = [{ id: 3, kind: 'crawler', x: g.body.x + 3, y: g.body.y - 0.01, vx: 0, vy: 0, hp: 1, dir: 1, iframes: 0, age: 0, phase: 0 }];
  });
  await page.mouse.move(900, 400);
  await page.mouse.down();
  const killed = await page
    .waitForFunction(() => window.__terrabound.game.enemies.length === 0, null, { timeout: 2000 })
    .then(() => true, () => false);
  await page.mouse.up();
  const burst = await page.evaluate(() => ({ p: window.__terrabound.fx.particles.length, r: window.__terrabound.fx.rings.length }));
  await page.screenshot({ path: path.join(out, '06b-kill-burst.png') });
  check('enemy kill shatters into debris', killed && burst.p >= 15 && burst.r >= 1, JSON.stringify(burst));
  // Crafting and torches: craft at the base, place deep underground, screenshot the lit cave.
  // Count inside one synchronous step: an award gift (torches for a depth record) may land on any frame.
  const crafted = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.stash.rust = 10;
    g.stash.iron_scrap = 10;
    const before = g.carried.torch ?? 0;
    window.__terrabound.act({ k: 'craft', id: 'torch' });
    return (g.carried.torch ?? 0) - before;
  });
  check('crafting at the base yields torches', crafted === 2, JSON.stringify({ crafted }));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.y = g.world.padY + 30;
    const bx = Math.floor(g.body.x);
    const by = Math.floor(g.body.y);
    for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 0; dy++) g.world.set(bx + dx, by + dy, 0);
    for (let dx = -3; dx <= 3; dx++) g.world.set(bx + dx, by + 1, 1);
    g.world.set(bx + 3, by - 2, 1);
    g.selected = 'torch';
    g.world.set(bx + 2, by - 2, 7);
    g.hp = 100;
    g.battery = 200;
  });
  await page.waitForTimeout(600);
  check('a torch tile is lit in the world', await page.evaluate(() => window.__terrabound.game.world.torches.size > 0));
  const lit = await page.evaluate(() => {
    const { game: g, renderer: r } = window.__terrabound;
    const bx = Math.floor(g.body.x);
    const by = Math.floor(g.body.y);
    // Far rock: the solid cell farthest from the pocket that is still on screen.
    return { torch: r.lightLevel(bx + 2, by - 2), rock: r.lightLevel(bx - 10, by + 6) };
  });
  check('light map lights the torch and leaves deep rock dark', lit.torch >= 32 && lit.rock === 0, JSON.stringify(lit));
  await page.screenshot({ path: path.join(out, '07-torch.png') });
  // Hazards: a telegraphed acid drip and a gas pocket render and hurt without errors.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.enemies = [];
    g.iframes = 0;
    g.hp = 100;
    g.hazards.gas.push({ x: g.body.x + 2.5, y: g.body.y - 1, r: 2.5 });
    // Tagged so natural drips from the (now larger) world cannot be confused with this one.
    window.__testAcid = { kind: 'acid', x: g.body.x, y: g.body.y - 3, vy: 0, warn: 0.6 };
    g.fallers.push(window.__testAcid);
    g.fallers.push({ kind: 'debris', x: g.body.x - 2, y: g.body.y - 3, vy: 0, warn: 5 });
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(out, '07b-hazards.png') });
  check('hazard telegraphs are live', (await page.evaluate(() => window.__terrabound.game.fallers.length)) >= 2);
  await page.waitForTimeout(1200);
  check('acid drop lands or hurts', await page.evaluate(() => !window.__terrabound.game.fallers.includes(window.__testAcid)));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.stash.rust = 10;
    g.stash.iron_scrap = 10;
  });
  await page.keyboard.press('KeyB');
  await page.evaluate(() => { window.__terrabound.ui.setShopTab('fab'); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '08-shop-crafting.png') });
  {
    // Tracked goal and robot quests, with real clicks.
    const center = (k, key, val) => page.evaluate(([k, key, val]) => {
      const b = window.__terrabound.ui.rects.find((r) => r.a.k === k && r.a[key] === val);
      return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null;
    }, [k, key, val]);
    const track = await center('pin', 'id', 'r:beacon_colossus');
    if (track) await page.mouse.click(track.x, track.y);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, '08d-shop-tracked.png') });
    await page.evaluate(() => {
      const { ui } = window.__terrabound;
      ui.shopOpen = false;
      ui.toasts = [];
    });
    await page.waitForTimeout(300);
    const card = await page.evaluate(() => ({ pin: window.__terrabound.game.pin, rect: window.__terrabound.ui.trackerRect, goal: window.__terrabound.ui.goalRect }));
    await page.screenshot({ path: path.join(out, '02i-tracker.png') });
    check('TRACK pins a recipe: a HUD card under the goal names the missing material and its source', !!track && card.pin === 'r:beacon_colossus' && !!card.rect && !!card.goal && card.rect.y >= card.goal.y + card.goal.h && /Metal|Iron|Copper/.test(card.rect.hint) && !card.rect.ready, JSON.stringify(card));
    await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      g.togglePin('r:beacon_colossus');
      window.__realHasNpc = g.hasNpc;
      g.hasNpc = (kind) => kind === 'trader';
      g.stash.iron_scrap = 14;
      ui.shopOpen = true;
      ui.setShopTab('quests');
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, '08e-shop-quests.png') });
    const give = await center('quest', 'npc', 'trader');
    if (give) await page.mouse.click(give.x, give.y);
    await page.waitForTimeout(300);
    const q = await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      return { log: { ...g.questLog }, iron: g.stash.iron_scrap ?? 0, wire: g.stash.copper_wire ?? 0, toasts: ui.toasts.map((t) => t.text), medicOpen: ui.rects.some((r) => r.a.k === 'quest' && r.a.npc === 'medic') };
    });
    await page.screenshot({ path: path.join(out, '08f-quest-delivered.png') });
    check('QUESTS tab: DELIVER hands goods to a robot at home for the printed reward and its story line', !!give && q.log.trader === 1 && q.iron === 2 && q.toasts.some((t) => t.startsWith('Quest done')) && q.toasts.some((t) => t.startsWith('Bolt: "')), JSON.stringify(q));
    await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      g.hasNpc = window.__realHasNpc;
      ui.toasts = [];
      g.stash.rust = 10;
      g.stash.iron_scrap = 10;
    });
  }
  {
  // Controller: a faked standard pad drives movement, aiming, digging and the menus.
  const shopWas = await page.evaluate(() => window.__terrabound.ui.shopOpen);
  await page.evaluate(() => {
    const { ui, game: g } = window.__terrabound;
    ui.shopOpen = false;
    ui.toasts = [];
    const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad;
    window.__realPads = navigator.getGamepads;
    navigator.getGamepads = () => [pad];
    window.__padBtn = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
    g.enemies = [];
  });
  const padFrames = () => page.evaluate(async () => { for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(r)); });
  const padTap = async (i) => {
    await page.evaluate((i) => window.__padBtn(i, true), i);
    await padFrames();
    await page.evaluate((i) => window.__padBtn(i, false), i);
    await padFrames();
  };
  const stickStartX = await page.evaluate(() => window.__terrabound.game.body.x);
  await page.evaluate(() => { window.__pad.axes = [1, 0, 0, 0]; });
  await page.waitForTimeout(400);
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0.5, 0.5]; });
  await page.waitForTimeout(400);
  const walk = await page.evaluate((x0) => { const { game: g, input, ui } = window.__terrabound; return { dx: g.body.x - x0, mode: input.padMode, ui: ui.padMode, target: input.padTarget }; }, stickStartX);
  await page.screenshot({ path: path.join(out, '02j-gamepad.png') });
  check('a controller walks with the left stick and aims a tile with the right', walk.dx > 0.5 && walk.mode && walk.ui && !!walk.target, JSON.stringify(walk));
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; });
  await padTap(3); // Y opens the pack
  const invOn = await page.evaluate(() => window.__terrabound.ui.invOpen);
  await page.evaluate(() => { window.__pad.axes = [0.7, 0, 0, 0]; });
  await page.waitForTimeout(250);
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; });
  await padFrames();
  const cur = await page.evaluate(() => ({ c: window.__terrabound.input.padCursor, w: innerWidth }));
  await page.screenshot({ path: path.join(out, '18f-gamepad-menu.png') });
  await padTap(1); // B closes it
  const invOff = await page.evaluate(() => window.__terrabound.ui.invOpen);
  check('Y opens the pack, the stick moves a menu cursor and B closes it', invOn && !invOff && !!cur.c && cur.c.x > cur.w / 2 + 20, JSON.stringify({ invOn, invOff, cur }));
  // Radial hotbar: hold LB, point the right stick, release.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    window.__wheelWas = { tool: g.tool, sel: g.selected };
    g.setTool('drill');
    window.__padBtn(4, true);
  });
  await page.waitForTimeout(450);
  const wheelUp = await page.evaluate(() => window.__terrabound.ui.wheelShown);
  await page.evaluate((n) => {
    const a = (2 / n) * Math.PI * 2; // slice 2 is the pistol
    window.__pad.axes = [0, 0, Math.sin(a), -Math.cos(a)];
  }, wheelUp?.n ?? 8);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '02k-pad-wheel.png') });
  const wheelLit = await page.evaluate(() => window.__terrabound.ui.wheelShown);
  await page.evaluate(() => { window.__pad.axes = [0, 0, 0, 0]; });
  await padFrames();
  await page.evaluate(() => window.__padBtn(4, false));
  await padFrames();
  const wheelDone = await page.evaluate(() => {
    const { game: g, ui } = window.__terrabound;
    const out = { tool: g.tool, wheel: ui.wheelShown };
    g.setTool(window.__wheelWas.tool);
    g.selected = window.__wheelWas.sel;
    ui.toasts = [];
    return out;
  });
  check('holding LB opens the radial hotbar, the stick lights a slice and release picks it', !!wheelUp && wheelUp.inside && wheelUp.hover === -1 && wheelLit?.hover === 2 && wheelDone.tool === 'pistol' && !wheelDone.wheel, JSON.stringify({ wheelUp, wheelLit, wheelDone }));
  await padTap(9); // START opens settings
  const opened = await page.evaluate(() => window.__terrabound.ui.settingsOpen);
  await padTap(9);
  const closed = await page.evaluate(() => window.__terrabound.ui.settingsOpen);
  await page.keyboard.press('KeyX');
  await padFrames();
  const back = await page.evaluate(() => ({ mode: window.__terrabound.input.padMode, cursor: window.__terrabound.input.padCursor }));
  check('Start opens and closes settings, and a key press hands control back to the keyboard', opened && !closed && !back.mode && !back.cursor, JSON.stringify({ opened, closed, back }));
  await page.evaluate((shop) => {
    navigator.getGamepads = window.__realPads;
    window.__terrabound.ui.shopOpen = shop;
  }, shopWas);
  }
  // Weapon rarity: REFORGE on the gear tab pays a visible price and rolls a coloured prefix.
  await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    game.stash.crystal = 30;
    game.stash.copper_wire = 30;
    ui.setShopTab('gear');
  });
  await page.waitForTimeout(250);
  const rf = await page.evaluate(() => {
    const b = window.__terrabound.ui.rects.find((r) => r.a.k === 'reforge' && r.a.id === 'pulse_pistol');
    return b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null;
  });
  if (rf) await page.mouse.click(rf.x, rf.y);
  await page.waitForTimeout(300);
  const rfAfter = await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    return { prefix: game.prefixOf('pulse_pistol') ?? null, wire: game.stash.copper_wire, rims: ui.rarityRims };
  });
  await page.screenshot({ path: path.join(out, '08c-reforge.png') });
  check('REFORGE on the gear tab rolls a weapon prefix with a rarity rim', !!rf && !!rfAfter.prefix && rfAfter.wire === 24 && rfAfter.rims > 0, JSON.stringify({ rf, rfAfter }));
  // Later checks assume a plain pistol (bounce/pierce prefixes change bolt behaviour).
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g['save'].gear.prefix = {};
    g['gearCache'] = null;
  });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Digit1');
  check('1 selects the drill', (await page.evaluate(() => window.__terrabound.game.tool)) === 'drill');

  // Keys 6-0 and - pick the visible build-bar slots in the arranged order.
  // Fill the bar to at least six owned placeables (kits, so the pad does not bank them; removed after the wall check).
  const fillers = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const added = [];
    for (const id of ['torch', 'ladder', 'scaffold', 'platform', 'door']) if (!(g.carried[id] > 0)) { g.carried[id] = 1; added.push(id); }
    return added;
  });
  for (const [n, key] of ['Digit6', 'Digit7'].entries()) {
    await page.keyboard.press(key);
    const st = await page.evaluate((n) => {
      const g = window.__terrabound.game;
      const shown = g.hotbar.filter((id) => id === g.selected || (g.carried[id] ?? 0) > 0);
      return { sel: g.selected, want: shown[n] };
    }, n);
    check(`key ${n === 0 ? '6' : '7'} picks build-bar slot ${n + 1}`, !!st.want && st.sel === st.want, JSON.stringify({ ...st, n }));
  }

  // Back walls: '-' (bar slot 6) selects the wall once it sits there, a right click builds it behind the player.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried.wall = 4;
    g.selected = 'wall';
    for (let i = 0; i < 40; i++) g.moveHotbar('wall', -1);
    for (let i = 0; i < 5; i++) g.moveHotbar('wall', 1);
    g.selected = 'torch';
  });
  await page.keyboard.press('Minus');
  const wallSel = await page.evaluate((fillers) => {
    const g = window.__terrabound.game;
    for (const id of fillers) delete g.carried[id];
    return g.selected;
  }, fillers);
  const wpos = await page.evaluate(() => {
    const { game: g, renderer: r } = window.__terrabound;
    const tx = Math.floor(g.body.x) + 1;
    const ty = g.world.padY - 1;
    const ts = 16 * r.scale;
    return { tx, ty, sx: r.w / 2 + (tx + 0.5 - r.camX) * ts, sy: r.h / 2 + (ty + 0.5 - r.camY) * ts };
  });
  await page.mouse.move(wpos.sx, wpos.sy);
  await page.mouse.down({ button: 'right' });
  await page.waitForTimeout(200);
  await page.mouse.up({ button: 'right' });
  const wallState = await page.evaluate(({ tx, ty }) => {
    const w = window.__terrabound.game.world;
    return { wall: w.wall(tx, ty), tile: w.get(tx, ty) };
  }, wpos);
  check('- selects the back wall and right click builds it behind', wallSel === 'wall' && wallState.wall === 3 && wallState.tile === 0, JSON.stringify({ wallSel, ...wallState }));
  await page.screenshot({ path: path.join(out, '08b-back-wall.png') });
  await page.keyboard.press('Digit1');

  // World tour: stand on the surface of every biome (and near a structure) and screenshot it.
  const biomeNames = ['wastes', 'jungle', 'crystal', 'ash', 'frost'];
  const seen = [];
  for (let b = 0; b < biomeNames.length; b++) {
    const ok = await page.evaluate((bid) => {
      const g = window.__terrabound.game;
      const w = g.world;
      // Middle of the biome's first band, nudged toward a structure when one is close.
      const cols = [];
      for (let x = 30; x < w.w - 30; x++) if (w.biome[x] === bid && Math.abs(x - w.padX) > 40) cols.push(x);
      if (bid === 0) cols.push(w.padX + 30);
      if (cols.length === 0) return false;
      let x = cols[Math.floor(cols.length / 4)];
      const st = w.structures.find((s) => s.kind !== 'vault' && s.kind !== 'geode' && w.biome[s.x0] === bid);
      if (st) x = st.x0 - 6;
      g.enemies = [];
      g.fallers = [];
      g.hp = g.derived.maxHp;
      g.battery = g.derived.maxBattery;
      g.body.x = x + 0.5;
      g.body.y = w.surface[x] - 0.01;
      g.body.vx = 0;
      g.body.vy = 0;
      return true;
    }, b);
    await page.waitForTimeout(500);
    if (ok) seen.push(biomeNames[b]);
    await page.screenshot({ path: path.join(out, `11-biome-${biomeNames[b]}.png`) });
    if (biomeNames[b] === 'crystal') {
      const spires = await page.evaluate(() => window.__terrabound.renderer.spiresDrawn);
      check('Crystal Flats grows its own landmarks behind the ground', spires >= 1, `drawn=${spires}`);
    }
    if (biomeNames[b] === 'wastes') {
      const towers = await page.evaluate(() => window.__terrabound.renderer.towersDetailed);
      check('the ruined skyline gets floors and a lit edge', towers >= 3, `towers=${towers}`);
    }
    if (biomeNames[b] === 'jungle') {
      // Meadow: plants are drawn per frame, and walking through them bends them aside.
      const meadow = await page.evaluate(() => {
        const g = window.__terrabound.game;
        const w = g.world;
        for (let x = 40; x < w.w - 40; x++) {
          const y = w.surface[x];
          let flat = w.biome[x] === 1;
          for (let k = 0; flat && k < 10; k++) flat = w.surface[x + k] === y && [0, 21].includes(w.get(x + k, y - 1)) && w.get(x + k, y - 2) === 0;
          if (!flat) continue;
          for (let k = 1; k < 10; k++) w.set(x + k, y - 1, 21);
          g.body.x = x + 0.5;
          g.body.y = y - 0.01;
          g.body.vx = 0;
          g.body.vy = 0;
          return true;
        }
        return false;
      });
      await page.waitForTimeout(300);
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(450);
      const grass = await page.evaluate(() => {
        const r = window.__terrabound.renderer;
        return { shown: r.plantsShown, bent: r.plantsBent };
      });
      await page.screenshot({ path: path.join(out, '11g-meadow-brush.png'), clip: { x: 340, y: 200, width: 600, height: 260 } });
      await page.keyboard.up('KeyD');
      await page.waitForTimeout(1900);
      const settled = await page.evaluate(() => window.__terrabound.renderer.plantsBent);
      check('walking through plants bends them and they settle again', meadow && grass.shown >= 5 && grass.bent >= 1 && settled === 0, JSON.stringify({ meadow, ...grass, settled }));
    }
    if (biomeNames[b] === 'frost') {
      const boughs = await page.evaluate(() => window.__terrabound.renderer.boughsDrawn);
      check('Frost pines carry needles up their trunks', boughs > 0, `drawn=${boughs}`);
    }
    if (biomeNames[b] === 'ash') {
      // Surface variety: pale drift caps on the dune tops and clustered glowing crust cracks.
      const ash = await page.evaluate(() => {
        const r = window.__terrabound.renderer;
        return { drifts: r.ashDriftsDrawn, cracks: r.ashCracksDrawn };
      });
      check('the Ash Dunes show drift caps and cracked glowing crust', ash.drifts > 4 && ash.cracks > 0, JSON.stringify(ash));
    }
  }
  check('every biome can be visited and renders', seen.length === biomeNames.length, seen.join(','));
  // Ruin weathering: stand next to a surface ruin outside the Ash Dunes; its bricks crack, soot and grow vines.
  const ruinAt = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const s = w.structures.find((st) => st.kind === 'ruin' && w.biome[st.x0] !== 3 && Math.abs(st.x0 - w.padX) > 20)
      ?? w.structures.find((st) => st.kind === 'ruin');
    if (!s) return null;
    const x = s.x0 - 2;
    // Count only this ruin's overlays: rebake the chunks from scratch.
    const r = window.__terrabound.renderer;
    r.ruinWeather = { cracks: 0, soot: 0, hang: 0, grime: 0 };
    r.chunks.clear();
    g.enemies = [];
    g.hp = g.derived.maxHp;
    g.body.x = x + 0.5;
    g.body.y = w.surface[x] - 0.01;
    g.body.vx = g.body.vy = 0;
    return { x0: s.x0, x1: s.x1, biome: w.biome[s.x0] };
  });
  await page.waitForFunction(() => {
    const { renderer: r, game: g } = window.__terrabound;
    return Math.abs(r.camX - g.body.x) < 0.3 && Math.abs(r.camY - g.body.y) < 1.5;
  }, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(200);
  const weather = await page.evaluate(() => ({ ...window.__terrabound.renderer.ruinWeather }));
  check('ruins weather: cracked bricks, soot streaks, hanging vines or icicles, stained back plates', !!ruinAt && weather.cracks > 3 && weather.soot > 0 && weather.hang > 0 && weather.grime > 5, JSON.stringify({ ruinAt, weather }));
  await page.screenshot({ path: path.join(out, '11b-ruin-weathered.png') });
  // Slope caps and auto-step: find a one-tile surface staircase falling right, look at it, then walk up it.
  const stair = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const S = w.surface;
    for (let x = w.padX + 12; x < w.w - 12; x++) {
      if (S[x - 1] === S[x] && S[x + 1] === S[x] + 1 && S[x + 2] === S[x] + 1 && S[x + 3] === S[x] + 1) {
        let open = true;
        for (let dx = -1; dx <= 3; dx++) for (let dy = 1; dy <= 3; dy++) if (w.get(x + dx, S[x + dx] - dy) !== 0) open = false;
        if (!open) continue;
        const r = window.__terrabound.renderer;
        r.slopesDrawn = 0;
        r.chunks.clear();
        g.enemies = [];
        g.hp = g.derived.maxHp;
        g.body.x = x + 2.5;
        g.body.y = S[x + 2];
        g.body.vx = g.body.vy = 0;
        return { x, top: S[x], low: S[x + 2] };
      }
    }
    return null;
  });
  await page.waitForFunction(() => {
    const { renderer: r, game: g } = window.__terrabound;
    return Math.abs(r.camX - g.body.x) < 0.3 && Math.abs(r.camY - g.body.y) < 1.5;
  }, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(200);
  const slopesDrawn = await page.evaluate(() => window.__terrabound.renderer.slopesDrawn);
  check('surface staircases soften into half-tile slope caps', !!stair && slopesDrawn > 0, JSON.stringify({ stair, slopesDrawn }));
  await page.screenshot({ path: path.join(out, '11c-slopes.png') });
  if (stair) {
    await page.keyboard.down('KeyA');
    let lifted = 0;
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(40);
      lifted = Math.max(lifted, await page.evaluate(() => window.__terrabound.game.stepLift));
    }
    await page.keyboard.up('KeyA');
    const after = await page.evaluate(() => ({ y: window.__terrabound.game.body.y, x: window.__terrabound.game.body.x }));
    // Walkers auto-step too: a crawler below the step chases the player up it instead of turning back.
    await page.evaluate((st) => {
      const g = window.__terrabound.game;
      g.hp = g.derived.maxHp;
      g.body.x = st.x - 0.5;
      g.body.y = st.top;
      g.body.vx = g.body.vy = 0;
      g.enemies = [{ id: 9901, kind: 'crawler', x: st.x + 3.5, y: st.low, vx: 0, vy: 0, hp: 999, dir: -1, iframes: 0, age: 0, phase: 0 }];
    }, stair);
    let crawl = { y: stair.low, lift: 0, x: stair.x + 3.5 };
    let crawlShot = false;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(50);
      const c = await page.evaluate(() => {
        const e = window.__terrabound.game.enemies.find((n) => n.id === 9901);
        return e ? { y: e.y, lift: e.lift || 0, x: e.x } : null;
      });
      if (!c) break;
      crawl = { y: Math.min(crawl.y, c.y), lift: Math.max(crawl.lift, c.lift), x: c.x };
      if (!crawlShot && c.lift > 0.2) {
        crawlShot = true;
        await page.screenshot({ path: path.join(out, '11d-crawler-step.png') });
      }
      if (c.y <= stair.top + 0.01 && crawlShot) break;
    }
    check('a chasing crawler auto-steps up the one-tile ledge (eased)', crawl.y <= stair.top + 0.01 && crawl.lift > 0, JSON.stringify({ stair, crawl }));
    // The feet follow the drawn diagonal: half way across the cap the player is drawn half a tile lower.
    const sinkAt = async (x) => {
      await page.evaluate(([px, py]) => {
        const g = window.__terrabound.game;
        g.enemies = [];
        g.body.x = px;
        g.body.y = py;
        g.body.vx = g.body.vy = 0;
      }, [x, stair.top]);
      await page.waitForTimeout(250);
      return page.evaluate(() => ({ sink: window.__terrabound.renderer.footSink, ground: window.__terrabound.game.body.onGround, y: window.__terrabound.game.body.y }));
    };
    const onCap = await sinkAt(stair.x + 0.5);
    await page.screenshot({ path: path.join(out, '11f-slope-walk.png') });
    const onFlat = await sinkAt(stair.x - 0.5);
    // Contact shadow (footshadow.ts): standing on flat ground the player casts one on the floor.
    const shadowOn = await page.evaluate(() => window.__terrabound.renderer.shadowsShown);
    check('the player standing on ground casts a soft contact shadow', shadowOn >= 1, JSON.stringify({ shadowOn }));
    check('standing on a slope cap draws the feet on the diagonal, flat ground does not sink', onCap.ground && onCap.sink > 0.35 && onCap.sink < 0.65 && onFlat.sink < 0.05, JSON.stringify({ onCap, onFlat }));
    // Walkers follow the diagonal too: a crawler on the cap is drawn sunk into it, not floating over the cut.
    await page.evaluate((st) => {
      const g = window.__terrabound.game;
      g.body.x = st.x - 2.5;
      g.enemies = [{ id: 9902, kind: 'crawler', x: st.x + 0.6, y: st.top, vx: 0, vy: 0, hp: 999, dir: -1, iframes: 0, age: 0, phase: 0 }];
    }, stair);
    let crawlSink = 0;
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(30);
      crawlSink = Math.max(crawlSink, await page.evaluate(() => window.__terrabound.renderer.enemySinks.get(9902) || 0));
    }
    check('a walking crawler on a slope cap is drawn on the diagonal', crawlSink > 0.2, JSON.stringify({ crawlSink }));
    await page.evaluate(() => { window.__terrabound.game.enemies = []; });
  }
  // Cave ceilings soften too: stand under a one-tile ceiling staircase and count the upside-down caps.
  const ceil = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const S = (x, y) => w.isSolid(x, y);
    for (let y = 30; y < w.h - 20; y++) {
      for (let x = 20; x < w.w - 20; x++) {
        if (y < w.surface[x] + 12) continue;
        if (!(S(x, y) && S(x, y - 1) && S(x - 1, y) && S(x + 1, y - 1) && !S(x + 1, y) && !S(x, y + 1))) continue;
        let fy = y + 1;
        while (fy < y + 8 && !S(x + 1, fy)) fy++;
        if (fy - y < 4 || fy >= y + 8 || S(x + 1, fy - 2) || S(x + 1, fy - 3)) continue;
        const r = window.__terrabound.renderer;
        r.slopesDrawn = 0;
        r.ceilSlopesDrawn = 0;
        r.chunks.clear();
        g.enemies = [];
        g.hp = g.derived.maxHp;
        g.body.x = x + 1.5;
        g.body.y = fy;
        g.body.vx = g.body.vy = 0;
        return { x, y, fy };
      }
    }
    return null;
  });
  await page.waitForFunction(() => {
    const { renderer: r, game: g } = window.__terrabound;
    return Math.abs(r.camX - g.body.x) < 0.3 && Math.abs(r.camY - g.body.y) < 1.5;
  }, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(250);
  const ceilDrawn = await page.evaluate(() => window.__terrabound.renderer.ceilSlopesDrawn);
  check('cave ceiling staircases soften into upside-down slope caps', !!ceil && ceilDrawn > 0, JSON.stringify({ ceil, ceilDrawn }));
  await page.screenshot({ path: path.join(out, '11e-cave-ceiling.png') });
  await toastCheck(page, 'desktop', '46-toasts.png');
  // Underground points of interest: stand beside a data shrine and check that its terminal glows.
  const shrine = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const s = g.world.structures.find((st) => st.kind === 'shrine');
    if (!s) return null;
    g.enemies = [];
    g.body.x = s.x0 - 0.5;
    g.body.y = s.y1;
    g.body.vx = g.body.vy = 0;
    for (let dy = -3; dy < 0; dy++) for (let dx = -2; dx <= 0; dx++) g.world.set(s.x0 + dx, s.y1 + dy, 0);
    return { x: s.x0 + 1, y: s.y1 - 1 };
  });
  await page.waitForTimeout(600);
  const glow = shrine ? await page.evaluate(({ x, y }) => window.__terrabound.renderer.lightLevel(x, y), shrine) : -1;
  await page.screenshot({ path: path.join(out, '16-shrine.png') });
  check('a data shrine terminal glows in the dark', glow >= 16, JSON.stringify({ shrine, glow }));

  // Liquids: drop into a real flooded cave and swim up with the jump key.
  const poolAt = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    for (let y = w.padY + 20; y < w.h - 5; y++) {
      for (let x = 30; x < w.w - 30; x++) {
        if (w.get(x, y) !== 25 || w.get(x, y - 1) !== 25 || w.get(x, y - 2) === 25) continue;
        // Open water above: a capped slot gives the stroke nowhere to go.
        if (w.isSolid(x, y - 2) || w.isSolid(x, y - 3)) continue;
        // A basin that holds its water: many generated cells like this are streams that drain while we look.
        if (![-1, 0, 1].every((dx) => [y, y - 1].every((cy) => w.get(x + dx, cy) === 25 || w.isSolid(x + dx, cy)) && (w.isSolid(x + dx, y + 1) || w.get(x + dx, y + 1) === 25 && w.isSolid(x + dx, y + 2)))) continue;
        g.enemies = [];
        g.body.x = x + 0.5;
        g.body.y = y + 0.9;
        g.body.vx = g.body.vy = 0;
        return { x, y };
      }
    }
    return null;
  });
  await page.waitForTimeout(500);
  // A floating body bobs at the waterline: sample on a frame where it is in the water, not on a blind delay.
  await page.waitForFunction(() => window.__terrabound.game.inLiquid === 25, null, { polling: 'raf', timeout: 3000 }).catch(() => {});
  const swim = await page.evaluate(() => ({ inLiquid: window.__terrabound.game.inLiquid, y: window.__terrabound.game.body.y }));
  await page.screenshot({ path: path.join(out, '17-water.png') });
  await page.keyboard.down('KeyW');
  let swamUp = swim.y;
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(60);
    swamUp = Math.min(swamUp, await page.evaluate(() => window.__terrabound.game.body.y));
  }
  await page.keyboard.up('KeyW');
  check('the player swims in a flooded cave and W strokes upward', !!poolAt && swim.inLiquid === 25 && swamUp < swim.y - 0.5, JSON.stringify({ poolAt, swim, swamUp }));
  // Swimming juice: the helmet leaks hollow air bubbles while under, and diving in from above splashes.
  // A sealed bedrock tank (5 wide, 4 deep, 5 rows of air above) so flowing water cannot move the surface.
  const tank = poolAt ? await page.evaluate(({ x, y }) => {
    const g = window.__terrabound.game;
    const w = g.world;
    const top = y - 6;
    for (let yy = top - 6; yy <= top + 4; yy++) for (let xx = x - 3; xx <= x + 3; xx++) {
      const wall = xx === x - 3 || xx === x + 3 || yy === top + 4 || yy === top - 6;
      w.set(xx, yy, wall ? 5 : yy >= top ? 25 : 0);
    }
    g.enemies = [];
    return { x, top };
  }, poolAt) : null;
  await page.waitForTimeout(150);
  // Living water: the pool's surface crest rolls (two draws at different times differ) and deep cells shade darker.
  // Measured on the sealed tank (natural pools may still be settling: levels flow).
  const waves = tank ? await page.evaluate(({ x, top }) => {
    const t = window.__terrabound;
    const g = t.game;
    const r = t.renderer;
    const ts = 16 * r.scale;
    const ctx = document.getElementById('game').getContext('2d');
    // A 5-tile strip centred on the pool: the swimmer covers about one tile of it.
    const px = Math.round(r.w / 2 + (x - 2 - r.camX) * ts);
    const py = Math.round(r.h / 2 + (top - r.camY) * ts);
    const strip = () => Array.from(ctx.getImageData(px, py, Math.round(ts * 5), Math.round(ts / 4)).data).join(',');
    const frames = [];
    for (const time of [1, 1.4, 1.8, 2.2, 2.6, 3.0]) {
      r.draw(g, t.fx, null, time);
      frames.push(strip());
    }
    return { shown: r.liquidShown, top, changed: new Set(frames).size > 1, parked: g.parkedVehicle(), x, px, py, owned: g.save.gear.owned };
  }, tank) : null;
  check('water surface crest rolls over time and liquid cells draw per frame', !!waves && waves.changed && waves.shown > 0, JSON.stringify(waves));
  // Pool depth: floor weeds in the tank, and a shot of the shafts and foam for the art review.
  const weeds = tank ? await page.evaluate(() => window.__terrabound.renderer.weedsShown) : 0;
  if (waves) await page.screenshot({ path: path.join(out, '17f-pool-depth.png'), clip: { x: 340, y: 160, width: 600, height: 400 } });
  check('a pool grows weeds on its floor', weeds > 0, JSON.stringify({ weeds }));
  const bubbled = tank ? await page.evaluate(async ({ x, top }) => {
    const t = window.__terrabound;
    const g = t.game;
    let most = 0;
    for (let i = 0; i < 20; i++) {
      g.body.x = x + 0.5;
      g.body.y = top + 3.9;
      g.body.vx = g.body.vy = 0;
      await new Promise((r) => setTimeout(r, 60));
      most = Math.max(most, t.fx.particles.filter((p) => p.hollow).length);
    }
    return { most, inLiquid: g.inLiquid };
  }, tank) : null;
  check('the helmet leaks air bubbles while under water', !!bubbled && bubbled.most >= 2, JSON.stringify(bubbled));
  // Held breath, then the suit scrubbers run off the battery (breath.ts): chip, wash and real drain.
  const breath = tank ? await page.evaluate(async ({ x, top }) => {
    const t = window.__terrabound;
    const g = t.game;
    g.breathSpent = 0;
    const pin = async (ms) => {
      const end = performance.now() + ms;
      while (performance.now() < end) {
        g.enemies = [];
        g.hp = g.derived.maxHp;
        g.body.x = x + 0.5;
        g.body.y = top + 3.9;
        g.body.vx = g.body.vy = 0;
        await new Promise((r) => setTimeout(r, 40));
      }
    };
    await pin(500);
    const early = { on: g.scrubbersOn, label: t.ui.breathChip?.label ?? null };
    // Skip the rest of the held breath: headless frames can run slower than real time.
    g.breathSpent = 2.9;
    await pin(900);
    const bat0 = g.battery;
    await pin(1000);
    return { early, on: g.scrubbersOn, label: t.ui.breathChip?.label ?? null, wash: t.renderer.underK, spent: bat0 - g.battery };
  }, tank) : null;
  await page.screenshot({ path: path.join(out, '17b-underwater-scrubbers.png') });
  check(
    'under water the suit holds its breath, then the scrubbers drain battery with a HUD warning',
    !!breath && !breath.early.on && /HOLDING BREATH/.test(breath.early.label ?? '') && breath.on && /SCRUBBERS ON/.test(breath.label ?? '') && breath.wash > 0.8 && breath.spent > 0,
    JSON.stringify(breath),
  );
  const splash = tank ? await page.evaluate(async ({ x, top }) => {
    const t = window.__terrabound;
    const g = t.game;
    g.body.x = x + 0.5;
    g.body.y = top - 3;
    g.body.vx = g.body.vy = 0;
    await new Promise((r) => setTimeout(r, 150));
    t.fx.particles = [];
    t.fx.rings = [];
    g.body.x = x + 0.5;
    g.body.y = top - 0.3;
    g.body.vy = 16;
    let drops = 0;
    let rings = 0;
    for (let i = 0; i < 12 && (drops < 6 || rings < 1); i++) {
      await new Promise((r) => setTimeout(r, 20));
      drops = Math.max(drops, t.fx.particles.filter((p) => !p.hollow && p.vy < 0 && Math.abs(p.y - top) < 2).length);
      rings = Math.max(rings, t.fx.rings.length);
    }
    return { top, drops, rings, inLiquid: g.inLiquid };
  }, tank) : null;
  await page.screenshot({ path: path.join(out, '17b-splash.png') });
  check('diving into water throws a splash crown and a ring', !!splash && splash.drops >= 6 && splash.rings >= 1, JSON.stringify(splash));
  // A stream pouring from a reservoir through a one-tile hole splashes where it lands in the pool.
  const pour = tank ? await page.evaluate(async ({ x, top }) => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    for (let yy = top - 13; yy <= top - 6; yy++) for (let xx = x - 3; xx <= x + 3; xx++) {
      const wall = xx === x - 3 || xx === x + 3 || yy === top - 13 || (yy === top - 6 && xx !== x);
      w.set(xx, yy, wall ? 5 : yy === top - 6 ? 0 : 25);
    }
    g.enemies = [];
    let most = 0;
    for (let i = 0; i < 30; i++) {
      g.body.x = x - 1.5;
      g.body.y = top + 3.9;
      g.body.vx = g.body.vy = 0;
      await new Promise((r) => setTimeout(r, 40));
      most = Math.max(most, t.renderer.splashesShown);
      if (most > 0 && i > 12) break;
    }
    return { most };
  }, tank) : null;
  await page.screenshot({ path: path.join(out, '17e-stream-splash.png') });
  check('a falling stream splashes where it lands in a pool', !!pour && pour.most >= 1, JSON.stringify(pour));
  // Swim pose: in a wide sealed tank, hold D near the surface; the body leans head-first toward the stroke.
  const lane = tank ? await page.evaluate(({ x, top }) => {
    const g = window.__terrabound.game;
    const w = g.world;
    const t0 = top - 20;
    for (let yy = t0 - 6; yy <= t0 + 5; yy++) for (let xx = x - 14; xx <= x + 14; xx++) {
      const wall = xx === x - 14 || xx === x + 14 || yy === t0 + 5 || yy === t0 - 6;
      w.set(xx, yy, wall ? 5 : yy >= t0 ? 25 : 0);
    }
    g.enemies = [];
    g.body.x = x - 11.5;
    g.body.y = t0 + 2.2;
    g.body.vx = g.body.vy = 0;
    return { x, top: t0 };
  }, tank) : null;
  await page.waitForTimeout(250);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(450);
  const stroke = await page.evaluate(() => ({ ...window.__terrabound.renderer.swimInfo, vx: window.__terrabound.game.body.vx }));
  await page.screenshot({ path: path.join(out, '17c-swim-stroke.png') });
  await page.keyboard.up('KeyD');
  check('swimming leans the body toward the stroke', !!lane && !!stroke && stroke.moving === true && stroke.angle > 0.6, JSON.stringify(stroke));
  await page.evaluate(({ x, top }) => {
    const g = window.__terrabound.game;
    g.body.x = x + 0.5;
    g.body.y = top + 1.6;
    g.body.vx = g.body.vy = 0;
  }, lane ?? { x: 0, top: 0 });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(out, '17d-swim-tread.png') });

  // Loot: aim the drill at a real chest in a ruin and break it with the mouse.
  const chestAt = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    for (let x = 2; x < w.w - 2; x++) {
      for (let y = 5; y < w.padY + 5; y++) {
        if (w.get(x, y) !== 22 || Math.abs(x - w.padX) < 30) continue;
        // Stand beside the chest on its floor.
        for (let dy = -3; dy <= -1; dy++) w.set(x - 1, y + dy + 1, 0);
        g.body.x = x - 0.5;
        g.body.y = y + 1 - 0.01;
        g.body.vx = g.body.vy = 0;
        g.carried = {};
        g.setTool('drill');
        return { x, y };
      }
    }
    return null;
  });
  await page.waitForTimeout(400);
  if (chestAt) {
    // The camera eases toward a teleported player; aim only once it has settled.
    await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__terrabound.game.body.x) < 0.3, null, { timeout: 3000 }).catch(() => {});
    const pos = await tileToCss(page, chestAt.x, chestAt.y);
    await page.mouse.move(pos.x, pos.y);
    await page.mouse.down();
    await page.waitForTimeout(150);
    await page.mouse.up();
  }
  const opened = await page.evaluate(() => !!window.__terrabound.game.chestOpen);
  check('clicking a ruin chest opens its window (it is not destroyed)', !!chestAt && opened, JSON.stringify({ chestAt, opened }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, '12-chest-window.png') });
  // TAKE ALL like a player.
  const takeBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'take' && r.a.id === 'all'));
  if (takeBtn) await page.mouse.click(takeBtn.x + takeBtn.w / 2, takeBtn.y + takeBtn.h / 2);
  await page.waitForTimeout(200);
  const loot = await page.evaluate(() => Object.values(window.__terrabound.game.carried).reduce((a, n) => a + (n || 0), 0));
  check('TAKE ALL moves the chest loot into the pack', !!chestAt && loot > 0, JSON.stringify({ chestAt, loot }));
  await page.keyboard.press('KeyE');
  check('E closes the chest window', !(await page.evaluate(() => !!window.__terrabound.game.chestOpen)));
  // Inventory: I opens it with the character in gear; selecting a fish and eating it heals.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried.fish = 2;
    g.hp = 40;
  });
  // A found weapon puts a NEW dot on the bag until the inventory is opened.
  const hadHammer = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const had = g.ownsGear('junk_hammer');
    if (!had) g.save.gear.owned.push('junk_hammer');
    return had;
  });
  await page.waitForTimeout(300);
  const dotOn = await page.evaluate(() => window.__terrabound.ui.newGear);
  await page.screenshot({ path: path.join(out, '18a-new-gear-dot.png') });
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(300);
  const dotOff = await page.evaluate(() => window.__terrabound.ui.newGear);
  const freshIn = await page.evaluate(() => window.__terrabound.ui.freshGear.has('junk_hammer'));
  await page.screenshot({ path: path.join(out, '18a2-new-gear-in-grid.png') });
  check('the new weapon carries a NEW dot in the inventory gear grid', hadHammer || freshIn, String(freshIn));
  check('found gear lights a NEW dot on the bag until the inventory is opened', (hadHammer || dotOn) && !dotOff, JSON.stringify({ hadHammer, dotOn, dotOff }));
  if (!hadHammer) await page.evaluate(() => { const o = window.__terrabound.game.save.gear.owned; o.splice(o.indexOf('junk_hammer'), 1); });
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(250);
  check('I opens the inventory', await page.evaluate(() => window.__terrabound.ui.invOpen));
  const fishCell = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'invsel' && r.a.id === 'fish'));
  if (fishCell) await page.mouse.click(fishCell.x + fishCell.w / 2, fishCell.y + fishCell.h / 2);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '18-inventory.png') });
  const eatBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'use'));
  if (eatBtn) await page.mouse.click(eatBtn.x + eatBtn.w / 2, eatBtn.y + eatBtn.h / 2);
  const ate = await page.evaluate(() => ({ hp: window.__terrabound.game.hp, fish: window.__terrabound.game.carried.fish }));
  check('selecting a fish in the inventory and pressing EAT heals', ate.hp > 40 && ate.fish === 1, JSON.stringify(ate));
  // Accessories: owned trinkets in the GEAR grid go into the belt sockets under the character when tapped.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (const id of ['vital_heart', 'lamp_shard', 'feather_charm']) if (!g.ownsGear(id)) g.save.gear.owned.push(id);
    // A chest opened earlier may have found (and worn) an accessory: start from empty sockets.
    for (const id of [...g.accessories]) g.equipGear(id);
  });
  await page.waitForTimeout(120);
  for (const id of ['vital_heart', 'lamp_shard', 'feather_charm']) {
    const c = await page.evaluate((gid) => window.__terrabound.ui.rects.find((r) => r.a.k === 'equip' && r.a.id === gid), id);
    if (c) await page.mouse.click(c.x + c.w / 2, c.y + c.h / 2);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(150);
  const doll = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const acc = ui.lastDoll.filter((r) => 'acc' in r.key);
    const filled = acc.filter((r) => ui.rects.some((q) => q.a.k === 'equip' && q.x === r.x && q.y === r.y)).length;
    return { sockets: ui.lastDoll.length, acc: acc.length, filled, worn: [...game.accessories], airJumps: game.gear.airJumps, maxHp: game.derived.maxHp };
  });
  check('tapping accessories wears them in the three belt sockets under the character', doll.sockets === 8 && doll.acc === 3 && doll.filled === 3 && doll.worn.length === 3 && doll.airJumps >= 1, JSON.stringify(doll));
  await page.screenshot({ path: path.join(out, '18c-accessories.png') });
  // Tapping a worn socket takes that accessory off.
  const sock = await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    const r = ui.lastDoll.find((d) => 'acc' in d.key && d.key.acc === 1);
    return r ? { x: r.x + r.size / 2, y: r.y + r.size / 2 } : null;
  });
  if (sock) await page.mouse.click(sock.x, sock.y);
  await page.waitForTimeout(120);
  const accAfter = await page.evaluate(() => [...window.__terrabound.game.accessories]);
  check('tapping a worn accessory socket takes it off', accAfter.length === 2 && !accAfter.includes('lamp_shard'), JSON.stringify(accAfter));
  // Leave the belt empty so later pixel checks on the player are unchanged.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (const id of [...g.accessories]) g.equipGear(id);
  });
  // Armor set: wearing two Pathfinder pieces switches the 2-piece bonus on (toast) and the inventory names the set.
  const setRes = await page.evaluate(async () => {
    const { game: g, ui } = window.__terrabound;
    ui.toasts = [];
    for (const id of ['scout_helm', 'spring_boots']) if (!g.ownsGear(id)) g['save'].gear.owned.push(id);
    const light0 = g.gear.light;
    g.equipGear('scout_helm');
    g.equipGear('spring_boots');
    await new Promise((r) => setTimeout(r, 300));
    return { lines: [...ui.setLinesShown], toast: ui.toasts.map((t) => t.text).join(' | '), light: g.gear.light - light0, drain: g.gear.drainMul };
  });
  await page.screenshot({ path: path.join(out, '18d-set-bonus.png') });
  check('two Pathfinder pieces switch the set bonus on with a toast and a SET line', setRes.lines[0]?.startsWith('Pathfinder 2/3') && setRes.toast.includes('Set bonus: Pathfinder') && setRes.drain < 1 && setRes.light === 3, JSON.stringify(setRes));
  // The full Pathfinder set (add the glider) draws a breathing green aura with rising motes on the suit.
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  const hadBack = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const prev = g.loadout.back ?? null;
    if (!g.ownsGear('glider')) g['save'].gear.owned.push('glider');
    g.equipGear('glider');
    window.__terrabound.renderer.setAuraShown = null;
    return prev;
  });
  const aura = await page
    .waitForFunction(() => window.__terrabound.renderer.setAuraShown, null, { polling: 'raf', timeout: 3000 })
    .then((h) => h.jsonValue())
    .catch(() => null);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '18e-set-aura.png') });
  const auraOff = await page.evaluate(async (prev) => {
    const g = window.__terrabound.game;
    g.equipGear('glider');
    if (prev) g.equipGear(prev);
    await new Promise((r) => setTimeout(r, 150));
    return window.__terrabound.renderer.setAuraShown;
  }, hadBack);
  check('a full Pathfinder set glows a green aura on the suit; taking a piece off ends it', aura === '#7dffb0' && auraOff === null, JSON.stringify({ aura, auraOff }));
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.equipGear('scout_helm');
    g.equipGear('spring_boots');
  });
  // A lucky world chest holds an accessory: the first look grants it (worn) with a gold toast.
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  const found = await page.evaluate(async (ruin) => {
    const { game: g } = window.__terrabound;
    const w = g.world;
    if (!ruin) return { err: 'no ruin chest' };
    const CHEST = w.get(ruin.x, ruin.y);
    const y = Math.floor(g.body.y) - 1;
    let hit = null;
    for (let dx = 2; dx < 600 && !hit; dx++) {
      const x = Math.floor(g.body.x) + (dx % 2 ? dx : -dx);
      if (w.get(x, y) !== 0 || w.chests.has(y * w.w + x)) continue;
      w.set(x, y, CHEST);
      const before = g.events.length;
      g.openChestAt(x, y);
      g.chestOpen = null;
      const e = g.events.slice(before).find((q) => q.t === 'gearfound');
      if (e) hit = { x, y, id: e.id, worn: e.worn };
      else {
        w.set(x, y, 0);
        w.chests.delete(y * w.w + x);
      }
    }
    await new Promise((r) => setTimeout(r, 250));
    const toast = window.__terrabound.ui.toasts.find((t) => t.text.startsWith('Found '));
    return { hit, toast: toast ? toast.text : null, worn: hit ? g.isWorn(hit.id) : false };
  }, chestAt);
  await page.screenshot({ path: path.join(out, '12b-chest-accessory.png') });
  check('a lucky chest holds an accessory: owned, worn and announced', !!found.hit && found.worn && !!found.toast, JSON.stringify(found));
  await page.evaluate((hit) => {
    const { game: g } = window.__terrabound;
    for (const id of [...g.accessories]) g.equipGear(id);
    if (hit) { g.world.set(hit.x, hit.y, 0); g.world.chests.delete(hit.y * g.world.w + hit.x); }
  }, found.hit);
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  // Build bar: select a placeable in the pack and move it left with the < button; the bar order is saved.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried.torch = 4;
    g.carried.ladder = 3;
  });
  await page.waitForTimeout(100);
  const ladderCell = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'invsel' && r.a.id === 'ladder'));
  if (ladderCell) await page.mouse.click(ladderCell.x + ladderCell.w / 2, ladderCell.y + ladderCell.h / 2);
  await page.waitForTimeout(120);
  const barBefore = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const shown = [];
    for (const id of g.hotbar) if (id === g.selected || (g.carried[id] ?? 0) > 0) shown.push(id);
    return shown;
  });
  for (let k = 0; k < 4; k++) {
    const left = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'barmove' && r.a.d === -1));
    if (!left) break;
    await page.mouse.click(left.x + left.w / 2, left.y + left.h / 2);
    await page.waitForTimeout(80);
  }
  await page.screenshot({ path: path.join(out, '18b-hotbar-arrange.png') });
  const barAfter = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const shown = [];
    for (const id of g.hotbar) if (id === g.selected || (g.carried[id] ?? 0) > 0) shown.push(id);
    const left = window.__terrabound.ui.rects.some((r) => r.a.k === 'barmove' && r.a.d === -1);
    const saved = g.toSave().hotbar;
    return { shown, saved: saved.indexOf('ladder') < saved.indexOf('torch'), left };
  });
  check('inventory < moves a placeable to the front of the build bar and the order is saved', barBefore.indexOf('ladder') > 0 && barAfter.shown[0] === 'ladder' && barAfter.saved && !barAfter.left, JSON.stringify({ barBefore, barAfter }));
  // Awards: the AWARDS button in the inventory pages through every award; play so far was counted.
  const awardsBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'awards'));
  if (awardsBtn) await holdClick(page, awardsBtn.x + awardsBtn.w / 2, awardsBtn.y + awardsBtn.h / 2);
  await page.waitForTimeout(200);
  const awardsPage = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    return { page: ui.invPage, shown: ui.awardsShown, gifts: ui.giftsShown, meals: game.awards.n.meals ?? 0, chests: game.awards.n.chests ?? 0, mined: game.awards.n.mined ?? 0 };
  });
  await page.screenshot({ path: path.join(out, '48-awards.png') });
  check('AWARDS page lists award cards with their gifts and play was counted (meal eaten, chest opened)', awardsPage.page === 'awards' && awardsPage.shown >= 6 && awardsPage.gifts === awardsPage.shown && awardsPage.meals >= 1 && awardsPage.chests >= 1, JSON.stringify(awardsPage));
  const nextBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'awardpage' && r.a.d === 1));
  if (nextBtn) await holdClick(page, nextBtn.x + nextBtn.w / 2, nextBtn.y + nextBtn.h / 2);
  await page.waitForTimeout(150);
  const page2 = await page.evaluate(() => window.__terrabound.ui.awardFirst);
  check('NEXT pages the awards list', page2 > 0, JSON.stringify({ page2 }));
  // An unlock announces itself once with an Award toast.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.awards.n.dashes = 49;
    window.__torchBefore = g.stash.torch ?? 0;
    g.emit({ t: 'dash' });
  });
  await page.waitForTimeout(250);
  const unlocked = await page.evaluate(() => ({ done: window.__terrabound.game.awards.done.includes('dash1'), toast: window.__terrabound.ui.toasts.some((t) => t.text === 'Award: Blink! Gift in stash: 6 Torch'), gift: (window.__terrabound.game.stash.torch ?? 0) - window.__torchBefore }));
  await page.screenshot({ path: path.join(out, '48b-award-unlock.png') });
  check('reaching a goal unlocks the award with an Award toast and its stash gift', unlocked.done && unlocked.toast && unlocked.gift === 6, JSON.stringify(unlocked));
  // Codex: back to items, open CODEX; places found so far are named, the tabs switch sections, a kill and a log are learnt.
  const clickAct = async (pred) => {
    const r = await page.evaluate((src) => window.__terrabound.ui.rects.find(new Function('r', `return ${src}`)), pred);
    if (r) await holdClick(page, r.x + r.w / 2, r.y + r.h / 2);
    await page.waitForTimeout(150);
    return !!r;
  };
  await clickAct("r.a.k === 'awards' && r.a.open === false");
  const codexBtn = await clickAct("r.a.k === 'codex' && r.a.open === true");
  const codex1 = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const rows = game.codexRows;
    const known = rows.find((r) => r.section === 'places' && r.found && r.id.startsWith('poi:'));
    return { btn: true, page: ui.invPage, shown: ui.codexShown, places: rows.filter((r) => r.section === 'places' && r.found).length, note: known ? known.detail : null };
  });
  await page.screenshot({ path: path.join(out, '51-codex.png') });
  check('CODEX in the inventory lists places, with the ones found so far named', codexBtn && codex1.page === 'codex' && codex1.shown >= 6 && codex1.places >= 1, JSON.stringify(codex1));
  check('a found place shows its field-guide note before the reward', !!codex1.note && !codex1.note.startsWith('Found.') && codex1.note.includes('Paid'), JSON.stringify(codex1.note));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.emit({ t: 'enemykill', x: 0, y: 0, kind: 'hulk' });
  });
  await clickAct("r.a.k === 'codexsec' && r.a.sec === 'creatures'");
  const codex2 = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    return { sec: ui.codexSec, shown: ui.codexShown, hulk: game.codexRows.find((r) => r.id === 'enemy:hulk')?.found, foot: ui.codexFoot, tk: game.trinkets };
  });
  await page.screenshot({ path: path.join(out, '51b-codex-creatures.png') });
  check('the creatures codex footer counts boss trinkets collected', codex2.tk.total === 7 && codex2.foot.includes(`Trinkets ${codex2.tk.found}/${codex2.tk.total}`), JSON.stringify({ foot: codex2.foot, tk: codex2.tk }));
  check('CREATURES tab lists enemies and bosses; a kill reveals its entry', codex2.sec === 'creatures' && codex2.shown >= 6 && codex2.hulk === true, JSON.stringify(codex2));
  await page.evaluate(() => window.__terrabound.game.emit({ t: 'lore', text: 'LOG 07: Drones refuse orders below 60m. Something talks to them.' }));
  await clickAct("r.a.k === 'codexsec' && r.a.sec === 'logs'");
  const codex3 = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    return { sec: ui.codexSec, shown: ui.codexShown, log: game.codexRows.find((r) => r.id === 'lore:2')?.found };
  });
  await page.screenshot({ path: path.join(out, '51c-codex-logs.png') });
  check('LOGS tab shows read logs in full and missing ones as gaps', codex3.sec === 'logs' && codex3.shown >= 6 && codex3.log === true, JSON.stringify(codex3));
  // Log reader: click a read log, page to the next read one in story order, back to the list.
  await page.evaluate(() => window.__terrabound.game.emit({ t: 'lore', text: 'LOG 21: Ash falls up here. It comes from a fire far below.' }));
  await page.waitForTimeout(100);
  const openedLog = await clickAct("r.a.k === 'logread' && r.a.i === 2");
  const reader1 = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    return { open: ui.logOpen, lines: ui.logLinesShown, next: ui.rects.find((r) => r.a.k === 'logread' && r.a.i !== null && r.y > 300)?.a.i ?? null, cards: ui.rects.filter((r) => r.a.k === 'logread' && r.h > 40).length };
  });
  await page.screenshot({ path: path.join(out, '51f-log-reader.png') });
  check('a read log opens in the reader in full (4+ lines) with NEXT to the next read log', openedLog && reader1.open === 2 && reader1.lines >= 4 && reader1.next === 7 && reader1.cards === 0, JSON.stringify(reader1));
  await clickAct("r.a.k === 'logread' && r.a.i === 7");
  const reader2 = await page.evaluate(() => window.__terrabound.ui.logOpen);
  await clickAct("r.a.k === 'logread' && r.a.i === null");
  const reader3 = await page.evaluate(() => ({ open: window.__terrabound.ui.logOpen, shown: window.__terrabound.ui.codexShown }));
  check('NEXT pages the story and ALL LOGS returns to the list', reader2 === 7 && reader3.open === null && reader3.shown >= 6, JSON.stringify({ reader2, reader3 }));
  // Crew tab: Dex once seen over the pad; unknown robots keep their names hidden.
  await page.evaluate(() => window.__terrabound.game.emit({ t: 'merchant', here: true }));
  await clickAct("r.a.k === 'codexsec' && r.a.sec === 'crew'");
  const crew = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const rows = game.codexRows.filter((r) => r.section === 'crew');
    return { sec: ui.codexSec, shown: ui.codexShown, dex: rows.find((r) => r.id === 'crew:merchant')?.title, hidden: rows.filter((r) => !r.found).every((r) => r.title.startsWith('???')) };
  });
  await page.screenshot({ path: path.join(out, '51g-codex-crew.png') });
  check('CREW tab lists the robots and Dex; met ones are named', crew.sec === 'crew' && crew.shown === 5 && /Dex/.test(crew.dex ?? '') && crew.hidden, JSON.stringify(crew));
  await clickAct("r.a.k === 'codex' && r.a.open === false");
  check('< ITEMS leaves the codex', (await page.evaluate(() => window.__terrabound.ui.invPage)) === 'items');
  // Suit paint: locked until a gold award; earning one lets PAINT cycle it on, the preview and the save follow.
  const paintLocked = await page.evaluate(() => window.__terrabound.ui.rects.some((r) => r.a.k === 'paint'));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.awards.n.upgrades = 25;
    g.awardCheck();
  });
  await page.waitForTimeout(150);
  const painted = await clickAct("r.a.k === 'paint'");
  const paint = await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    return { id: game.paint?.id ?? null, saved: game.toSave().paint, toast: ui.toasts.some((t) => t.text === 'Suit paint: Gilded') };
  });
  await page.screenshot({ path: path.join(out, '52-suit-paint.png') });
  check('PAINT is locked until a gold award, then cycles the earned paint on (saved)', !paintLocked && painted && paint.id === 'gilded' && paint.saved === 'gilded' && paint.toast, JSON.stringify({ paintLocked, painted, paint }));
  await clickAct("r.a.k === 'paint'");
  check('PAINT cycles back to the default look', (await page.evaluate(() => window.__terrabound.game.paint)) === null);
  // Helmet and vehicle paints cycle on their own buttons and save separately from the suit.
  const helmClick = await clickAct("r.a.k === 'paint' && r.a.slot === 'helm'");
  const rideClick = await clickAct("r.a.k === 'paint' && r.a.slot === 'ride'");
  const slots = await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    const sv = game.toSave();
    return { suit: game.paint?.id ?? null, helm: game.helmPaint?.id ?? null, ride: game.ridePaint?.id ?? null, saved: [sv.paintHelm, sv.paintRide], toast: ui.toasts.some((t) => t.text === 'Helmet paint: Gilded') || ui.toasts.some((t) => t.text === 'Vehicle paint: Gilded'), buttons: ui.rects.filter((r) => r.a.k === 'paint').length };
  });
  await page.screenshot({ path: path.join(out, '52b-helm-ride-paint.png') });
  check('HELM and RIDE paint buttons cycle their own slot (saved, suit untouched)', helmClick && rideClick && slots.buttons === 3 && slots.suit === null && slots.helm === 'gilded' && slots.ride === 'gilded' && slots.saved[0] === 'gilded' && slots.saved[1] === 'gilded' && slots.toast, JSON.stringify(slots));
  await clickAct("r.a.k === 'paint' && r.a.slot === 'helm'");
  await clickAct("r.a.k === 'paint' && r.a.slot === 'ride'");
  check('HELM and RIDE cycle back to the default look', await page.evaluate(() => window.__terrabound.game.helmPaint === null && window.__terrabound.game.ridePaint === null));
  await page.keyboard.press('KeyI');
  check('I closes the inventory', !(await page.evaluate(() => window.__terrabound.ui.invOpen)));
  // Tools: mouse wheel cycles to the fishing rod; casting at a pond and clicking on the bite lands a catch.
  await page.evaluate(() => window.__terrabound.game.setTool('pistol'));
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(100);
  check('mouse wheel switches tools', (await page.evaluate(() => window.__terrabound.game.tool)) === 'rod');
  const pond = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const p = g.world.structures.find((s) => s.kind === 'pond');
    if (!p) return null;
    const mid = (p.x0 + p.x1) >> 1;
    g.enemies = [];
    g.body.x = p.x0 - 1.5;
    g.body.y = g.world.surface[p.x0 - 2] - 0.01;
    g.body.vx = g.body.vy = 0;
    g.time = 30;
    return { x: mid - 2, y: p.y0 };
  });
  await page.waitForTimeout(300);
  await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__terrabound.game.body.x) < 0.3, null, { timeout: 3000 }).catch(() => {});
  let caught = false;
  if (pond) {
    const wp = await tileToCss(page, pond.x, pond.y);
    await holdClick(page, wp.x, wp.y);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, '19-fishing.png') });
    await page.waitForFunction(() => (window.__terrabound.game.fishing?.bite ?? 0) > 0.5, null, { timeout: 9000 }).catch(() => {});
    await holdClick(page, wp.x, wp.y);
    await page.waitForTimeout(150);
    caught = await page.evaluate(() => window.__terrabound.game.fishing === null);
  }
  const bag = await page.evaluate(() => JSON.stringify(window.__terrabound.game.carried));
  check('casting the rod at a pond and clicking on the bite lands a catch', !!pond && caught, bag);
  // Ice fishing: a Frozen Spires pond is frozen over; cast onto the ice, a hole shows, and a bite lands a catch.
  const icePond = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const p = g.world.structures.find((s) => s.kind === 'pond' && g.world.get((s.x0 + s.x1) >> 1, s.y0) === 69);
    if (!p) return null;
    const mid = (p.x0 + p.x1) >> 1;
    g.enemies = [];
    g.fishing = null;
    g.body.x = p.x0 - 1.5;
    g.body.y = g.world.surface[p.x0 - 2] - 0.01;
    g.body.vx = g.body.vy = 0;
    g.time = 30;
    g.carried = {};
    return { x: mid - 2, y: p.y0 };
  });
  let iceCast = null;
  let iceCaught = false;
  if (icePond) {
    await page.waitForTimeout(300);
    await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__terrabound.game.body.x) < 0.3 && Math.abs(window.__terrabound.renderer.camY - window.__terrabound.game.body.y) < 1, null, { timeout: 3000 }).catch(() => {});
    const wp = await tileToCss(page, icePond.x, icePond.y);
    await holdClick(page, wp.x, wp.y);
    await page.waitForTimeout(300);
    iceCast = await page.evaluate(() => ({ ice: window.__terrabound.game.fishing?.ice ?? false, holes: window.__terrabound.renderer.iceHoles }));
    await page.screenshot({ path: path.join(out, '19b-ice-fishing.png') });
    await page.waitForFunction(() => (window.__terrabound.game.fishing?.bite ?? 0) > 0.5, null, { timeout: 9000 }).catch(() => {});
    await holdClick(page, wp.x, wp.y);
    await page.waitForTimeout(150);
    iceCaught = await page.evaluate(() => window.__terrabound.game.fishing === null && Object.keys(window.__terrabound.game.carried).length > 0);
  }
  check('a Frozen Spires pond is frozen; casting onto the ice cuts a hole and fishes through it', !!icePond && iceCast?.ice === true && iceCast?.holes > 0, JSON.stringify({ icePond, iceCast }));
  check('a bite through the ice lands a catch', iceCaught, await page.evaluate(() => JSON.stringify(window.__terrabound.game.carried)));
  // Sky island screenshot.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const s = g.world.structures.find((x) => x.kind === 'island');
    if (!s) return;
    g.body.x = (s.x0 + s.x1) / 2;
    g.body.y = s.y0 + 0.99;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.setTool('drill');
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, '20-sky-island.png') });
  // Jump pad: beside a sky island, a pad on the ground launches the player high (no jump key held); the plate springs.
  const padAt = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const s = w.structures.find((x) => x.kind === 'island');
    if (!s) return null;
    const x = s.x0 - 3;
    const y = w.surface[x];
    for (let xx = x - 3; xx <= x + 3; xx++) {
      for (let yy = y - 5; yy < y; yy++) if (w.get(xx, yy) !== 0 && !(xx > s.x0 - 1)) w.set(xx, yy, 0);
    }
    w.set(x, y, 70);
    g.enemies = [];
    g.body.x = x + 0.5;
    g.body.y = y - 2;
    g.body.vx = g.body.vy = 0;
    window.__padTop = y;
    return { x, y };
  });
  let padRise = 0;
  if (padAt) {
    await page.waitForFunction(() => window.__terrabound.game.body.vy < -20, null, { timeout: 3000 }).catch(() => {});
    await page.waitForFunction(() => window.__terrabound.game.body.vy > -3, null, { timeout: 3000 }).catch(() => {});
    padRise = await page.evaluate(() => window.__padTop - window.__terrabound.game.body.y);
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(out, '20b-jump-pad.png') });
  }
  const boinged = await page.evaluate(() => window.__terrabound.renderer.padsBoinged);
  check('a jump pad launches the player 9+ tiles up beside a sky island and its plate springs', padRise > 9 && boinged > 0, JSON.stringify({ padAt, padRise, boinged }));
  // Spore cap: drop onto one; it bounces the player and its cap squishes (screenshot 20c).
  const sporeAt = await page.evaluate(() => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const y = window.__padTop;
    const x = Math.floor(g.body.x) + 6;
    for (let xx = x - 2; xx <= x + 2; xx++) for (let yy = y - 14; yy < y; yy++) w.set(xx, yy, 0);
    w.set(x, y, 87);
    g.body.x = x + 0.5;
    g.body.y = y - 10;
    g.body.vx = g.body.vy = 0;
    window.__boing0 = t.renderer.padsBoinged;
    return { x, y };
  });
  await page.waitForFunction(() => window.__terrabound.renderer.padsBoinged > window.__boing0, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(60);
  await page.screenshot({ path: path.join(out, '20c-spore-bounce.png') });
  const sporeBoinged = await page.evaluate(() => window.__terrabound.renderer.padsBoinged - window.__boing0);
  check('landing on a spore cap bounces the player and squishes the cap', sporeBoinged > 0, JSON.stringify({ sporeAt, sporeBoinged }));
  // Spore garden in a dark cave: the caps light their pocket (screenshot 20d).
  const garden = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    let cap = null;
    for (let y = 0; y < w.h && !cap; y++)
      for (let x = 20; x < w.w - 20; x++)
        if (w.get(x, y) === 87 && w.get(x, y - 1) === 0 && w.get(x, y - 2) === 0 && w.get(x, y - 3) === 0 && y > w.surface[x] + 30) { cap = { x, y }; break; }
    if (!cap) return { cap };
    const home = { x: g.body.x, y: g.body.y };
    g.body.x = cap.x - 12 + 0.5;
    g.body.y = cap.y - 1;
    g.body.vx = g.body.vy = 0;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Let the camera settle on the garden before reading the light grid.
    await new Promise((r) => setTimeout(r, 700));
    await frame();
    const lv = () => {
      const L = t.renderer.light;
      const i = cap.x - L.x0;
      const j = cap.y - 2 - L.y0;
      return L.levels[j * L.w + i];
    };
    const lit = lv();
    // Swap every cap nearby for rust (gardens are patches, so neighbours light the spot too), then put them back.
    const near = [];
    for (let yy = cap.y - 8; yy <= cap.y + 8; yy++) for (let xx = cap.x - 10; xx <= cap.x + 10; xx++) if (w.get(xx, yy) === 87) near.push([xx, yy]);
    for (const [xx, yy] of near) w.set(xx, yy, 1);
    await frame();
    await frame();
    const unlit = lv();
    for (const [xx, yy] of near) w.set(xx, yy, 87);
    await frame();
    await frame();
    window.__gardenHome = home;
    return { cap, lit, unlit };
  });
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(out, '20d-spore-garden.png') });
  check('a spore garden glows: a cap lights the cave above it', !!garden.cap && garden.lit > garden.unlit, JSON.stringify(garden));
  await page.evaluate(() => {
    const h = window.__gardenHome;
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Spore haze: stand in a ripe garden; the helmet holds its breath, then the scrubbers drain battery (screenshot 20e).
  const haze = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const home = { x: g.body.x, y: g.body.y };
    let cap = null;
    let tried = 0;
    for (let y = 0; y < w.h && !cap && tried < 40; y++)
      for (let x = 20; x < w.w - 20 && tried < 40; x++) {
        if (w.get(x, y) !== 87 || y < w.surface[x] + 30 || [1, 2, 3].some((k) => w.get(x, y - k) !== 0)) continue;
        tried++;
        Object.assign(g.body, { x: x + 0.5, y, vx: 0, vy: 0 });
        await frame();
        if (g.inHaze) { cap = { x, y }; break; }
      }
    if (!cap) { Object.assign(g.body, { x: home.x, y: home.y, vx: 0, vy: 0 }); return { cap, tried }; }
    g.enemies = [];
    await new Promise((r) => setTimeout(r, 900));
    const early = t.ui.breathChip?.label ?? null;
    await new Promise((r) => setTimeout(r, 3000));
    g.enemies = [];
    window.__hazeHome = home;
    return { cap, tried, early, inHaze: g.inHaze, on: g.scrubbersOn, label: t.ui.breathChip?.label ?? null, drawn: t.renderer.hazesDrawn };
  });
  await page.screenshot({ path: path.join(out, '20e-spore-haze.png') });
  check('a ripe spore garden hangs a haze: the helmet holds its breath, then the scrubbers drain battery', !!haze.cap && haze.drawn > 0 && /^SPORES/.test(haze.early ?? '') && haze.on && /SCRUBBERS/.test(haze.label ?? ''), JSON.stringify(haze));
  await page.evaluate(() => {
    const h = window.__hazeHome;
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Capling: the garden native springs high off a spore cap toward you (screenshot 20f).
  const capling = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const home = { x: g.body.x, y: g.body.y };
    // A garden of at least 3 caps in a row with 4 open rows above, and solid floor 4-6 tiles to the left for the player.
    let spot = null;
    for (let y = 0; y < w.h && !spot; y++)
      for (let x = 30; x < w.w - 30; x++) {
        if (y < w.surface[x] + 30 || ![0, 1, 2].every((k) => w.get(x + k, y) === 87 && [1, 2, 3, 4].every((r) => w.get(x + k, y - r) === 0))) continue;
        spot = { x, y };
        break;
      }
    if (!spot) return { spot };
    Object.assign(g.body, { x: spot.x - 3.5, y: spot.y, vx: 0, vy: 0 });
    for (let k = -6; k < 0; k++) { w.set(spot.x + k, spot.y, 1); for (let r = 1; r <= 4; r++) w.set(spot.x + k, spot.y - r, 0); }
    g.enemies = [{ id: 141, kind: 'capling', x: spot.x + 1.5, y: spot.y - 0.001, vx: 0, vy: 0, hp: 14, dir: -1, iframes: 0, age: 1.2, phase: 0 }];
    let top = 0;
    const t0 = performance.now();
    let shot = false;
    while (performance.now() - t0 < 2600) {
      await new Promise((r) => requestAnimationFrame(r));
      g.hp = g.derived.maxHp;
      const e = g.enemies.find((o) => o.kind === 'capling');
      if (!e) break;
      top = Math.max(top, spot.y - e.y);
      if (!shot && spot.y - e.y > 1.6) { shot = true; window.__capShot = true; await new Promise((r) => setTimeout(r, 0)); break; }
    }
    window.__capHome = home;
    return { spot, top };
  });
  await page.screenshot({ path: path.join(out, '20f-capling.png') });
  check('a capling springs high off a spore cap (higher than a plain 1.4-tile hop)', !!capling.spot && capling.top > 1.6, JSON.stringify(capling));
  await page.evaluate(() => {
    const h = window.__capHome;
    window.__terrabound.game.enemies = [];
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Fungal mood: walking into a spore garden switches the music and shows the area title card (screenshot 20g).
  const gmood = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const home = { x: g.body.x, y: g.body.y };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // Start from the pad, far from any garden, so the walk-in is a real entry.
    Object.assign(g.body, { x: w.padX + 0.5, y: w.padY, vx: 0, vy: 0 });
    await wait(1200);
    const offBefore = g.inGarden;
    t.ui.areaTitle.age = -1;
    t.ui.areaTitle.last.clear();
    let spot = null;
    for (let y = 0; y < w.h && !spot; y++)
      for (let x = 30; x < w.w - 30; x++) {
        if (y < w.surface[x] + 30 || ![0, 1, 2].every((k) => w.get(x + k, y) === 87 && [1, 2].every((r) => w.get(x + k, y - r) === 0))) continue;
        spot = { x, y };
        break;
      }
    if (!spot) return { spot };
    Object.assign(g.body, { x: spot.x + 1.5, y: spot.y - 0.001, vx: 0, vy: 0 });
    g.enemies = [];
    await wait(1400);
    g.enemies = [];
    g.hp = g.derived.maxHp;
    window.__gardenMoodHome = home;
    return { spot, offBefore, on: g.inGarden, name: t.ui.areaTitle.name, alpha: t.ui.areaTitle.alpha() };
  });
  await page.screenshot({ path: path.join(out, '20g-fungal-title.png') });
  check('walking into a spore garden turns on the fungal music mood and shows the Fungal Caverns title card', !!gmood.spot && gmood.offBefore === false && gmood.on && gmood.name === 'Fungal Caverns' && gmood.alpha > 0.9, JSON.stringify(gmood));
  await page.evaluate(() => {
    const h = window.__gardenMoodHome;
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Dune Sea: stepping into a buried vault names the place (area title card, screenshot 20h).
  const duneT = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const home = { x: g.body.x, y: g.body.y };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    Object.assign(g.body, { x: w.padX + 0.5, y: w.padY, vx: 0, vy: 0 });
    await wait(1200);
    const offBefore = g.inDunes;
    t.ui.areaTitle.age = -1;
    t.ui.areaTitle.last.clear();
    const v = w.structures.find((st) => st.kind === 'vault' && st.x1 - st.x0 === 8 && st.y1 - st.y0 === 4);
    if (!v) return { v };
    const sandRoof = w.get(v.x0 + 3, v.y0 - 1) === 88;
    Object.assign(g.body, { x: v.x0 + 4.5, y: v.y1 - 0.001, vx: 0, vy: 0 });
    g.enemies = [];
    await wait(1400);
    g.enemies = [];
    g.hp = g.derived.maxHp;
    window.__duneHome = home;
    // The roof sand reads as warm sandstone (red well above blue), not purple crystal sand.
    const c = document.querySelector('canvas');
    const a = t.renderer.worldToScreen(v.x0 + 2, v.y0 - 2);
    const b = t.renderer.worldToScreen(v.x1 - 1, v.y0);
    const d = c.getContext('2d').getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(b.x - a.x)), Math.max(1, Math.round(b.y - a.y))).data;
    let warm = 0;
    let cool = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 30 && d[i] > d[i + 2] * 1.25) warm++;
      else if (d[i + 2] > 30 && d[i + 2] > d[i] * 1.1) cool++;
    }
    return { v, sandRoof, offBefore, on: g.inDunes, name: t.ui.areaTitle.name, alpha: t.ui.areaTitle.alpha(), warm, cool, duneMusic: !!t.mood()?.dunes };
  });
  await page.screenshot({ path: path.join(out, '20h-dune-vault.png') });
  check('a buried dune vault sits under sand and entering it shows the Dune Sea title card', !!duneT.v && duneT.sandRoof && duneT.offBefore === false && duneT.on && duneT.name === 'Dune Sea' && duneT.alpha > 0.9, JSON.stringify(duneT));
  check('the music switches to the dry Dune Sea mood inside a sea', duneT.duneMusic, JSON.stringify({ duneMusic: duneT.duneMusic }));
  check('dune sea sand reads as warm sandstone over the vault', duneT.warm > duneT.cool * 2 && duneT.warm > 50, JSON.stringify({ warm: duneT.warm, cool: duneT.cool }));
  await page.evaluate(() => {
    const h = window.__duneHome;
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Sandworm: the Dune Sea native bulges the sand, lunges out and flops on rock (screenshots 20i, 20j).
  const wormSet = await page.evaluate(async () => {
    const g = window.__terrabound.game;
    const w = g.world;
    const home = { x: g.body.x, y: g.body.y };
    const x = w.padX + 150;
    const y = w.padY + 60;
    for (let i = -14; i <= 14; i++) {
      for (let r = 1; r <= 9; r++) w.set(x + i, y - r, 0);
      for (let r = 0; r < 6; r++) w.set(x + i, y + r, i >= -9 && i <= -1 && r < 4 ? 88 : 1);
    }
    for (const i of [-7, 6]) w.set(x + i, y - 1, 7);
    Object.assign(g.body, { x: x + 2.5, y, vx: 0, vy: 0 });
    g.enemies = [];
    g.spawnCd = 99;
    await new Promise((r) => setTimeout(r, 900));
    g.spawnCd = 99;
    g.enemies = [{ id: 146, kind: 'sandworm', x: x - 2.5, y: y + 0.85, vx: 0, vy: 0, hp: 34, dir: 1, iframes: 0, age: 0, phase: 0, buried: true }];
    window.__worm = { x, y, home };
    return { x, y };
  });
  const wormUntil = (cond) =>
    page.evaluate(async (c) => {
      const t = window.__terrabound;
      const g = t.game;
      const t0 = performance.now();
      while (performance.now() - t0 < 4000) {
        await new Promise((r) => requestAnimationFrame(r));
        g.spawnCd = 99;
        g.hp = g.derived.maxHp;
        const e = g.enemies.find((o) => o.kind === 'sandworm');
        if (!e) break;
        const hit = c === 'bulge' ? (e.markT ?? 0) > 0.45 : c === 'lunge' ? !!e.leaping && e.vy > -4 : !e.buried && !e.leaping && (e.stunT ?? 0) > 0;
        if (hit) {
          // Freeze the sim (hit-stop) so the picture is taken at this instant.
          g.hitStop = 9;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return { ok: true, wakes: t.renderer.wakesShown, x: e.x - window.__worm.x, y: e.y - window.__worm.y };
        }
      }
      return { ok: false };
    }, cond);
  const wormThaw = () => page.evaluate(() => void (window.__terrabound.game.hitStop = 0));
  const bulge = await wormUntil('bulge');
  await page.screenshot({ path: path.join(out, '20i-sandworm-bulge.png') });
  await wormThaw();
  const lunge = await wormUntil('lunge');
  await page.screenshot({ path: path.join(out, '20j-sandworm-lunge.png') });
  await wormThaw();
  const flop = await wormUntil('flop');
  await page.screenshot({ path: path.join(out, '20k-sandworm-flop.png') });
  await wormThaw();
  check('a sandworm bulges the sand, lunges out and flops on rock', !!wormSet && bulge.ok && bulge.wakes > 0 && lunge.ok && lunge.y < -0.3 && flop.ok, JSON.stringify({ bulge, lunge, flop }));
  await page.evaluate(() => {
    const h = window.__worm?.home;
    window.__terrabound.game.enemies = [];
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Sand pour: undermining a tall drift announces itself as one pour (screenshot 20l).
  const sandPour = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const home = { x: g.body.x, y: g.body.y };
    const x = w.padX + 150;
    const y = w.padY + 60;
    for (let i = -8; i <= 8; i++) for (let r = -5; r <= 12; r++) w.set(x + i, y - r, r <= -1 ? 1 : 0);
    for (let i = 0; i <= 2; i++) {
      w.set(x + i, y - 2, 1);
      for (let r = 3; r <= 11; r++) w.set(x + i, y - r, 88);
    }
    Object.assign(g.body, { x: x - 3.5, y: y + 1, vx: 0, vy: 0 });
    g.enemies = [];
    await new Promise((r) => setTimeout(r, 700));
    let pours = 0;
    const drain = g.drainEvents.bind(g);
    g.drainEvents = () => {
      const ev = drain();
      pours += ev.filter((e) => e.t === 'pour').length;
      return ev;
    };
    for (let i = 0; i <= 2; i++) {
      w.set(x + i, y - 2, 0);
      g.loosen(x + i, y - 2);
    }
    const t0 = performance.now();
    while (performance.now() - t0 < 5000 && pours === 0) {
      await new Promise((r) => requestAnimationFrame(r));
      g.spawnCd = 99;
    }
    delete g.drainEvents;
    window.__pourHome = home;
    return { pours };
  });
  await page.screenshot({ path: path.join(out, '20l-sand-pour.png') });
  check('undermining a tall drift of dune sand is announced as one pour', sandPour.pours === 1, JSON.stringify(sandPour));
  await page.evaluate(() => {
    const h = window.__pourHome;
    if (h) Object.assign(window.__terrabound.game.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
  });
  // Flooded Ruins: a drowned hall names itself, and digging its sluice grate (real mouse) drains it.
  const hall = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const s = w.structures.find((st) => st.kind === 'drowned');
    if (!s) return { s };
    window.__hallHome = { x: g.body.x, y: g.body.y };
    t.ui.areaTitle.age = -1;
    t.ui.areaTitle.last.clear();
    Object.assign(g.body, { x: s.x0 + 6.5, y: s.y0 + 6 - 0.001, vx: 0, vy: 0 });
    g.enemies = [];
    g.selected = 'drill';
    await wait(1400);
    g.enemies = [];
    let water = 0;
    for (let y = s.y0 + 1; y < s.y0 + 6; y++) for (let x = s.x0 + 1; x < s.x1; x++) if (w.get(x, y) === 25) water++;
    return { s, water, on: g.inDrowned, name: t.ui.areaTitle.name, tx: s.x0 + 7, ty: s.y0 + 6, grate: w.get(s.x0 + 7, s.y0 + 6) };
  });
  await page.screenshot({ path: path.join(out, '20m-drowned-hall.png') });
  check(
    'a drowned hall is full of water, names itself and has a sluice grate in its floor',
    !!hall.s && hall.water > 60 && hall.on && hall.name === 'Flooded Ruins' && hall.grate === 89,
    JSON.stringify(hall),
  );
  if (hall.s) {
    const grate = await tileToCss(page, hall.tx, hall.ty);
    await page.mouse.move(grate.x, grate.y);
    await page.mouse.down();
    await page.waitForFunction(([x, y]) => window.__terrabound.game.world.get(x, y) !== 89, [hall.tx, hall.ty], { timeout: 5000 }).catch(() => {});
    await page.mouse.up();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(out, '20n-drowned-draining.png') });
    const drained = await page.evaluate(async ([tx, ty]) => {
      const g = window.__terrabound.game;
      const s = g.world.structures.find((st) => st.kind === 'drowned');
      // The rest of the grate goes too, then give the water a few seconds to run down.
      for (let x = s.x0 + 7; x < s.x0 + 10; x++) g.world.set(x, ty, 0);
      const t0 = performance.now();
      const left = () => {
        let n = 0;
        for (let x = s.x0 + 1; x < s.x1; x++) if (g.world.get(x, s.y0 + 4) === 25) n++;
        return n;
      };
      while (performance.now() - t0 < 40000 && left() > 0) {
        g.enemies = [];
        g.hp = g.derived.maxHp;
        await new Promise((r) => setTimeout(r, 100));
      }
      return { opened: g.world.get(tx, ty) !== 89, left: left(), ms: performance.now() - t0 };
    }, [hall.tx, hall.ty]);
    await page.screenshot({ path: path.join(out, '20o-drowned-drained.png') });
    check('digging the sluice grate drains the hall into the cistern', drained.opened && drained.left === 0, JSON.stringify(drained));
    // The hall's own find: opening one of its chests (E) earns Salvage diver and the Tidewater paint.
    const salvage = await page.evaluate(() => {
      const t = window.__terrabound;
      const g = t.game;
      const s = g.world.structures.find((st) => st.kind === 'drowned');
      const before = g.awards.done.includes('salvage1');
      Object.assign(g.body, { x: s.x0 + 2.5, y: s.y0 + 6 - 0.001, vx: 0, vy: 0 });
      g.enemies = [];
      g.interact();
      return { before, after: g.awards.done.includes('salvage1'), open: !!g.chestOpen, mood: !!t.mood()?.drowned };
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, '20p-hall-salvage.png') });
    check(
      'a drowned hall chest earns the Salvage diver award, and the hall plays its own music',
      !salvage.before && salvage.after && salvage.open && salvage.mood,
      JSON.stringify(salvage),
    );
    await page.evaluate(() => {
      window.__terrabound.game.chestOpen = null;
    });
    // Sluice eel, the hall's native: coils with a bubble line to its mark, and is helpless once drained.
    const eelShot = await page.evaluate(async () => {
      const t = window.__terrabound;
      const g = t.game;
      const w = g.world;
      const s = w.structures.find((st) => st.kind === 'drowned');
      for (let x = s.x0 + 1; x < s.x1; x++) {
        for (let y = s.y0 + 1; y <= s.y0 + 5; y++) w.set(x, y, 25);
        w.set(x, s.y0 + 6, 18);
      }
      Object.assign(g.body, { x: s.x0 + 5.5, y: s.y0 + 6 - 0.001, vx: 0, vy: 0 });
      g.enemies = [];
      g.spawnCd = 99;
      await new Promise((r) => setTimeout(r, 900));
      g.spawnCd = 99;
      g.enemies = [{ id: 149, kind: 'eel', x: s.x0 + 11.5, y: s.y0 + 4, vx: 0, vy: 0, hp: 30, dir: 1, iframes: 0, age: 0, phase: 0 }];
      const t0 = performance.now();
      while (performance.now() - t0 < 4000) {
        await new Promise((r) => requestAnimationFrame(r));
        g.hp = g.derived.maxHp;
        g.spawnCd = 99;
        const e = g.enemies.find((o) => o.kind === 'eel');
        if (e && (e.markT ?? 0) > 0.4) {
          g.hitStop = 9;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return { ok: true, aims: t.renderer.aimsShown };
        }
      }
      return { ok: false };
    });
    await page.screenshot({ path: path.join(out, '20q-eel-coil.png') });
    const beached = await page.evaluate(async () => {
      const g = window.__terrabound.game;
      const w = g.world;
      const s = w.structures.find((st) => st.kind === 'drowned');
      for (let x = s.x0 + 1; x < s.x1; x++) for (let y = s.y0 + 1; y <= s.y0 + 5; y++) if (w.get(x, y) === 25) w.set(x, y, 0);
      g.hitStop = 0;
      await new Promise((r) => setTimeout(r, 900));
      g.hitStop = 9;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const e = g.enemies.find((o) => o.kind === 'eel');
      return { dry: e?.dry, stun: e?.stunT, y: e ? s.y0 + 6 - e.y : null };
    });
    await page.screenshot({ path: path.join(out, '20r-eel-beached.png') });
    check('a sluice eel coils along a bubble line and is beached when its hall is drained', eelShot.ok && eelShot.aims > 0 && beached.dry === true && beached.stun > 0, JSON.stringify({ eelShot, beached }));
    await page.evaluate(() => {
      window.__terrabound.game.hitStop = 0;
      window.__terrabound.game.enemies = [];
    });
    await page.evaluate(() => {
      const h = window.__hallHome;
      const g = window.__terrabound.game;
      g.hp = g.derived.maxHp;
      Object.assign(g.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
    });
  }
  // Corrupted Zone: a bloom pocket names itself, creeps, drains on touch and withers when its heart is dug (real mouse).
  const bloom = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const s = w.structures.find((st) => st.kind === 'bloom');
    if (!s) return { s };
    window.__bloomHome = { x: g.body.x, y: g.body.y };
    t.ui.areaTitle.age = -1;
    t.ui.areaTitle.last.clear();
    const hx = s.x0 + 5;
    const hy = s.y0 + 5;
    Object.assign(g.body, { x: hx - 0.5, y: hy + 1 - 0.001, vx: 0, vy: 0 });
    g.enemies = [];
    g.selected = 'drill';
    g.battery = g.derived.maxBattery;
    let n0 = 0;
    for (const v of w.tiles) if (v === 90) n0++;
    const t0 = performance.now();
    while (performance.now() - t0 < 3200) {
      await wait(200);
      g.enemies = [];
      g.spawnCd = 99;
    }
    let n1 = 0;
    for (const v of w.tiles) if (v === 90) n1++;
    return { s, hx, hy, grew: n1 - n0, touch: g.bloomTouch, on: g.inBloom, name: t.ui.areaTitle.name, beats: t.renderer.bloomBeats };
  });
  await page.screenshot({ path: path.join(out, '20s-bloom.png') });
  check(
    'a bloom pocket names itself, beats, creeps and touches the suit',
    !!bloom.s && bloom.grew >= 1 && bloom.touch && bloom.on && bloom.name === 'Corrupted Zone' && bloom.beats >= 1,
    JSON.stringify(bloom),
  );
  if (bloom.s) {
    const clean = await page.evaluate(async ([hx, hy]) => {
      const t = window.__terrabound;
      const g = t.game;
      const count = () => g.world.tiles.reduce((n, v) => n + (v === 90 ? 1 : 0), 0);
      const n0 = count();
      // A machine off to the side, too far from the heart to finish it.
      const cx = hx - 7;
      const keep = g.world.get(cx, hy);
      g.world.set(cx, hy, 92);
      const t0 = performance.now();
      let rings = 0;
      while (performance.now() - t0 < 2600) {
        await new Promise((r) => setTimeout(r, 200));
        g.enemies = [];
        g.spawnCd = 99;
        rings = Math.max(rings, t.renderer.cleanseRings);
      }
      const eaten = n0 - count();
      return { eaten, rings, keep, cx };
    }, [bloom.hx, bloom.hy]);
    await page.screenshot({ path: path.join(out, '20u-bloom-cleanser.png') });
    check('a placed cleanser sweeps and eats the bloom around it', clean.eaten >= 1 && clean.rings >= 1, JSON.stringify(clean));
    const husk = await page.evaluate(async ([hx, hy]) => {
      const t = window.__terrabound;
      const g = t.game;
      // Stand it on the bed of growth beside the heart, hurt, and let it mend.
      const e = { id: 152, kind: 'husk', x: hx + 1.5, y: hy + 1 - 0.001, vx: 0, vy: 0, hp: 8, maxHp: 32, dir: -1, iframes: 0, age: 0, phase: 0 };
      g.enemies = [e];
      g.hp = g.derived.maxHp;
      let fed = 0;
      const t0 = performance.now();
      while (performance.now() - t0 < 900) {
        await new Promise((r) => setTimeout(r, 60));
        g.spawnCd = 99;
        g.hp = g.derived.maxHp;
        fed = Math.max(fed, t.renderer.husksFed);
      }
      return { fed, hp: e.hp };
    }, [bloom.hx, bloom.hy]);
    await page.screenshot({ path: path.join(out, '20v-bloom-husk.png') });
    check('a bloom husk mends on the growth and shows the feeding threads', husk.fed >= 1 && husk.hp > 8, JSON.stringify(husk));
    await page.evaluate(() => { window.__terrabound.game.enemies = []; });
    await page.evaluate(([x, y, keep]) => window.__terrabound.game.world.set(x, y, keep), [clean.cx, bloom.hy, clean.keep]);
    const heart = await tileToCss(page, bloom.hx, bloom.hy);
    await page.mouse.move(heart.x, heart.y);
    await page.mouse.down();
    await page.waitForFunction(([x, y]) => window.__terrabound.game.world.get(x, y) !== 91, [bloom.hx, bloom.hy], { timeout: 12000 }).catch(() => {});
    await page.mouse.up();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, '20t-bloom-withered.png') });
    const gone = await page.evaluate(([x, y]) => {
      const g = window.__terrabound.game;
      let left = 0;
      for (let yy = y - 9; yy <= y + 9; yy++) for (let xx = x - 9; xx <= x + 9; xx++) if (g.world.get(xx, yy) === 90) left++;
      return { heart: g.world.get(x, y), left };
    }, [bloom.hx, bloom.hy]);
    check('digging the bloom heart withers the whole pocket', gone.heart !== 91 && gone.left === 0, JSON.stringify(gone));
    await page.evaluate(() => {
      const h = window.__bloomHome;
      const g = window.__terrabound.game;
      g.hp = g.derived.maxHp;
      g.battery = g.derived.maxBattery;
      Object.assign(g.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
    });
  }
  // Orbital Wreck: the hold names itself, a real Space jump floats high, and digging the core brings weight back.
  const wreck = await page.evaluate(() => {
    const t = window.__terrabound;
    const g = t.game;
    const st = g.world.structures.find((o) => o.kind === 'orbital');
    if (!st) return { st };
    window.__wreckHome = { x: g.body.x, y: g.body.y };
    t.ui.areaTitle.age = -1;
    t.ui.areaTitle.last.clear();
    g.enemies = [];
    g.spawnCd = 99;
    g.battery = g.derived.maxBattery;
    Object.assign(g.body, { x: st.x0 + 6.5, y: st.y1 - 0.001, vx: 0, vy: 0 });
    return { st };
  });
  if (wreck.st) {
    const cx = wreck.st.x0 + 9;
    const cy = wreck.st.y0 + 2;
    await page.waitForTimeout(900);
    const y0 = await page.evaluate(() => window.__terrabound.game.body.y);
    await page.keyboard.down('Space');
    await page.waitForTimeout(650);
    const float = await page.evaluate(() => {
      const t = window.__terrabound;
      return { y: t.game.body.y, low: t.game.lowGrav, name: t.ui.areaTitle.name, adrift: t.renderer.wrecksAdrift };
    });
    await page.screenshot({ path: path.join(out, '20w-orbital.png') });
    await page.keyboard.up('Space');
    check('an orbital wreck names itself, shows drifting debris and floats a jump high', float.low && y0 - float.y > 4 && float.name === 'Orbital Wreck' && float.adrift >= 1, JSON.stringify({ y0, float }));
    // Its native: a rivet drifter lines up a shove you can see coming.
    const aim = await page.evaluate(async ([x0, y1]) => {
      const t = window.__terrabound;
      const g = t.game;
      g.hp = g.derived.maxHp;
      Object.assign(g.body, { x: x0 + 6.5, y: y1 - 0.001, vx: 0, vy: 0 });
      const e = { id: 154, kind: 'drifter', x: x0 + 12.5, y: y1 - 4, vx: 0, vy: 0, hp: 24, maxHp: 24, dir: -1, iframes: 0, age: 0, phase: 0.7, snareCd: 0.4 };
      g.enemies = [e];
      for (let i = 0; i < 180; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        if (e.markT > 0.3) return { aimed: true, shown: t.renderer.aimsShown };
      }
      return { aimed: false, shown: t.renderer.aimsShown };
    }, [wreck.st.x0, wreck.st.y1]);
    await page.screenshot({ path: path.join(out, '20y-drifter.png') });
    check('a rivet drifter aims before it shoves', aim.aimed && aim.shown >= 1, JSON.stringify(aim));
    await page.evaluate(([x, y]) => {
      const g = window.__terrabound.game;
      g.world.set(x, y + 3, 93);
      Object.assign(g.body, { x: x + 0.5, y: y + 3 - 0.001, vx: 0, vy: 0 });
      g.enemies = [];
      g.spawnCd = 99;
      g.battery = g.derived.maxBattery;
      g.selected = 'drill';
    }, [cx, cy]);
    await page.waitForTimeout(700);
    const core = await tileToCss(page, cx, cy);
    await page.mouse.move(core.x, core.y);
    await page.mouse.down();
    await page.waitForFunction(([x, y]) => window.__terrabound.game.world.get(x, y) !== 94, [cx, cy], { timeout: 12000 }).catch(() => {});
    await page.mouse.up();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, '20x-orbital-core.png') });
    const off = await page.evaluate(([x, y]) => {
      const t = window.__terrabound;
      return { core: t.game.world.get(x, y), low: t.game.lowGrav, adrift: t.renderer.wrecksAdrift };
    }, [cx, cy]);
    check('digging the gravity core brings the weight back', off.core !== 94 && !off.low && off.adrift === 0, JSON.stringify(off));
    const dead = await page.evaluate(async ([x0, y1]) => {
      const g = window.__terrabound.game;
      const e = { id: 155, kind: 'drifter', x: x0 + 12.5, y: y1 - 4, vx: 0, vy: 0, hp: 24, maxHp: 24, dir: -1, iframes: 0, age: 0, phase: 0.7 };
      g.enemies = [e];
      g.hp = g.derived.maxHp;
      for (let i = 0; i < 60; i++) await new Promise((r) => requestAnimationFrame(r));
      return { dry: e.dry === true, fell: e.y > y1 - 2, stunned: e.stunT > 0 };
    }, [wreck.st.x0, wreck.st.y1]);
    await page.screenshot({ path: path.join(out, '20z-drifter-dead.png') });
    check('with the core gone a drifter drops dazed', dead.dry && dead.fell && dead.stunned, JSON.stringify(dead));
    await page.evaluate(() => { window.__terrabound.game.enemies = []; });
    await page.evaluate(([x, y]) => {
      const h = window.__wreckHome;
      const g = window.__terrabound.game;
      g.world.set(x, y + 3, 0);
      g.hp = g.derived.maxHp;
      g.battery = g.derived.maxBattery;
      Object.assign(g.body, { x: h.x, y: h.y, vx: 0, vy: 0 });
    }, [cx, cy]);
  }
  // Garage: craft a kit, place it with a right click, open it with E, BUILD with real clicks, walk up, ride with V.
  const bay = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.stash = { metal: 400, iron_scrap: 400, copper_wire: 400, crystal: 400, biomass: 400 };
    let x = w.padX + 40;
    while (!(w.isSolid(x, w.surface[x]) && w.get(x, w.surface[x] - 1) === 0)) x++;
    const y = w.surface[x];
    for (let xx = x - 14; xx <= x + 14; xx++) {
      for (let yy = y - 9; yy < y; yy++) { w.set(xx, yy, 0); w.setWall?.(xx, yy, 0); }
      w.set(xx, y, 1);
    }
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.carried.garage_kit = 1;
    g.selected = 'garage_kit';
    return { tx: x + 2, ty: y - 1 };
  });
  // The camera eases after a teleport (longer hops in the big world): wait until it is on the player.
  await page.waitForFunction(() => { const r = window.__terrabound.renderer; const g = window.__terrabound.game; return Math.abs(r.camX - g.body.x) < 0.3 && Math.abs(r.camY - g.body.y) < 1.5; }, null, { timeout: 4000 }).catch(() => {});
  const bayPos = await tileToCss(page, bay.tx, bay.ty);
  await page.mouse.move(bayPos.x, bayPos.y);
  await page.mouse.down({ button: 'right' });
  await page.waitForTimeout(120);
  await page.mouse.up({ button: 'right' });
  await page.waitForTimeout(100);
  const placedBay = await page.evaluate(({ tx, ty }) => ({ found: (() => { const w = window.__terrabound.game.world; for (let y = ty - 4; y <= ty + 4; y++) for (let x = tx - 6; x <= tx + 6; x++) if (w.get(x, y) === 68) return { x, y }; return null; })(), bay: window.__terrabound.game.world.get(tx, ty), roof: window.__terrabound.game.world.get(tx, ty - 4), open: window.__terrabound.game.garageOpen }), bay);
  check('a garage kit right-click places a bay with a roof frame', !!placedBay.found && (await page.evaluate(({ x, y }) => window.__terrabound.game.world.get(x, y - 4), placedBay.found ?? { x: 0, y: 0 })) === 2, JSON.stringify({ bay, ...placedBay }));
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(150);
  check('E opens the garage panel', await page.evaluate(() => !!window.__terrabound.game.garageOpen));
  await page.screenshot({ path: path.join(out, '21-garage.png') });
  const buildBtn = async (id) => {
    const r = await page.evaluate((v) => window.__terrabound.ui.rects.find((q) => q.a.k === 'buildveh' && q.a.id === v), id);
    if (r) await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2);
    await page.waitForTimeout(120);
    return r;
  };
  const buggyBtn = await buildBtn('buggy');
  const built = await page.evaluate(() => ({ owned: window.__terrabound.game.ownsGear('buggy'), parked: window.__terrabound.game.parkedVehicle() }));
  check('BUILD in the garage makes a buggy and parks it by the bay', built.owned && built.parked?.id === 'buggy', JSON.stringify({ buggyBtn, ...built }));
  const partBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((q) => q.a.k === 'part' && q.a.id === 'buggy' && q.a.part === 'engine'));
  if (partBtn) await page.mouse.click(partBtn.x + partBtn.w / 2, partBtn.y + partBtn.h / 2);
  await page.waitForTimeout(120);
  check('a garage part upgrade fits a buggy engine', (await page.evaluate(() => window.__terrabound.game.vehicleParts('buggy').engine)) === 1, JSON.stringify(partBtn));
  await page.screenshot({ path: path.join(out, '21b-garage-built.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  // A field garage is a charging bay: under its roof the battery fills, with a green arc to the suit.
  const bayAt = placedBay.found;
  if (bayAt) {
    await page.evaluate(({ x, y }) => {
      const g = window.__terrabound.game;
      g.body.x = x - 1.5;
      g.body.y = y + 1;
      g.body.vx = g.body.vy = 0;
      g.battery = 30;
    }, bayAt);
    await page.waitForTimeout(250);
    const charge = await page.evaluate(() => {
      const { game, renderer } = window.__terrabound;
      return { bay: game.bayCharging, bat: game.battery, arcs: renderer.bayArcs, alert: window.__terrabound.ui.alertLine };
    });
    await page.screenshot({ path: path.join(out, '21c-bay-charge.png') });
    await page.waitForTimeout(400);
    const later = await page.evaluate(() => window.__terrabound.game.battery);
    check('standing under a field garage charges the battery with a green arc to the suit', !!charge.bay && charge.arcs >= 2 && charge.bat > 30 && later > charge.bat && charge.alert.startsWith('CHARGING'), JSON.stringify({ ...charge, later }));
    await page.evaluate(() => { const g = window.__terrabound.game; g.battery = g.derived.maxBattery; });
    await page.waitForTimeout(150);
    const full = await page.evaluate(() => ({ full: window.__terrabound.renderer.bayFull, arcs: window.__terrabound.renderer.bayArcs }));
    check('a full battery under the bay shows a steady green lamp instead of the arc', full.full && full.arcs === 0, JSON.stringify(full));
    // The map marks the field garage as a charge point (green bolt pin over the bay).
    await page.keyboard.press('KeyM');
    await page.waitForTimeout(300);
    const pin = await page.evaluate(() => ({ open: window.__terrabound.ui.mapOpen, shown: window.__terrabound.ui.mapView.chargeShown }));
    await page.screenshot({ path: path.join(out, '13e-map-charge.png') });
    check('the map shows a green bolt pin on the field garage', pin.open && pin.shown >= 1, JSON.stringify(pin));
    await page.keyboard.press('KeyM');
    await page.waitForTimeout(200);
    // Back to where the walk to the parked buggy starts.
    await page.evaluate(({ x, y }) => { const g = window.__terrabound.game; g.body.x = x + 0.5 - 2; g.body.y = y + 1; g.body.vx = g.body.vy = 0; }, bayAt);
    await page.waitForTimeout(100);
  }
  // Walk right to the parked buggy, then ride it.
  await page.keyboard.down('KeyD');
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(50);
    if (await page.evaluate(() => window.__terrabound.game.canMount())) break;
  }
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '22a-buggy-parked.png') });
  check('the buggy parked under the carport hangs on a charge cable from the bay', await page.evaluate(() => window.__terrabound.renderer.dockShown));
  await page.keyboard.down('KeyV');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyV');
  await page.waitForTimeout(100);
  // The buggy was deployed under the carport: sitting in it charges from the bay.
  const seated = await page.evaluate(async () => {
    const g = window.__terrabound.game;
    g.battery = 30;
    await new Promise((r) => setTimeout(r, 250));
    return { riding: g.riding, bay: !!g.bayCharging, bat: g.battery, arcs: window.__terrabound.renderer.bayArcs };
  });
  await page.screenshot({ path: path.join(out, '22b-buggy-bay.png') });
  check('the deployed buggy parks under the carport and charges while seated', seated.riding && seated.bay && seated.bat > 30, JSON.stringify(seated));
  const bx0 = await page.evaluate(() => window.__terrabound.game.body.x);
  const wd0 = await page.evaluate(() => window.__terrabound.renderer.wheelDist);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(450);
  const dusty = await page.evaluate(() => ({ dust: window.__terrabound.fx.particles.filter((p) => !p.hollow).length, pose: window.__terrabound.renderer.vehPose }));
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyD');
  check('driving the buggy kicks up dust and the vehicle pose is live', dusty.dust >= 4 && !!dusty.pose, JSON.stringify(dusty));
  const drive = await page.evaluate(() => ({ riding: window.__terrabound.game.riding, veh: window.__terrabound.game.vehicle, x: window.__terrabound.game.body.x }));
  await page.screenshot({ path: path.join(out, '22c-buggy.png') });
  check('walk up + V rides the buggy and it drives fast', drive.riding && drive.veh === 'buggy' && drive.x > bx0 + 4, JSON.stringify({ bx0, ...drive }));
  // Wheels turn with the ground: rolled distance tracks the distance driven, and stops when parked still.
  const spin = await page.evaluate(() => ({ wd: window.__terrabound.renderer.wheelDist }));
  await page.waitForTimeout(900);
  const still1 = await page.evaluate(() => ({ wd: window.__terrabound.renderer.wheelDist, vx: window.__terrabound.game.body.vx }));
  await page.waitForTimeout(300);
  const still2 = await page.evaluate(() => window.__terrabound.renderer.wheelDist);
  const ratio = (spin.wd - wd0) / Math.max(0.01, drive.x - bx0);
  check('buggy wheels spin with the distance driven and stop when it stops', ratio > 0.6 && ratio < 1.4 && (Math.abs(still1.vx) > 0.05 || Math.abs(still2 - still1.wd) < 0.01), JSON.stringify({ ratio, still1, still2 }));
  await page.keyboard.press('KeyV');
  await page.waitForTimeout(100);
  check('V gets out and parks the buggy where you stopped', await page.evaluate(() => !window.__terrabound.game.riding && window.__terrabound.game.parkedVehicle()?.id === 'buggy'));
  // Vehicle paint: the parked buggy's hull takes the earned paint (Gilded #ffd23a), then back to red.
  const hullGold = async () => page.evaluate(() => {
    const { game, renderer } = window.__terrabound;
    const p = game.parkedVehicle();
    const c = document.querySelector('canvas');
    const pos = renderer.worldToScreen(p.x, p.y);
    const d = c.getContext('2d').getImageData(Math.max(0, Math.round(pos.x) - 60), Math.max(0, Math.round(pos.y) - 70), 120, 72).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 210 && d[i + 2] === 58) n++;
    return n;
  });
  const goldBefore = await hullGold();
  await page.evaluate(() => { window.__terrabound.game.save.paintRide = 'gilded'; });
  await page.waitForTimeout(150);
  const goldAfter = await hullGold();
  await page.screenshot({ path: path.join(out, '22d-buggy-paint.png') });
  await page.evaluate(() => { window.__terrabound.game.save.paintRide = null; });
  check('a vehicle paint recolours the parked buggy hull', goldBefore < 5 && goldAfter > 100, JSON.stringify({ goldBefore, goldAfter }));
  // Sky Jet: build it in the same garage (it deploys by the bay), teleport beside it, ride and fly.
  await page.evaluate(({ tx, ty }) => {
    const g = window.__terrabound.game;
    g.body.x = tx + 0.5;
    g.body.y = ty + 1;
    g.body.vx = g.body.vy = 0;
  }, bay);
  await page.waitForTimeout(200);
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(150);
  await buildBtn('sky_jet');
  check('the garage builds a Sky Jet', await page.evaluate(() => window.__terrabound.game.ownsGear('sky_jet')));
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const p = g.parkedVehicle();
    g.body.x = p.x;
    g.body.y = p.y;
  });
  await page.waitForTimeout(150);
  await page.keyboard.press('KeyV');
  const jetY0 = await page.evaluate(() => window.__terrabound.game.body.y);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1200);
  await page.keyboard.up('KeyW');
  const flight = await page.evaluate(() => ({ riding: window.__terrabound.game.riding, y: window.__terrabound.game.body.y }));
  await page.screenshot({ path: path.join(out, '22-sky-jet.png') });
  check('V rides the Sky Jet and W flies up', flight.riding && flight.y < jetY0 - 5, JSON.stringify({ jetY0, ...flight }));
  await page.keyboard.press('KeyV');
  // Hoverbike and drill tank art checks: park each on the pad, ride, screenshot (sprite map, not rectangles).
  for (const id of ['hoverbike', 'drill_tank']) {
    const v = await page.evaluate((vid) => {
      const g = window.__terrabound.game;
      if (g.riding) g.toggleRide();
      if (!g.ownsGear(vid)) g.save.gear.owned.push(vid);
      g.body.x = g.world.padX + 0.5;
      g.body.y = g.world.padY;
      g.body.vx = g.body.vy = 0;
      g.save.garage.parked = { id: vid, x: g.body.x, y: g.body.y };
      g.toggleRide();
      return g.vehicle;
    }, id);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(out, `22b-${id}.png`) });
    check(`the ${id} rides as a sprite`, v === id, String(v));
    if (id === 'drill_tank') {
      // The hull is drawn over the pilot: the pixel at the pilot's waist is tank green, not suit.
      const tuck = await page.evaluate(() => {
        const { game, renderer } = window.__terrabound;
        const c = document.getElementById('game');
        const p = renderer.worldToScreen(game.body.x, game.body.y);
        const d = c.getContext('2d').getImageData(Math.round(p.x), Math.round(p.y - 9.75 * renderer.scale), 1, 1).data;
        return { tucked: renderer.pilotTucked, rgb: [d[0], d[1], d[2]] };
      });
      check('the drill tank hull sits in front of the pilot', tuck.tucked && tuck.rgb[1] > tuck.rgb[0] && tuck.rgb[1] > tuck.rgb[2], JSON.stringify(tuck));
    }
  }
  // Cargo Lifter: a heavy plane whose hold adds pack space; crates show in the hull as it fills past the suit pack.
  const lifter = await page.evaluate(() => {
    const g = window.__terrabound.game;
    if (g.riding) g.toggleRide();
    if (!g.ownsGear('cargo_lifter')) g.save.gear.owned.push('cargo_lifter');
    const foot = g.derived.packCap;
    const x = g.world.padX + 40;
    g.body.x = x + 0.5;
    g.body.y = g.world.surface[x] - 6;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.save.garage.parked = { id: 'cargo_lifter', x: g.body.x, y: g.body.y };
    g.toggleRide();
    g.carried = { metal: foot + 16 };
    return { v: g.vehicle, foot, cap: g.derived.packCap, fill: g.cargoFill };
  });
  await page.waitForTimeout(500);
  const crates = await page.evaluate(() => {
    const { game, renderer } = window.__terrabound;
    const c = document.getElementById('game');
    const p = renderer.worldToScreen(game.body.x, game.body.y);
    const s = renderer.scale;
    const d = c.getContext('2d').getImageData(Math.round(p.x - 24 * s), Math.round(p.y - 4 * s), Math.round(48 * s), Math.round(8 * s)).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if ((Math.abs(d[i] - 217) < 12 && Math.abs(d[i + 1] - 102) < 12 && Math.abs(d[i + 2] - 58) < 12) || (Math.abs(d[i] - 240) < 12 && Math.abs(d[i + 1] - 160) < 12 && Math.abs(d[i + 2] - 112) < 12)) n++;
    return n;
  });
  await page.screenshot({ path: path.join(out, '22l-cargo-lifter.png') });
  check('the Cargo Lifter adds a 30 hold while riding and shows crates as it fills', lifter.v === 'cargo_lifter' && lifter.cap === lifter.foot + 30 && lifter.fill > 0.5 && crates > 40, JSON.stringify({ ...lifter, crates }));
  // Flying the loaded Lifter fast rattles its crates out of step; at a hover they sit still.
  const still = await page.evaluate(async () => {
    const { game: g, renderer } = window.__terrabound;
    let n = 0;
    for (let i = 0; i < 10; i++) {
      g.body.vx = g.body.vy = 0;
      await new Promise((r) => requestAnimationFrame(r));
      n += renderer.lastRattle.reduce((a, b) => a + b, 0);
    }
    return n;
  });
  await page.keyboard.down('KeyD');
  const rattle = await page.evaluate(async () => {
    const { game: g, renderer } = window.__terrabound;
    let jolts = 0;
    let frames = 0;
    let lifted = false;
    let speed = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 1500) {
      await new Promise((r) => requestAnimationFrame(r));
      const n = renderer.lastRattle.reduce((a, b) => a + b, 0);
      jolts += n;
      frames++;
      speed = Math.max(speed, Math.abs(g.body.vx));
      if (n > 0 && performance.now() - t0 > 500) {
        lifted = true;
        break;
      }
    }
    return { jolts, frames, lifted, speed, bays: renderer.lastRattle.slice() };
  });
  await page.screenshot({ path: path.join(out, '22n-cargo-rattle.png') });
  await page.keyboard.up('KeyD');
  rattle.still = still;
  check('a loaded Cargo Lifter rattles its crates when flying fast and holds them still at a hover', rattle.still === 0 && rattle.jolts > 0 && rattle.lifted, JSON.stringify(rattle));
  const out2 = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried = {};
    g.toggleRide();
    return { cap: g.derived.packCap, riding: g.riding };
  });
  check('getting out of the Cargo Lifter returns to the suit pack', !out2.riding && out2.cap === lifter.foot, JSON.stringify(out2));
  // Open apron: flyers cannot fit under the carport, so they dock on the striped strip beside it and charge there.
  const apron = await page.evaluate(async () => {
    const { game: g, renderer } = window.__terrabound;
    const w = g.world;
    const gx = w.padX + 60;
    const ground = w.surface[gx];
    for (let x = gx - 8; x <= gx + 12; x++) {
      for (let y = ground - 9; y < ground; y++) w.set(x, y, 0);
      w.set(x, ground, 1);
    }
    w.set(gx, ground - 1, 68);
    for (let x = gx - 3; x <= gx + 3; x++) w.set(x, ground - 5, 2);
    g.enemies = [];
    g.body.x = gx + 4.5;
    g.body.y = ground;
    g.body.vx = g.body.vy = 0;
    g.save.garage.parked = { id: 'cargo_lifter', x: g.body.x, y: g.body.y };
    await new Promise((r) => setTimeout(r, 200));
    const idle = { shown: renderer.apronShown, docked: renderer.apronDocked, bay: !!g.bayCharging };
    g.toggleRide();
    g.battery = 30;
    await new Promise((r) => setTimeout(r, 350));
    return { idle, riding: g.vehicle, bay: g.bayCharging, gx, bat: g.battery, docked: renderer.apronDocked, shown: renderer.apronShown, arcs: renderer.bayArcs };
  });
  await page.screenshot({ path: path.join(out, '22m-apron-dock.png') });
  check('a flyer docks on the striped apron beside the carport and charges there (on foot it does not)', apron.idle.shown >= 1 && !apron.idle.docked && !apron.idle.bay && apron.riding === 'cargo_lifter' && apron.bay?.x === apron.gx && apron.docked && apron.bat > 30, JSON.stringify(apron));
  await page.evaluate(() => { const g = window.__terrabound.game; if (g.riding) g.toggleRide(); });
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    if (g.riding) g.toggleRide();
    g.save.garage.parked = { id: 'sky_jet', x: g.body.x, y: g.body.y };
    g.save.gear.equip.vehicle = 'sky_jet';
    g.gearCache = null;
  });
  // Lava: the Ash Dunes have glowing surface lava pools (seen from the rim, not touched).
  const lava = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const p = w.structures.find((st) => st.kind === 'lava');
    if (!p) return null;
    const rim = p.x0 - 3;
    g.body.x = rim + 0.5;
    g.body.y = w.surface[rim];
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    return { x0: p.x0, x1: p.x1, y: p.y0, mid: w.get((p.x0 + p.x1) >> 1, p.y0) };
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(out, '22d-lava-pool.png') });
  check('the Ash Dunes have a surface lava pool', !!lava && lava.mid === 40, JSON.stringify(lava));
  if (lava) {
    // Molten look: the pool shows crust, melt and glowing cracks (many colours, not a flat fill),
    // and the air above it shimmers (rows copied with a wobble).
    const molten = await page.evaluate((lv) => {
      const { renderer } = window.__terrabound;
      const c = document.getElementById('game');
      const ctx = c.getContext('2d');
      const a = renderer.worldToScreen(lv.x0 + 1, lv.y + 0.2);
      const b = renderer.worldToScreen(lv.x1 - 1, lv.y + 1.8);
      const w = Math.max(1, Math.round(b.x - a.x));
      const h = Math.max(1, Math.round(b.y - a.y));
      const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), w, h).data;
      const cols = new Set();
      for (let i = 0; i < d.length; i += 4 * 7) cols.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
      return { lava: renderer.lavaShown, shimmer: renderer.shimmerRows, colours: cols.size, box: [Math.round(a.x), Math.round(a.y), w, h] };
    }, lava);
    check('surface lava flows with crust and cracks and the air above shimmers', molten.lava > 4 && molten.shimmer > 0 && molten.colours >= 4, JSON.stringify(molten));
    const [bx, by, bw, bh] = molten.box;
    await page.screenshot({ path: path.join(out, '22e-lava-close.png'), clip: { x: Math.max(0, bx / 1 - 40), y: Math.max(0, by - 120), width: Math.min(600, bw + 80), height: 260 } });
  }
  // Lavafall: an Ash Dunes crag pours a sheet of lava into a catch pool (seen from beside the pool).
  // Cinder cone: a basalt mound with a glowing crater that smokes and spits embers.
  const coneAt = await page.evaluate((avoid) => {
    const g = window.__terrabound.game;
    const w = g.world;
    // Away from the world edge (the camera clamps there) and from the e2e's own water tank (built over
    // the first flooded cave); stand left so the cone sits right of the HUD panels.
    const clear = (st) => st.x0 > 40 && st.x1 < w.w - 40 && (!avoid || Math.abs((st.x0 + st.x1) / 2 - avoid.x) > 40);
    const s = w.structures.find((st) => st.kind === 'cone' && clear(st)) ?? w.structures.find((st) => st.kind === 'cone');
    if (!s) return null;
    const stand = s.x0 - 3;
    g.hp = g.derived.maxHp;
    g.body.x = stand + 0.5;
    g.body.y = w.surface[stand];
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    return { cx: (s.x0 + s.x1) >> 1, cy: s.y0 };
  }, poolAt);
  await page.waitForFunction(() => {
    const { renderer: r, game: g } = window.__terrabound;
    return Math.abs(r.camX - g.body.x) < 0.3 && Math.abs(r.camY - g.body.y) < 1.5;
  }, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(300);
  const plume = coneAt && (await page.evaluate((c) => {
    const { renderer } = window.__terrabound;
    const ctx = document.getElementById('game').getContext('2d');
    // The air above and downwind of the crater: smoke makes it differ from the plain sky beside it.
    const a = renderer.worldToScreen(c.cx, c.cy - 3);
    const b = renderer.worldToScreen(c.cx + 2, c.cy - 0.2);
    const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(b.x - a.x)), Math.max(1, Math.round(b.y - a.y))).data;
    const m = renderer.worldToScreen(c.cx + 0.5, c.cy + 0.5);
    const crater = ctx.getImageData(Math.round(m.x), Math.round(m.y), 1, 1).data;
    const cols = new Set();
    for (let i = 0; i < d.length; i += 4) cols.add(`${d[i] >> 3},${d[i + 1] >> 3},${d[i + 2] >> 3}`);
    return { shown: renderer.conesShown, colours: cols.size, crater: [crater[0], crater[1], crater[2]] };
  }, coneAt));
  check('the Ash Dunes have a cinder cone whose crater glows and smokes', !!plume && plume.shown >= 1 && plume.colours >= 6 && plume.crater[0] > 150 && plume.crater[0] > plume.crater[2] + 60, JSON.stringify({ coneAt, plume }));
  await page.screenshot({ path: path.join(out, '22i-cinder-cone.png') });
  // Eruption: the cone rumbles (swelling glow, magma bead, tremor), then lobs lava bombs.
  if (coneAt) {
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      g.lavaBombs = [];
      g.rumble = null;
      g.eruptCd = 0.05;
    });
    await page.waitForFunction(() => (window.__terrabound.game.rumbleState()?.k ?? 0) > 0.6, null, { timeout: 4000 }).catch(() => {});
    const rumbling = await page.evaluate((c) => {
      const { renderer, game } = window.__terrabound;
      const ctx = document.getElementById('game').getContext('2d');
      const m = renderer.worldToScreen(c.cx + 0.5, c.cy - 0.15);
      const p = ctx.getImageData(Math.round(m.x), Math.round(m.y), 1, 1).data;
      return { k: game.rumbleState()?.k ?? 0, drawn: renderer.conesRumbling, bead: [p[0], p[1], p[2]] };
    }, coneAt);
    check('a cinder cone rumbles before it erupts: glow swells and magma wells up in the mouth', rumbling.k > 0.5 && rumbling.drawn >= 1 && rumbling.bead[0] > 200 && rumbling.bead[1] > 120, JSON.stringify(rumbling));
    await page.screenshot({ path: path.join(out, '22j-cone-rumble.png') });
    await page.evaluate(() => (window.__terrabound.game.hp = window.__terrabound.game.derived.maxHp));
    // Shoot while the bombs come down (past the top of their arcs), with their landing marks glowing.
    await page.waitForFunction((c) => {
      const g = window.__terrabound.game;
      // Also wait until two are on screen: from a tall cone the arcs top out above the view (run 58 flake: drawn 1).
      return g.lavaBombs.length >= 2 && g.lavaBombs.every((b) => b.vy > 0) && g.lavaBombs.some((b) => b.y > c.cy - 2) && window.__terrabound.renderer.bombsShown >= 2;
    }, coneAt, { timeout: 8000 }).catch(() => {});
    const bombs = await page.evaluate(() => ({ flying: window.__terrabound.game.lavaBombs.length, drawn: window.__terrabound.renderer.bombsShown, marks: window.__terrabound.renderer.marksShown, rumble: window.__terrabound.game.rumble }));
    check('the eruption lobs glowing lava bombs with landing marks on the ground', bombs.flying >= 2 && bombs.drawn >= 2 && bombs.marks >= 2 && bombs.rumble === null, JSON.stringify(bombs));
    await page.screenshot({ path: path.join(out, '22k-cone-erupt.png') });
    await page.waitForFunction(() => window.__terrabound.game.lavaBombs.length === 0, null, { timeout: 6000 }).catch(() => {});
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      g.hp = g.derived.maxHp;
      g.eruptCd = 999;
    });
  }

  const fall = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const s = w.structures.find((st) => st.kind === 'lavafall');
    if (!s) return null;
    // Stand on the pool's far rim so the fall sits just left of centre, clear of the HUD panels.
    const stand = s.x1;
    g.hp = g.maxHp ?? 100;
    g.body.x = stand + 0.5;
    g.body.y = w.surface[stand];
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    return { col: s.x0 + 5, y0: s.y0, y1: s.y1 };
  });
  await page.waitForTimeout(400);
  await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__terrabound.game.body.x) < 0.3, null, { timeout: 3000 }).catch(() => {});
  check('the Ash Dunes have a lavafall', !!fall, JSON.stringify(fall));
  if (fall) {
    const sheet = await page.evaluate((lf) => {
      const { renderer } = window.__terrabound;
      const c = document.getElementById('game');
      const ctx = c.getContext('2d');
      // The lowest two tiles of the sheet, inside its crust edges (the top can sit under the HUD).
      const a = renderer.worldToScreen(lf.col + 0.12, lf.y1 - 2);
      const b = renderer.worldToScreen(lf.col + 0.5, lf.y1 - 0.2);
      const w = Math.max(1, Math.round(b.x - a.x));
      const h = Math.max(1, Math.round(b.y - a.y));
      const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), w, h).data;
      let hot = 0;
      const cols = new Set();
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 150 && d[i] > d[i + 2] + 60) hot++;
        cols.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
      }
      return { shown: renderer.lavafallsShown, hot: hot / (d.length / 4), colours: cols.size, box: [Math.round(a.x), Math.round(a.y), w, h] };
    }, fall);
    check('the lavafall pours a streaked sheet of lava down the crag face', sheet.shown >= 1 && sheet.hot > 0.8 && sheet.colours >= 3, JSON.stringify(sheet));
    await page.screenshot({ path: path.join(out, '22f-lavafall.png') });
    const [fx, fy] = sheet.box;
    await page.screenshot({ path: path.join(out, '22g-lavafall-close.png'), clip: { x: Math.max(0, fx - 160), y: Math.max(0, fy - 80), width: 360, height: 300 } });
    // Walking into the sheet burns.
    const burn = await page.evaluate(async (lf) => {
      const g = window.__terrabound.game;
      const hp0 = g.hp;
      for (let i = 0; i < 6; i++) {
        g.body.x = lf.col + 0.5;
        g.body.y = lf.y1 - 1;
        g.body.vx = g.body.vy = 0;
        await new Promise((r) => setTimeout(r, 50));
      }
      const hp1 = g.hp;
      g.hp = hp0;
      g.body.x = lf.col + 4.5;
      g.body.y = g.world.surface[lf.col + 4];
      return { hp0, hp1 };
    }, fall);
    check('standing in the lavafall burns', burn.hp1 < burn.hp0, JSON.stringify(burn));
    // Lava contact juice: the burn chars the suit (darker sprite with embers) and smoke curls off it.
    const sample = async (scorch) => page.evaluate(async (sc) => {
      const { game, renderer } = window.__terrabound;
      game.iframes = 0;
      game.enemies = [];
      game.scorch = sc;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      game.scorch = sc;
      game.iframes = 0;
      await new Promise((r) => requestAnimationFrame(r));
      const c = document.getElementById('game');
      const p = renderer.worldToScreen(game.body.x, game.body.y);
      const s = renderer.scale;
      const x = Math.round(p.x - 4 * s);
      const y = Math.round(p.y - 18 * s);
      const d = c.getContext('2d').getImageData(x, y, Math.round(8 * s), Math.round(16 * s)).data;
      let lum = 0;
      let ember = 0;
      for (let i = 0; i < d.length; i += 4) {
        lum += d[i] + d[i + 1] + d[i + 2];
        if (d[i] > 240 && d[i + 1] > 90 && d[i + 1] < 190 && d[i + 2] < 90) ember++;
      }
      return { lum: Math.round(lum / (d.length / 4)), ember, shown: renderer.scorchShown, box: [Math.round(p.x), Math.round(p.y)] };
    }, scorch);
    // Let the camera settle after the burn's teleport so both samples frame the same spot.
    await page.evaluate(() => { const g = window.__terrabound.game; g.body.vx = 0; });
    await page.waitForTimeout(900);
    const charred = await sample(1.2);
    await page.screenshot({ path: path.join(out, '22h-scorched.png'), clip: { x: Math.max(0, charred.box[0] - 120), y: Math.max(0, charred.box[1] - 140), width: 240, height: 180 } });
    const clean = await sample(0);
    check('a lava burn chars the suit: darker sprite with glowing embers', charred.shown === 1 && clean.shown === 0 && Math.abs(charred.box[0] - clean.box[0]) < 12 && charred.lum < clean.lum * 0.9 && charred.ember > 0, JSON.stringify({ charred, clean }));
    // Frame-time probe over the heaviest lava scene (pool shimmer, lavafall sheet, embers, charred
    // smoke) against a plain scene at the pad, in the same browser so machine speed cancels out.
    // Each frame is timed with a 1 px readback, which forces the raster to finish (draw() alone only
    // records commands). Run 38 found the old per-row self-copy shimmer at 18 ms vs 6 ms plain.
    const probe = await page.evaluate(async (lf) => {
      const { game, renderer, fx } = window.__terrabound;
      const c = document.getElementById('game').getContext('2d');
      const time = async (x, y) => {
        game.body.x = x;
        game.body.y = y;
        game.body.vx = game.body.vy = 0;
        renderer.camX = x;
        renderer.camY = y;
        for (let i = 0; i < 20; i++) await new Promise((r) => requestAnimationFrame(r));
        game.scorch = 1.2;
        const ms = [];
        let t = performance.now() / 1000;
        for (let i = 0; i < 60; i++) {
          t += 1 / 60;
          fx.scorchSmoke(1 / 60, 1, game.body.x, game.body.y - 1.5);
          fx.update(1 / 60);
          const a = performance.now();
          renderer.draw(game, fx, null, t);
          c.getImageData(0, 0, 1, 1);
          ms.push(performance.now() - a);
        }
        ms.sort((p, q) => p - q);
        return { median: +ms[30].toFixed(2), p95: +ms[57].toFixed(2), shimmer: renderer.shimmerRows, falls: renderer.lavafallsShown };
      };
      const w = game.world;
      // Alternate the two scenes three times and keep each one's middle run (one pair was at the mercy
      // of a chunk rebuild or GC landing in either half).
      const runs = { plain: [], lava: [] };
      for (let k = 0; k < 3; k++) {
        runs.lava.push(await time(lf.col + 4.5, w.surface[lf.col + 4] - 0.01));
        runs.plain.push(await time(w.padX + 0.5, w.surface[w.padX] - 0.01));
      }
      const mid = (a) => [...a].sort((x, y) => x.median - y.median)[1];
      game.scorch = 0;
      return { plain: mid(runs.plain), lava: mid(runs.lava) };
    }, fall);
    console.log('frame-time probe', JSON.stringify(probe));
    check(
      'frame time over lava stays close to a plain scene (median < 1.5x plain + 2 ms)',
      probe.lava.falls >= 1 && probe.lava.shimmer > 0 && probe.lava.median < probe.plain.median * 1.5 + 2,
      JSON.stringify(probe),
    );
  }
  // Hover tooltips: a hotbar cell names its tool; an item lying on the ground names itself.
  const toolCell = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'settool' && r.a.t === 'rod'));
  if (toolCell) await page.mouse.move(toolCell.x + toolCell.w / 2, toolCell.y + toolCell.h / 2);
  await page.waitForTimeout(120);
  const hotTip = await page.evaluate(() => window.__terrabound.ui.tipShown);
  await page.screenshot({ path: path.join(out, '22h-tooltip-hotbar.png') });
  check('hovering a hotbar cell shows what it is', hotTip === 'Fishing rod', JSON.stringify({ hotTip, toolCell }));
  const dropPos = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.enemies = [];
    g.drops.push({ item: 'crystal', n: 3, x: g.body.x + 3, y: g.body.y, vx: 0, vy: 0, age: 0, noPick: 99 });
    const r = window.__terrabound.renderer;
    const p = r.worldToScreen(g.body.x + 3, g.body.y - 0.47);
    return { x: p.x / devicePixelRatio, y: p.y / devicePixelRatio };
  });
  await page.mouse.move(dropPos.x, dropPos.y);
  await page.waitForTimeout(150);
  const groundTip = await page.evaluate(() => window.__terrabound.ui.tipShown);
  await page.screenshot({ path: path.join(out, '22h-tooltip-ground.png') });
  check('hovering an item on the ground names it', groundTip.startsWith('Crystal'), JSON.stringify({ groundTip, dropPos }));
  // A solid block under the feet names itself after the mouse rests on it; a held button keeps it quiet.
  const blockPos = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.drops.length = 0;
    const tx = Math.floor(g.body.x) + 2;
    let ty = Math.floor(g.body.y) + 1;
    while (!g.world.isSolid(tx, ty) && ty < g.world.h - 1) ty++;
    g.fog.reveal(tx, ty, 4);
    const p = window.__terrabound.renderer.worldToScreen(tx + 0.5, ty + 0.5);
    return { x: p.x / devicePixelRatio, y: p.y / devicePixelRatio, name: (window.__terrabound.game.world.get(tx, ty)) };
  });
  await page.mouse.move(blockPos.x, blockPos.y);
  await page.waitForTimeout(80);
  const blockEarly = await page.evaluate(() => window.__terrabound.ui.tipShown);
  await page.waitForTimeout(700);
  const blockTip = await page.evaluate(() => window.__terrabound.ui.tipShown);
  await page.screenshot({ path: path.join(out, '22h-tooltip-block.png') });
  await page.mouse.down({ button: 'right' });
  await page.waitForTimeout(120);
  const blockHeld = await page.evaluate(() => window.__terrabound.ui.tipShown);
  await page.mouse.up({ button: 'right' });
  check('resting the mouse on a block names it with its dig time; quiet at first and while a button is held', blockEarly === '' && blockTip.length > 0 && blockHeld === '', JSON.stringify({ blockEarly, blockTip, blockHeld, blockPos }));
  // The same resting mouse stays quiet under a boss story card (the tip used to draw over it).
  // The Hollow radios once when the battery runs low far below the pad.
  {
    const radio = await page.evaluate(async () => {
      const { game: g, ui } = window.__terrabound;
      const keep = { x: g.body.x, y: g.body.y, hp: g.hp, battery: g.battery, hailed: g.hailed, tiles: [] };
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.world.padY) + 52;
      for (let dx = -4; dx <= 4; dx++) {
        for (let dy = -1; dy <= 4; dy++) {
          keep.tiles.push([bx + dx, by - dy, g.world.get(bx + dx, by - dy)]);
          g.world.set(bx + dx, by - dy, dy <= 0 ? 2 : 0);
        }
      }
      ui.storyCard = null;
      g.hailed = false;
      g.enemies = [];
      g.body.x = bx + 0.5;
      g.body.y = by;
      g.body.vx = g.body.vy = 0;
      g.battery = g.derived.maxBattery * 0.2;
      await new Promise((r) => setTimeout(r, 600));
      const title = ui.storyCard?.card.title ?? null;
      window.__hailKeep = keep;
      return { title, shown: !!ui.storyRect };
    });
    await page.screenshot({ path: path.join(out, '26m-hollow-radio.png') });
    check('the Hollow radios when the battery runs low far down', radio.title === 'HOLLOW RADIO' && radio.shown, JSON.stringify(radio));
    await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      const k = window.__hailKeep;
      for (const [x, y, t] of k.tiles) g.world.set(x, y, t);
      g.body.x = k.x;
      g.body.y = k.y;
      g.body.vx = g.body.vy = 0;
      g.hp = k.hp;
      g.battery = k.battery;
      g.hailed = true;
      ui.storyCard = null;
    });
  }
  await page.evaluate(() => window.__terrabound.ui.showStory({ title: 'SUBSYSTEM RECOVERED', lines: ['The yard falls quiet.', 'HOLLOW: "Fault noted."'] }, '#ffcf4a'));
  await page.waitForTimeout(200);
  const underCard = await page.evaluate(() => window.__terrabound.ui.tipShown);
  check('no block tip draws over a story card', underCard === '', JSON.stringify({ blockTip, underCard }));
  await page.evaluate(() => (window.__terrabound.ui.storyCard = null));
  // A block hidden behind the hotbar gap between two cells never pops a tooltip over the bar.
  const gapAt = await page.evaluate(() => {
    const { ui, game: g, renderer: r } = window.__terrabound;
    const cells = ui.rects.filter((q) => q.a.k === 'settool').sort((a, b) => a.x - b.x);
    if (cells.length < 2) return null;
    const x = (cells[0].x + cells[0].w + cells[1].x) / 2;
    const y = cells[0].y + cells[0].h / 2;
    const t = r.screenToTile(x * devicePixelRatio, y * devicePixelRatio);
    g.world.set(t.x, t.y, 2);
    g.fog.reveal(t.x, t.y, 2);
    return { x, y, box: ui.barBox };
  });
  if (gapAt) await page.mouse.move(gapAt.x, gapAt.y);
  await page.waitForTimeout(800);
  const gapTip = await page.evaluate(() => window.__terrabound.ui.tipShown);
  check('no block tooltip shows through the gaps of the hotbar', !!gapAt && gapAt.box && gapTip === '', JSON.stringify({ gapAt, gapTip }));
  // Grappling hook: tool 5, click a ceiling, swing.
  const hookAt = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    let x = w.padX + 70;
    while (!(w.isSolid(x, w.surface[x]) && w.get(x, w.surface[x] - 1) === 0)) x++;
    const y = w.surface[x];
    // A ceiling 6 rows up (on screen: the view shows ~7 tiles above the player).
    for (let xx = x - 10; xx <= x + 10; xx++) {
      for (let yy = y - 6; yy < y; yy++) w.set(xx, yy, 0);
      w.set(xx, y - 6, 2);
      w.set(xx, y, 1);
    }
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    return { x: x + 3, y: y - 6 };
  });
  await page.keyboard.press('Digit5');
  await page.waitForTimeout(300);
  await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__terrabound.game.body.x) < 0.3, null, { timeout: 3000 }).catch(() => {});
  const hookPx = await tileToCss(page, hookAt.x, hookAt.y);
  // Press long enough for a sim frame to see it (a bare click can fall between frames).
  await page.mouse.move(hookPx.x, hookPx.y);
  await page.mouse.down();
  await page.waitForTimeout(60);
  await page.mouse.up();
  await page.waitForTimeout(100);
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, '23-grapple.png') });
  await page.keyboard.up('KeyD');
  check('the grappling hook attaches to a ceiling', await page.evaluate(() => !!window.__terrabound.game.hook));
  check('the rope is drawn as a segmented cord', ((await page.evaluate(() => window.__terrabound.renderer.ropeInfo))?.points ?? 0) >= 10);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(100);
  check('jump lets go of the rope', await page.evaluate(() => !window.__terrabound.game.hook));
  check('letting go clears the drawn rope', (await page.evaluate(() => window.__terrabound.renderer.ropeInfo)) === null);
  // Slack rope: standing on the floor with a rope longer than the gap, it sags.
  await page.waitForFunction(() => window.__terrabound.game.body.onGround, null, { timeout: 3000 }).catch(() => {});
  await page.evaluate((a) => {
    const g = window.__terrabound.game;
    g.hook = { ax: a.x + 0.5, ay: a.y + 0.95, len: 10 };
  }, hookAt);
  await page.waitForTimeout(500);
  const slack = await page.evaluate(() => window.__terrabound.renderer.ropeInfo);
  check('a slack rope sags', !!slack && slack.sag > 0.3 && slack.points >= 10, JSON.stringify(slack));
  await page.screenshot({ path: path.join(out, '23c-rope-slack.png') });
  await page.evaluate(() => { window.__terrabound.game.hook = null; });
  // Boss: summon the Junk Colossus from the inventory in the Rust Wastes, see it and its health bar.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    let x = w.padX - 60;
    while (!(w.isSolid(x, w.surface[x]) && w.get(x, w.surface[x] - 1) === 0)) x--;
    const y = w.surface[x];
    for (let xx = x - 30; xx <= x + 30; xx++) {
      for (let yy = y - 12; yy < y; yy++) w.set(xx, yy, 0);
      w.set(xx, y, 1);
    }
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.hp = g.derived.maxHp;
    g.facing = 1;
    g.carried = { beacon_colossus: 1 };
  });
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  const beaconCell = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'invsel' && r.a.id === 'beacon_colossus'));
  if (beaconCell) await page.mouse.click(beaconCell.x + beaconCell.w / 2, beaconCell.y + beaconCell.h / 2);
  await page.waitForTimeout(100);
  const summonBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'use' && r.a.id === 'beacon_colossus'));
  if (summonBtn) await page.mouse.click(summonBtn.x + summonBtn.w / 2, summonBtn.y + summonBtn.h / 2);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, '26-boss.png') });
  {
    const story = await page.evaluate(() => {
      const { ui } = window.__terrabound;
      const r = ui.storyRect;
      const skip = ui.rects.find((x) => x.a.k === 'storyskip');
      return { r, skip, inside: !!r && r.x >= 0 && r.y >= 0 && r.x + r.w <= innerWidth && r.y + r.h <= innerHeight, title: ui.storyCard?.card.title };
    });
    check('a boss arrives with its two-line story card, on screen with a close box', story.inside && !!story.skip && story.title === 'JUNK COLOSSUS', JSON.stringify(story));
    if (story.skip) await page.mouse.click(story.skip.x + story.skip.w / 2, story.skip.y + story.skip.h / 2);
    await page.waitForTimeout(120);
    check('the close box skips the story card', await page.evaluate(() => window.__terrabound.ui.storyRect === null && window.__terrabound.ui.storyCard === null));
  }
  const bossState = await page.evaluate(() => ({ boss: window.__terrabound.game.boss?.id ?? null, inv: window.__terrabound.ui.invOpen }));
  check('SUMMON in the inventory calls the Junk Colossus', bossState.boss === 'colossus' && !bossState.inv, JSON.stringify(bossState));
  if (bossState.boss) {
    // Frame-time probe in a boss fight (boss art, health bar, arena, projectiles and fx).
    // Boss and plain (the same spot with the boss hidden; leaving the arena would despawn it) are sampled
    // alternately three times and compared by the median of each: one back-to-back pair was at the mercy
    // of a chunk rebuild or GC landing in either half (it flipped either way between runs).
    const runs = { boss: [], plain: [], bossP95: [], plainP95: [] };
    for (let k = 0; k < 3; k++) {
      await page.evaluate(() => { window.__terrabound.game.iframes = 5; });
      const bm = await timeFrames(page);
      await page.evaluate(() => { const g = window.__terrabound.game; g.__boss = g.boss; g.boss = null; });
      const pm = await timeFrames(page);
      await page.evaluate(() => { const g = window.__terrabound.game; g.boss = g.__boss; delete g.__boss; });
      runs.boss.push(bm.median);
      runs.plain.push(pm.median);
      runs.bossP95.push(bm.p95);
      runs.plainP95.push(pm.p95);
    }
    const mid = (a) => [...a].sort((x, y) => x - y)[1];
    const bossMs = { median: mid(runs.boss), p95: mid(runs.bossP95) };
    const plainMs = { median: mid(runs.plain), p95: mid(runs.plainP95) };
    console.log('frame-time probe boss', JSON.stringify({ bossMs, plainMs }));
    check('frame time in a boss fight stays close to a plain scene (median < 1.5x plain + 2 ms)', bossMs.median < plainMs.median * 1.5 + 2, JSON.stringify({ bossMs, plainMs }));
    // Colossus art pass: hold the boss in a slam wind-up (arms overhead) vs idle, and compare the air above its head
    // on the side it faces; the furnace grate in its chest glows at rest.
    const holdBoss = (attack) => page.evaluate((attack) => {
      const g = window.__terrabound.game;
      clearInterval(window.__bossHold);
      window.__bossHold = setInterval(() => { const b = g.boss; if (!b) return; b.attack = attack; b.at = attack ? -0.1 : 0; b.cd = 5; b.vx = 0; }, 4);
    }, attack);
    const aboveHead = () => page.evaluate(() => {
      const { game, renderer } = window.__terrabound;
      const b = game.boss;
      const ts = 16 * renderer.scale;
      const f = b.facing >= 0 ? 1 : -1;
      const p = renderer.worldToScreen(b.x + f * 0.3, b.y - 3.4 - 1.3);
      const w = Math.round(1.5 * ts);
      const x0 = f > 0 ? Math.round(p.x) : Math.round(p.x) - w;
      const d = document.querySelector('canvas').getContext('2d').getImageData(x0, Math.round(p.y), w, Math.round(1.2 * ts)).data;
      const t = renderer.worldToScreen(b.x + f * 0.5, b.y - 2.4);
      const g2 = document.querySelector('canvas').getContext('2d').getImageData(Math.round(t.x) - 20, Math.round(t.y) - 20, 40, 40).data;
      let warm = 0;
      for (let i = 0; i < g2.length; i += 4) if (g2[i] > 230 && g2[i + 1] > 120 && g2[i + 1] < 235 && g2[i + 2] < 140) warm++;
      return { px: Array.from(d), warm };
    });
    await holdBoss(null);
    await page.waitForTimeout(400);
    const idle = await aboveHead();
    await holdBoss('slam');
    await page.waitForTimeout(500);
    const wind = await aboveHead();
    await page.screenshot({ path: path.join(out, '26b-boss-slam.png') });
    await page.evaluate(() => clearInterval(window.__bossHold));
    let diff = 0;
    for (let i = 0; i < idle.px.length; i += 4) if (Math.abs(idle.px[i] - wind.px[i]) + Math.abs(idle.px[i + 1] - wind.px[i + 1]) + Math.abs(idle.px[i + 2] - wind.px[i + 2]) > 60) diff++;
    check('Junk Colossus swings its fists overhead on a slam wind-up', diff > 60, JSON.stringify({ diff }));
    check('Junk Colossus chest furnace glows at rest', idle.warm > 8, JSON.stringify({ warm: idle.warm }));
    // Slam impact: a flat shockwave as wide as the slam reach, dust walls and fist debris.
    await holdBoss(null);
    const impact = await page.evaluate(async () => {
      const { game, fx } = window.__terrabound;
      fx.rings.length = 0;
      const p0 = fx.particles.length;
      const b = game.boss;
      game.events.push({ t: 'bossslam', x: b.x, y: b.y, halfW: 1.4, accent: '#c77a5e' });
      await new Promise((r) => setTimeout(r, 90));
      return { wave: fx.rings.some((r) => r.r === 6 && (r.flat ?? 1) < 0.5), parts: fx.particles.length - p0 };
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, '26c-boss-impact.png') });
    await page.evaluate(() => clearInterval(window.__bossHold));
    check('a boss slam lands with a flat shockwave ring as wide as its reach and flying debris', impact.wave && impact.parts >= 20, JSON.stringify(impact));
    // Crystal Golem and Frost Titan art pass: re-skin the held boss, look for the glowing chest heart
    // (cyan) and, on a slam, glittering shards in the boss's colours.
    const reskin = async (id, shot) => {
      await page.evaluate((id) => { window.__terrabound.game.boss.id = id; }, id);
      await holdBoss(null);
      await page.waitForTimeout(400);
      const r = await page.evaluate(async (id) => {
        const { game, renderer, fx } = window.__terrabound;
        const b = game.boss;
        const p = renderer.worldToScreen(b.x, b.y - (id === 'titan' ? 2.3 : 2.1));
        const d = document.querySelector('canvas').getContext('2d').getImageData(Math.round(p.x) - 24, Math.round(p.y) - 24, 48, 48).data;
        let cyan = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i] < 200 && d[i + 1] > 180 && d[i + 2] > 200) cyan++;
        const p0 = fx.particles.length;
        game.events.push({ t: 'bossslam', x: b.x, y: b.y, halfW: 1.5, accent: '#c77a5e' });
        await new Promise((res) => setTimeout(res, 90));
        const white = fx.particles.slice(p0).filter((q) => q.color === '#ffffff').length;
        return { cyan, white, parts: fx.particles.length - p0 };
      }, id);
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(out, shot) });
      return r;
    };
    const golemArt = await reskin('golem', '26d-golem.png');
    check('Crystal Golem shows a glowing geode heart and throws glittering shards on a slam', golemArt.cyan > 15 && golemArt.white >= 4, JSON.stringify(golemArt));
    const titanArt = await reskin('titan', '26e-titan.png');
    check('Frost Titan shows a glowing frost rune and throws ice shards on a slam', titanArt.cyan > 15 && titanArt.white >= 4, JSON.stringify(titanArt));
    // Logic Warden: a floating circuit monolith; its laser grid telegraphs thin guide lines across the
    // arena, then fires white-hot beams in green glow. The player is kept invulnerable while it is held.
    const wardenLook = (attack, at) => page.evaluate(async ({ attack, at }) => {
      const { game: g, renderer } = window.__terrabound;
      clearInterval(window.__bossHold);
      g.boss.id = 'warden';
      g.boss.hp = 1000;
      window.__bossHold = setInterval(() => { const b = g.boss; if (!b) return; b.attack = attack; b.at = at; b.cd = 5; b.vx = 0; g.iframes = Math.max(g.iframes, 1); }, 4);
      await new Promise((r) => setTimeout(r, 350));
      const b = g.boss;
      const ctx = document.querySelector('canvas').getContext('2d');
      const p = renderer.worldToScreen(b.x, b.y - 1.4);
      const d = ctx.getImageData(Math.round(p.x) - 40, Math.round(p.y) - 40, 80, 80).data;
      let green = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] < 170 && d[i + 1] > 200 && d[i + 2] > 110 && d[i + 2] < 220) green++;
      // A strip across the screen at the player's chest: beam light crossing it.
      const c = document.querySelector('canvas');
      const q = renderer.worldToScreen(g.body.x, g.body.y - 1);
      const row = ctx.getImageData(0, Math.round(q.y), c.width, 2).data;
      let lit = 0;
      for (let i = 0; i < row.length; i += 4) if (row[i + 1] > 200 && row[i] > 120) lit++;
      const ui = window.__terrabound.ui;
      const r = ui.bossRect;
      const px = r ? ctx.getImageData(Math.round(r.x + 12), Math.round(r.y + r.h - 6), 1, 1).data : [0, 0, 0];
      return { green, lit, beams: renderer.gridBeams, bar: ui.bossBarFill, barPx: [px[0], px[1], px[2]] };
    }, { attack, at });
    // The Warden flies: remember where the held walker stood and put the boss back afterwards.
    await page.evaluate(() => { const b = window.__terrabound.game.boss; window.__wardenHome = { x: b.x, y: b.y }; });
    const wardenRest = await wardenLook(null, 0);
    await page.screenshot({ path: path.join(out, '26f-warden.png') });
    check('Logic Warden arena has a glowing circuit floor', await page.evaluate(() => window.__terrabound.renderer.arenaCells.length > 5), '');
    const wardenWarn = await wardenLook('grid', -0.3);
    await page.screenshot({ path: path.join(out, '26g-warden-telegraph.png') });
    const wardenFire = await wardenLook('grid', 0.1);
    await page.screenshot({ path: path.join(out, '26h-warden-grid.png') });
    // Phase 2 adds a floor tripwire across the arena: a bright horizontal band at the player's feet.
    await page.evaluate(() => { window.__terrabound.game.boss.hp = 300; });
    const barLook = async (at) => {
      await page.evaluate(({ at }) => {
        const { game: g } = window.__terrabound;
        clearInterval(window.__bossHold);
        window.__bossHold = setInterval(() => { const b = g.boss; if (!b) return; b.hp = 300; b.attack = 'grid'; b.at = at; b.cd = 5; b.vx = 0; g.iframes = Math.max(g.iframes, 1); }, 4);
      }, { at });
      await page.waitForTimeout(350);
      return page.evaluate(() => {
        const { game: g, renderer } = window.__terrabound;
        const ctx = document.querySelector('canvas').getContext('2d');
        const c = document.querySelector('canvas');
        const q = renderer.worldToScreen(g.body.x, g.body.y - 0.45);
        const row = ctx.getImageData(0, Math.round(q.y), c.width, 1).data;
        let lit = 0;
        for (let i = 0; i < row.length; i += 4) if (row[i + 1] > 200 && row[i] > 120) lit++;
        return lit;
      });
    };
    const barWarn = await barLook(-0.3);
    const barFire = await barLook(0.1);
    await page.screenshot({ path: path.join(out, '26h2-warden-tripwire.png') });
    check('Logic Warden phase 2 fires a floor tripwire across the arena', barFire > barWarn + 60, JSON.stringify({ barWarn, barFire }));
    await page.evaluate(() => { window.__terrabound.game.boss.hp = 1000; });
    await holdBoss(null);
    await page.evaluate(() => { const b = window.__terrabound.game.boss; b.x = window.__wardenHome.x; b.y = window.__wardenHome.y; b.vy = 0; });
    check('Logic Warden is drawn as a green-lit circuit monolith', wardenRest.green > 30 && wardenRest.beams === 0, JSON.stringify(wardenRest));
    check('the boss bar fills in the boss accent (green for the Warden)', wardenRest.bar === '#5aff9a' && wardenRest.barPx[1] > 200 && wardenRest.barPx[0] < 150, JSON.stringify({ bar: wardenRest.bar, px: wardenRest.barPx }));
    check('Logic Warden grid telegraphs guide lines, then fires bright beams across the arena', wardenWarn.beams >= 8 && wardenFire.beams >= 8 && wardenFire.lit > wardenWarn.lit * 2 && wardenFire.lit > wardenRest.lit + 40, JSON.stringify({ wardenWarn, wardenFire }));
    // Hollow AI art pass: a battered plate shell round the core; plates break off (with debris) and
    // glowing seams and cracks show as its health drops.
    await page.evaluate(() => { const b = window.__terrabound.game.boss; window.__hpSave = b.hp; b.id = 'hollow_ai'; b.hp = 2200; b.iframes = 0; b.zapCd = 99; });
    await holdBoss(null);
    await page.waitForTimeout(400);
    const corePink = () => page.evaluate(() => {
      const { game, renderer, fx } = window.__terrabound;
      const b = game.boss;
      const p = renderer.worldToScreen(b.x, b.y - 1.6);
      // Count accent pinks in a ring outside the iris (which turns red when enraged): cracks and shed seams.
      const ts = 16 * renderer.scale;
      const r = Math.round(1.5 * ts);
      const d = document.querySelector('canvas').getContext('2d').getImageData(Math.round(p.x) - r, Math.round(p.y) - r, 2 * r, 2 * r).data;
      let pink = 0;
      // The boss bar is drawn in the accent too: leave out any pixel under it (the boss can hover up into it).
      const bar = window.__terrabound.ui.bossRect;
      const x0 = Math.round(p.x) - r;
      const y0 = Math.round(p.y) - r;
      for (let i = 0; i < d.length; i += 4) {
        const q = i / 4;
        const qx = q % (2 * r);
        const qy = Math.floor(q / (2 * r));
        if (bar && x0 + qx >= bar.x && x0 + qx < bar.x + bar.w && y0 + qy >= bar.y && y0 + qy < bar.y + bar.h) continue;
        const dist = Math.hypot(qx - r, qy - r);
        if (dist > 0.88 * ts && dist < 1.5 * ts && d[i] > 200 && d[i + 1] < 170 && d[i + 2] > 200) pink++;
      }
      return { pink, debris: fx.particles.filter((q) => q.color === renderer.shellDebris).length, breaks: renderer.shellBreaks, left: renderer.shellLeft };
    });
    const hollowFull = await corePink();
    // Record the burst itself: counting particles still alive later flaked on slow frames (they expire).
    await page.evaluate(() => {
      const { fx } = window.__terrabound;
      const real = fx.burst;
      window.__bursts = [];
      fx.burst = function (x, y, color, n, ...rest) {
        window.__bursts.push({ color, n });
        return real.call(this, x, y, color, n, ...rest);
      };
      window.__burstReal = real;
    });
    // Arena floor circuit: pink traces along the floor in phase 1, red in phase 2 (sampled over a second of pulses).
    const arenaGlow = () => page.evaluate(async () => {
      const { game, renderer } = window.__terrabound;
      const ctx = document.querySelector('canvas').getContext('2d');
      let pink = 0;
      let red = 0;
      // The boss can drift while held; put it back afterwards so later checks see the same scene.
      const home = { x: game.boss.x, y: game.boss.y };
      for (let f = 0; f < 10; f++) {
        const b = game.boss;
        const cells = renderer.arenaCells.filter((c) => Math.abs(c.x + 0.5 - b.x) > 2.5 && Math.abs(c.x + 0.5 - b.x) < 9);
        for (const c of cells) {
          const a = renderer.worldToScreen(c.x, c.y - 0.15);
          const z = renderer.worldToScreen(c.x + 1, c.y);
          const w = Math.round(z.x - a.x);
          const h = Math.max(1, Math.round(z.y - a.y));
          if (a.x < 0 || a.y < 0 || w <= 0) continue;
          const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), w, h).data;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i] > 190 && d[i + 1] < 150 && d[i + 2] > 190) pink++;
            else if (d[i] > 190 && d[i + 1] < 120 && d[i + 2] < 130) red++;
          }
        }
        await new Promise((r) => setTimeout(r, 130));
      }
      const drift = +(game.boss.x - home.x).toFixed(2);
      game.boss.x = home.x;
      game.boss.y = home.y;
      return { cells: renderer.arenaCells.length, pink, red, drift };
    });
    const arena1 = await arenaGlow();
    await page.screenshot({ path: path.join(out, '28b-hollow-shell.png') });
    const barPale = () => page.evaluate(() => {
      const c = document.querySelector('canvas');
      const d = c.getContext('2d').getImageData(Math.round(c.width * 0.35), 0, Math.round(c.width * 0.3), Math.round(c.height * 0.15)).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 225 && d[i + 2] > 190) n++;
      const ch = window.__terrabound.ui.bossChip;
      return { n, chip: ch ? ch.chip : -1 };
    });
    const barBefore = await barPale();
    await page.evaluate(() => { window.__terrabound.game.boss.hp = 2200 * 0.3; });
    await page.waitForTimeout(60);
    const barHit = await barPale();
    await page.screenshot({ path: path.join(out, '28d-boss-bar-chip.png') });
    const hollowShed = await corePink();
    const shellThrown = await page.evaluate(() => {
      const { fx, renderer } = window.__terrabound;
      fx.burst = window.__burstReal;
      return window.__bursts.filter((b) => b.color === renderer.shellDebris).reduce((m, b) => Math.max(m, b.n), 0);
    });
    await page.waitForTimeout(400);
    const hollowHurt = await corePink();
    const arena2 = await arenaGlow();
    await page.screenshot({ path: path.join(out, '28e-hollow-arena.png') });
    // Phase-2 floor zap: a charging pool under the boss, then a white-hot crest with arcs rolling out
    // along the floor (held at fixed times; marked spent so it never hurts the player here).
    const zapAt = (t) => page.evaluate(async (t) => {
      const { game, renderer } = window.__terrabound;
      const b = game.boss;
      const y0 = renderer.arenaCells.length ? renderer.arenaCells.reduce((m, c) => (Math.abs(c.x + 0.5 - b.x) < Math.abs(m.x + 0.5 - b.x) ? c : m)).y : Math.floor(b.y + 3);
      clearInterval(window.__zapHold);
      window.__zapHold = setInterval(() => { const q = game.boss; if (!q) return; q.zapCd = 99; q.zap = { t, x0: b.x, y0, hit: true }; }, 4);
      await new Promise((r) => setTimeout(r, 200));
      const ctx = document.querySelector('canvas').getContext('2d');
      const r = t < 0 ? 0 : t * 11;
      let white = 0;
      for (const c of renderer.arenaCells) {
        const dd = Math.abs(Math.abs(c.x + 0.5 - b.x) - r);
        if (dd > 1 || Math.abs(c.y - y0) > 4) continue;
        const a = renderer.worldToScreen(c.x, c.y - 1.5);
        const z = renderer.worldToScreen(c.x + 1, c.y);
        if (a.x < 0 || a.y < 0 || z.x > ctx.canvas.width) continue;
        const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(z.x - a.x)), Math.max(1, Math.round(z.y - a.y))).data;
        for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 220 && d[i + 2] > 225) white++;
      }
      return { lit: renderer.zapLit, white, hp: game.hp };
    }, t);
    const zapWarn = await zapAt(-0.2);
    const zapWave = await zapAt(0.4);
    await page.screenshot({ path: path.join(out, '28f-hollow-zap.png') });
    await page.evaluate(() => { clearInterval(window.__zapHold); const b = window.__terrabound.game.boss; if (b) { b.zap = null; b.zapCd = 99; } });
    check('an enraged Hollow AI charges the floor, then a white-hot zap crest with arcs rolls outward', zapWarn.lit >= 3 && zapWarn.white > 10 && zapWave.lit >= 4 && zapWave.white > 40, JSON.stringify({ zapWarn, zapWave }));
    // Insulator pads: two slate plates with teal rims in the arena never conduct. Stand the player on
    // one as a live (unspent) crest crosses it: no damage, and the pad shows teal, not zap red.
    const padTest = await page.evaluate(async () => {
      const { game, renderer } = window.__terrabound;
      const b = game.boss;
      const c = Math.round((b.ax0 + b.ax1) / 2);
      const mid = c + 11 + 0.5;
      const cell = renderer.arenaCells.find((q) => q.x === Math.floor(mid));
      if (!cell) return { err: 'no pad cell', cells: renderer.arenaCells.length };
      window.__padHome = { x: game.body.x, y: game.body.y, cx: renderer.camX, cy: renderer.camY, bx: b.x, by: b.y };
      window.__padStand = setInterval(() => { const p = game.body; p.x = mid; p.y = cell.y; p.vx = 0; p.vy = 0; }, 4);
      await new Promise((r) => setTimeout(r, 500));
      game.iframes = 0;
      const hp0 = game.hp;
      const t = Math.abs(mid - b.x) / 11;
      clearInterval(window.__zapHold);
      window.__zapHold = setInterval(() => { const q = game.boss; if (!q) return; q.zapCd = 99; if (!q.zap || q.zap.t !== t) q.zap = { t, x0: b.x, y0: cell.y, hit: false }; game.iframes = 0; }, 4);
      await new Promise((r) => setTimeout(r, 250));
      const ctx = document.querySelector('canvas').getContext('2d');
      let teal = 0;
      let red = 0;
      for (let x = Math.floor(mid) - 1; x <= Math.floor(mid) + 1; x++) {
        const a = renderer.worldToScreen(x, cell.y - 0.6);
        const z = renderer.worldToScreen(x + 1, cell.y + 0.4);
        const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(z.x - a.x)), Math.max(1, Math.round(z.y - a.y))).data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i] < 140 && d[i + 1] > 190 && d[i + 2] > 160) teal++;
          if (d[i] > 220 && d[i + 1] < 90 && d[i + 2] < 110) red++;
        }
      }
      const hurt = hp0 - game.hp;
      const spent = game.boss ? game.boss.zap.hit : null;
      // Fizzle: hold the crest at the pad's near edge; teal/white arcs rise there.
      const edge = (mid - 0.5 - 1) + (b.x > mid ? 3 : 0);
      const arcs = () => {
        const a = renderer.worldToScreen(edge - 0.8, cell.y - 1.4);
        const z = renderer.worldToScreen(edge + 0.8, cell.y - 0.4);
        const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(z.x - a.x)), Math.max(1, Math.round(z.y - a.y))).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) if ((d[i] < 140 && d[i + 1] > 200 && d[i + 2] > 170) || (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)) n++;
        return n;
      };
      const calm = arcs();
      const te = Math.abs(edge - b.x) / 11;
      clearInterval(window.__zapHold);
      window.__zapHold = setInterval(() => { const q = game.boss; if (!q) return; q.zapCd = 99; q.zap = { t: te, x0: b.x, y0: cell.y, hit: true }; }, 4);
      await new Promise((r) => setTimeout(r, 200));
      const fizz = arcs();
      return { teal, red, pads: renderer.padCells, hurt, onGround: game.body.onGround, spent, calm, fizz };
    });
    await page.screenshot({ path: path.join(out, '28h-safe-pad.png') });
    await page.evaluate(() => { clearInterval(window.__zapHold); clearInterval(window.__padStand); const { game } = window.__terrabound; const b = game.boss; if (b) { b.zap = null; b.zapCd = 99; } const h = window.__padHome; if (h) { game.body.x = h.x; game.body.y = h.y; game.body.vx = game.body.vy = 0; const r = window.__terrabound.renderer; r.camX = h.cx; r.camY = h.cy; if (b) { b.x = h.bx; b.y = h.by; b.vx = b.vy = 0; } } });
    // Later pixel checks sample fixed world spots: wait until the camera is back where it was.
    await page.waitForFunction(() => Math.abs(window.__terrabound.renderer.camX - window.__padHome.cx) < 0.3 && Math.abs(window.__terrabound.renderer.camY - window.__padHome.cy) < 0.5, null, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(150);
    const deskBoss = await page.evaluate(() => { const { ui } = window.__terrabound; const l = ui.bossSlot; return l ? { bottom: l.below, y: l.y, tip: ui.worldTip ? ui.worldTip.title : null, hover: !!ui.hover } : null; });
    check('on desktop the boss bar stays centred at the top, and block tooltips stay quiet in the fight', deskBoss && deskBoss.bottom === false && deskBoss.y < 120 && deskBoss.tip === null, JSON.stringify(deskBoss));
    // The arena floor scan is cached: about 60 frames of the fight rescan it only when something changed.
    const scans0 = await page.evaluate(() => window.__terrabound.renderer.arenaMemo.scans);
    await page.waitForTimeout(1000);
    const scans1 = await page.evaluate(() => ({ scans: window.__terrabound.renderer.arenaMemo.scans, cells: window.__terrabound.renderer.arenaCells.length, boss: !!window.__terrabound.game.boss }));
    check('the Hollow AI arena floor is scanned once, not every frame', scans1.boss && scans1.cells > 20 && scans1.scans - scans0 <= 5, JSON.stringify({ scans0, ...scans1 }));
    check('Hollow AI arena insulator pads glow teal and a zap crest crossing one leaves the player unhurt', padTest.pads >= 6 && padTest.teal > 40 && padTest.red < padTest.teal / 4 && padTest.hurt === 0 && padTest.spent === false, JSON.stringify(padTest));
    check('a zap crest fizzles in teal arcs at the edge of an insulator pad', padTest.fizz > padTest.calm + 25, JSON.stringify({ calm: padTest.calm, fizz: padTest.fizz }));
    check('the Hollow AI arena floor glows with a pink circuit that turns red in phase 2', arena1.cells > 20 && arena1.pink > 80 && arena2.red > 80 && arena2.red > arena2.pink, JSON.stringify({ arena1, arena2 }));
    await page.screenshot({ path: path.join(out, '28c-hollow-cracked.png') });
    check('the Hollow AI wears a plate shell that breaks off with debris as it is hurt', hollowFull.left === 8 && hollowHurt.left === 3 && hollowShed.breaks === hollowFull.breaks + 1 && shellThrown >= 14 && hollowShed.debris > 0, JSON.stringify({ shellThrown, full: hollowFull, shed: hollowShed, hurt: hollowHurt }));
    check('a hurt Hollow AI glows through shed-plate seams and core cracks', hollowHurt.pink > hollowFull.pink + 60, JSON.stringify({ full: hollowFull.pink, hurt: hollowHurt.pink }));
    const barAfter = await barPale();
    check('a big hit leaves a pale damage chip on the boss bar that then drains away', barHit.chip > 0.9 && barHit.n > barBefore.n + 40 && barAfter.chip < barHit.chip, JSON.stringify({ barBefore, barHit, barAfter }));
    await page.evaluate(() => { window.__terrabound.game.boss.hp = window.__hpSave; });
    // Ranged / dash telegraphs (Vine Queen): a red chevron lane toward where the charge ends, speed streaks and
    // kicked-up dust during the dash, and a swelling orb at the muzzle before a volley.
    await page.evaluate(() => { window.__terrabound.game.boss.id = 'vine_queen'; });
    const holdAt = (attack, at) => page.evaluate(([attack, at]) => {
      const g = window.__terrabound.game;
      clearInterval(window.__bossHold);
      window.__bossHold = setInterval(() => { const b = g.boss; if (!b) return; b.attack = attack; b.at = at; b.cd = 5; b.vx = 0; }, 4);
    }, [attack, at]);
    const teleSample = () => page.evaluate(() => {
      const { game, renderer, fx } = window.__terrabound;
      const b = game.boss;
      const ts = 16 * renderer.scale;
      const f = b.facing >= 0 ? 1 : -1;
      const ctx = document.querySelector('canvas').getContext('2d');
      const grab = (wx0, wx1, wy0, wy1) => {
        const a = renderer.worldToScreen(Math.min(wx0, wx1), wy0);
        const c = renderer.worldToScreen(Math.max(wx0, wx1), wy1);
        return Array.from(ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.max(1, Math.round(c.x - a.x)), Math.max(1, Math.round(c.y - a.y))).data);
      };
      const ahead = grab(b.x + f * 2.2, b.x + f * 4.6, b.y - 2.4, b.y - 0.3);
      const behind = grab(b.x - f * 1.2, b.x - f * 3.2, b.y - 2.6, b.y - 0.2);
      const m = renderer.worldToScreen(b.x, b.y - 3.0 * 0.6);
      const muzzle = Array.from(ctx.getImageData(Math.round(m.x) - 14, Math.round(m.y) - 14, 28, 28).data);
      return { ahead, behind, muzzle, parts: fx.particles.length, ts };
    });
    const pxDiff = (a, b) => { let n = 0; for (let i = 0; i < Math.min(a.length, b.length); i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
    const reds = (a) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] > 180 && a[i + 1] < 140 && a[i + 2] < 120) n++; return n; };
    const whites = (a) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] > 235 && a[i + 1] > 235 && a[i + 2] > 235) n++; return n; };
    await holdAt(null, 0);
    await page.waitForTimeout(350);
    const teleIdle = await teleSample();
    await holdAt('charge', -0.15);
    await page.waitForTimeout(350);
    const teleWarn = await teleSample();
    await page.screenshot({ path: path.join(out, '26f-boss-charge.png') });
    // Chevron red only (g < 90): the dusk sky through a ruin wall is (216,105,81) and passes the looser reds() (run 58).
    const laneReds = (a) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] > 190 && a[i + 1] < 90 && a[i + 2] < 100) n++; return n; };
    check('a charge wind-up paints a red chevron lane toward where the dash ends', laneReds(teleWarn.ahead) > laneReds(teleIdle.ahead) + 30 && pxDiff(teleIdle.ahead, teleWarn.ahead) > 40, JSON.stringify({ idle: laneReds(teleIdle.ahead), warn: laneReds(teleWarn.ahead), diff: pxDiff(teleIdle.ahead, teleWarn.ahead) }));
    await page.evaluate(() => { const b = window.__terrabound.game.boss; window.__preDash = { x: b.x, y: b.y, f: b.facing }; });
    await holdAt('charge', 0.3);
    await page.waitForTimeout(80);
    const p0 = (await teleSample()).parts;
    await page.waitForTimeout(250);
    const teleDash = await teleSample();
    await page.screenshot({ path: path.join(out, '26g-boss-dash.png') });
    check('a dashing boss leaves speed streaks and kicks up dust behind it', pxDiff(teleIdle.behind, teleDash.behind) > 40 && teleDash.parts - p0 >= 8, JSON.stringify({ diff: pxDiff(teleIdle.behind, teleDash.behind), parts: teleDash.parts - p0 }));
    // A dash travels a wall-clock-dependent distance (up to the arena edge); bring the boss back on screen.
    await page.evaluate(() => { const b = window.__terrabound.game.boss; const p = window.__preDash; b.x = p.x; b.y = p.y; b.facing = p.f; });
    await holdAt('volley', -0.05);
    await page.waitForTimeout(300);
    const teleVolley = await teleSample();
    await page.screenshot({ path: path.join(out, '26h-boss-volley.png') });
    check('a volley wind-up swells a bright orb at the muzzle', whites(teleVolley.muzzle) > whites(teleIdle.muzzle) + 12, JSON.stringify({ idle: whites(teleIdle.muzzle), warn: whites(teleVolley.muzzle) }));
    const summonGreen = () => page.evaluate(() => {
      const { game, renderer } = window.__terrabound;
      const b = game.boss;
      const ctx = document.querySelector('canvas').getContext('2d');
      const a = renderer.worldToScreen(b.x - 2.6, b.y - 1.0);
      const c = renderer.worldToScreen(b.x + 0.6, b.y + 0.2);
      const d = ctx.getImageData(Math.round(a.x), Math.round(a.y), Math.round(c.x - a.x), Math.round(c.y - a.y)).data;
      let g = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 180 && d[i] < 200 && d[i + 2] < 150) g++;
      return g;
    });
    await holdAt(null, 0);
    await page.waitForTimeout(300);
    const summonIdle = await summonGreen();
    await holdAt('summon', -0.1);
    await page.waitForTimeout(300);
    const summonPx = await summonGreen();
    await page.screenshot({ path: path.join(out, '26i-boss-summon.png') });
    check('a summon wind-up opens glowing cracks with sprouts where minions will appear', summonPx > summonIdle + 60, JSON.stringify({ summonIdle, summonPx }));
    // Bolt trails: a boss bolt (held nearly still) draws a fading accent trail back along its path.
    await holdAt(null, 0);
    const trailGrab = () => page.evaluate(() => {
      const { game, renderer } = window.__terrabound;
      const b = game.boss;
      const a = renderer.worldToScreen(b.x - 1.6, b.y - 5.6);
      const c = renderer.worldToScreen(b.x - 0.1, b.y - 4.4);
      return Array.from(document.querySelector('canvas').getContext('2d').getImageData(Math.round(a.x), Math.round(a.y), Math.round(c.x - a.x), Math.round(c.y - a.y)).data);
    });
    const holdBolt = (on) => page.evaluate((on) => {
      const g = window.__terrabound.game;
      clearInterval(window.__boltHold);
      g.bossBolts = [];
      if (on) window.__boltHold = setInterval(() => { const b = g.boss; if (b) g.bossBolts = [{ x: b.x, y: b.y - 5, vx: 0.0001, vy: 0, life: 2 }]; }, 4);
    }, on);
    await page.waitForTimeout(150);
    const trailOff = await trailGrab();
    await holdBolt(true);
    await page.waitForTimeout(200);
    const trailOn = await trailGrab();
    await page.screenshot({ path: path.join(out, '26j-bolt-trail.png') });
    await holdBolt(false);
    check('boss bolts draw a fading trail back along their path', pxDiff(trailOff, trailOn) > 40, JSON.stringify({ diff: pxDiff(trailOff, trailOn) }));
    await page.evaluate(() => { clearInterval(window.__bossHold); window.__terrabound.game.boss.id = 'colossus'; });
  }
  // Boss hit sparks: a hit sprays sparks in the boss's accent colour from the face toward the attacker.
  const sparks = await page.evaluate(async () => {
    const { game, fx } = window.__terrabound;
    const b = game.boss;
    if (!b) return { ok: false };
    b.iframes = 0;
    const p0 = fx.particles.length;
    game.damageBoss(20);
    await new Promise((res) => setTimeout(res, 50));
    const fresh = fx.particles.slice(p0);
    const accent = fresh.filter((q) => q.color === '#c77a5e');
    const side = Math.sign(game.body.x - b.x) || 1;
    return { ok: true, n: fresh.length, accent: accent.length, toward: accent.filter((q) => Math.sign(q.vx) === side).length, ring: fx.rings.some((r) => r.color === '#c77a5e') };
  });
  await page.waitForTimeout(60);
  await page.screenshot({ path: path.join(out, '26k-boss-hit-sparks.png') });
  check('a boss hit sprays accent-coloured sparks back toward the attacker', sparks.ok && sparks.accent >= 3 && sparks.toward === sparks.accent && sparks.ring, JSON.stringify(sparks));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    // The spark hit above leaves 0.12 s of boss iframes; under load less wall time than that may pass.
    if (g.boss) g.boss.iframes = 0;
    g.damageBoss(9999);
  });
  await page.waitForTimeout(300);
  check('defeating the boss grants its trophy', await page.evaluate(() => window.__terrabound.game.ownsGear('junk_hammer')));
  // Boss bonus roll: the Colossus can drop its own trinket (50% first kill, sure on a repeat kill); a loot beam marks it.
  {
    const loot = await page.evaluate(async () => {
      const { game } = window.__terrabound;
      if (!game.ownsGear('scrap_core')) {
        game.carried.beacon_colossus = 1;
        game.useItem('beacon_colossus');
        if (game.boss) {
          game.boss.iframes = 0;
          game.damageBoss(9999);
        }
      }
      await new Promise((res) => setTimeout(res, 700));
      return { owned: game.ownsGear('scrap_core'), beams: window.__terrabound.renderer.lootShown };
    });
    await page.screenshot({ path: path.join(out, '26l-boss-loot-beam.png') });
    check('a boss kill drops its trinket under a loot beam in the trinket colour', loot.owned && loot.beams >= 1, JSON.stringify(loot));
  }

  // Deep layers: the Plasma gate (still sealed) seen from inside the Circuit layer.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x = w.padX + 120;
    const y = w.padY + 176;
    for (let xx = x - 12; xx <= x + 12; xx++) for (let yy = y - 6; yy < y; yy++) w.set(xx, yy, 0);
    for (let xx = x - 12; xx <= x + 12; xx++) w.set(xx, y, 33);
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, '27-deep-layer.png') });
  {
    // Dead-machine wall light: an open cave pocket with natural back walls in the Circuit layer.
    const saved = await page.evaluate(() => {
      const w = window.__terrabound.game.world;
      const x = w.padX + 120;
      const y = w.padY + 176;
      const cells = [];
      for (let xx = x - 12; xx <= x + 12; xx++) for (let yy = y - 6; yy < y; yy++) { cells.push([xx, yy, w.wall(xx, yy)]); w.setWall(xx, yy, 2); }
      w.version++;
      return cells;
    });
    await page.waitForTimeout(400);
    const shown = await page.evaluate(() => window.__terrabound.renderer.tracesShown);
    await page.screenshot({ path: path.join(out, '27i-wall-traces.png') });
    await page.screenshot({ path: path.join(out, '27i2-wall-traces-close.png'), clip: { x: 440, y: 240, width: 400, height: 240 } });
    check('deep cave walls near the lamp carry faint pulsing traces', shown >= 4, JSON.stringify({ shown }));
    await page.evaluate((cells) => {
      const w = window.__terrabound.game.world;
      for (const [x, y, wl] of cells) w.setWall(x, y, wl);
      w.version++;
    }, saved);
    await page.waitForTimeout(200);
  }
  {
    const glow = await page.evaluate(() => window.__terrabound.renderer.lastFloorGlowCount);
    check('deep-layer lit cave floors get a soft tinted glow on the walkable edge', glow > 6, JSON.stringify({ glow }));
    await page.screenshot({ path: path.join(out, '27d-floor-glow.png'), clip: { x: 440, y: 260, width: 400, height: 300 } });
  }
  {
    // The suit picks up the Circuit layer's green light: compare the same spot with the ambient switched off.
    const suit = async (off) => page.evaluate(async (off) => {
      const { game, renderer } = window.__terrabound;
      renderer.noAmbient = off;
      game.iframes = 0;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const c = document.getElementById('game');
      const p = renderer.worldToScreen(game.body.x, game.body.y);
      const s = renderer.scale;
      const d = c.getContext('2d').getImageData(Math.round(p.x - 4 * s), Math.round(p.y - 18 * s), Math.round(8 * s), Math.round(16 * s)).data;
      let gr = 0;
      for (let i = 0; i < d.length; i += 4) gr += d[i + 1] - d[i];
      return { gr: Math.round(gr / (d.length / 4)), k: renderer.ambientShown };
    }, off);
    const plain = await suit(true);
    const lit = await suit(false);
    await page.screenshot({ path: path.join(out, '27e-layer-ambient.png'), clip: { x: 540, y: 300, width: 200, height: 180 } });
    check('in the Circuit layer the suit picks up the green cave light', lit.k > 0 && plain.k === 0 && lit.gr > plain.gr + 6, JSON.stringify({ plain, lit }));
  }
  {
    // Enemies pick up the same light: a crawler beside the player, ambient off vs on.
    const crawler = async (off) => page.evaluate(async (off) => {
      const { game, renderer } = window.__terrabound;
      renderer.noAmbient = off;
      game.iframes = 5;
      game.enemies = [{ id: 77, kind: 'crawler', x: game.body.x + 3, y: game.body.y - 0.01, vx: 0, vy: 0, hp: 9999, dir: 1, iframes: 0, age: 0, phase: 0 }];
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const e = game.enemies[0];
      const p = renderer.worldToScreen(e.x, e.y);
      const s = renderer.scale;
      const d = document.getElementById('game').getContext('2d').getImageData(Math.round(p.x - 6 * s), Math.round(p.y - 8 * s), Math.round(12 * s), Math.round(8 * s)).data;
      let gr = 0;
      for (let i = 0; i < d.length; i += 4) gr += d[i + 1] - d[i];
      return { gr: Math.round(gr / (d.length / 4)), lit: renderer.ambientLit };
    }, off);
    const ePlain = await crawler(true);
    const eLit = await crawler(false);
    await page.screenshot({ path: path.join(out, '27f-enemy-ambient.png'), clip: { x: 540, y: 300, width: 260, height: 180 } });
    await page.evaluate(() => { window.__terrabound.game.enemies = []; });
    check('in the Circuit layer enemies pick up the green cave light too', eLit.lit > 0 && ePlain.lit === 0 && eLit.gr > ePlain.gr + 4, JSON.stringify({ ePlain, eLit }));
  }
  check('deep layers show their name in the HUD', await page.evaluate(() => window.__terrabound.game.layer === 1));
  const rimCave = await page.evaluate(() => window.__terrabound.renderer.lastRimCount);
  check('cave rock facing the lamp gets rim light in a deep cave', rimCave > 20, JSON.stringify({ rimCave }));
  // Magma pockets in the Plasma layer: stand on a ledge beside a molten pool.
  const magma = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    for (let y = w.padY + 185; y < w.h - 6; y++) {
      for (let x = 20; x < w.w - 20; x++) {
        if (w.get(x, y) !== 40 || w.get(x, y - 1) !== 0) continue;
        for (let xx = x - 6; xx <= x - 2; xx++) {
          for (let yy = y - 5; yy < y; yy++) w.set(xx, yy, 0);
          w.set(xx, y, 35);
        }
        g.body.x = x - 3.5;
        g.body.y = y;
        g.body.vx = g.body.vy = 0;
        g.enemies = [];
        return { x, y };
      }
    }
    return null;
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, '27b-magma.png') });
  check('the Plasma layer has magma pockets', magma !== null, JSON.stringify(magma));
  if (magma) {
    // Molten surface animates (heat band, crest, bubbles): two frames of a pool differ.
    // Pockets drain after the fixture above, so pour a 5-wide pool in a rock basin beside the player.
    const cell = await page.evaluate(() => {
      const g = window.__terrabound.game;
      const w = g.world;
      g.hp = g.derived.maxHp;
      const fx = Math.floor(g.body.x);
      const fy = Math.floor(g.body.y);
      for (let xx = fx + 2; xx <= fx + 8; xx++) {
        for (let yy = fy - 4; yy < fy; yy++) w.set(xx, yy, 0);
        w.set(xx, fy, 35);
        w.set(xx, fy + 1, 35);
      }
      w.set(fx + 2, fy - 1, 35);
      w.set(fx + 8, fy - 1, 35);
      for (let xx = fx + 3; xx <= fx + 7; xx++) w.set(xx, fy - 1, 40);
      return { x: fx + 5, y: fy - 1 };
    });
    check('a magma surface is on screen', cell !== null);
    if (cell) {
      const c = await tileToCss(page, cell.x, cell.y);
      const clip = { x: Math.max(0, c.x - 30), y: Math.max(0, c.y - 50), width: 60, height: 70 };
      const a = await page.screenshot({ clip });
      await page.waitForTimeout(450);
      const b = await page.screenshot({ clip });
      check('magma surface animates between frames', !a.equals(b), JSON.stringify(cell));
      const rims = await page.evaluate(() => window.__terrabound.renderer.lavaRims);
      check('exposed magma edges wear a cooled crust rim', rims > 0, String(rims));
      await page.screenshot({ path: path.join(out, '27b2-magma-close.png') });
    }
    // Pouring lava (frozen mid-fall) is a streaked ribbon, not a flat orange bar.
    const pour = await page.evaluate(async () => {
      const { game: g, renderer, ui } = window.__terrabound;
      const w = g.world;
      const fx = Math.floor(g.body.x);
      const fy = Math.floor(g.body.y);
      const keep = [];
      for (let dx = 2; dx <= 6; dx++) for (let dy = 1; dy <= 5; dy++) {
        keep.push([fx + dx, fy - dy, w.get(fx + dx, fy - dy)]);
        w.set(fx + dx, fy - dy, 0);
      }
      g.hitStop = 30;
      // Packets with a gap under each (a full cell resting on a full cell is not falling).
      for (const dy of [3, 5]) w.set(fx + 4, fy - dy, 40);
      ui.toasts = [];
      await new Promise((r) => setTimeout(r, 200));
      window.__pourKeep = keep;
      return { n: renderer.lavaStreams, x: fx + 4, y: fy - 3 };
    });
    const pc = await tileToCss(page, pour.x, pour.y);
    const pclip = { x: Math.max(0, pc.x - 60), y: Math.max(0, pc.y - 70), width: 120, height: 150 };
    await page.screenshot({ path: path.join(out, '27b3-lava-pour.png'), clip: pclip });
    check('pouring lava draws as streaked ribbons', pour.n >= 2, JSON.stringify(pour));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      for (const [x, y, t] of window.__pourKeep) g.world.set(x, y, t);
      g.hitStop = 0;
    });
  }
  // Water poured onto magma cools it into basalt (id 41) with a steam puff. Built beside the
  // player in a small rock basin so the check does not depend on the pocket above surviving.
  const basin = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.hp = g.derived.maxHp;
    const mx = Math.floor(g.body.x) + 3;
    const my = Math.floor(g.body.y) - 1;
    for (let yy = my - 3; yy <= my; yy++) for (let xx = mx - 1; xx <= mx + 1; xx++) w.set(xx, yy, 0);
    for (let xx = mx - 2; xx <= mx + 2; xx++) w.set(xx, my + 1, 35);
    w.set(mx - 2, my, 35);
    w.set(mx + 2, my, 35);
    w.set(mx - 1, my, 40);
    w.set(mx, my, 40);
    w.set(mx + 1, my, 40);
    w.set(mx, my - 1, 25);
    return { x: mx, y: my };
  });
  const cooled = await page
    .waitForFunction(([x, y]) => window.__terrabound.game.world.get(x, y) === 83 || window.__terrabound.game.world.get(x, y) === 41, [basin.x, basin.y], { timeout: 3000 })
    .then(() => true, () => false);
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(out, '27c-basalt.png') });
  check('water cools magma into obsidian or basalt', cooled, JSON.stringify(basin));
  {
    // Ore glints: copper and iron where the light only just reaches twinkle; the tracked material more.
    const before = await page.evaluate(() => {
      const g = window.__terrabound.game;
      const w = g.world;
      const pin = g.pin;
      // The card only wants what is still missing: take the beacon's ores out of the stash for this check.
      const kept = {};
      for (const inv of [g.stash, g.carried]) for (const k of ['iron_scrap', 'copper_wire']) { kept[`${inv === g.stash ? 's' : 'c'}:${k}`] = inv[k] ?? 0; inv[k] = 0; }
      g.enemies = [];
      g.hp = g.derived.maxHp;
      const x = w.padX + 70;
      const y = w.padY + 120;
      for (let yy = y - 14; yy <= y + 10; yy++) for (let xx = x - 24; xx <= x + 24; xx++) w.set(xx, yy, 35);
      for (let yy = y - 4; yy < y; yy++) for (let xx = x - 5; xx <= x + 5; xx++) w.set(xx, yy, 0);
      for (let i = -9; i <= 9; i++) for (let j = -7; j <= 3; j++) {
        const t = w.get(x + i, y + j);
        if (t === 35 && (i * 7 + j * 5 + 200) % 4 === 0) w.set(x + i, y + j, i < 0 ? 4 : 3);
      }
      g.body.x = x + 0.5;
      g.body.y = y;
      g.body.vx = g.body.vy = 0;
      if (g.pin !== 'r:beacon_colossus') g.togglePin('r:beacon_colossus');
      return { pin, kept };
    });
    await page.waitForTimeout(600);
    const seen = await page.evaluate(async () => {
      const r = window.__terrabound.renderer;
      let n = 0;
      let tracked = 0;
      for (let i = 0; i < 40; i++) {
        await new Promise((res) => setTimeout(res, 60));
        n = Math.max(n, r.glintsDrawn.n);
        tracked = Math.max(tracked, r.glintsDrawn.tracked);
      }
      return { n, tracked, pin: window.__terrabound.game.pin };
    });
    await page.screenshot({ path: path.join(out, '27h-ore-glints.png') });
    check('dim ore glints in the dark rock, and the tracked material is among them', seen.n > 0 && seen.tracked > 0, JSON.stringify(seen));
    {
      const slot = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'settool') ?? null);
      const box = await page.locator('#game').boundingBox();
      if (slot) await page.mouse.move(box.x + slot.x + slot.w / 2, box.y + slot.y + slot.h / 2);
      await page.waitForTimeout(1200);
      const tip = await page.evaluate(() => window.__terrabound.ui.worldTip?.title ?? null);
      check('resting the mouse on the hotbar shows no block tip over it', !!slot && tip !== 'Plasma rock', JSON.stringify({ slot: !!slot, tip }));
    }
    await page.evaluate(({ pin, kept }) => {
      const g = window.__terrabound.game;
      for (const [key, n] of Object.entries(kept)) { const [where, k] = key.split(':'); (where === 's' ? g.stash : g.carried)[k] = n; }
      if (pin) { if (g.pin !== pin) g.togglePin(pin); } else if (g.pin) g.togglePin(g.pin);
    }, before);
  }
  // Final boss: in the Core, summon and beat the Hollow AI; the victory screen appears and closes.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x = w.padX + 120;
    const y = w.padY + 300;
    for (let xx = x - 30; xx <= x + 30; xx++) {
      for (let yy = y - 10; yy < y; yy++) w.set(xx, yy, 0);
      w.set(xx, y, 37);
    }
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.hp = g.derived.maxHp;
    g.carried = { beacon_ai: 1 };
    g.useItem('beacon_ai');
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(out, '28-final-boss.png') });
  await page.evaluate(() => window.__terrabound.game.damageBoss(1e6));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '29-victory.png') });
  check('beating the Hollow AI shows the victory screen', await page.evaluate(() => window.__terrabound.ui.victory));
  const keep = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'victoryclose'));
  if (keep) await page.mouse.click(keep.x + keep.w / 2, keep.y + keep.h / 2);
  await page.waitForTimeout(100);
  check('KEEP PLAYING closes the victory screen', !(await page.evaluate(() => window.__terrabound.ui.victory)));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(300);

  // Sound: N cycles everything on -> music off -> all off -> on (music keeps scheduling without errors).
  const soundStates = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('KeyN');
    await page.waitForTimeout(80);
    soundStates.push(await page.evaluate(() => `${window.__terrabound.game.muted ? 'M' : '-'}${window.__terrabound.game.musicOn ? 'm' : '-'}`));
  }
  check('N cycles music off, all off, all on', soundStates.join(',') === '--,M-,-m', soundStates.join(','));

  // Settings screen: the HUD cog opens it, the game pauses, steppers change UI size and shake, Esc closes and saves.
  const cog = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'settings'));
  const cogCss = await page.evaluate((r) => {
    const c = document.getElementById('game');
    const k = c.clientWidth / c.width;
    return { x: (r.x + r.w / 2) * k, y: (r.y + r.h / 2) * k };
  }, cog);
  await holdClick(page, cogCss.x, cogCss.y);
  await page.waitForTimeout(120);
  // Expected live steppers derive from the PREFS table (a '-' when above 0, a '+' when below max).
  const prefMax = Object.fromEntries([...fs.readFileSync(path.join(root, 'src/sim/settings.ts'), 'utf8').matchAll(/\{ key: '(\w+)', label: '[^']*', max: (\d+)/g)].map((m) => [m[1], Number(m[2])]));
  const setA = await page.evaluate((maxes) => {
    const t = window.__terrabound;
    const p = t.game.prefs;
    const want = Object.entries(maxes).reduce((n, [k, max]) => n + (p[k] > 0 ? 1 : 0) + (p[k] < max ? 1 : 0), 0);
    return { open: t.ui.settingsOpen, time: t.game.time, rows: t.ui.rects.filter((r) => r.a.k === 'pref').length, want, prefs: Object.keys(maxes).length };
  }, prefMax);
  await page.waitForTimeout(300);
  const pausedT = await page.evaluate(() => window.__terrabound.game.time);
  const clickPref = async (key, d) => {
    const r = await page.evaluate(([key, d]) => window.__terrabound.ui.rects.find((r) => r.a.k === 'pref' && r.a.key === key && r.a.d === d), [key, d]);
    if (!r) return false;
    const c = await page.evaluate((r) => {
      const el = document.getElementById('game');
      const k = el.clientWidth / el.width;
      return { x: (r.x + r.w / 2) * k, y: (r.y + r.h / 2) * k };
    }, r);
    await holdClick(page, c.x, c.y);
    await page.waitForTimeout(80);
    return true;
  };
  await clickPref('uiSize', 1);
  await clickPref('shake', -1);
  await clickPref('shake', -1);
  const setB = await page.evaluate(() => {
    const t = window.__terrabound;
    return { scale: t.ui.uiScale, shake: t.renderer.shakeMul, prefs: t.game.prefs };
  });
  await page.screenshot({ path: path.join(out, '44-settings.png') });
  check('cog opens settings with its steppers (maxed ones disabled) and pauses the game', setA.open && setA.prefs >= 9 && setA.rows === setA.want && Math.abs(pausedT - setA.time) < 1e-6, JSON.stringify({ ...setA, pausedT }));
  check('settings steppers raise UI size and turn screen shake off', setB.scale > 1 && setB.shake === 0 && setB.prefs.uiSize === 1 && setB.prefs.shake === 0, JSON.stringify(setB));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '44b-large-ui.png') });
  const setC = await page.evaluate(() => {
    const t = window.__terrabound;
    const raw = JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('terrabound')) ?? '') || '{}');
    return { open: t.ui.settingsOpen, saved: raw.settings ? raw.settings.uiSize : null };
  });
  check('Esc closes settings and the choice is saved', !setC.open && setC.saved === 1, JSON.stringify(setC));

  // Settings slice 3: CONTROLS page remaps keys; the new key works in play and is saved.
  {
    const clickAct = async (pred) => {
      const r = await page.evaluate((src) => window.__terrabound.ui.rects.find(new Function('r', `return ${src}`)), pred);
      if (!r) return false;
      const c = await page.evaluate((r) => {
        const el = document.getElementById('game');
        const k = el.clientWidth / el.width;
        return { x: (r.x + r.w / 2) * k, y: (r.y + r.h / 2) * k };
      }, r);
      await holdClick(page, c.x, c.y);
      await page.waitForTimeout(80);
      return true;
    };
    await page.keyboard.press('KeyO');
    await page.waitForTimeout(100);
    const toKeys = await clickAct("r.a.k === 'keyspage' && r.a.open");
    const rowsK = await page.evaluate(() => ({ page: window.__terrabound.ui.settingsPage, n: window.__terrabound.ui.rects.filter((r) => r.a.k === 'bindarm').length }));
    await page.screenshot({ path: path.join(out, '47-controls.png') });
    const armed = await clickAct("r.a.k === 'bindarm' && r.a.id === 'jump'");
    const armState = await page.evaluate(() => window.__terrabound.ui.rebinding);
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(out, '47b-controls-armed.png') });
    await page.keyboard.press('KeyK');
    await page.waitForTimeout(80);
    const after = await page.evaluate(() => {
      const t = window.__terrabound;
      const raw = JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('terrabound')) ?? '') || '{}');
      return { jump: t.game.keys.jump, armed: t.ui.rebinding, saved: raw.settings && raw.settings.keys ? raw.settings.keys.jump : null };
    });
    check('CONTROLS page lists every binding', toKeys && rowsK.page === 'keys' && rowsK.n === 16, JSON.stringify(rowsK));
    check('clicking a binding arms it and the next key rebinds it (saved)', armed && armState === 'jump' && after.jump === 'KeyK' && after.armed === null && after.saved === 'KeyK', JSON.stringify({ armState, ...after }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    const backMain = await page.evaluate(() => ({ open: window.__terrabound.ui.settingsOpen, page: window.__terrabound.ui.settingsPage }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    check('Esc on CONTROLS goes back to the option rows first', backMain.open && backMain.page === 'main', JSON.stringify(backMain));
    // The rebound key jumps in play.
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      g.enemies = [];
      g.body.vx = 0;
      g.body.vy = 0;
    });
    await page.waitForTimeout(250);
    const y0 = await page.evaluate(() => window.__terrabound.game.body.y);
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(200);
    const y1 = await page.evaluate(() => window.__terrabound.game.body.y);
    await page.keyboard.up('KeyK');
    check('the rebound jump key lifts the player', y1 < y0 - 0.3, JSON.stringify({ y0, y1 }));
    // Feather charm: a second press in the air jumps again with a kick ring and green feather wisps.
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      if (!g.ownsGear('feather_charm')) g.save.gear.owned.push('feather_charm');
      if (!g.isWorn('feather_charm')) g.equipGear('feather_charm');
    });
    // Land first: the rebound-key jump above is still in the air, and air jumps refill only on the ground.
    await page.waitForFunction(() => window.__terrabound.game.body.onGround, null, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(150);
    const aj0 = await page.evaluate(() => window.__terrabound.fx.airJumps);
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(120);
    await page.keyboard.up('KeyK');
    await page.waitForTimeout(90);
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(60);
    await page.keyboard.up('KeyK');
    const aj = await page.evaluate(() => {
      const { fx } = window.__terrabound;
      return { n: fx.airJumps, wisps: fx.particles.filter((p) => p.color === '#7dffb0').length, rings: fx.rings.filter((r) => r.color === '#7dffb0').length };
    });
    await page.screenshot({ path: path.join(out, '47c-air-jump.png') });
    check('a feather charm air jump kicks a green ring and feather wisps', aj.n === aj0 + 1 && aj.wisps >= 3 && aj.rings >= 1, JSON.stringify({ aj0, ...aj }));
    await page.evaluate(() => { const g = window.__terrabound.game; if (g.isWorn('feather_charm')) g.equipGear('feather_charm'); });
    // Magnet ring: drops it reels in get faint red tethers to the suit; none without the ring.
    const pullOff = await page.evaluate(async () => {
      const { game: g, renderer } = window.__terrabound;
      // Start bare: a boss trinket (null core, magnet 8) may have dropped and been worn earlier in the run.
      window.__accBefore = [...g.accessories];
      for (const id of window.__accBefore) g.equipGear(id);
      for (let i = 0; i < 4; i++) g.drops.push({ item: 'crystal', n: 1, x: g.body.x + 4 + (i % 2) * 0.6, y: g.body.y - 1 - (i >> 1), vx: 0, vy: 0, age: 0, noPick: 0 });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return renderer.pullShown;
    });
    await page.waitForTimeout(900);
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      if (!g.ownsGear('magnet_ring')) g.save.gear.owned.push('magnet_ring');
      if (!g.isWorn('magnet_ring')) g.equipGear('magnet_ring');
      g.drops.length = 0;
      for (let i = 0; i < 4; i++) g.drops.push({ item: 'crystal', n: 1, x: g.body.x + 5 + (i % 2) * 0.6, y: g.body.y - 1.5 - (i >> 1), vx: 0, vy: 0, age: 0, noPick: 0 });
    });
    await page.waitForFunction(() => window.__terrabound.renderer.pullShown >= 2, null, { timeout: 2000, polling: 'raf' }).catch(() => {});
    const pull = await page.evaluate(() => ({ n: window.__terrabound.renderer.pullShown, tint: window.__terrabound.renderer.pullTint }));
    await page.screenshot({ path: path.join(out, '47d-magnet-pull.png') });
    check('a magnet ring draws red tethers to the loot it reels in (none without it)', pullOff === 0 && pull.n >= 2 && pull.tint === '#ff5a5a', JSON.stringify({ pullOff, ...pull }));
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      if (g.isWorn('magnet_ring')) g.equipGear('magnet_ring');
      for (const id of window.__accBefore ?? []) if (!g.isWorn(id)) g.equipGear(id);
    });
    await page.waitForTimeout(600);
    await page.evaluate(() => window.__terrabound.act({ k: 'resetkeys' }));
    check('RESET KEYS restores W for jump', (await page.evaluate(() => window.__terrabound.game.keys.jump)) === 'KeyW');
  }
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.stepPref('uiSize', -1);
    g.stepPref('shake', 1);
    g.stepPref('shake', 1);
  });
  await page.keyboard.press('KeyO');
  await page.keyboard.press('KeyO');
  await page.waitForTimeout(100);

  // Settings slice 2: ORE AND HAZARD MARKS draws shape marks on ores; FLASHES REDUCED turns off strobing.
  {
    await page.keyboard.press('KeyO');
    await page.waitForTimeout(100);
    await clickPref('oreMarks', 1);
    await clickPref('flashes', 1);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const saved = await page.evaluate(() => {
      const t = window.__terrabound;
      const g = t.game;
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.body.y);
      const ores = [3, 4, 34, 36, 38, 3, 4, 34, 36, 38];
      const keep = [];
      for (let i = 0; i < ores.length; i++) for (let dy = 1; dy <= 2; dy++) {
        const x = bx - 5 + i;
        keep.push([x, by + dy, g.world.get(x, by + dy)]);
        g.world.set(x, by + dy, ores[i]);
      }
      return { keep, marks: t.renderer.oreMarks, reduce: t.renderer.reduceFlash };
    });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(out, '45-ore-marks.png') });
    check('settings turn on ore marks and reduced flashes', saved.marks === true && saved.reduce === true, JSON.stringify({ marks: saved.marks, reduce: saved.reduce }));
    await page.evaluate((keep) => {
      const t = window.__terrabound;
      for (const [x, y, v] of keep) t.game.world.set(x, y, v);
      t.game.stepPref('oreMarks', -1);
      t.game.stepPref('flashes', -1);
    }, saved.keep);
    await page.keyboard.press('KeyO');
    await page.keyboard.press('KeyO');
    await page.waitForTimeout(100);
    check('ore marks and flashes switch back off', await page.evaluate(() => !window.__terrabound.renderer.oreMarks && !window.__terrabound.renderer.reduceFlash));
  }

  // Weather: a dust storm and a meteor shower render without errors.
  for (const kind of ['dust', 'meteors']) {
    const t = await page.evaluate((k) => {
      const g = window.__terrabound.game;
      for (let tt = 600; tt < 600 * 300; tt += 5) {
        g.time = tt;
        g.step(1 / 60, { moveX: 0, jump: false, dig: false, place: false, aim: null });
        if (g.weather === k) return tt;
      }
      return -1;
    }, kind);
    await page.evaluate(() => {
      const g = window.__terrabound.game;
      let x = g.world.padX + 70;
      while (!(g.world.isSolid(x, g.world.surface[x]) && g.world.get(x, g.world.surface[x] - 1) === 0)) x++;
      g.body.x = x + 0.5;
      g.body.y = g.world.surface[x];
      g.body.vx = g.body.vy = 0;
      g.enemies = [];
      g.hp = g.derived.maxHp;
      g.iframes = 5;
    });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, `30-weather-${kind}.png`) });
    if (kind === 'dust') {
      // Frame-time probe in a dust storm (screen-wide haze and blown particles) vs a plain scene.
      // Alternated three times, middle run of each (see the boss probe).
      const sr = [];
      const pr = [];
      for (let k = 0; k < 3; k++) {
        sr.push(await timeFrames(page));
        const keep = await page.evaluate(() => { const g = window.__terrabound.game; const kw = g.weather; g.weather = 'clear'; return kw; });
        pr.push(await timeFrames(page));
        await page.evaluate((kw) => { window.__terrabound.game.weather = kw; }, keep);
      }
      const midRun = (a) => [...a].sort((x, y) => x.median - y.median)[1];
      const stormMs = midRun(sr);
      const plainMs = midRun(pr);
      console.log('frame-time probe storm', JSON.stringify({ stormMs, plainMs }));
      check('frame time in a dust storm stays close to clear weather (median < 1.5x clear + 2 ms)', stormMs.median < plainMs.median * 1.5 + 2, JSON.stringify({ stormMs, plainMs }));
    }
    check(`the ${kind} event happens and renders`, t > 0 && (await page.evaluate(() => window.__terrabound.game.weather)) === kind, String(t));
  }
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.time = 30;
    g.meteors = [];
  });

  // Pet: build a spark pup at the pad and see it follow.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.stash = { iron_scrap: 50, copper_wire: 50, crystal: 50 };
    g.craftGear('spark_pup');
  });
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '31-pet.png') });
  check('a crafted pet follows the player', await page.evaluate(() => {
    const g = window.__terrabound.game;
    return g.equipped('pet') === 'spark_pup' && Math.hypot(g.pet.x - g.body.x, g.pet.y - g.body.y) < 5;
  }));
  // Pet swimming: in a sealed sky tank the pup trails the player under water and paddles.
  const petTank = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x = w.padX + 60;
    const t0 = Math.max(12, w.surface[x] - 30);
    for (let yy = t0 - 5; yy <= t0 + 6; yy++) for (let xx = x - 6; xx <= x + 6; xx++) {
      const wall = xx === x - 6 || xx === x + 6 || yy === t0 + 6 || yy === t0 - 5;
      w.set(xx, yy, wall ? 5 : yy >= t0 ? 25 : 0);
    }
    g.enemies = [];
    g.body.x = x + 0.5;
    g.body.y = t0 + 5.9;
    g.body.vx = g.body.vy = 0;
    g.pet.x = x - 1;
    g.pet.y = t0 + 3.5;
    return { x, t0 };
  });
  let petSwim = 'dry';
  for (let i = 0; i < 15 && petSwim !== 'under'; i++) {
    await page.waitForTimeout(80);
    petSwim = await page.evaluate(({ x, t0 }) => {
      const g = window.__terrabound.game;
      g.body.x = x + 0.5;
      g.body.y = t0 + 5.9;
      g.body.vy = 0;
      return window.__terrabound.renderer.petSwim;
    }, petTank);
  }
  await page.waitForFunction(() => {
    const { renderer, game } = window.__terrabound;
    return Math.abs(renderer.camX - game.body.x) < 0.3 && Math.abs(renderer.camY - game.body.y) < 3;
  }, null, { timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: path.join(out, '31b-pet-swim.png') });
  check('a pet that follows the player under water swims', petSwim === 'under', petSwim);
  await page.evaluate(({ x, t0 }) => {
    const g = window.__terrabound.game;
    const w = g.world;
    for (let yy = t0 - 5; yy <= t0 + 6; yy++) for (let xx = x - 6; xx <= x + 6; xx++) w.set(xx, yy, 0);
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
  }, petTank);
  await page.waitForTimeout(200);

  // Field drones: E at a drone bay picks its role; miner and guard drones follow the player out.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.unequipGear?.('pet');
    for (let dx = -4; dx <= -1; dx++) w.set(w.padX + dx, w.padY - 1, 27);
    w.set(w.padX + 2, w.padY - 1, 29);
    w.set(w.padX + 3, w.padY - 1, 31);
    w.set(w.padX + 4, w.padY - 1, 31);
    g.time = 30;
    g.body.x = w.padX + 3.5;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(700);
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(150);
  const roles = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const k = g.bayNear()?.key;
    const other = k === '3,1' ? '4,1' : '3,1';
    g.setDroneRole(other, 'guard');
    return { first: k ? g.droneRole(k) : null, other: g.droneRole(other) };
  });
  check('E at a drone bay sets its role to Miner', roles.first === 'miner', JSON.stringify(roles));
  // Walk the player out to a dug pocket with exposed ore and watch the drones work.
  const site = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x = w.padX + 24;
    const y = w.surface[x] + 6;
    for (let xx = x - 5; xx <= x + 5; xx++) {
      for (let yy = y - 5; yy < y; yy++) w.set(xx, yy, 0);
      w.set(xx, y, 1);
    }
    for (const xx of [x - 4, x - 3, x + 3, x + 4]) w.set(xx, y, 3);
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.hp = g.derived.maxHp;
    return { x, y };
  });
  await page
    .waitForFunction(([x, y]) => [x - 4, x - 3, x + 3, x + 4].some((xx) => window.__terrabound.game.world.get(xx, y) !== 3), [site.x, site.y], { timeout: 9000 })
    .catch(() => {});
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '33-drones.png') });
  const drones = await page.evaluate(([x, y]) => {
    const g = window.__terrabound.game;
    const ores = [x - 4, x - 3, x + 3, x + 4].filter((xx) => g.world.get(xx, y) === 3).length;
    return { modes: g.drones.map((d) => `${d.role}:${d.mode}`), ores, near: g.drones.every((d) => Math.hypot(d.x - g.body.x, d.y - g.body.y) < 9) };
  }, [site.x, site.y]);
  check('miner and guard drones fly out to the player', drones.modes.length === 2 && drones.near && !drones.modes.some((m) => m.endsWith(':dock')), JSON.stringify(drones));
  check('the miner drone drills ore near the player', drones.ores < 4, JSON.stringify(drones));
  // Drone rules panel: DRONES at the base, add a rule and cycle its condition and action by clicking.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 3.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
  });
  await page.waitForTimeout(500);
  const clickUi = async (k) => {
    const r = await page.evaluate((kk) => window.__terrabound.ui.rects.find((x) => x.a.k === kk), k);
    if (r) await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2);
    await page.waitForTimeout(120);
    return !!r;
  };
  const sawDronesBtn = await clickUi('drones');
  await clickUi('ruleadd');
  await clickUi('rulecond');
  await clickUi('ruleact');
  await page.screenshot({ path: path.join(out, '33b-drone-rules.png') });
  const panel = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const ui = window.__terrabound.ui;
    const key = g.bays()[ui.bayIdx].key;
    return { open: ui.dronesOpen, key, rules: g.droneRules(key), saved: JSON.stringify(g.toSave().droneRules) };
  });
  check('DRONES opens the rule panel at the base', sawDronesBtn && panel.open, JSON.stringify(panel));
  check('clicking adds a rule and cycles IF and THEN', panel.rules.length === 1 && panel.rules[0].when === 'pack_half' && panel.rules[0].then === 'repair' && panel.saved.includes('pack_half'), JSON.stringify(panel));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  check('Escape closes the drone panel', !(await page.evaluate(() => window.__terrabound.ui.dronesOpen)));
  // Repair drone: heals a hurt player out in the field (beam screenshot).
  const healed = await page.evaluate(([x, y]) => {
    const g = window.__terrabound.game;
    g.setDroneRules(g.bays()[0].key, []);
    g.setDroneRole(g.bays()[0].key, 'repair');
    g.body.x = x + 0.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.enemies = [];
    g.hp = 40;
    return g.hp;
  }, [site.x, site.y]);
  await page.waitForTimeout(3500);
  await page.screenshot({ path: path.join(out, '33c-repair-drone.png') });
  const hpNow = await page.evaluate(() => window.__terrabound.game.hp);
  check('a repair drone heals the player in the field', hpNow > healed + 1, JSON.stringify({ healed, hpNow }));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.setDroneRole('3,1', 'survey');
    g.setDroneRole('4,1', 'survey');
    for (let dx = -4; dx <= 4; dx++) if (dx !== 0) w.set(w.padX + dx, w.padY - 1, 0);
  });

  // Night raid: a raid-worthy base at the pad, start the wave, screenshot raiders, clear it for the reward.
  const raidOn = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
    g.hp = g.derived.maxHp;
    w.set(w.padX + 3, w.padY - 1, 27);
    w.set(w.padX + 4, w.padY - 1, 28);
    for (let dy = 1; dy <= 3; dy++) w.set(w.padX - 6, w.padY - dy, 2);
    g.raid = null;
    return g.startRaid();
  });
  await page.waitForTimeout(3500);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    // Bring the first raiders to the wall so the screenshot shows the fight.
    const rs = g.enemies.filter((e) => e.raid);
    rs.forEach((e, i) => {
      e.x = w.padX - 8.5 - i * 1.2;
      if (!e.kind.includes('flyer') && e.kind !== 'ember') e.y = w.surface[Math.floor(e.x)];
    });
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, '34-raid.png') });
  const raidState = await page.evaluate(() => ({ raid: !!window.__terrabound.game.raid, n: window.__terrabound.game.enemies.filter((e) => e.raid).length }));
  check('a night raid starts at a raid-worthy base and raiders survive at the pad', raidOn && raidState.raid && raidState.n > 0, JSON.stringify({ raidOn, ...raidState }));
  const raidsBefore = await page.evaluate(() => window.__terrabound.game.stats.raids);
  for (let i = 0; i < 40; i++) {
    const done = await page.evaluate(() => {
      const g = window.__terrabound.game;
      for (const e of g.enemies) if (e.raid) e.hp = 0;
      return !g.raid;
    });
    if (done) break;
    await page.waitForTimeout(250);
  }
  const raidsAfter = await page.evaluate(() => ({ raid: !!window.__terrabound.game.raid, raids: window.__terrabound.game.stats.raids }));
  check('clearing every raider repels the raid', !raidsAfter.raid && raidsAfter.raids === raidsBefore + 1, JSON.stringify({ raidsBefore, ...raidsAfter }));
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(200);
  const raidBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'raids'));
  if (raidBtn) await page.mouse.click(raidBtn.x + raidBtn.w / 2, raidBtn.y + raidBtn.h / 2);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '34b-raids-toggle.png') });
  const raidsOff = await page.evaluate(() => window.__terrabound.game.raidsOn);
  if (raidBtn) await page.mouse.click(raidBtn.x + raidBtn.w / 2, raidBtn.y + raidBtn.h / 2);
  await page.waitForTimeout(150);
  const raidsBack = await page.evaluate(() => window.__terrabound.game.raidsOn);
  check('the workshop RAIDS button opts out and back in', !!raidBtn && raidsOff === false && raidsBack === true, JSON.stringify({ raidBtn: !!raidBtn, raidsOff, raidsBack }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    w.set(w.padX + 3, w.padY - 1, 0);
    w.set(w.padX + 4, w.padY - 1, 0);
    for (let dy = 1; dy <= 3; dy++) w.set(w.padX - 6, w.padY - dy, 0);
    g.drops.length = 0;
  });

  // Raid defences: a turret, spike traps and a reinforced wall at the west edge; raiders walk into them.
  const defOk = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
    g.hp = g.derived.maxHp;
    const T = { SOLAR: 27, SMELTER: 28, BATTERY: 29, TURRET: 42, SPIKES: 43, REINFORCED: 44 };
    w.set(w.padX + 3, w.padY - 1, T.SOLAR);
    w.set(w.padX + 4, w.padY - 1, T.SMELTER);
    w.set(w.padX + 5, w.padY - 1, T.BATTERY);
    w.set(w.padX + 6, w.padY - 1, T.BATTERY);
    w.set(w.padX - 4, w.padY - 1, T.TURRET);
    w.set(w.padX + 2, w.padY - 1, T.TURRET);
    for (let dx = -7; dx <= -5; dx++) w.set(w.padX + dx, w.padY - 1, T.SPIKES);
    for (let dy = 2; dy <= 3; dy++) w.set(w.padX - 6, w.padY - dy, T.REINFORCED);
    g.power.charge = 120;
    g.raid = null;
    return g.startRaid();
  });
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.power.charge = 120;
    const rs = g.enemies.filter((e) => e.raid);
    rs.forEach((e, i) => {
      e.hp0 = e.hp;
      e.x = w.padX - 6.5 - i * 1.3;
      if (e.kind !== 'flyer' && e.kind !== 'ember') e.y = w.padY;
      else e.y = w.padY - 3;
    });
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(out, '34c-defences.png') });
  const defState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const rs = g.enemies.filter((e) => e.raid);
    return { turrets: g.turrets.length, hurt: rs.filter((e) => e.hp < e.hp0).length, n: rs.length, total: g.raid ? g.raid.total : 0, ratio: g.power.ratio };
  });
  check('powered turrets and spikes hurt raiders at the base edge', defOk && defState.turrets === 2 && (defState.hurt > 0 || defState.n < defState.total), JSON.stringify(defState));
  // A cleared raid puts up the report card: who did the work, what it cost and what it paid.
  const report = await page.evaluate(async () => {
    const { game: g, ui } = window.__terrabound;
    if (!g.raid) return { none: true };
    const stash = { ...g.stash };
    const raids = g.save.stats.raids;
    g.raid.next = g.raid.plan.length;
    g.raid.turretKills = 2;
    g.raid.spikeKills = 1;
    g.enemies = [];
    ui.storyCard = null;
    ui.toasts = [];
    await new Promise((r) => setTimeout(r, 500));
    const out = { title: ui.storyCard?.card.title, line: ui.storyCard?.card.lines[0], rect: ui.storyRect, tip: !!ui.speechRect, w: innerWidth, h: innerHeight };
    window.__raidKeep = { stash, raids };
    return out;
  });
  await page.screenshot({ path: path.join(out, '34h-raid-report.png') });
  // With machines built, the power line, the upgrade hint and the depth line each get their own row.
  const rows = await page.evaluate(() => window.__terrabound.ui.statusLines.slice().sort((a, b) => a - b));
  check('base HUD status lines never print over each other', rows.length >= 2 && rows.every((v, i) => i === 0 || v - rows[i - 1] >= 10), JSON.stringify(rows));
  check('a cleared raid shows the base report card', /^BASE HELD/.test(report.title ?? '') && /turrets 2, spikes 1/.test(report.line ?? '') && !report.tip && !!report.rect && report.rect.x >= 0 && report.rect.x + report.rect.w <= report.w, JSON.stringify(report));
  await page.evaluate(() => {
    const { game: g, ui } = window.__terrabound;
    const k = window.__raidKeep;
    if (!k) return;
    for (const id of Object.keys(g.stash)) if (!(id in k.stash)) delete g.stash[id];
    Object.assign(g.stash, k.stash);
    g.save.stats.raids = k.raids;
    ui.storyCard = null;
  });
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.endRaid();
    for (let dx = -7; dx <= 6; dx++) for (let dy = 1; dy <= 3; dy++) if (dx !== 0) w.set(w.padX + dx, w.padY - dy, 0);
    g.drops.length = 0;
  });

  // Raid warning: 20 s before nightfall at a raid-worthy base, a countdown and an edge arrow; the map shows the entry.
  const warnSetup = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
    w.set(w.padX + 3, w.padY - 1, 27);
    w.set(w.padX + 4, w.padY - 1, 28);
    return { ok: g.warnRaid() };
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, '34d-raid-warning.png') });
  // A themed night: the plate names it and gives its counter, clear of the toast column and the corner buttons.
  const plate = await page.evaluate(async () => {
    const { game: g, ui } = window.__terrabound;
    const keep = g.raidWarn.theme;
    g.raidWarn.theme = 'siege';
    await new Promise((r) => setTimeout(r, 200));
    const r = ui.raidRect;
    const hit = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const out = { r, w: innerWidth, toast: ui.toastRects.some((t) => hit(r, t)), button: ui.rects.some((b) => hit(r, b)) };
    window.__raidThemeKeep = keep;
    return out;
  });
  await page.screenshot({ path: path.join(out, '34f-raid-theme.png') });
  await page.evaluate(() => {
    window.__terrabound.game.raidWarn.theme = window.__raidThemeKeep;
  });
  check('a themed raid warning shows its plate on screen, clear of toasts and buttons', !!plate.r && plate.r.x >= 0 && plate.r.x + plate.r.w <= plate.w && !plate.toast && !plate.button, JSON.stringify(plate));
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(out, '34e-raid-map.png') });
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(150);
  const warnState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const rw = g.raidWarn;
    const w = g.world;
    g.raidWarn = null;
    w.set(w.padX + 3, w.padY - 1, 0);
    w.set(w.padX + 4, w.padY - 1, 0);
    return rw;
  });
  check('a raid warning names the side and count before nightfall', warnSetup.ok && !!warnState && (warnState.side === 1 || warnState.side === -1) && warnState.n > 0, JSON.stringify({ warnSetup, warnState }));

  // Furniture and rooms: a furnished, walled room on the pad is a valid robot home; the hint says so.
  const roomState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX;
    const py = w.padY;
    const T = { AIR: 0, METAL: 2, TORCH: 7, DOOR: 11, TABLE: 46, LAMP: 47, SCREEN: 48, POT_PLANT: 49, BANNER: 50, BED: 51, BED_FOOT: 52, TABLE_END: 53, CHAIR: 54 };
    g.enemies = g.enemies.filter((e) => !e.raid);
    g.raid = null;
    for (let y = py - 5; y <= py - 1; y++) {
      w.set(px - 4, y, y >= py - 2 ? T.DOOR : T.METAL);
      w.set(px + 4, y, T.METAL);
    }
    for (let x = px - 4; x <= px + 4; x++) w.set(x, py - 5, T.METAL);
    for (let y = py - 4; y <= py - 1; y++) for (let x = px - 3; x <= px + 3; x++) {
      w.set(x, y, T.AIR);
      w.setWall(x, y, 3);
    }
    // Two-tile bed and table (wide.ts) with a chair pulled up to the table.
    w.set(px - 3, py - 1, T.BED);
    w.set(px - 2, py - 1, T.BED_FOOT);
    w.set(px + 1, py - 1, T.TABLE);
    w.set(px + 2, py - 1, T.TABLE_END);
    w.set(px, py - 1, T.CHAIR);
    w.set(px + 3, py - 1, T.POT_PLANT);
    w.set(px - 2, py - 4, T.LAMP);
    w.set(px + 2, py - 4, T.LAMP);
    w.set(px, py - 3, T.SCREEN);
    w.set(px - 1, py - 4, T.BANNER);
    g.body.x = px + 0.5;
    g.body.y = py;
    g.body.vx = g.body.vy = 0;
    const r = g.roomHere();
    return { valid: !!r && r.valid, comfort: r ? r.comfort : -1, cells: r ? r.cells.length : 0, hint: g.hintAutomation(false) };
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '35-room.png') });
  check('a furnished, walled room is a valid robot home', roomState.valid && roomState.comfort === 4 && /Room ready/.test(roomState.hint || ''), JSON.stringify(roomState));
  // Robot NPCs: the Trader moves into the finished home; E opens the TRADE tab; a trade swaps from the stash.
  const npcState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const n = g.npcs[0];
    if (n) {
      g.body.x = n.x + 0.8;
      g.body.y = n.y;
    }
    return { n: g.npcs.length, kind: n ? n.kind : null };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '35b-trader.png') });
  check('the Trader moves into a valid room', npcState.n === 1 && npcState.kind === 'trader', JSON.stringify(npcState));
  const nearHint = await page.evaluate(() => window.__terrabound.game.hintAutomation(false));
  check('walking up to the Trader shows its greeting', /Bolt the Trader/.test(nearHint || ''), String(nearHint));
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(250);
  const tradeUi = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    game.stash.rust = (game.stash.rust ?? 0) + 16;
    return { open: ui.shopOpen, tab: ui.shopTab, metal: game.stash.metal ?? 0, rust: game.stash.rust };
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '36-trade.png') });
  check('E next to the Trader opens the TRADE tab', tradeUi.open && tradeUi.tab === 'trade', JSON.stringify(tradeUi));
  const tradeBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'trade' && r.a.id === 'rust_metal'));
  if (tradeBtn) await page.mouse.click(tradeBtn.x + tradeBtn.w / 2, tradeBtn.y + tradeBtn.h / 2);
  await page.waitForTimeout(150);
  const tradeAfter = await page.evaluate(() => {
    const { game } = window.__terrabound;
    return { metal: game.stash.metal ?? 0, rust: game.stash.rust ?? 0 };
  });
  // The furnished room is comfort 4, so Bolt is happy and knocks one rust off (posted 8).
  const mood = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const t = g.tradeList().find((k) => k.id === 'rust_metal');
    return { mood: g.npcMood('trader'), rust: g.tradeNow(t).give.rust, posted: t.give.rust };
  });
  check('a happy Trader (comfort 4) trades rust for metal one cheaper than posted', !!tradeBtn && mood.mood === 'happy' && mood.posted === 8 && mood.rust === 7 && tradeAfter.rust === tradeUi.rust - 7 && tradeAfter.metal === tradeUi.metal + 1, JSON.stringify({ tradeBtn: !!tradeBtn, mood, tradeUi, tradeAfter }));
  // Comfort pays: the furnished room is comfort 4, so Bolt posts the cozy fish -> crystal rate.
  await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    game.stash.fish = (game.stash.fish ?? 0) + 2;
    ui.shopScroll = 4;
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, '36c-cozy-trade.png') });
  {
    // Happy robots float a heart now and then (only while you are not standing next to them).
    const saved = await page.evaluate(() => {
      const { ui, game } = window.__terrabound;
      ui.shopOpen = false;
      const p = { x: game.body.x, y: game.body.y };
      game.body.x -= 4;
      return p;
    });
    let hearts = 0;
    // A happy heart shows 1.4 s of every 4.5 s, so poll for two full periods (a 3 s poll can miss the 3.1 s gap).
    let why = '';
    for (let i = 0; i < 100 && hearts === 0; i++) {
      await page.waitForTimeout(100);
      hearts = await page.evaluate(() => window.__terrabound.renderer.heartsShown);
    }
    if (hearts === 0) why = await page.evaluate(() => { const g = window.__terrabound.game; return JSON.stringify(g.npcs.map((n) => ({ k: n.kind, pose: n.pose, react: n.react, mood: g.npcMood(n.kind), near: g.npcNear() === n }))); });
    await page.screenshot({ path: path.join(out, '36i-happy-heart.png') });
    check('a happy robot floats a heart when you step back', hearts > 0, JSON.stringify({ hearts, why }));
    // A robot whose delivery you can pay wears a gold "!", and talking to it opens QUESTS.
    const before = await page.evaluate(() => {
      const { game: g, renderer: r } = window.__terrabound;
      const had = { ...g.stash };
      for (const k of Object.keys(g.stash)) g.stash[k] = 0;
      return { had, done: g.questLog.trader ?? 0, marks: r.questMarks };
    });
    await page.waitForTimeout(150);
    const none = await page.evaluate(() => window.__terrabound.renderer.questMarks);
    await page.evaluate(() => {
      const { game: g } = window.__terrabound;
      for (const n of g.npcs) { n.pose = 'stand'; n.react = null; }
      // Enough for any of the Trader's three deliveries.
      Object.assign(g.stash, { iron_scrap: 40, copper_wire: 40, crystal: 40, metal: 40 });
    });
    await page.waitForFunction(() => window.__terrabound.renderer.questMarks > 0, null, { timeout: 3000 }).catch(() => {});
    await page.screenshot({ path: path.join(out, '36j-quest-mark.png') });
    const ready = await page.evaluate(() => ({ marks: window.__terrabound.renderer.questMarks, ready: window.__terrabound.game.questReady('trader') }));
    check('a robot whose delivery you can pay wears a gold "!" (and none without the goods)', none === 0 && ready.ready && ready.marks > 0, JSON.stringify({ before, none, ready }));
    await page.evaluate((had) => {
      const { stash } = window.__terrabound.game;
      for (const k of Object.keys(stash)) delete stash[k];
      Object.assign(stash, had);
    }, before.had);
    const garden = await page.evaluate(() => { const g = window.__terrabound.game; return { gardener: g.gardener(), wetIn: g.cropWatered(g.world.padX + 1, g.world.padY - 1), wetOut: g.cropWatered(g.world.padX + 60, g.world.padY - 1) }; });
    check('a happy robot gardens: crops in the base strip count as watered, outside do not', garden.gardener !== null && garden.wetIn && !garden.wetOut, JSON.stringify(garden));
    await page.evaluate((p) => {
      const { ui, game } = window.__terrabound;
      game.body.x = p.x;
      game.body.y = p.y;
      ui.shopOpen = true;
    }, saved);
    await page.waitForTimeout(150);
  }
  const cozyBtn = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    return { btn: !!ui.rects.find((r) => r.a.k === 'trade' && r.a.id === 'cozy_crystal'), comfort: game.npcComfort('trader') };
  });
  check('a comfort-4 home posts the Trader\'s cozy rate', cozyBtn.btn && cozyBtn.comfort >= 3, JSON.stringify(cozyBtn));
  await page.evaluate(() => {
    window.__terrabound.ui.shopScroll = 0;
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  // Patch the Medic moves into a second home upstairs (on the first room's roof) and sells medkits into the pack.
  const medicState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX;
    const py = w.padY;
    const T = { AIR: 0, METAL: 2, TABLE: 46, LAMP: 47, BED: 51, BED_FOOT: 52, TABLE_END: 53 };
    for (let y = py - 10; y <= py - 6; y++) {
      w.set(px - 4, y, T.METAL);
      w.set(px + 4, y, T.METAL);
    }
    for (let x = px - 4; x <= px + 4; x++) w.set(x, py - 10, T.METAL);
    for (let y = py - 9; y <= py - 6; y++) for (let x = px - 3; x <= px + 3; x++) {
      w.set(x, y, T.AIR);
      w.setWall(x, y, 3);
    }
    w.set(px - 3, py - 6, T.BED);
    w.set(px - 2, py - 6, T.BED_FOOT);
    w.set(px + 2, py - 6, T.TABLE);
    w.set(px + 3, py - 6, T.TABLE_END);
    w.set(px, py - 9, T.LAMP);
    g.body.x = px + 0.5;
    g.body.y = py - 5;
    g.body.vx = g.body.vy = 0;
    return { valid: g.rooms.filter((r) => r.valid).length };
  });
  await page.waitForTimeout(300);
  const medicNear = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const m = g.npcs.find((n) => n.kind === 'medic');
    if (m) {
      g.body.x = m.x + 0.8;
      g.body.y = m.y;
      g.body.vx = g.body.vy = 0;
    }
    g.stash.biomass = (g.stash.biomass ?? 0) + 8;
    g.stash.fish = (g.stash.fish ?? 0) + 2;
    return { medic: !!m, kinds: g.npcs.map((n) => n.kind) };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '35c-medic.png') });
  const medicHint = await page.evaluate(() => window.__terrabound.game.hintAutomation(false));
  check('Patch the Medic moves into a second home and greets you', medicState.valid >= 2 && medicNear.medic && /Patch the Medic/.test(medicHint || ''), JSON.stringify({ medicState, medicNear, medicHint }));
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(250);
  const medShop = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    return { open: ui.shopOpen, tab: ui.shopTab, scroll: ui.shopScroll };
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, '36b-medic-trade.png') });
  const medBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'trade' && r.a.id === 'med_fish'));
  const kits0 = await page.evaluate(() => window.__terrabound.game.carried.medkit ?? 0);
  if (medBtn) {
    await page.mouse.click(medBtn.x + medBtn.w / 2, medBtn.y + medBtn.h / 2);
    await page.waitForTimeout(150);
  }
  const kits1 = await page.evaluate(() => window.__terrabound.game.carried.medkit ?? 0);
  check('talking to the Medic opens TRADE at its rows; buying a medkit puts it in the pack', medShop.open && medShop.tab === 'trade' && medShop.scroll > 0 && !!medBtn && kits1 === kits0 + 1, JSON.stringify({ medShop, medBtn: !!medBtn, kits0, kits1 }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  // Rook the Gunsmith moves into a third home (right of the first room) and builds weapon mod chips.
  const gunState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX;
    const py = w.padY;
    const T = { AIR: 0, METAL: 2, TABLE: 46, LAMP: 47, BED: 51, CHAIR: 54 };
    const saved = [];
    const put = (x, y, t) => {
      saved.push([x, y, w.get(x, y)]);
      w.set(x, y, t);
    };
    for (let x = px + 4; x <= px + 8; x++) {
      put(x, py - 5, T.METAL);
      put(x, py, T.METAL);
    }
    for (let y = py - 4; y <= py - 1; y++) put(px + 8, y, T.METAL);
    for (let y = py - 4; y <= py - 1; y++) for (let x = px + 5; x <= px + 7; x++) put(x, y, T.AIR);
    put(px + 5, py - 1, T.BED);
    put(px + 7, py - 1, T.TABLE);
    put(px + 6, py - 4, T.LAMP);
    window.__gunSaved = saved;
    g.body.x = px + 6.5;
    g.body.y = py;
    g.body.vx = g.body.vy = 0;
    g.stash.copper_wire = (g.stash.copper_wire ?? 0) + 12;
    g.stash.crystal = (g.stash.crystal ?? 0) + 6;
    return { valid: g.rooms.filter((r) => r.valid).length };
  });
  await page.waitForTimeout(400);
  const gunNear = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const r = g.npcs.find((n) => n.kind === 'gunsmith');
    if (r) {
      g.body.x = r.x + 0.6;
      g.body.y = r.y;
      g.body.vx = g.body.vy = 0;
    }
    return { gunsmith: !!r, kinds: g.npcs.map((n) => n.kind), hint: g.hintAutomation(false) };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '35d-gunsmith.png') });
  const gunHint = await page.evaluate(() => window.__terrabound.game.hintAutomation(false));
  check('Rook the Gunsmith moves into a third home and offers weapon mods', gunState.valid >= 3 && gunNear.gunsmith && /Rook the Gunsmith/.test(gunHint || '') && /weapon mods/.test(gunHint || ''), JSON.stringify({ gunState, gunNear, gunHint }));
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '36d-gunsmith-mods.png') });
  const gunShop = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const b = ui.rects.find((r) => r.a.k === 'modbuy' && r.a.id === 'overcharge');
    return { open: ui.shopOpen, tab: ui.shopTab, scroll: ui.shopScroll, btn: b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null };
  });
  const dmg0 = await page.evaluate(() => window.__terrabound.game.gear.rangedDmg);
  if (gunShop.btn) {
    await page.mouse.click(gunShop.btn.x, gunShop.btn.y);
    await page.waitForTimeout(200);
  }
  const gunAfter = await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    return { fitted: game.fittedMod('ranged'), dmg: game.gear.rangedDmg, fitBtn: !!ui.rects.find((r) => r.a.k === 'modfit' && r.a.id === 'overcharge') };
  });
  await page.screenshot({ path: path.join(out, '36e-mod-fitted.png') });
  check('talking to the Gunsmith opens its chips; BUILD fits an overcharge chip and the pistol hits harder', gunShop.open && gunShop.tab === 'trade' && gunShop.scroll > 0 && !!gunShop.btn && gunAfter.fitted === 'overcharge' && gunAfter.dmg > dmg0 && gunAfter.fitBtn, JSON.stringify({ gunShop, dmg0, gunAfter }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, '36f-hotbar-chip.png') });
  // Nova the Scientist moves into a fourth home (right of the Gunsmith's, only fits the wide strip) and studies perks.
  const sciState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX;
    const py = w.padY;
    const T = { AIR: 0, METAL: 2, TABLE: 46, LAMP: 47, BED: 51 };
    const saved = [];
    const put = (x, y, t) => {
      saved.push([x, y, w.get(x, y)]);
      w.set(x, y, t);
    };
    for (let x = px + 8; x <= px + 12; x++) {
      put(x, py - 5, T.METAL);
      put(x, py, T.METAL);
    }
    for (let y = py - 4; y <= py - 1; y++) put(px + 12, y, T.METAL);
    for (let y = py - 4; y <= py - 1; y++) for (let x = px + 9; x <= px + 11; x++) put(x, y, T.AIR);
    put(px + 9, py - 1, T.BED);
    put(px + 11, py - 1, T.TABLE);
    put(px + 10, py - 4, T.LAMP);
    window.__sciSaved = saved;
    g.stash.metal = (g.stash.metal ?? 0) + 8;
    g.stash.crystal = (g.stash.crystal ?? 0) + 4;
    return { valid: g.rooms.filter((r) => r.valid).length };
  });
  await page.waitForTimeout(400);
  const sciNear = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const r = g.npcs.find((n) => n.kind === 'scientist');
    if (r) {
      g.body.x = r.x + 0.6;
      g.body.y = r.y;
      g.body.vx = g.body.vy = 0;
    }
    return { scientist: !!r, kinds: g.npcs.map((n) => n.kind) };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '35e-scientist.png') });
  const sciHint = await page.evaluate(() => window.__terrabound.game.hintAutomation(false));
  const speech = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    return { r: ui.speechRect, bar: ui.barBox, h: innerHeight, w: innerWidth };
  });
  check('a robot speaks from a plate that names it and stays on screen', !!speech.r && /Nova/.test(speech.r.who) && speech.r.rows >= 3 && speech.r.x >= 0 && speech.r.x + speech.r.w <= speech.w && speech.r.y + speech.r.h <= speech.h && !!speech.bar && speech.r.y + speech.r.h <= speech.bar.y, JSON.stringify(speech));
  check('Nova the Scientist moves into a fourth home and offers research', sciState.valid >= 4 && sciNear.scientist && /Nova the Scientist/.test(sciHint || '') && /research/.test(sciHint || ''), JSON.stringify({ sciState, sciNear, sciHint }));
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '36g-research.png') });
  const sciShop = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const b = ui.rects.find((r) => r.a.k === 'research' && r.a.id === 'cell_density');
    return { open: ui.shopOpen, tab: ui.shopTab, scroll: ui.shopScroll, btn: b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null };
  });
  const bat0 = await page.evaluate(() => window.__terrabound.game.derived.maxBattery);
  if (sciShop.btn) {
    await holdClick(page, sciShop.btn.x, sciShop.btn.y);
    await page.waitForTimeout(200);
  }
  const sciAfter = await page.evaluate(() => {
    const { game } = window.__terrabound;
    return { done: game.hasResearch('cell_density'), bat: game.derived.maxBattery };
  });
  await page.screenshot({ path: path.join(out, '36h-researched.png') });
  check('talking to the Scientist opens its research; STUDY adds battery for good', sciShop.open && sciShop.tab === 'trade' && sciShop.scroll > 0 && !!sciShop.btn && sciAfter.done && sciAfter.bat === bat0 + 40, JSON.stringify({ sciShop, bat0, sciAfter }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (const [x, y, t] of window.__sciSaved.reverse()) g.world.set(x, y, t);
    g.save.research = [];
  });
  // Clean up: take the chip out and restore every tile the Gunsmith's room changed (later checks use the pad's right end).
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.fitMod('overcharge');
    for (const [x, y, t] of window.__gunSaved.reverse()) g.world.set(x, y, t);
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(200);
  // Quick heal: low HP shows a pulsing heal button by the bars; H eats a medkit, so does clicking the button.
  // (Medkits are kit items: a hauler drone from an earlier check would bank loose fish.)
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried.medkit = 2;
    g.hp = 20;
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(out, '37-quick-heal.png') });
  const healBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'heal'));
  await page.keyboard.down('KeyH');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyH');
  await page.waitForTimeout(150);
  const heal1 = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const r = { hp: Math.round(g.hp), kits: g.carried.medkit ?? 0 };
    g.hp = 20;
    return r;
  });
  await page.waitForTimeout(100);
  const healBtn2 = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'heal'));
  if (healBtn2) await page.mouse.click(healBtn2.x + healBtn2.w / 2, healBtn2.y + healBtn2.h / 2);
  await page.waitForTimeout(150);
  const heal2 = await page.evaluate(() => {
    const g = window.__terrabound.game;
    return { hp: Math.round(g.hp), kits: g.carried.medkit ?? 0 };
  });
  check('quick heal: H eats a medkit at low HP, and so does the HUD button', !!healBtn && heal1.kits === 1 && heal1.hp >= 75 && heal2.kits === 0 && heal2.hp >= 75, JSON.stringify({ healBtn: !!healBtn, heal1, heal2 }));
  // Hurt feedback: a hit flashes the screen edge red, shows a damage number and recoils the suit.
  const hurtFx = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    g.hp = g.derived.maxHp;
    const before = t.renderer.lastHurtAlpha;
    g.hurt(30);
    await new Promise((r) => setTimeout(r, 70));
    return { before, after: t.renderer.lastHurtAlpha };
  });
  await page.screenshot({ path: path.join(out, '37b-hurt.png') });
  check('a hit flashes a red screen-edge vignette that then fades', hurtFx.before < 0.05 && hurtFx.after > 0.2, JSON.stringify(hurtFx));
  await page.waitForTimeout(600);
  const hurtGone = await page.evaluate(() => window.__terrabound.renderer.lastHurtAlpha);
  check('the hurt vignette is gone after half a second at full HP', hurtGone < 0.02, JSON.stringify({ hurtGone }));
  // Farming: a small field outside the base (every crop stage, a sprinkler); right click plants a seed, the drill harvests.
  const farm = await page.evaluate(() => {
    const { game: g } = window.__terrabound;
    const T = { AIR: 0, RUST: 1, SPRINKLER: 66 };
    const x0 = g.world.padX + 22;
    const y = g.world.padY;
    window.__farmSaved = [];
    for (let x = x0 - 2; x <= x0 + 16; x++) {
      for (let yy = y - 10; yy < y; yy++) {
        window.__farmSaved.push([x, yy, g.world.get(x, yy)]);
        g.world.set(x, yy, T.AIR);
      }
      window.__farmSaved.push([x, y, g.world.get(x, y)]);
      g.world.set(x, y, T.RUST);
    }
    const crops = [57, 58, 59, 60, 61, 62, 63, 64, 65];
    crops.forEach((t, i) => g.world.set(x0 + 4 + i, y - 1, t));
    g.world.set(x0 + 13, y - 1, T.SPRINKLER);
    g.body.x = x0 + 2.5;
    g.body.y = y;
    g.body.vx = g.body.vy = 0;
    g.carried.corn_seed = 1;
    g.selected = 'corn_seed';
    return { x0, y };
  });
  await page.waitForTimeout(500);
  const farmPos = await page.evaluate(({ x0, y }) => {
    const r = window.__terrabound.renderer;
    const ts = 16 * r.scale;
    const at = (tx, ty) => ({ sx: r.w / 2 + (tx + 0.5 - r.camX) * ts, sy: r.h / 2 + (ty + 0.5 - r.camY) * ts });
    return { plant: at(x0 + 1, y - 1), ripe: at(x0 + 6, y - 1) };
  }, farm);
  await page.mouse.move(farmPos.plant.sx, farmPos.plant.sy);
  await page.mouse.down({ button: 'right' });
  await page.waitForTimeout(150);
  await page.mouse.up({ button: 'right' });
  await page.waitForTimeout(200);
  const planted = await page.evaluate(({ x0, y }) => {
    const g = window.__terrabound.game;
    return { tile: g.world.get(x0 + 1, y - 1), timers: g.world.crops.size, seeds: g.carried.corn_seed ?? 0 };
  }, farm);
  await page.screenshot({ path: path.join(out, '41-farm.png') });
  {
    // Crops sway in the wind and the sprinkler sprays: the crop row is drawn per frame and moves.
    const clipBox = await page.evaluate(({ x0, y }) => {
      const r = window.__terrabound.renderer;
      const ts = 16 * r.scale;
      return { x: Math.max(0, r.w / 2 + (x0 + 3 - r.camX) * ts), y: Math.max(0, r.h / 2 + (y - 3 - r.camY) * ts), width: ts * 13, height: ts * 3 };
    }, farm);
    const a = await page.screenshot({ clip: clipBox });
    await page.waitForTimeout(450);
    const b = await page.screenshot({ path: path.join(out, '41d-farm-sway.png'), clip: clipBox });
    const shown = await page.evaluate(() => window.__terrabound.renderer.farmShown);
    check('crops sway and the sprinkler sprays (farm row drawn per frame and moves)', shown >= 10 && !a.equals(b), JSON.stringify({ shown, same: a.equals(b) }));
  }
  check('right click plants a glowcorn seed on soil (sprout with a growth timer)', planted.tile === 57 && planted.timers >= 1 && planted.seeds === 0, JSON.stringify(planted));
  await page.evaluate(() => { window.__terrabound.game.tool = 'drill'; });
  await page.mouse.move(farmPos.ripe.sx, farmPos.ripe.sy);
  await page.mouse.down();
  await page.waitForTimeout(450);
  await page.mouse.up();
  await page.waitForTimeout(150);
  const reaped = await page.evaluate(({ x0, y }) => {
    const g = window.__terrabound.game;
    return { tile: g.world.get(x0 + 6, y - 1), corn: g.carried.glowcorn ?? 0, seeds: g.carried.corn_seed ?? 0 };
  }, farm);
  {
    // Harvested produce arcs into the hotbar/bag as icons (pickup flyers) and the slot pulses.
    // Read the flyers before the screenshot: under CPU load a screenshot can outlast the flight.
    const fly = await page.evaluate(() => {
      const f = window.__terrabound.ui.flyers;
      return { spawned: f.spawned, inFlight: f.list.length, pulses: f.pulse.size };
    });
    await page.screenshot({ path: path.join(out, '41b-harvest.png') });
    await page.waitForTimeout(700);
    const after = await page.evaluate(() => window.__terrabound.ui.flyers.list.length);
    await page.evaluate(() => {
      const t = window.__terrabound;
      const c = document.getElementById('game');
      for (let i = 0; i < 4; i++) t.ui.flyPickup('glowcorn', c.clientWidth * 0.3 + i * 30, c.clientHeight * 0.35);
      t.ui.flyPickup('rust', c.clientWidth * 0.7, c.clientHeight * 0.3);
    });
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(out, '41e-pickup-fly.png') });
    check('harvest launches pickup icons that fly into the bar and land', fly.spawned >= 1 && fly.inFlight + fly.pulses >= 1 && after === 0, JSON.stringify({ ...fly, after }));
  }
  check('drilling ripe glowcorn harvests 2+ corn and a seed into the pack', reaped.tile === 0 && reaped.corn >= 2 && reaped.seeds >= 1, JSON.stringify(reaped));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (const [x, y, t] of window.__farmSaved.reverse()) g.world.set(x, y, t);
    delete g.carried.glowcorn;
    delete g.carried.corn_seed;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(300);

  // Soil strata: cut an open pit beside the base so the cross-section (bands, seams, buried bones) is on screen.
  const pit = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x0 = w.padX + 24;
    const saved = [];
    let top = w.h;
    for (let x = x0; x < x0 + 5; x++) top = Math.min(top, w.surface[x]);
    for (let x = x0; x < x0 + 5; x++) for (let y = top - 3; y < top + 14; y++) { saved.push([x, y, w.get(x, y)]); w.set(x, y, 0); }
    for (let x = x0; x < x0 + 5; x++) { saved.push([x, top + 14, w.get(x, top + 14)]); w.set(x, top + 14, 1); }
    window.__pitSaved = saved;
    g.time = 30;
    g.body.x = x0 + 2.5;
    g.body.y = top + 13.9;
    g.body.vx = g.body.vy = 0;
    return { x0, top };
  });
  await page.waitForTimeout(700);
  const inPit = await page.evaluate(({ top }) => window.__terrabound.game.body.y > top + 10, pit);
  await page.screenshot({ path: path.join(out, '43-strata.png') });
  check('soil strata pit renders with the player at its floor', inPit, JSON.stringify(pit));
  // Topsoil cross-section: shallow warm-soil tiles carry fine root threads (baked into chunks).
  const roots = await page.evaluate(() => {
    const { game, renderer, fx } = window.__terrabound;
    renderer.chunks.clear();
    renderer.lastRootCount = 0;
    renderer.draw(game, fx, null, performance.now() / 1000);
    return renderer.lastRootCount;
  });
  check('shallow topsoil grows fine root threads', roots > 0, JSON.stringify({ roots }));
  // The pit walls are below the surface line, so they get rims; zoomed crop for the art review.
  const rimPit = await page.evaluate(() => window.__terrabound.renderer.lastRimCount);
  check('dug pit walls get a rim light (surface sky does not)', rimPit > 6, JSON.stringify({ rimPit }));
  await page.screenshot({ path: path.join(out, '50-rim-light.png'), clip: { x: 440, y: 160, width: 400, height: 400 } });
  // Back-wall AO: in a cached chunk, a walled air cell under a solid ceiling is darker along its top
  // row than the same wall texture without shade (the wall atlas), and unshaded in its middle.
  const ao = await page.evaluate(() => {
    const { game, renderer } = window.__terrabound;
    const w = game.world;
    const solid = (x, y) => w.isSolid(x, y) && w.get(x, y) !== 55;
    for (let y = w.surface[w.padX] + 6; y < w.h - 2; y++) {
      for (let x = 2; x < w.w - 2; x++) {
        if (w.get(x, y) !== 0 || w.wall(x, y) === 0 || !solid(x, y - 1)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y + 1) || solid(x - 1, y + 1) || solid(x + 1, y + 1)) continue;
        const cx = Math.floor(x / 32), cy = Math.floor(y / 32);
        const ch = renderer.chunk(w, cx, cy);
        const lum = (ctx, px, py) => { const d = ctx.getImageData(px, py, 1, 1).data; return d[0] + d[1] + d[2]; };
        const cctx = ch.getContext('2d');
        const lx = (x - cx * 32) * 16, ly = (y - cy * 32) * 16;
        const wl = w.wall(x, y);
        // Same variant pick as drawBack: compare against every variant's pixel and take the match on an unshaded row.
        const actx = renderer.wallAtlas.getContext('2d');
        let best = -1;
        for (let v = 0; v < 4; v++) if (lum(actx, v * 16 + 8, wl * 16 + 8) === lum(cctx, lx + 8, ly + 8)) best = v;
        if (best < 0) continue;
        let top = 0, ref = 0;
        for (let i = 2; i < 14; i++) { top += lum(cctx, lx + i, ly); ref += lum(actx, best * 16 + i, wl * 16); }
        return { x, y, top, ref, mid: lum(cctx, lx + 8, ly + 8) };
      }
    }
    return null;
  });
  check('walled cave air under a ceiling gets a baked contact shadow (AO)', !!ao && ao.top < ao.ref * 0.85, JSON.stringify(ao));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    for (const [x, y, t] of window.__pitSaved.reverse()) g.world.set(x, y, t);
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(300);
  // Cooking: a pot in the base unlocks meals in FABRICATE; eating one shows a buff chip under the bars.
  const cook = await page.evaluate(() => {
    const t = window.__terrabound;
    const g = t.game;
    const px = g.world.padX + 5;
    const py = g.world.padY - 1;
    window.__potSaved = [px, py, g.world.get(px, py)];
    const before = g.hasPot();
    g.world.set(px, py, 67);
    g.stash.glowcorn = 2;
    g.stash.fish = (g.stash.fish ?? 0) + 1;
    t.act({ k: 'craft', id: 'chowder' });
    const made = g.carried.chowder ?? 0;
    const ate = g.useItem('chowder');
    return { before, after: g.hasPot(), made, ate, buff: Math.round(g.buffs.charged ?? 0) };
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(out, '41c-meal-buff.png') });
  check('a cooking pot unlocks corn chowder; eating it starts the Charged buff', !cook.before && cook.after && cook.made === 1 && cook.ate && cook.buff >= 170, JSON.stringify(cook));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const [x, y, t] = window.__potSaved;
    g.world.set(x, y, t);
    g.buffs = {};
  });
  // Windows and a lift: glass panes in the tower's side walls (a view adds comfort), a lift shaft up the outside.
  const winState = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX;
    const py = w.padY;
    const T = { METAL: 2, WINDOW: 55, LIFT: 56 };
    const raids = g.raidsOn;
    g.setRaids(false);
    for (const y of [py - 3, py - 4, py - 8, py - 9]) {
      w.set(px + 4, y, T.WINDOW);
      if (y < py - 5) w.set(px - 4, y, T.WINDOW);
    }
    for (let y = py - 11; y <= py - 1; y++) {
      w.set(px + 5, y, T.LIFT);
      w.set(px + 6, y, T.METAL);
    }
    g.body.x = px + 0.5;
    g.body.y = py;
    g.body.vx = g.body.vy = 0;
    const r = g.roomHere();
    return { raids, view: !!r && r.view, comfort: r ? r.comfort : -1, valid: !!r && r.valid };
  }).catch((e) => ({ err: String(e) }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '38-windows.png') });
  check('a window in a room wall gives it a view and keeps it a valid home', winState.view === true && winState.valid && winState.comfort === 4, JSON.stringify(winState));
  // Build set: panel, hazard, brick, grate and the two neon blocks as a wall strip above the pad.
  const buildSet = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const px = w.padX - 12;
    const py = w.padY - 2;
    const ids = [71, 72, 73, 74, 75, 76, 82];
    ids.forEach((id, i) => { for (let r = 0; r < 2; r++) w.set(px + i * 2, py - r, id); w.set(px + i * 2 + 1, py, id); });
    [3, 4, 5, 6].forEach((wl, i) => { for (let x = 0; x < 3; x++) for (let r = 0; r < 3; r++) w.setWall(px + i * 3 + x, py - 4 - r, wl); });
    g.body.x = px + 6;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
    return ids.map((id, i) => w.get(px + i * 2, py) === id).concat([4, 5, 6].map((wl, i) => w.wall(px + (i + 1) * 3, py - 4) === wl));
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '38c-build-set.png') });
  check('the six build blocks place into the world and render without errors', buildSet.every(Boolean) && errors.length === 0, JSON.stringify({ buildSet, errors }));
  // Wildlife: a scrap hare beside the player renders, flees, never hurts and drops meat when hit.
  const hare = await page.evaluate(async () => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.body.x = w.padX - 14;
    g.body.y = w.padY;
    g.body.vx = g.body.vy = 0;
    const hp0 = g.hp;
    let e = null;
    for (let i = 0; i < 40 && !e; i++) e = g.trySpawnWild();
    if (!e) return { spawned: false, time: g.time, depth: g.depth, raid: !!g.raid, boss: !!g.boss, weather: g.weather, hares: g.enemies.length };
    e.x = g.body.x + 3;
    e.y = w.padY;
    await new Promise((r) => setTimeout(r, 600));
    const fled = e.x > g.body.x + 3.5;
    const unhurt = g.hp >= hp0;
    e.hp = 0;
    return { spawned: true, fled, unhurt };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '38d-hare.png') });
  check('a scrap hare spawns by day, runs from the player and does no damage', hare.spawned && hare.fled && hare.unhurt, JSON.stringify(hare));
  // Hut kit: one item stamps a furnished home on levelled ground.
  const hut = await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    const x = w.padX + 20;
    let y = 0;
    while (!w.isSolid(x, y)) y++;
    for (let dx = -4; dx <= 4; dx++) { for (let yy = y - 8; yy < y; yy++) w.set(x + dx, yy, 0); w.set(x + dx, y, 1); }
    g.carried.hut_kit = 1;
    g.body.x = x - 6;
    g.body.y = y - 0.01;
    g.body.vx = g.body.vy = 0;
    const ok = g.placeHut(x, y - 1);
    return { ok, left: g.carried.hut_kit ?? 0, door: w.get(x + 3, y - 1), bed: w.get(x + 1, y - 1) };
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '38e-hut.png') });
  check('a hut kit stamps a furnished hut (door, bed) and is used up', hut.ok && hut.left === 0 && hut.door === 11 && hut.bed === 51, JSON.stringify(hut));
  const liftY0 = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.body.x = g.world.padX + 5.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
    return g.body.y;
  });
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyW');
  const liftY1 = await page.evaluate(() => window.__terrabound.game.body.y);
  await page.screenshot({ path: path.join(out, '38b-lift.png') });
  check('holding jump in a lift shaft rides up fast', liftY0 - liftY1 > 4, JSON.stringify({ liftY0, liftY1 }));
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.time = 400;
    g.body.x = g.world.padX + 8.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, '38c-windows-night.png') });
  // Robots go to bed at night (head on the pillow, z's) and sit on the chair by day.
  await page.waitForFunction(() => {
    const g = window.__terrabound.game;
    return g.npcs.length >= 2 && g.npcs.every((n) => n.pose === 'sleep');
  }, null, { timeout: 8000 }).catch(() => {});
  const asleep = await page.evaluate(() => window.__terrabound.game.npcs.map((n) => `${n.kind}:${n.pose}`));
  await page.screenshot({ path: path.join(out, '39-robots-asleep.png') });
  check('robots sleep in their beds at night', asleep.length >= 2 && asleep.every((a) => a.endsWith(':sleep')), JSON.stringify(asleep));
  const sat = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.time = 30;
    g.body.x = g.world.padX + 0.5;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
    const n = g.npcs.find((k) => k.kind === 'trader');
    const chair = g.world.padX;
    if (!n || g.world.get(chair, g.world.padY - 1) !== 54) return { ok: false };
    g.body.x = g.world.padX + 8.5;
    n.pose = 'stand';
    n.x = chair + 0.6;
    n.to = chair + 0.5;
    n.wait = 0;
    return { ok: true };
  });
  await page.waitForFunction(() => window.__terrabound.game.npcs.find((k) => k.kind === 'trader')?.pose === 'sit', null, { timeout: 2000 }).catch(() => {});
  const sitPose = await page.evaluate(() => window.__terrabound.game.npcs.find((k) => k.kind === 'trader')?.pose ?? null);
  await page.screenshot({ path: path.join(out, '39b-robot-sits.png') });
  check('by day the Trader sits on the chair', sat.ok && sitPose === 'sit', JSON.stringify({ sat, sitPose }));
  const waved = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried.rust = (g.carried.rust ?? 0) + 3;
    g.bank();
    return g.npcs.map((n) => n.react ?? null);
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(out, '39c-robots-wave.png') });
  check('robots wave when you bring loot home', waved.length >= 2 && waved.every((r) => r === 'wave'), JSON.stringify(waved));
  // Dex the merchant drone parks over the pad by day; E beside it opens TRADE at today's stock.
  const merch = await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.time = 60;
    const p = g.merchantPos();
    g.body.x = p.x;
    g.body.y = g.world.padY;
    g.body.vx = g.body.vy = 0;
    // Enough goods for every offer, so each row's TRADE button is live.
    for (const t of g.tradeList().filter((k) => k.npc === 'merchant')) for (const [k, n] of Object.entries(t.give)) g.stash[k] = (g.stash[k] ?? 0) + n;
    return { here: g.merchantHere() };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '40-merchant.png') });
  await page.keyboard.down('KeyE');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(250);
  const merchShop = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const ids = game.tradeList().filter((t) => t.npc === 'merchant').map((t) => t.id);
    return { open: ui.shopOpen, tab: ui.shopTab, near: game.merchantNear(), btns: ids.filter((id) => ui.rects.some((r) => r.a.k === 'trade' && r.a.id === id)).length };
  });
  await page.screenshot({ path: path.join(out, '40b-merchant-trade.png') });
  check('the merchant drone parks on the pad by day and E opens its stock', merch.here && merchShop.open && merchShop.tab === 'trade' && merchShop.btns === 3, JSON.stringify({ merch, merchShop }));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await page.evaluate((raids) => {
    const g = window.__terrabound.game;
    g.time = 30;
    g.setRaids(raids);
    const w = g.world;
    for (let y = w.padY - 11; y <= w.padY - 1; y++) for (const x of [w.padX + 5, w.padX + 6]) w.set(x, y, 0);
  }, winState.raids ?? true);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    for (let y = w.padY - 10; y <= w.padY - 1; y++) for (let x = w.padX - 4; x <= w.padX + 4; x++) {
      w.set(x, y, 0);
      w.setWall(x, y, 0);
    }
  });

  // Share card: SHARE on the map downloads a PNG in a headless browser (no Web Share there).
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(200);
  const shareBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'share'));
  const dl = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
  if (shareBtn) await page.mouse.click(shareBtn.x + shareBtn.w / 2, shareBtn.y + shareBtn.h / 2);
  const file = await dl;
  if (file) await file.saveAs(path.join(out, '32-share-card.png'));
  const shareState = await page.evaluate(() => ({ map: window.__terrabound.ui.mapOpen, toasts: window.__terrabound.ui.toasts.map((t) => t.text) }));
  check('SHARE creates a share card image', !!file && /terrabound-.*\.png/.test(file.suggestedFilename()), file ? file.suggestedFilename() : `no download ${JSON.stringify({ shareBtn, shareState })}`);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(100);

  // Map: zoom with the wheel and the +/- buttons.
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(200);
  const z0 = await page.evaluate(() => window.__terrabound.ui.mapView.zoom);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, -100);
  await page.waitForTimeout(150);
  const z1 = await page.evaluate(() => window.__terrabound.ui.mapView.zoom);
  await page.screenshot({ path: path.join(out, '24-map-zoom.png') });
  const minus = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'mapzoom' && r.a.d === -1));
  if (minus) await page.mouse.click(minus.x + minus.w / 2, minus.y + minus.h / 2);
  await page.mouse.click(minus.x + minus.w / 2, minus.y + minus.h / 2);
  const z2 = await page.evaluate(() => window.__terrabound.ui.mapView.zoom);
  check('the map zooms in with the wheel and out with the - button', z1 === z0 + 1 && z2 === z0 - 1, JSON.stringify({ z0, z1, z2 }));
  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(500, 360, { steps: 4 });
  await page.mouse.up();
  check('dragging pans the map', await page.evaluate(() => window.__terrabound.ui.mapView.panX !== 0));
  await page.screenshot({ path: path.join(out, '25-map-far.png') });
  await page.keyboard.press('KeyM');
  await page.screenshot({ path: path.join(out, '12-chest-loot.png') });

  // Map: M opens it (pauses the dive), M closes it. Then beam home from the surface with R.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    // A dry, open surface column (ponds and structures dot the surface now).
    let x = g.world.padX + 90;
    while (!(g.world.isSolid(x, g.world.surface[x]) && g.world.get(x, g.world.surface[x] - 1) === 0 && g.world.get(x, g.world.surface[x] - 2) === 0)) x++;
    g.enemies = [];
    g.fallers = [];
    g.body.x = x + 0.5;
    g.body.y = g.world.surface[x] - 0.01;
    g.body.vx = g.body.vy = 0;
  });
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(300);
  const mapState = await page.evaluate(() => ({ open: window.__terrabound.ui.mapOpen, t: window.__terrabound.game.time }));
  await page.waitForTimeout(300);
  const paused = (await page.evaluate(() => window.__terrabound.game.time)) === mapState.t;
  // The world under an open map stays quiet: no block tooltip floating over the chart.
  await page.mouse.move(640, 470);
  await page.waitForTimeout(900);
  const mapTip = await page.evaluate(() => window.__terrabound.ui.worldTip?.title ?? null);
  await page.screenshot({ path: path.join(out, '13-map.png') });
  check('no block tooltip shows through the open map', mapTip === null, JSON.stringify(mapTip));
  check('M opens the map and pauses the dive', mapState.open && paused, JSON.stringify(mapState));
  await page.keyboard.press('KeyM');
  check('M closes the map', !(await page.evaluate(() => window.__terrabound.ui.mapOpen)));
  await page.waitForTimeout(200);
  check('beam home is offered on the surface', await page.evaluate(() => window.__terrabound.game.canRecall()));
  // A trip worth banking: loot in the pack and a few tallies since the last bank.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.carried = { ...g.carried, iron_scrap: 14, crystal: 3 };
    g.tripDeep = Math.max(g.tripDeep, 48);
    g.dive.mined += 37;
    g.dive.kills += 2;
  });
  await page.keyboard.press('KeyR');
  // Charging column: a teal beam gathers over the player while recall runs (sample beside the head).
  const beamCyan = () => {
    const { game, renderer } = window.__terrabound;
    const c = document.querySelector('canvas');
    const s = renderer.scale;
    const p = renderer.worldToScreen(game.body.x, game.body.y);
    const d = c.getContext('2d').getImageData(Math.round(p.x - 3 * s), Math.round(p.y - 120 * s), Math.round(6 * s), Math.round(80 * s)).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 200 && d[i + 1] > 200) n++;
    return n;
  };
  const beamIdle = await page.evaluate(beamCyan);
  await page.waitForFunction(() => window.__terrabound.game.recallT > 1.6, null, { polling: 'raf', timeout: 4000 }).catch(() => {});
  const beamCharge = await page.evaluate(() => ({ alpha: window.__terrabound.renderer.lastBeam, t: window.__terrabound.game.recallT }));
  const beamChargePx = await page.evaluate(beamCyan);
  await page.screenshot({ path: path.join(out, '13b-beam-charge.png') });
  check('beaming home draws a teal column of light over the player as it charges', beamCharge.alpha > 0.4 && beamChargePx > beamIdle + 40, JSON.stringify({ ...beamCharge, beamIdle, beamChargePx }));
  const arrived0 = await page.evaluate(() => window.__terrabound.renderer.beamsArrived);
  await page.waitForFunction(() => window.__terrabound.game.isAtBase(), null, { timeout: 5000 }).catch(() => {});
  const beamArrive = await page.evaluate((a0) => ({ arrived: window.__terrabound.renderer.beamsArrived - a0, alpha: window.__terrabound.renderer.lastBeam }), arrived0);
  const beamArrivePx = await page.evaluate(beamCyan);
  await page.screenshot({ path: path.join(out, '13c-beam-arrive.png') });
  check('arriving at the pad slams a beam pillar onto the landing ring', beamArrive.arrived === 1 && beamArrive.alpha > 0.2 && beamArrivePx > 40, JSON.stringify({ ...beamArrive, beamArrivePx }));
  check('R beams the player home from the surface', await page.evaluate(() => window.__terrabound.game.isAtBase()));
  await page.waitForTimeout(900);
  check('the arrival pillar fades out', (await page.evaluate(() => window.__terrabound.renderer.lastBeam)) === 0);
  // Trip banked card: banking on arrival shows a light card above the bar with the trip's highlights.
  const tripCard = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const r = ui.bankCardRect;
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    return r ? { y: Math.round(r.y), h: Math.round(r.h), chips: r.chips, alpha: r.alpha, banked: ui.bankCard.trip.banked, onToast: ui.toastRects.some((t) => hit(r, t)), bottom: r.y + r.h, vh: innerHeight } : null;
  });
  await page.screenshot({ path: path.join(out, '13d-trip-banked.png') });
  check('banking at the pad shows a trip card with the loot count and highlights above the bar', !!tripCard && tripCard.banked >= 17 && tripCard.alpha > 0.9 && tripCard.chips.includes('48 m deep') && tripCard.chips.some((c) => c.endsWith('mined')) && !tripCard.onToast && tripCard.bottom < tripCard.vh * 0.9, JSON.stringify(tripCard));
  // Walking off on a new trip: a card still up fades out once the player is 20+ tiles from the pad.
  const tripLeave = await page.evaluate(async () => {
    const { ui, game } = window.__terrabound;
    const trip = ui.bankCard.trip;
    ui.bankCard.age = 0.5;
    const bx = game.body.x;
    game.body.x = bx + 30;
    await new Promise((res) => setTimeout(res, 800));
    const gone = ui.bankCardRect === null;
    game.body.x = bx;
    ui.bankCard = { trip, age: 0.5 };
    return { gone };
  });
  check('the trip card fades out once the player walks off on a new trip', tripLeave.gone, JSON.stringify(tripLeave));
  await page.evaluate(() => { window.__terrabound.ui.bankCard.age = 99; });
  await page.waitForTimeout(150);
  check('the trip card goes away when its time is up', await page.evaluate(() => window.__terrabound.ui.bankCardRect === null && window.__terrabound.ui.bankCard === null));
  check('codex records discoveries', (await page.evaluate(() => window.__terrabound.game.codex.length)) >= 2);

  // Day/night: the sky darkens at night and the moon is out.
  const skyAt = async (t) => {
    await page.evaluate((tt) => {
      const g = window.__terrabound.game;
      g.time = tt;
      const x = g.world.padX + 50;
      g.enemies = [];
      g.body.x = x + 0.5;
      g.body.y = g.world.surface[x] - 0.01;
    }, t);
    await page.waitForTimeout(400);
    return page.evaluate(() => {
      // Sample right of centre: the top-left corner holds the HUD and the toast column.
      const c = document.getElementById('game');
      const d = c.getContext('2d').getImageData(Math.round(c.width * 0.62), 140, 1, 1).data;
      return d[0] + d[1] + d[2];
    });
  };
  const daySky = await skyAt(30);
  const nightSky = await skyAt(400);
  await page.screenshot({ path: path.join(out, '15-night.png') });
  check('the sky is darker at night', nightSky < daySky * 0.7, JSON.stringify({ daySky, nightSky }));
  await skyAt(30);

  // Base machines: a solar cell powers a smelter that turns stash rust into metal; screenshot the glowing base.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    g.time = 30;
    w.set(w.padX + 2, w.padY - 1, 27);
    w.set(w.padX + 3, w.padY - 1, 28);
    w.set(w.padX + 4, w.padY - 1, 27);
    w.set(w.padX + 5, w.padY - 1, 29);
    w.set(w.padX + 6, w.padY - 1, 30);
    g.stash.iron_scrap = 0;
    g.stash.rust = 8;
    g.stash.metal = 0;
    g.enemies = [];
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY - 0.01;
  });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, '18-machines.png') });
  const mach = await page.evaluate(() => {
    const g = window.__terrabound.game;
    return { working: g.power.working, solars: g.power.solars, rust: g.stash.rust, batteries: g.power.batteries, miners: g.power.miners };
  });
  check('smelter works from solar power and eats stash rust', mach.working && mach.solars === 2 && mach.batteries === 1 && mach.miners === 1 && mach.rust <= 8, JSON.stringify(mach));
  await page.evaluate(() => {
    const w = window.__terrabound.game.world;
    for (const dx of [2, 3, 4, 5, 6]) w.set(w.padX + dx, w.padY - 1, 0);
  });

  // Chunk cache: a tile changed in the sim must change on screen next frame.
  const cacheOk = await page.evaluate(async () => {
    const t = window.__terrabound;
    const g = t.game;
    const w = g.world;
    const x = w.padX + 40;
    const y = w.surface[x] + 3;
    g.body.x = x + 0.5;
    g.body.y = w.surface[x] - 0.01;
    for (let i = 0; i < 30; i++) {
      t.renderer.follow(g, 1 / 60);
      t.renderer.draw(g, t.fx, null, 0);
    }
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const r = t.renderer;
    const ts = 16 * r.scale;
    const px = Math.round(r.w / 2 + (x + 0.5 - r.camX) * ts);
    const py = Math.round(r.h / 2 + (y + 0.5 - r.camY) * ts);
    const sample = () => Array.from(ctx.getImageData(px, py, 1, 1).data).join(',');
    w.set(x, y, 17); // crystal: bright, unmistakable
    t.renderer.draw(g, t.fx, null, 0);
    const a = sample();
    w.set(x, y, 2); // metal
    t.renderer.draw(g, t.fx, null, 0);
    const b = sample();
    return { a, b, changed: a !== b };
  });
  check('chunk cache redraws a changed tile immediately', cacheOk.changed, JSON.stringify(cacheOk));
  // Frame cost in the big world: time renderer.draw directly over many frames (includes light map rebuilds).
  const perf = await page.evaluate(() => {
    const t = window.__terrabound;
    const g = t.game;
    g.body.x = g.world.padX + 60.5;
    g.body.y = g.world.surface[g.world.padX + 60] - 0.01;
    const n = 120;
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      g.body.x += 0.25; // walk: forces light map rebuilds as the player crosses tiles
      t.renderer.follow(g, 1 / 60);
      t.renderer.draw(g, t.fx, null, i / 60);
    }
    return { ms: (performance.now() - t0) / n, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1 };
  });
  console.log('perf', JSON.stringify(perf));
  // Headless Chrome renders in software on a shared VM, so this is a coarse regression guard, not the 60 fps budget.
  check('average frame draw under 12 ms while walking in the big world', perf.ms < 12, JSON.stringify(perf));
  check('JS heap under 200 MB', perf.heapMB < 200, JSON.stringify(perf));

  // Let it run a few seconds idle to catch loop errors.
  await page.waitForTimeout(2000);
  check('no console or page errors on desktop', errors.length === 0, errors.join(' | '));
  await ctx.close();

  // ---------- Mobile (touch, portrait) ----------
  const merrors = [];
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page = await openPage(mctx, merrors);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '05-mobile-first-visit.png') });
  await page.reload();
  await page.waitForFunction(() => window.__terrabound, null, { timeout: 10000 });
  await page.screenshot({ path: path.join(out, '05-mobile-title.png') });
  await page.touchscreen.tap(195, 470);
  await page.waitForTimeout(400);
  check('tap starts the game on mobile', (await page.evaluate(() => window.__terrabound.ui.screen)) === 'play');
  check('touch mode detected', await page.evaluate(() => window.__terrabound.ui.touch));
  // Haptics: a hit buzzes the phone.
  const vib = await page.evaluate(async () => {
    const { game: g } = window.__terrabound;
    const sent = [];
    navigator.vibrate = (p) => {
      sent.push(p);
      return true;
    };
    g['emit']({ t: 'hurt', amount: 30 });
    await new Promise((r) => setTimeout(r, 150));
    return { on: sent.length, first: sent[0] ?? null };
  });
  check('a hit vibrates a phone (VIBRATION on by default; off is unit-tested)', vib.on >= 1, JSON.stringify(vib));
  await page.screenshot({ path: path.join(out, '06-mobile-play.png') });
  // Icon HUD: square glyph buttons, two wide, cog first; the column is far narrower than the old text column.
  const hudIcons = await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    const ks = ['settings', 'mute', 'map', 'shop', 'mode', 'recall'];
    const rs = ui.rects.filter((r) => ks.includes(r.a.k));
    const x0 = Math.min(...rs.map((r) => r.x));
    const x1 = Math.max(...rs.map((r) => r.x + r.w));
    const y1 = Math.max(...rs.map((r) => r.y + r.h));
    const mode = rs.find((r) => r.a.k === 'mode');
    return { n: rs.length, square: rs.every((r) => Math.abs(r.w - r.h) < 0.5), size: Math.min(...rs.map((r) => r.w)), width: x1 - x0, height: y1, shown: ui.hudButtonsShown, mode: mode ? { x: mode.x + mode.w / 2, y: mode.y + mode.h / 2 } : null, place: ui.placeMode };
  });
  check('mobile HUD buttons are square glyph buttons in a narrow two-wide grid', hudIcons.n >= 4 && hudIcons.square && hudIcons.size >= 44 && hudIcons.width < 390 * 0.32 && hudIcons.shown.includes('Map') && hudIcons.shown.includes('Mode: dig'), JSON.stringify(hudIcons));
  if (hudIcons.mode) {
    await page.touchscreen.tap(hudIcons.mode.x, hudIcons.mode.y);
    await page.waitForTimeout(250);
    const modeAfter = await page.evaluate(() => ({ place: window.__terrabound.ui.placeMode, shown: window.__terrabound.ui.hudButtonsShown }));
    check('tapping the dig/build glyph switches mode and its glyph', modeAfter.place !== hudIcons.place && modeAfter.shown.includes('Mode: build'), JSON.stringify(modeAfter));
    await page.screenshot({ path: path.join(out, '06d-mobile-icon-hud.png') });
    await page.touchscreen.tap(hudIcons.mode.x, hudIcons.mode.y);
    await page.waitForTimeout(250);
  }
  await toastCheck(page, 'mobile', '46b-mobile-toasts.png');
  const canvasOk = await page.evaluate(() => {
    const c = document.getElementById('game');
    return c.width >= 700 && c.height >= 1600;
  });
  check('canvas is sized for the device pixel ratio', canvasOk);
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    g.stash.rust = 20;
    g.stash.iron_scrap = 20;
    window.__terrabound.ui.shopOpen = true;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '09-mobile-shop.png') });
  await page.evaluate(() => { window.__terrabound.ui.setShopTab('fab'); });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '09b-mobile-shop-fab.png') });
  {
    await page.evaluate(() => { window.__terrabound.ui.setShopTab('quests'); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, '09c-mobile-quests.png') });
    const fit = await page.evaluate(() => {
      const bs = window.__terrabound.ui.rects.filter((r) => ['tab', 'pin', 'quest'].includes(r.a.k));
      return { tabs: bs.filter((r) => r.a.k === 'tab').length, pins: bs.filter((r) => r.a.k === 'pin').length, inside: bs.every((r) => r.x >= 0 && r.x + r.w <= window.innerWidth && r.y + r.h <= window.innerHeight) };
    });
    check('phone: five workshop tabs and the quest rows fit the screen', fit.tabs === 5 && fit.pins === 4 && fit.inside, JSON.stringify(fit));
    await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      g.togglePin('r:beacon_colossus');
      ui.shopOpen = false;
      ui.toasts = [];
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, '09d-mobile-tracker.png') });
    const card = await page.evaluate(() => {
      const ui = window.__terrabound.ui;
      const c = ui.trackerRect;
      const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const btns = ui.rects.filter((b) => ['mute', 'map', 'recall', 'settings', 'shop', 'mode'].includes(b.a.k));
      return { card: c, clash: !!c && btns.some((b) => hit(c, b)), onScreen: !!c && c.x >= 0 && c.x + c.w <= window.innerWidth };
    });
    check('phone: the tracker card stays on screen and clear of the HUD buttons', !!card.card && card.onScreen && !card.clash, JSON.stringify(card));
    await page.evaluate(() => {
      const { game: g, ui } = window.__terrabound;
      g.togglePin('r:beacon_colossus');
      ui.shopOpen = true;
      ui.setShopTab('fab');
    });
    await page.waitForTimeout(200);
  }
  await page.evaluate(() => { window.__terrabound.act({ k: 'tab', t: 'upgrades' }); });
  check('shop tab action switches tabs', (await page.evaluate(() => window.__terrabound.ui.shopTab)) === 'upgrades');
  const seedBeforeDaily = await page.evaluate(() => window.__terrabound.game.seedCode);
  await page.evaluate(() => { window.__terrabound.act({ k: 'daily' }); });
  await page.waitForTimeout(200);
  const dailyArmed = await page.evaluate(() => ({ armed: window.__terrabound.ui.dailyArmed > 0, open: window.__terrabound.ui.shopOpen, code: window.__terrabound.game.seedCode }));
  check('first DAILY tap only arms a confirm (world unchanged, workshop open)', dailyArmed.armed && dailyArmed.open && dailyArmed.code === seedBeforeDaily, JSON.stringify(dailyArmed));
  await page.evaluate(() => { window.__terrabound.act({ k: 'daily' }); });
  await page.waitForTimeout(200);
  const dailyOk = await page.evaluate(() => {
    const g = window.__terrabound.game;
    return /^[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(g.seedCode) && !window.__terrabound.ui.shopOpen;
  });
  check('DAILY action starts a code-seeded world', dailyOk);
  {
    // Local world record: bank on the daily, dive it again, bank more and get a personal-best toast;
    // the workshop footer shows the record line.
    await page.evaluate(() => {
      const { game } = window.__terrabound;
      game.body.x = game.world.padX + 0.5;
      game.body.y = game.world.padY;
      game.carried.rust = 3;
      game.bank();
      window.__terrabound.act({ k: 'daily' });
      window.__terrabound.act({ k: 'daily' });
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const { game } = window.__terrabound;
      game.body.x = game.world.padX + 0.5;
      game.body.y = game.world.padY;
      game.carried.rust = 5;
      game.bank();
    });
    await page.waitForTimeout(250);
    await page.evaluate(() => { window.__terrabound.ui.shopOpen = true; window.__terrabound.ui.setShopTab('upgrades'); });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(out, '42-world-record.png') });
    const recState = await page.evaluate(() => {
      const { game, ui } = window.__terrabound;
      const r = game.worldRecord();
      return { code: r?.code, loot: r?.loot, runs: r?.runs, toast: ui.toasts.some((t) => t.text.startsWith('New personal best')) };
    });
    check('a second Daily Dive try that banks more shows a personal-best toast and record', recState.loot === 5 && recState.runs >= 2 && recState.toast, JSON.stringify(recState));
  }
  await page.evaluate(() => { window.__terrabound.ui.shopOpen = false; });
  await page.waitForTimeout(200);
  // Tap the MAP button like a player would.
  const mapBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'map'));
  if (mapBtn) await page.touchscreen.tap(mapBtn.x + mapBtn.w / 2, mapBtn.y + mapBtn.h / 2);
  await page.waitForTimeout(400);
  check('tapping MAP opens the map on mobile', await page.evaluate(() => window.__terrabound.ui.mapOpen), JSON.stringify(mapBtn));
  await page.screenshot({ path: path.join(out, '14-mobile-map.png') });
  await page.evaluate(() => { window.__terrabound.ui.mapOpen = false; });
  // Awards page fits a phone: every card and button inside the screen, header buttons apart.
  const mAwards = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    ui.invOpen = true;
    ui.invPage = 'awards';
    return true;
  });
  await page.waitForTimeout(250);
  const mFit = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const c = document.getElementById('game');
    const W = c.clientWidth, H = c.clientHeight;
    const rs = ui.rects.filter((r) => ['awards', 'awardpage', 'inv'].includes(r.a.k));
    const inside = rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 1 && r.y + r.h <= H + 1);
    const hdr = rs.filter((r) => r.a.k === 'awards' || r.a.k === 'inv');
    const apart = hdr.length === 2 && (hdr[0].x + hdr[0].w <= hdr[1].x || hdr[1].x + hdr[1].w <= hdr[0].x);
    return { n: rs.length, inside, apart, shown: ui.awardsShown };
  });
  await page.screenshot({ path: path.join(out, '48c-mobile-awards.png') });
  check('awards page fits a phone', mAwards && mFit.inside && mFit.apart && mFit.shown >= 3, JSON.stringify(mFit));
  // Codex fits a phone too: tabs, cards and page buttons inside the screen; on the items page the two header buttons and CLOSE never overlap.
  const mCodex = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    ui.invPage = 'codex';
    ui.codexSec = 'logs';
    return true;
  });
  await page.waitForTimeout(250);
  const mcFit = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const c = document.getElementById('game');
    const W = c.clientWidth, H = c.clientHeight;
    const rs = ui.rects.filter((r) => ['codex', 'codexsec', 'codexpage', 'inv'].includes(r.a.k));
    const inside = rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 1 && r.y + r.h <= H + 1);
    return { n: rs.length, inside, shown: ui.codexShown };
  });
  await page.screenshot({ path: path.join(out, '51d-mobile-codex.png') });
  const mReader = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    game.emit({ t: 'lore', text: 'LOG 01: Survey team landed. The planet hums under our boots.' });
    ui.logOpen = 0;
    return true;
  });
  await page.waitForTimeout(250);
  const mrFit = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const c = document.getElementById('game');
    const W = c.clientWidth, H = c.clientHeight;
    const rs = ui.rects.filter((r) => ['logread', 'codexsec'].includes(r.a.k));
    return { n: rs.length, open: ui.logOpen, inside: rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 1 && r.y + r.h <= H + 1) };
  });
  await page.screenshot({ path: path.join(out, '51h-mobile-log-reader.png') });
  check('the log reader fits a phone', mReader && mrFit.open === 0 && mrFit.inside && mrFit.n >= 5, JSON.stringify(mrFit));
  await page.evaluate(() => { window.__terrabound.ui.logOpen = null; });
  await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    ui.invPage = 'items';
    // Wear one accessory so the phone socket row shows a filled socket next to empty ones.
    if (!game.ownsGear('magnet_ring')) game.save.gear.owned.push('magnet_ring');
    if (!game.accessories.includes('magnet_ring')) game.equipGear('magnet_ring');
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(out, '51e-mobile-inventory.png') });
  const mDoll = await page.evaluate(() => {
    const { ui, game } = window.__terrabound;
    const c = document.getElementById('game');
    const W = c.clientWidth, H = c.clientHeight;
    const d = ui.lastDoll;
    const inside = d.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.size <= W + 1 && r.y + r.size <= H + 1);
    // Sockets must not sit on top of the gear grid or the tool row above them.
    const others = ui.rects.filter((r) => (r.a.k === 'equip' || r.a.k === 'settool') && !d.some((q) => q.x === r.x && q.y === r.y));
    const clash = d.some((q) => others.some((r) => q.x < r.x + r.w && r.x < q.x + q.size && q.y < r.y + r.h && r.y < q.y + q.size));
    const filled = d.filter((q) => 'acc' in q.key && ui.rects.some((r) => r.a.k === 'equip' && r.x === q.x && r.y === q.y)).length;
    return { n: d.length, inside, clash, filled, size: d[0]?.size ?? 0, worn: [...game.accessories] };
  });
  check('phones show the WORN + ACCESSORIES socket row in the inventory, clear of the gear grid', mDoll.n === 8 && mDoll.inside && !mDoll.clash && mDoll.filled >= 1 && mDoll.size >= 24, JSON.stringify(mDoll));
  const mHead = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const hdr = ui.rects.filter((r) => (r.a.k === 'awards' || r.a.k === 'codex' || r.a.k === 'inv'));
    const apart = hdr.every((a, i) => hdr.every((b, j) => i === j || a.x + a.w <= b.x || b.x + b.w <= a.x));
    return { n: hdr.length, apart, left: Math.min(...hdr.map((r) => r.x)) };
  });
  check('codex fits a phone and the inventory header buttons stay apart', mCodex && mcFit.inside && mcFit.shown >= 3 && mHead.n === 3 && mHead.apart && mHead.left >= 0, JSON.stringify({ mcFit, mHead }));
  // A full pack with a placeable selected: the build-bar < / > buttons and the preview strip still fit a phone.
  await page.evaluate(() => {
    const { game, ui } = window.__terrabound;
    Object.assign(game.carried, { rust: 9, torch: 5, ladder: 4, fish: 2, crystal: 3, seed: 2, scaffold: 6, platform: 3 });
    ui.invSel = 'torch';
  });
  await page.waitForTimeout(200);
  const mBar = await page.evaluate(() => {
    const { ui } = window.__terrabound;
    const c = document.getElementById('game');
    const W = c.clientWidth, H = c.clientHeight;
    const rs = ui.rects.filter((r) => r.a.k === 'barmove' || r.a.k === 'drop');
    const close = ui.rects.find((r) => r.a.k === 'inv');
    // The panel is drawn from the CLOSE row down; every detail button must sit above the panel's bottom edge.
    const panelBottom = close ? H - close.y : H; // panel is centred: bottom = H - top (CLOSE sits just below the top)
    return { n: rs.length, inside: rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W + 1 && r.y + r.h <= panelBottom - 4), minW: Math.min(...rs.filter((r) => r.a.k === 'barmove').map((r) => r.w)), panelBottom };
  });
  await page.screenshot({ path: path.join(out, '51i-mobile-bar-arrange.png') });
  check('mobile: the item details and build-bar arrange buttons fit inside the inventory panel and are touch-sized', mBar.n >= 2 && mBar.inside && mBar.minW >= 44, JSON.stringify(mBar));
  await page.evaluate(() => { const { ui } = window.__terrabound; ui.invOpen = false; ui.invPage = 'items'; ui.invSel = null; });
  await page.waitForTimeout(200);
  // Touch long-press on a build-bar slot: a ring fills on the slot, then the inventory opens with that item's actions.
  {
    const press = await page.evaluate(async () => {
      const { ui, game } = window.__terrabound;
      const c = document.getElementById('game');
      const r = c.getBoundingClientRect();
      const slots = ui.rects.filter((q) => q.a.k === 'sel');
      const b = slots[1] ?? slots[0];
      if (!b) return null;
      const ev = (type, id) => new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: r.left + b.x + b.w / 2, clientY: r.top + b.y + b.h / 2, bubbles: true });
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      // A quick tap selects only.
      c.dispatchEvent(ev('pointerdown', 71));
      await wait(90);
      c.dispatchEvent(ev('pointerup', 71));
      await wait(500);
      const tapOpen = ui.invOpen;
      const picked = game.selected;
      ui.lastBarPressDrawn = 0;
      c.dispatchEvent(ev('pointerdown', 72));
      await wait(260);
      const ring = ui.lastBarPressDrawn;
      const midOpen = ui.invOpen;
      return { tapOpen, picked, ring, midOpen, b: { x: b.x, y: b.y } };
    });
    await page.screenshot({ path: path.join(out, '51j-mobile-long-press.png'), clip: { x: 0, y: Math.max(0, (press?.b.y ?? 600) - 80), width: 390, height: 160 } });
    const opened = await page.evaluate(async (press) => {
      const { ui } = window.__terrabound;
      await new Promise((res) => setTimeout(res, 400));
      const st = { open: ui.invOpen, sel: ui.invSel };
      const c = document.getElementById('game');
      c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 72, pointerType: 'touch', bubbles: true }));
      return st;
    }, press);
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(out, '51k-mobile-long-press-open.png') });
    check('touch: tap on a bar slot selects; holding it fills a ring then opens its item actions', !!press && !press.tapOpen && press.ring > 0 && press.ring < 1 && !press.midOpen && opened.open && opened.sel === press.picked, JSON.stringify({ press, opened }));
    await page.evaluate(() => { const { ui } = window.__terrabound; ui.invOpen = false; ui.invSel = null; });
  }
  // Drone rule panel fits a phone: build two bays, open it, add three rules, every button on screen.
  await page.evaluate(() => {
    const g = window.__terrabound.game;
    const w = g.world;
    w.set(w.padX + 2, w.padY - 1, 31);
    w.set(w.padX + 3, w.padY - 1, 31);
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    g.setDroneRole('2,1', 'guard');
    g.setDroneRules('2,1', [{ when: 'enemy', then: 'guard' }, { when: 'hp_low', then: 'repair' }, { when: 'night', then: 'home' }]);
  });
  await page.waitForTimeout(300);
  const dronesBtn = await page.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'drones'));
  if (dronesBtn) await page.touchscreen.tap(dronesBtn.x + dronesBtn.w / 2, dronesBtn.y + dronesBtn.h / 2);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '33d-mobile-drones.png') });
  const mpanel = await page.evaluate(() => {
    const ui = window.__terrabound.ui;
    const rs = ui.rects.filter((r) => ['ruledel', 'ruleact', 'rulecond', 'bayrole', 'baynext'].includes(r.a.k));
    return { open: ui.dronesOpen, n: rs.length, inside: rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= innerWidth && r.y + r.h <= innerHeight) };
  });
  check('drone rule panel fits a phone with three rules', !!dronesBtn && mpanel.open && mpanel.n === 3 * 3 + 3 && mpanel.inside, JSON.stringify(mpanel));
  await page.evaluate(() => { window.__terrabound.ui.dronesOpen = false; });
  // Settings at the HUGE size still fits a phone (every stepper on screen).
  const msettings = await page.evaluate(async () => {
    const t = window.__terrabound;
    t.game.stepPref('uiSize', 1);
    t.game.stepPref('uiSize', 1);
    t.ui.uiScale = 1.36;
    t.ui.settingsOpen = true;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const c = document.getElementById('game');
    const rs = t.ui.rects.filter((r) => r.a.k === 'pref' || r.a.k === 'mute' || r.a.k === 'settings');
    return { n: rs.length, inside: rs.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= c.width && r.y + r.h <= c.height) };
  });
  await page.screenshot({ path: path.join(out, '44c-mobile-settings.png') });
  check('settings at HUGE size fits a phone', msettings.n >= 13 && msettings.inside, JSON.stringify(msettings));
  await page.evaluate(() => {
    const t = window.__terrabound;
    t.ui.settingsOpen = false;
    t.game.stepPref('uiSize', -1);
    t.game.stepPref('uiSize', -1);
    t.ui.uiScale = 1;
  });
  {
    // TOUCH MOVE STICK: the move stick starts on the left third by default, on the right third when set.
    const stickAt = async (side, x) => page.evaluate(async ([side, x]) => {
      const t = window.__terrabound;
      while (t.game.prefs.stickSide !== side) t.act({ k: 'pref', key: 'stickSide', d: side > t.game.prefs.stickSide ? 1 : -1 });
      const c = document.getElementById('game');
      const r = c.getBoundingClientRect();
      const ev = (type) => new PointerEvent(type, { pointerId: 77, pointerType: 'touch', clientX: r.left + x, clientY: r.top + r.height * 0.6, bubbles: true });
      c.dispatchEvent(ev('pointerdown'));
      await new Promise((res) => requestAnimationFrame(res));
      const stick = t.input.stick() !== null;
      c.dispatchEvent(ev('pointerup'));
      return stick;
    }, [side, x]);
    const vw = 390;
    const res = { leftDefault: await stickAt(0, 30), rightDefault: await stickAt(0, vw - 30), leftLefty: await stickAt(1, 30), rightLefty: await stickAt(1, vw - 30) };
    // Set STICK RIGHT explicitly (the row has a third value, ONE HAND, above it).
    await page.evaluate(() => {
      const t = window.__terrabound;
      while (t.game.prefs.stickSide !== 1) t.act({ k: 'pref', key: 'stickSide', d: t.game.prefs.stickSide < 1 ? 1 : -1 });
    });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(out, '06b-mobile-lefty.png') });
    const mir = await page.evaluate(() => {
      const t = window.__terrabound;
      const c = document.getElementById('game');
      const btns = t.ui.rects.filter((r) => ['mute', 'map', 'recall', 'shop', 'mode', 'settings'].includes(r.a.k));
      const right = Math.max(...btns.map((r) => r.x + r.w));
      return { mirrored: t.ui.hudMirrored, n: btns.length, right, zone: c.width * (1 - 0.33) };
    });
    check('left-handed touch mirrors the HUD: buttons clear of the right-hand stick zone', mir.mirrored && mir.n >= 4 && mir.right < mir.zone, JSON.stringify(mir));
    const hint = await page.evaluate(() => window.__terrabound.game.stats.playTime);
    await page.evaluate(() => window.__terrabound.act({ k: 'pref', key: 'stickSide', d: -1 }));
    check('touch move stick follows the stick-side setting', res.leftDefault && !res.rightDefault && !res.leftLefty && res.rightLefty, JSON.stringify({ ...res, hint }));
  }
  {
    // ONE HAND: a drag anywhere is the stick, a tap drills once, and pushing into rock drills it.
    const one = await page.evaluate(async () => {
      const t = window.__terrabound;
      const { game: g, input, ui } = t;
      const keep = { side: g.prefs.stickSide, x: g.body.x, y: g.body.y, tool: g.tool, tiles: [], paused: ui.settingsOpen };
      while (g.prefs.stickSide < 2) t.act({ k: 'pref', key: 'stickSide', d: 1 });
      g.setTool('drill');
      const c = document.getElementById('game');
      const r = c.getBoundingClientRect();
      const at = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: 78, pointerType: 'touch', clientX: r.left + x, clientY: r.top + y, bubbles: true }));
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      const mx = r.width * 0.75;
      const my = r.height * 0.6;
      // Drag on the right side: that was the dig side before.
      at('pointerdown', mx, my);
      at('pointermove', mx - 60, my);
      const dragRead = input.read();
      const dragStick = input.stick() !== null;
      at('pointerup', mx - 60, my);
      // A quick tap digs on exactly one read.
      at('pointerdown', mx, my);
      at('pointerup', mx, my);
      const tapDigs = [input.read().dig, input.read().dig];
      // Push into a natural two-tile wall: written without an edit record, like generated rock.
      const w = g.world;
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.body.y);
      const set = (x, y, tile) => {
        keep.tiles.push([x, y, w.tiles[y * w.w + x], w.edits.has(y * w.w + x)]);
        w.tiles[y * w.w + x] = tile;
      };
      g.body.x = bx + 0.62;
      for (let dy = 1; dy <= 3; dy++) {
        w.edits.delete((by - dy) * w.w + bx + 1);
        set(bx + 1, by - dy, 1);
      }
      w.changesOverflow = true;
      w.version++;
      at('pointerdown', mx - 80, my);
      at('pointermove', mx - 20, my);
      const push = input.read();
      const target = input.autoTarget;
      await wait(120);
      return { dragStick, dragMove: dragRead.moveX, dragDig: dragRead.dig, tapDigs, pushDig: push.dig, target, want: { tx: bx + 1 }, keep };
    });
    await page.screenshot({ path: path.join(out, '06g-mobile-one-hand.png') });
    await page.evaluate((keep) => {
      const t = window.__terrabound;
      const g = t.game;
      const c = document.getElementById('game');
      c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 78, pointerType: 'touch', bubbles: true }));
      for (const [x, y, tile] of keep.tiles) g.world.tiles[y * g.world.w + x] = tile;
      g.world.changesOverflow = true;
      g.world.version++;
      g.body.x = keep.x;
      g.body.y = keep.y;
      g.setTool(keep.tool);
      while (g.prefs.stickSide > keep.side) t.act({ k: 'pref', key: 'stickSide', d: -1 });
    }, one.keep);
    delete one.keep;
    check('one hand: a drag anywhere moves, a tap digs once, and pushing into rock drills it', one.dragStick && one.dragMove < 0 && !one.dragDig && one.tapDigs[0] && !one.tapDigs[1] && one.pushDig && one.target?.tx === one.want.tx, JSON.stringify(one));
  }
  {
    // Small phone with the final boss up: the boss bar and title stay clear of the HP bars, buttons and toasts.
    const spage = await mctx.newPage();
    spage.on('pageerror', (e) => merrors.push('pageerror: ' + e.message));
    await spage.setViewportSize({ width: 360, height: 640 });
    await spage.goto(base);
    await spage.waitForFunction(() => window.__terrabound, null, { timeout: 10000 });
    await spage.touchscreen.tap(180, 400);
    await spage.waitForTimeout(400);
    await spage.evaluate(() => {
      const g = window.__terrabound.game;
      const w = g.world;
      const x = w.padX + 120;
      const y = w.padY + 300;
      for (let xx = x - 30; xx <= x + 30; xx++) {
        for (let yy = y - 10; yy < y; yy++) w.set(xx, yy, 0);
        w.set(xx, y, 37);
      }
      g.body.x = x + 0.5;
      g.body.y = y;
      g.body.vx = g.body.vy = 0;
      g.enemies = [];
      g.carried = { beacon_ai: 1 };
      g.useItem('beacon_ai');
      const ui = window.__terrabound.ui;
      ui.toast('Discovered: The Core', '#ffcf4a', 6);
      ui.toast('Pack full: drop or bank 2 Crystal and 3 Iron scrap', '#ff9a3c', 6);
    });
    await spage.waitForTimeout(700);
    const bossHud = await spage.evaluate(() => {
      const { ui, game } = window.__terrabound;
      const hit = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const b = ui.bossRect;
      const btns = ui.rects.filter((r) => ['mute', 'map', 'recall', 'settings', 'heal'].includes(r.a.k));
      return {
        boss: !!game.boss, b, bars: ui.barsRect,
        onBars: hit(b, ui.barsRect),
        onBtn: btns.some((r) => hit(b, r)),
        onToast: ui.toastRects.some((r) => hit(b, r)),
        toasts: ui.toastRects.length,
      };
    });
    await spage.screenshot({ path: path.join(out, '28g-mobile-boss-hud.png') });
    const phoneStory = await spage.evaluate(() => {
      const { ui } = window.__terrabound;
      const r = ui.storyRect;
      const hit = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      return { r, w: innerWidth, h: innerHeight, onBoss: hit(r, ui.bossRect), onToast: ui.toastRects.some((t) => hit(r, t)) };
    });
    check('small phone: the longest story card wraps on screen, clear of the boss bar and toasts', !!phoneStory.r && phoneStory.r.x >= 0 && phoneStory.r.x + phoneStory.r.w <= phoneStory.w && phoneStory.r.y + phoneStory.r.h <= phoneStory.h && !phoneStory.onBoss && !phoneStory.onToast, JSON.stringify(phoneStory));
    check('small phone: the boss bar and title clear the HP bars, the buttons and the toasts', bossHud.boss && !!bossHud.b && !bossHud.onBars && !bossHud.onBtn && !bossHud.onToast && bossHud.toasts >= 1, JSON.stringify(bossHud));
    // The same small phone with the longest raid plate up: it must fit and stay clear of the HUD.
    const phoneRaid = await spage.evaluate(async () => {
      const { ui, game: g } = window.__terrabound;
      g.boss = null;
      g.raidWarn = { side: 1, n: 14, at: g.time + 20, theme: 'siege' };
      ui.toasts = [];
      ui.storyCard = null;
      ui.toast('Shield siege tonight: 14 raiders from the east in 20 s', '#ff9a3c', 6);
      await new Promise((r) => setTimeout(r, 450));
      const r = ui.raidRect;
      const hit = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const btns = ui.rects.filter((q) => ['mute', 'map', 'recall', 'settings', 'heal'].includes(q.a.k));
      return { r, w: innerWidth, onBars: hit(r, ui.barsRect), onBtn: btns.some((q) => hit(r, q)), onGoal: hit(r, ui.goalRect), onToast: ui.toastRects.some((t) => hit(r, t)), toasts: ui.toastRects.length };
    });
    await spage.screenshot({ path: path.join(out, '34g-mobile-raid-plate.png') });
    check('small phone: the raid plate fits the screen, clear of the HP bars and buttons', !!phoneRaid.r && phoneRaid.r.x >= 0 && phoneRaid.r.x + phoneRaid.r.w <= phoneRaid.w && !phoneRaid.onBars && !phoneRaid.onBtn && !phoneRaid.onGoal && !phoneRaid.onToast && phoneRaid.toasts >= 1, JSON.stringify(phoneRaid));
    await spage.close();
  }
  {
    // Safe area: a faked notch (47 px) and home bar (34 px) keep every button and the hotbar inside them.
    const npage = await mctx.newPage();
    npage.on('pageerror', (e) => merrors.push('pageerror: ' + e.message));
    await npage.goto(base + (base.includes('?') ? '&' : '?') + 'inset=47,0,34,0');
    await npage.waitForFunction(() => window.__terrabound, null, { timeout: 10000 });
    await npage.touchscreen.tap(195, 470);
    await npage.waitForTimeout(400);
    const notch = await npage.evaluate(() => {
      const { ui } = window.__terrabound;
      const top = Math.min(...ui.rects.map((r) => r.y));
      const bottom = Math.max(...ui.rects.map((r) => r.y + r.h));
      return { screen: ui.screen, frame: ui.frame, top, bottom, n: ui.rects.length };
    });
    await npage.screenshot({ path: path.join(out, '06c-mobile-notch.png') });
    check('a notch and home bar push the HUD and hotbar inside the safe area', notch.screen === 'play' && notch.n > 5 && notch.top >= 47 && notch.bottom <= 844 - 34 && notch.frame.y === 47, JSON.stringify(notch));
    // Touch grappling: while hooked a HOLD REEL button appears; holding it reels the rope in.
    const hooked = await npage.evaluate(() => {
      const { game: g } = window.__terrabound;
      const bx = Math.floor(g.body.x);
      const by = Math.floor(g.body.y);
      g.enemies = [];
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = 2; dy <= 7; dy++) g.world.set(bx + dx, by - dy, 0);
        g.world.set(bx + dx, by - 8, 2);
      }
      g.setTool('hook');
      return g.pressHook({ tx: bx, ty: by - 8 }) ? g.hook.len : -1;
    });
    await npage.waitForTimeout(200);
    const reelBtn = await npage.evaluate(() => window.__terrabound.ui.rects.find((r) => r.a.k === 'reel') ?? null);
    const reel = reelBtn ? await npage.evaluate(async (b) => {
      const t = window.__terrabound;
      const c = document.getElementById('game');
      const r = c.getBoundingClientRect();
      const ev = (type) => new PointerEvent(type, { pointerId: 91, pointerType: 'touch', clientX: r.left + b.x + b.w / 2, clientY: r.top + b.y + b.h / 2, bubbles: true });
      const len0 = t.game.hook ? t.game.hook.len : -1;
      c.dispatchEvent(ev('pointerdown'));
      await new Promise((res) => setTimeout(res, 450));
      const len1 = t.game.hook ? t.game.hook.len : -1;
      const reeling = t.ui.reeling;
      c.dispatchEvent(ev('pointerup'));
      await new Promise((res) => setTimeout(res, 100));
      return { len0, len1, reeling, after: t.ui.reeling, tool: t.game.tool };
    }, reelBtn) : null;
    await npage.screenshot({ path: path.join(out, '23b-mobile-reel.png') });
    check('touch: holding HOLD REEL reels the grappling rope in', hooked > 0 && !!reel && reel.reeling && !reel.after && reel.len1 < reel.len0 - 0.8, JSON.stringify({ hooked, reelBtn, reel }));
    {
      // Touch drill assist: a thumb that lands in the air just above a rock still drills the rock.
      await npage.evaluate(() => {
        const { game: g } = window.__terrabound;
        const x = g.world.padX + 40;
        const y = g.world.padY - 14;
        g.hook = null;
        g.enemies = [];
        g.spawnCd = 999;
        for (let ty = y - 5; ty <= y + 3; ty++) for (let tx = x - 6; tx <= x + 6; tx++) g.world.set(tx, ty, ty >= y ? 4 : 0);
        g.world.set(x + 2, y - 1, 2);
        g.world.edits.delete((y - 1) * g.world.w + x + 2);
        g.body.x = x + 0.5;
        g.body.y = y;
        g.body.vx = 0;
        g.body.vy = 0;
        g.battery = 999;
        g.setTool('drill');
      });
      await npage.waitForTimeout(900);
      const assist = await npage.evaluate(async () => {
        const t = window.__terrabound;
        const g = t.game;
        const c = document.getElementById('game');
        const r = c.getBoundingClientRect();
        const a = t.renderer.screenToWorld(0, 0);
        const b = t.renderer.screenToWorld(100, 100);
        const rock = { x: g.world.padX + 42, y: g.world.padY - 15 };
        const dpr = c.width / r.width;
        // 0.2 tiles above the rock's top face.
        const cssX = ((rock.x + 0.5 - a.x) / ((b.x - a.x) / 100)) / dpr;
        const cssY = ((rock.y - 0.2 - a.y) / ((b.y - a.y) / 100)) / dpr;
        const ev = (type) => new PointerEvent(type, { pointerId: 92, pointerType: 'touch', clientX: r.left + cssX, clientY: r.top + cssY, bubbles: true });
        c.dispatchEvent(ev('pointerdown'));
        let mining = null;
        for (let i = 0; i < 100 && !mining; i++) {
          await new Promise((res) => setTimeout(res, 20));
          if (g.mining) mining = { tx: g.mining.tx, ty: g.mining.ty };
        }
        c.dispatchEvent(ev('pointerup'));
        return { mining, rock };
      });
      check('touch: a drill tap that just misses a rock still drills it', !!assist.mining && assist.mining.tx === assist.rock.x && assist.mining.ty === assist.rock.y, JSON.stringify(assist));
    }
    {
      // Touch pistol assist: a thumb that lands beside a drone wisp locks it and the bolt flies at it.
      await npage.evaluate(() => {
        const { game: g } = window.__terrabound;
        const x = g.world.padX + 40;
        const y = g.world.padY - 14;
        for (let ty = y - 7; ty <= y + 3; ty++) for (let tx = x - 8; tx <= x + 8; tx++) g.world.set(tx, ty, ty >= y ? 4 : 0);
        Object.assign(g.body, { x: x + 0.5, y, vx: 0, vy: 0 });
        g.enemies = [{ id: 991, kind: 'flyer', x: x + 3.8, y: y - 2.4, vx: 0, vy: 0, hp: 999, dir: -1, iframes: 0, age: 0, phase: 0 }];
        g.battery = 999;
        g.setTool('pistol');
      });
      await npage.waitForTimeout(500);
      await npage.evaluate(() => {
        const t = window.__terrabound;
        const g = t.game;
        const c = document.getElementById('game');
        const r = c.getBoundingClientRect();
        const a = t.renderer.screenToWorld(0, 0);
        const b = t.renderer.screenToWorld(100, 100);
        const dpr = c.width / r.width;
        const e = g.enemies.find((q) => q.id === 991);
        // About a tile below the wisp's body.
        const cssX = ((e.x - a.x) / ((b.x - a.x) / 100)) / dpr;
        const cssY = ((e.y + 0.8 - a.y) / ((b.y - a.y) / 100)) / dpr;
        window.__shotTap = (type) => c.dispatchEvent(new PointerEvent(type, { pointerId: 93, pointerType: 'touch', clientX: r.left + cssX, clientY: r.top + cssY, bubbles: true }));
        window.__shotTap('pointerdown');
      });
      await npage.waitForFunction(() => !!window.__terrabound.game.lock && window.__terrabound.renderer.lockDrawn, null, { timeout: 4000 }).catch(() => {});
      const shot = await npage.evaluate(() => ({ lock: window.__terrabound.game.lock?.id ?? null, drawn: window.__terrabound.renderer.lockDrawn }));
      await npage.screenshot({ path: path.join(out, '06f-mobile-aim-lock.png') });
      await npage.evaluate(() => {
        window.__shotTap('pointerup');
        window.__terrabound.game.enemies = [];
      });
      check('touch: a pistol tap beside a drone wisp locks it and shows the reticle', shot.lock === 991 && shot.drawn, JSON.stringify(shot));
    }
    await npage.close();
  }
  check('no console or page errors on mobile', merrors.length === 0, merrors.join(' | '));
  await mctx.close();
  // Reboot Phase: offered once the Logic Warden has fallen, two taps, violet sky and echo ore.
  for (const [vw, vh, shot] of [[1100, 700, '31-reboot'], [390, 760, '31b-reboot-mobile']]) {
    const rctx = await browser.newContext({ viewport: { width: vw, height: vh } });
    const rp = await rctx.newPage();
    const rerrors = [];
    rp.on('pageerror', (e) => rerrors.push(e.message));
    await rp.goto(base);
    await rp.waitForFunction(() => window.__terrabound);
    const offered = await rp.evaluate(async () => {
      const { game, ui } = window.__terrabound;
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      ui.screen = 'play';
      ui.shopOpen = true;
      await frame();
      const before = ui.rects.some((r) => r.a.k === 'reboot');
      game.save.bosses.push('warden');
      await frame();
      const b = ui.rects.find((r) => r.a.k === 'reboot');
      return { before, btn: b ? { x: b.x + b.w / 2, y: b.y + b.h / 2 } : null };
    });
    let after = null;
    if (offered.btn) {
      await rp.mouse.click(offered.btn.x, offered.btn.y);
      await rp.waitForTimeout(150);
      const armed = await rp.evaluate(() => ({ on: window.__terrabound.game.rebooted, armed: window.__terrabound.ui.rebootArmed > 0 }));
      await rp.screenshot({ path: path.join(out, `${shot}-confirm.png`) });
      await rp.mouse.click(offered.btn.x, offered.btn.y);
      await rp.waitForTimeout(150);
      after = await rp.evaluate((a) => {
        const { game } = window.__terrabound;
        return { first: a, on: game.rebooted, echo: game.world.tiles.reduce((n, t) => n + (t === 95 ? 1 : 0), 0) };
      }, armed);
      await rp.evaluate(async () => {
        const { game, ui } = window.__terrabound;
        ui.shopOpen = false;
        // Stand in a lit pocket beside a clump of echo, so the ore is judged as it looks in play.
        const w = game.world;
        const i = w.tiles.indexOf(95, (w.padY + 40) * w.w);
        const x = i % w.w;
        const y = Math.floor(i / w.w);
        for (let dy = -3; dy <= 1; dy++) for (let dx = -5; dx <= -1; dx++) w.set(x + dx, y + dy, 0);
        for (let dx = -5; dx <= -1; dx++) w.set(x + dx, y + 2, 1);
        w.set(x - 4, y + 1, 6);
        game.enemies = [];
        Object.assign(game.body, { x: x - 2.5, y: y + 2 - 0.001, vx: 0, vy: 0 });
        await new Promise((r) => setTimeout(r, 900));
      });
      await rp.screenshot({ path: path.join(out, `${shot}-ore.png`) });
      await rp.evaluate(async () => {
        const { game } = window.__terrabound;
        Object.assign(game.body, { x: game.world.padX + 0.5, y: game.world.padY - 0.001, vx: 0, vy: 0 });
        game.enemies = [];
        await new Promise((r) => setTimeout(r, 900));
      });
      await rp.screenshot({ path: path.join(out, `${shot}-sky.png`) });
    }
    // Afterimages: a fallen machine lingers in a lit room below; walking into it pays an echo shard.
    let ghost = null;
    if (after?.on) {
      ghost = await rp.evaluate(async () => {
        const { game, renderer, ui } = window.__terrabound;
        const w = game.world;
        const y = w.padY + 20;
        const x = w.padX;
        for (let dy = -4; dy <= 0; dy++) for (let dx = -8; dx <= 8; dx++) w.set(x + dx, y + dy, 0);
        for (let dx = -8; dx <= 8; dx++) w.set(x + dx, y + 1, 1);
        w.set(x - 3, y, 7);
        w.set(x + 6, y, 7);
        ui.storyCard = null;
        game.enemies = [];
        Object.assign(game.body, { x: x + 0.5, y: y + 1 - 0.001, vx: 0, vy: 0 });
        game.ghosts = [{ id: 900, kind: 'crawler', x: x + 3.5, y: y + 1 - 0.001, t: 3 }];
        await new Promise((r) => setTimeout(r, 400));
        return { drawn: renderer.echoesShown, x: x + 3.5 };
      });
      await rp.screenshot({ path: path.join(out, `${shot}-echo.png`) });
      await rp.keyboard.down('d');
      await rp.waitForFunction(() => window.__terrabound.game.ghosts.length === 0, null, { timeout: 8000 }).catch(() => {});
      await rp.keyboard.up('d');
      await rp.waitForTimeout(900);
      Object.assign(ghost, await rp.evaluate(() => ({ left: window.__terrabound.game.ghosts.length, echo: window.__terrabound.game.carried.echo ?? 0, back: window.__terrabound.game.enemies.filter((e) => e.echoed).length })));
    }
    // Echo edge: built from echo in the workshop list, and its swing leaves a second, violet strike.
    let edge = null;
    if (after?.on) {
      edge = await rp.evaluate(async () => {
        const { game, renderer } = window.__terrabound;
        const listed = !game.canCraftGear('echo_edge') && !game.ownsGear('echo_edge');
        game.save.gear.owned.push('echo_edge');
        game.equipGear('echo_edge');
        game.tool = 'blade';
        game.facing = 1;
        game.enemies = [];
        game.blade();
        const until = performance.now() + 3000;
        while (!renderer.echoSwingShown && performance.now() < until) await new Promise((r) => requestAnimationFrame(r));
        const shown = renderer.echoSwingShown;
        game.hitStop = 0;
        game.echoSwingT = 0.12;
        return { listed, shown };
      });
      await rp.evaluate(() => { window.__terrabound.game.hitStop = 5; });
      await rp.waitForTimeout(150);
      await rp.screenshot({ path: path.join(out, `${shot}-edge.png`) });
      await rp.evaluate(() => { window.__terrabound.game.hitStop = 0; });
    }
    check(`the Echo edge swing strikes again as a violet ghost (${vw}px)`, !!edge && edge.listed && edge.shown, JSON.stringify(edge));
    check(`an echo afterimage is drawn and walking into it pays a shard (${vw}px)`, !!ghost && ghost.drawn === 1 && ghost.left === 0 && ghost.echo >= 1 && ghost.back === 0, JSON.stringify(ghost));
    check(`the workshop offers a two-tap reboot only after the Logic Warden (${vw}px)`, !offered.before && !!after && after.first.armed && !after.first.on && after.on && after.echo > 200, JSON.stringify({ offered, after }));
    check(`no page errors around the reboot (${vw}px)`, rerrors.length === 0, rerrors.join(' | '));
    await rctx.close();
  }
  // Saw glaive: a real mouse click throws it, it is drawn spinning, and it comes back to the hand.
  for (const [vw, vh, shot] of [[1100, 700, '32-glaive'], [390, 760, '32b-glaive-mobile']]) {
    const tctx = await browser.newContext({ viewport: { width: vw, height: vh } });
    const tp = await tctx.newPage();
    const terrors = [];
    tp.on('pageerror', (e) => terrors.push(e.message));
    await tp.goto(base);
    await tp.waitForFunction(() => window.__terrabound);
    await tp.evaluate(async () => {
      const { game, ui } = window.__terrabound;
      const w = game.world;
      const y = w.padY + 20;
      const x = w.padX;
      for (let dy = -4; dy <= 0; dy++) for (let dx = -8; dx <= 10; dx++) w.set(x + dx, y + dy, 0);
      for (let dx = -8; dx <= 10; dx++) w.set(x + dx, y + 1, 1);
      w.set(x - 3, y, 7);
      w.set(x + 7, y, 7);
      ui.screen = 'play';
      ui.shopOpen = false;
      ui.storyCard = null;
      game.enemies = [];
      Object.assign(game.body, { x: x + 0.5, y: y + 1 - 0.001, vx: 0, vy: 0 });
      game.save.gear.owned.push('saw_glaive');
      game.equipGear('saw_glaive');
      game.tool = 'pistol';
      await new Promise((r) => setTimeout(r, 700));
    });
    const at = await tileToCss(tp, ...(await tp.evaluate(() => { const b = window.__terrabound.game.body; return [Math.floor(b.x) + 4, Math.floor(b.y - 0.8)]; })));
    await holdClick(tp, at.x, at.y);
    const flew = await tp.evaluate(async () => {
      const { game } = window.__terrabound;
      const until = performance.now() + 2000;
      let reach = 0;
      while (performance.now() < until) {
        const s = game.shots.find((o) => o.glaive);
        if (s) reach = Math.max(reach, Math.abs(s.x - game.body.x));
        if (s && reach > 2.5) break;
        await new Promise((r) => requestAnimationFrame(r));
      }
      game.hitStop = 5;
      return reach;
    });
    await tp.waitForTimeout(150);
    await tp.screenshot({ path: path.join(out, `${shot}.png`) });
    const home = await tp.evaluate(async () => {
      const { game } = window.__terrabound;
      game.hitStop = 0;
      const until = performance.now() + 4000;
      while (game.shots.some((o) => o.glaive) && performance.now() < until) await new Promise((r) => requestAnimationFrame(r));
      return !game.shots.some((o) => o.glaive);
    });
    check(`the saw glaive flies out on a click and returns (${vw}px)`, flew > 2.5 && home, JSON.stringify({ flew, home }));
    check(`no page errors around the saw glaive (${vw}px)`, terrors.length === 0, terrors.join(' | '));
    await tctx.close();
  }
  const gctx = await browser.newContext({ viewport: { width: 1100, height: 1040 } });
  const gpage = await gctx.newPage();
  const gerrors = [];
  gpage.on('pageerror', (e) => gerrors.push(e.message));
  await gpage.goto(base + '&gallery=1');
  await gpage.waitForTimeout(300);
  await gpage.screenshot({ path: path.join(out, '10-gallery.png') });
  check('sprite gallery renders without errors', gerrors.length === 0, gerrors.join(' | '));
  await gctx.close();
} catch (e) {
  console.error(e);
  failures.push('exception: ' + (e instanceof Error ? e.message : String(e)));
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\n${failures.length} e2e check(s) failed: ${failures.join('; ')}`);
  process.exit(1);
}
console.log('\nAll e2e checks passed. Screenshots in e2e/out/');
