// Lantern Tide species book: twelve fish, each with a home spot, a favourite
// hour, a cast zone, a size range and a coin value. Rarity colours are shared
// by the catch card, the catch log and the logbook so a fish reads the same
// everywhere it appears.

export const RARITY_COLORS = {
  Common: '#b8c7ce',
  Uncommon: '#7fd08a',
  Rare: '#5db9e8',
  Epic: '#c792ea',
  Legendary: '#ffd54a',
};

// spot: 0 Reed Shallows, 1 Lantern Pier, 2 Deep Channel
// time: 0 Dawn, 1 Day, 2 Dusk, 3 Night ; zone: 0 near, 1 mid, 2 far
export const SPECIES = [
  { id: 'reedling', name: 'Reedling', rarity: 'Common', spot: [9, 3, 1], time: [6, 8, 5, 1], zone: [9, 4, 1], cm: [14, 26], coins: 4, body: '#9db38a', belly: '#e6eccf', pattern: 'bars', hint: 'Reed Shallows, any daylight' },
  { id: 'sunperch', name: 'Sun Perch', rarity: 'Common', spot: [7, 6, 2], time: [7, 9, 6, 1], zone: [6, 7, 3], cm: [18, 34], coins: 6, body: '#e8b64c', belly: '#f7e3ae', pattern: 'bars', hint: 'Warm shallows by day' },
  { id: 'dockminnow', name: 'Dock Minnow', rarity: 'Common', spot: [4, 9, 3], time: [8, 7, 7, 3], zone: [9, 5, 1], cm: [10, 19], coins: 3, body: '#a9c6d8', belly: '#eef6fa', pattern: 'stripe', hint: 'Under the pier, close in' },
  { id: 'mossback', name: 'Mossback Carp', rarity: 'Uncommon', spot: [8, 4, 3], time: [6, 6, 8, 2], zone: [4, 8, 5], cm: [34, 58], coins: 14, body: '#7d9b5e', belly: '#d9e4b8', pattern: 'scales', hint: 'Reeds at dusk, mid cast' },
  { id: 'duskbass', name: 'Dusk Bass', rarity: 'Uncommon', spot: [3, 9, 5], time: [4, 3, 10, 3], zone: [3, 8, 6], cm: [36, 62], coins: 18, body: '#5e7f8c', belly: '#dfe9e4', pattern: 'stripe', hint: 'Lantern Pier as light fails' },
  { id: 'glasspike', name: 'Glass Pike', rarity: 'Rare', spot: [5, 4, 8], time: [8, 5, 7, 2], zone: [2, 6, 9], cm: [48, 84], coins: 34, body: '#bfe6ea', belly: '#f2fbfc', pattern: 'pike', hint: 'Far water, dawn or dusk' },
  { id: 'emberkoi', name: 'Ember Koi', rarity: 'Epic', spot: [4, 9, 4], time: [3, 2, 10, 4], zone: [2, 7, 8], cm: [44, 78], coins: 72, body: '#f4f0e6', belly: '#ffffff', pattern: 'koi', hint: 'Pier lanterns at dusk' },
  { id: 'lanterneel', name: 'Lantern Eel', rarity: 'Rare', spot: [1, 4, 10], time: [1, 1, 4, 10], zone: [1, 5, 9], cm: [52, 96], coins: 40, body: '#3d4a6b', belly: '#8fa3c8', pattern: 'eel', hint: 'Deep Channel, far, after dark' },
  { id: 'moonfin', name: 'Moonfin', rarity: 'Epic', spot: [2, 5, 9], time: [2, 1, 5, 10], zone: [1, 6, 9], cm: [40, 70], coins: 84, body: '#c9d4f2', belly: '#f4f7ff', pattern: 'moon', hint: 'Night, deep, far cast' },
  { id: 'whiskercat', name: 'Whisker Catfish', rarity: 'Uncommon', spot: [6, 5, 7], time: [4, 4, 7, 8], zone: [3, 7, 7], cm: [42, 80], coins: 22, body: '#6b6257', belly: '#cfc4ae', pattern: 'catfish', hint: 'Bottom water, evening on' },
  { id: 'deeplantern', name: 'Deep Lanternfish', rarity: 'Epic', spot: [0, 2, 10], time: [1, 1, 3, 10], zone: [0, 3, 10], cm: [30, 52], coins: 96, body: '#2c3550', belly: '#7e90b8', pattern: 'lantern', hint: 'Only deep, far, at night' },
  { id: 'kingofreeds', name: 'King of Reeds', rarity: 'Legendary', spot: [10, 5, 3], time: [10, 1, 9, 1], zone: [1, 5, 10], cm: [72, 118], coins: 220, body: '#d9a441', belly: '#f7e2ae', pattern: 'king', hint: 'Far reeds at first or last light' },
];

export const RARITY_WEIGHT = { Common: 1, Uncommon: 0.62, Rare: 0.34, Epic: 0.16, Legendary: 0.055 };

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
