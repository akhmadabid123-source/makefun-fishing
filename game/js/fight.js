// The reel fight, pure rules with no DOM: a hooked fish telegraphs every
// surge before it runs. Reel while it rests and keep tension in the sweet
// zone to drain its stamina; reel through a surge and the line snaps, give
// slack during a surge and the hook slips. Reading beats mashing.

export const FIGHT_PHASES = ['lull', 'warn', 'surge'];

export function createFight(catchRoll, lineCap) {
  const strength = 0.55 + catchRoll.sizeT * 0.9 +
    ({ Common: 0, Uncommon: 0.18, Rare: 0.38, Epic: 0.62, Legendary: 0.95 })[catchRoll.species.rarity];
  return {
    catchRoll,
    lineCap,
    strength,
    distance: 34 + catchRoll.sizeT * 30, // metres of line out
    stamina: 100,
    tension: 30,
    phase: 'lull',
    phaseT: 1.6,
    surgeCount: 0,
    state: 'fighting', // fighting | landed | snapped | slipped
    jumpT: 0,
  };
}

export function tensionZone(tension, lineCap) {
  const t = tension / lineCap;
  if (t < 0.28) return 'slack';
  if (t < 0.78) return 'sweet';
  if (t < 0.95) return 'strained';
  return 'red';
}

// One step. reeling = player holds reel; dt seconds; rng for phase lengths.
export function stepFight(f, reeling, dt, rng) {
  if (f.state !== 'fighting') return f;
  f.phaseT -= dt;
  f.jumpT = Math.max(0, f.jumpT - dt);

  if (f.phaseT <= 0) {
    if (f.phase === 'lull') { f.phase = 'warn'; f.phaseT = 0.85; }
    else if (f.phase === 'warn') {
      f.phase = 'surge'; f.phaseT = 0.9 + rng() * 0.7; f.surgeCount++; f.jumpT = 0.8;
    } else { f.phase = 'lull'; f.phaseT = 1.5 + rng() * 1.6 - Math.min(0.7, f.strength * 0.25); }
  }

  const surgePull = f.phase === 'surge' ? 62 * f.strength : f.phase === 'warn' ? 14 * f.strength : 4;
  const reelPull = reeling ? 46 : -34; // holding loads the line, easing sheds it
  f.tension += (surgePull + reelPull - (f.tension - 30) * 0.9) * dt;
  f.tension = Math.max(0, f.tension);

  const zone = tensionZone(f.tension, f.lineCap);
  if (f.tension >= f.lineCap) { f.state = 'snapped'; return f; }
  if (f.phase === 'surge' && zone === 'slack' && f.distance > 18) { f.state = 'slipped'; return f; }

  if (reeling && f.phase !== 'surge') {
    const gain = zone === 'sweet' ? 7.5 : zone === 'strained' ? 4.5 : 2.2;
    f.distance -= gain * dt;
    f.stamina -= (zone === 'sweet' ? 13 : 6) * dt / f.strength;
  } else if (f.phase === 'surge') {
    f.distance += 5.5 * f.strength * dt; // a surge takes line back
    f.stamina -= 3.5 * dt;
  } else {
    f.stamina -= 1.2 * dt;
  }
  f.stamina = Math.max(0, f.stamina);
  if (f.distance <= 3 || (f.stamina <= 0 && f.distance <= 16)) f.state = 'landed';
  return f;
}
