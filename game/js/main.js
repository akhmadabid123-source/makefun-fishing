// Lantern Tide main loop: charge a cast, read the bobber (nibbles lie, the
// bite shows "!"), hook inside the window, then fight the telegraphed surge.
// Spots and hours rotate the fish; kept fish price the day in the log, and
// released fish raise your luck for the next rare one.

import { SPECIES, speciesById } from './species.js';
import { GEAR, castZone, castDistanceM, pickSpecies, rollCatch, seededRng } from './world.js';
import { createFight, stepFight } from './fight.js';
import { SoundBank } from './audio.js';
import { drawGame, VIEW_W, VIEW_H } from './renderer.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
const params = new URLSearchParams(location.search);
const rng = params.has('seed') ? seededRng(Number(params.get('seed'))) : Math.random;

const g = {
  spot: 1, time: 2, phase: 'idle', panel: 'log', shot: params.get('shot') || '',
  coins: 40, caught: 0, dayWorth: 0, log: [], book: {},
  gear: { rod: 0, line: 0, lure: 0 },
  owned: { rod: [0], line: [0], lure: [0] },
  wind: 1, luck: 1, power: 0, charging: false, zone: 1,
  bobber: { x: 640, y: 462 }, nibble: false,
  waitT: 0, biteT: 0, castT: 0, fight: null, catchRoll: null,
  banner: '', message: 'Dusk on the pier — the koi hour. Hold SPACE to cast.',
  t: 0, reelHeld: false, clickRows: [],
};

function gearNow() {
  return {
    rod: GEAR.rods[g.gear.rod],
    line: GEAR.lines[g.gear.line],
    lure: GEAR.lures[g.gear.lure],
  };
}

function startCast() {
  const { rod } = gearNow();
  g.zone = castZone(g.power, rod.reach, g.wind);
  const dist = castDistanceM(g.power, rod.reach, g.wind);
  g.bobber.x = 400 + g.power * rod.reach * 470 + g.wind * 14;
  g.bobber.y = 462;
  g.phase = 'casting'; g.castT = 0.55;
  g.banner = '';
  g.message = `Cast ${dist} m into the ${['near', 'mid', 'far'][g.zone]} water…`;
  sound.castWhoosh();
}

function beginWait() {
  const { lure } = gearNow();
  g.phase = 'waiting';
  g.waitT = (2.2 + rng() * 4.5) * lure.bite;
  g.nibble = false;
  sound.plop();
}

function hookFish() {
  const { line, lure } = gearNow();
  const species = pickSpecies(g.spot, g.time, g.zone, lure.rare, g.luck, rng);
  const roll = rollCatch(species, rng);
  g.fight = createFight(roll, line.cap);
  g.phase = 'fight';
  g.banner = `${species.name.toUpperCase()} ON THE LINE!`;
  g.message = '';
  sound.hookSet(); sound.splash();
}

function landFish() {
  g.catchRoll = g.fight.catchRoll;
  g.phase = 'caught';
  g.banner = '';
  sound.catchFanfare(['Rare', 'Epic', 'Legendary'].includes(g.catchRoll.species.rarity));
}

function settleCatch(keep) {
  const c = g.catchRoll;
  g.caught++;
  const rec = g.book[c.species.id] || { best: 0, count: 0 };
  rec.best = Math.max(rec.best, c.cm); rec.count++;
  g.book[c.species.id] = rec;
  if (keep) {
    g.coins += c.coins; g.dayWorth += c.coins;
    g.log.push({ species: c.species, cm: c.cm, coins: c.coins, trophy: c.trophy });
    g.message = `Kept the ${c.species.name}: +${c.coins} coins. Day's worth ${g.dayWorth}c.`;
    sound.coin();
  } else {
    g.luck = Math.min(2.2, g.luck + 0.45);
    g.message = `Released the ${c.species.name}. Rare-fish luck x${g.luck.toFixed(1)} next cast.`;
    sound.splash();
  }
  g.catchRoll = null; g.fight = null; g.phase = 'idle'; g.power = 0;
  g.wind = Math.floor(rng() * 5) - 2;
  // the hour turns as the day goes on
  if (g.caught % 4 === 0) g.time = (g.time + 1) % 4;
}

