// Lantern Tide world rules: three spots, four hours, cast zones and gear.
// Spot, hour and cast zone together decide which fish can bite, so where and
// when you cast matters as much as how you fight. Gear changes the cast
// itself: rods reach farther, lines hold more tension, lures draw rarer fish.

import { SPECIES, RARITY_WEIGHT } from './species.js';

export const SPOTS = [
  { id: 'shallows', name: 'Reed Shallows', tag: 'calm · small fish, reed kings at dawn' },
  { id: 'pier', name: 'Lantern Pier', tag: 'lantern light · koi and bass at dusk' },
  { id: 'deep', name: 'Deep Channel', tag: 'dark water · eels and lanternfish at night' },
];

export const TIMES = [
  { id: 'dawn', name: 'Dawn', clock: '05:50', sky: ['#f7c873', '#f2e3b3'], water: ['#7fb5a8', '#3f7d78'], sun: 0.22 },
  { id: 'day', name: 'Day', clock: '12:20', sky: ['#8fd0f2', '#dff4fb'], water: ['#5aa7c7', '#2e6f96'], sun: 0.55 },
  { id: 'dusk', name: 'Dusk', clock: '18:35', sky: ['#e8845a', '#7a4a72'], water: ['#5a6b9e', '#2e3a63'], sun: 0.8 },
  { id: 'night', name: 'Night', clock: '23:10', sky: ['#141d38', '#27355c'], water: ['#22345c', '#101c38'], sun: -1 },
];

export const ZONE_NAMES = ['near water', 'mid water', 'far water'];

export const GEAR = {
  rods: [
    { name: 'Bamboo Rod', price: 0, reach: 1, blurb: 'the family rod' },
    { name: 'Cedar Rod', price: 60, reach: 1.18, blurb: '+18% cast reach' },
    { name: 'Lantern Rod', price: 160, reach: 1.38, blurb: '+38% cast reach' },
  ],
  lines: [
    { name: 'Hemp Line', price: 0, cap: 100, blurb: 'snaps if you bully it' },
    { name: 'Braided Line', price: 50, cap: 125, blurb: '+25% tension cap' },
    { name: 'Moonwire Line', price: 140, cap: 155, blurb: '+55% tension cap' },
  ],
  lures: [
    { name: 'Bread Crumb', price: 0, rare: 1, bite: 1, blurb: 'honest bait' },
    { name: 'Glow Moth', price: 70, rare: 1.7, bite: 0.8, blurb: 'rare x1.7, faster bites' },
    { name: 'Ember Spinner', price: 180, rare: 2.6, bite: 0.62, blurb: 'rare x2.6, fastest bites' },
  ],
};

// Cast power 0..1 (times rod reach, pushed by wind) lands in a zone.
export function castZone(power, reach, wind) {
  const dist = power * reach + wind * 0.03;
  if (dist < 0.42) return 0;
  if (dist < 0.78) return 1;
  return 2;
}

export function castDistanceM(power, reach, wind) {
  return Math.round(6 + (power * reach + wind * 0.03) * 46);
}

// Weighted species pick for this spot/hour/zone. Rare fish need the right
// combination; a lure and release-luck multiply only the rare end.
export function pickSpecies(spot, time, zone, lureRare, luck, rng) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = s.spot[spot] * s.time[time] * s.zone[zone] * RARITY_WEIGHT[s.rarity];
    if (s.rarity !== 'Common') w *= lureRare * luck;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// Size is rolled on a curve so trophies (top of the range) stay special.
export function rollCatch(species, rng) {
  const t = Math.pow(rng(), 1.35);
  const cm = Math.round(species.cm[0] + t * (species.cm[1] - species.cm[0]));
  const kg = Math.max(0.05, Math.pow(cm / 38, 3) * 0.9);
  const trophy = t > 0.86;
  const coins = Math.round(species.coins * (0.55 + t * 1.15) * (trophy ? 1.6 : 1));
  return { species, cm, kg: Math.round(kg * 100) / 100, coins, trophy, sizeT: t };
}

export function seededRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
