// Petal Patch — crop and season definitions.
// Every crop is an original invention for this game: its own name, price,
// growth time, favourite season and palette. No commercial game is copied.

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const START_COINS = 40;
export const GOAL_COINS = 300;
export const CAN_MAX = 10;

// One season goal per season: the campaign's milestones on the way to 300.
export const SEASON_GOALS = [60, 140, 220, 300];

export const SEASONS = [
  { name: 'Musim Semi', short: 'SEMI', color: '#7cc46a', soil: '#6b4a2f', bonusCrop: 'stroberi' },
  { name: 'Musim Panas', short: 'PANAS', color: '#f2c14e', soil: '#7a5233', bonusCrop: 'tomat' },
  { name: 'Musim Gugur', short: 'GUGUR', color: '#e08a4e', soil: '#6e452a', bonusCrop: 'labu' },
  { name: 'Musim Dingin', short: 'DINGIN', color: '#8fb8d8', soil: '#5d4030', bonusCrop: 'wortel' },
];

export const CROPS = {
  wortel: {
    id: 'wortel', name: 'Wortel Kilat', short: 'Wortel', cost: 3, growDays: 1, sell: 6,
    leaf: '#58a34c', fruit: '#e8722a', sprout: '#7cc46a',
    tip: 'Tumbuh 1 hari. Murah, cepat, untung kecil.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat Mentari', short: 'Tomat', cost: 6, growDays: 2, sell: 16,
    leaf: '#3f8f3a', fruit: '#e23b2e', sprout: '#7cc46a',
    tip: 'Tumbuh 2 hari. Rajanya Musim Panas.',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi Embun', short: 'Stroberi', cost: 9, growDays: 2, sell: 22,
    leaf: '#2f7d32', fruit: '#ef4d6d', sprout: '#8fd07a',
    tip: 'Tumbuh 2 hari. Manis di Musim Semi.',
  },
  labu: {
    id: 'labu', name: 'Labu Raksasa', short: 'Labu', cost: 12, growDays: 3, sell: 34,
    leaf: '#4c8a3f', fruit: '#ef8f2e', sprout: '#7cc46a',
    tip: 'Tumbuh 3 hari. Panen besar Musim Gugur.',
  },
};

export const CROP_ORDER = ['wortel', 'tomat', 'stroberi', 'labu'];

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// A crop sold in its favourite season pays 50% more: the real choice is
// what to plant now versus what the coming season rewards.
export function sellPrice(crop, day) {
  if (SEASONS[seasonOf(day)].bonusCrop === crop.id) return Math.round(crop.sell * 1.5);
  return crop.sell;
}

export function isBonusCrop(cropId, day) {
  return SEASONS[seasonOf(day)].bonusCrop === cropId;
}