function loseFish(why) {
  g.message = why;
  g.fight = null; g.phase = 'idle'; g.banner = ''; g.power = 0;
  sound.snap();
}

function update(dt) {
  g.t += dt;
  if (g.phase === 'idle' && g.charging) {
    g.power = Math.min(1, g.power + dt * 0.85);
  } else if (g.phase === 'casting') {
    g.castT -= dt;
    if (g.castT <= 0) beginWait();
  } else if (g.phase === 'waiting') {
    g.waitT -= dt;
    const wasNibble = g.nibble;
    g.nibble = g.waitT < 1.6 && Math.sin(g.t * 9) > 0.55;
    if (g.nibble && !wasNibble) sound.nibble();
    if (g.waitT <= 0) {
      g.phase = 'bite'; g.biteT = 0.85; g.nibble = false;
      sound.biteDing();
    }
  } else if (g.phase === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) { g.phase = 'idle'; g.message = 'Too slow — it spat the hook. Cast again.'; }
  } else if (g.phase === 'fight' && g.fight) {
    const before = g.fight.phase;
    stepFight(g.fight, g.reelHeld, dt, rng);
    if (g.reelHeld && Math.random() < dt * 14) sound.reelClick();
    if (g.fight.phase === 'surge' && before !== 'surge') sound.splash();
    if (g.fight.state === 'landed') landFish();
    else if (g.fight.state === 'snapped') loseFish('SNAP! You reeled through the surge — ease off when it warns.');
    else if (g.fight.state === 'slipped') loseFish('It slipped the hook — keep some tension while it surges.');
  }
}

function pressAction() {
  sound.ensure();
  if (g.phase === 'idle') { g.charging = true; g.power = 0; }
  else if (g.phase === 'bite') hookFish();
  else if (g.phase === 'waiting') {
    g.phase = 'idle';
    g.message = 'Too eager — that was only a nibble. Wait for the !';
  } else if (g.phase === 'fight') g.reelHeld = true;
}
function releaseAction() {
  if (g.phase === 'idle' && g.charging) { g.charging = false; startCast(); }
  g.reelHeld = false;
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); pressAction(); }
  else if (k >= '1' && k <= '3' && g.phase === 'idle') { g.spot = Number(k) - 1; g.message = ''; }
  else if (['q', 'w', 'e', 'r'].includes(k) && g.phase === 'idle' && !(g.phase === 'caught' && k === 'r')) {
    if (g.phase !== 'caught') g.time = 'qwer'.indexOf(k);
  }
  if (k === 'r' && g.phase === 'caught') settleCatch(false);
  else if (k === 'k' && g.phase === 'caught') settleCatch(true);
  else if (k === 'l') g.panel = 'log';
  else if (k === 'b') g.panel = 'book';
  else if (k === 's') g.panel = 'shop';
  else if (k === 'm') { sound.muted = !sound.muted; g.message = sound.muted ? 'Sound off.' : 'Sound on.'; }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') releaseAction();
});

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height };
}
canvas.addEventListener('mousedown', (e) => {
  const { x, y } = canvasPos(e);
  if (x >= 972) { // panel: tabs + shop rows
    if (y > 50 && y < 92) g.panel = ['log', 'book', 'shop'][Math.min(2, Math.floor((x - 990) / 92))];
    else if (g.panel === 'shop') shopClick(y);
    return;
  }
  if (g.phase === 'caught') {
    if (y > 520 && y < 558 && x > 266 && x < 456) settleCatch(true);
    else if (y > 520 && y < 558 && x > 516 && x < 706) settleCatch(false);
    return;
  }
  if (y > 70 && y < 114 && g.phase === 'idle') {
    if (x < 640) g.spot = Math.max(0, Math.min(2, Math.floor((x - 16) / 212)));
    else g.time = Math.max(0, Math.min(3, Math.floor((x - 668) / 74)));
    return;
  }
  pressAction();
});
window.addEventListener('mouseup', releaseAction);

function shopClick(y) {
  const rows = [['rod', GEAR.rods], ['line', GEAR.lines], ['lure', GEAR.lures]];
  let yy = 140;
  for (const [key, items] of rows) {
    yy += 8;
    for (let i = 0; i < items.length; i++) {
      yy += 40;
      if (y > yy - 18 && y < yy + 20) {
        if (g.owned[key].includes(i)) { g.gear[key] = i; g.message = `${items[i].name} equipped.`; }
        else if (g.coins >= items[i].price) {
          g.coins -= items[i].price; g.owned[key].push(i); g.gear[key] = i;
          g.message = `Bought the ${items[i].name} — feel the cast change.`;
          sound.coin();
        } else g.message = `The ${items[i].name} costs ${items[i].price}c — keep a few more fish.`;
        return;
      }
    }
    yy += 36;
  }
}

// --- screenshot staging: real states, frozen timers, same code path ---
function stageShot(name) {
  const logSeed = [
    ['glasspike', 61, 58, true], ['duskbass', 48, 21, false], ['sunperch', 27, 7, false],
    ['mossback', 44, 16, false], ['dockminnow', 16, 4, false], ['whiskercat', 57, 26, false],
    ['reedling', 21, 5, false],
  ];
  const fillLog = () => {
    g.log = logSeed.map(([id, cm, coins, trophy]) => ({ species: speciesById(id), cm, coins, trophy }));
    g.caught = 7; g.dayWorth = 212; g.coins = 184;
    logSeed.forEach(([id, cm]) => { g.book[id] = { best: cm, count: 1 }; });
  };
  if (name === 'cover') {
    fillLog();
    g.spot = 1; g.time = 2; g.panel = 'log'; g.wind = 2;
    const roll = { species: speciesById('emberkoi'), cm: 66, kg: 3.16, coins: 96, trophy: true, sizeT: 0.88 };
    g.fight = createFight(roll, GEAR.lines[1].cap);
    Object.assign(g.fight, { phase: 'warn', phaseT: 999, tension: 92, distance: 52, stamina: 40, jumpT: 0.8 });
    g.gear = { rod: 1, line: 1, lure: 1 };
    g.owned = { rod: [0, 1], line: [0, 1], lure: [0, 1] };
    g.phase = 'fight';
    g.banner = 'EMBER KOI ON THE LINE!';
  } else if (name === 'cast') {
    fillLog();
    g.spot = 0; g.time = 0; g.panel = 'log'; g.wind = 1; g.zone = 2;
    g.phase = 'bite'; g.biteT = 999;
    g.bobber = { x: 760, y: 466 };
    g.message = 'Far water at dawn — the King of Reeds hour.';
  } else if (name === 'catch') {
    fillLog();
    g.spot = 1; g.time = 2; g.panel = 'book';
    g.catchRoll = { species: speciesById('emberkoi'), cm: 66, kg: 3.16, coins: 96, trophy: true, sizeT: 0.88 };
    g.phase = 'caught';
  } else if (name === 'shop') {
    fillLog();
    g.spot = 2; g.time = 3; g.panel = 'shop'; g.zone = 2; g.wind = -1;
    g.gear = { rod: 1, line: 1, lure: 1 };
    g.owned = { rod: [0, 1], line: [0, 1], lure: [0, 1] };
    g.phase = 'waiting'; g.waitT = 999; g.nibble = true;
    g.bobber = { x: 800, y: 466 };
    g.message = 'Deep Channel at night — lanternfish water.';
  }
  g.t = 2.4;
}
if (g.shot) stageShot(g.shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!g.shot) update(dt);
  else g.t += dt * 0.25; // gentle water shimmer only; staged state stays put
  drawGame(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// exposed for local balance checks
window.__lanternTide = { g, SPECIES, pickSpecies, rollCatch, createFight, stepFight };
