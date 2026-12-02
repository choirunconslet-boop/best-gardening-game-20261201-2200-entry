// Petal Patch — garden state and rules.
// One file, one job: what a plot holds and what a day does to it.
// The renderer never changes state; the input layer only calls these.

import {
  CROPS, CROP_ORDER, SEASONS, TOTAL_DAYS, GOAL_COINS, START_COINS, CAN_MAX,
  SEASON_GOALS, seasonOf, sellPrice,
} from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, weed: false, pest: false };
}

export function newGameState() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    screen: 'title', // title | play | summary | over
    day: 1,
    coins: START_COINS,
    seeds: { wortel: 4, tomat: 2, stroberi: 1, labu: 0 },
    harvest: { wortel: 0, tomat: 0, stroberi: 0, labu: 0 },
    earned: 0,
    water: CAN_MAX,
    tool: 'seed', // seed | water | harvest | shovel
    seed: 'wortel',
    plots,
    log: ['Selamat datang di Petal Patch!', 'Tanam benih, siram tiap hari, panen tepat musim.'],
    summary: [],
    won: false,
    broke: false,
    stats: { planted: 0, watered: 0, harvested: 0, pestsRemoved: 0, weedsCleared: 0 },
  };
}

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 4) state.log.shift();
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].growDays;
}

// Plant the selected seed on an empty, weed-free plot.
export function plantAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return 'no-plot';
  if (plot.pest) { removePest(state, index); return 'pest'; }
  if (plot.weed) return 'weed';
  if (plot.crop) return 'occupied';
  const crop = CROPS[state.seed];
  if (state.seeds[state.seed] <= 0) return 'no-seed';
  state.seeds[state.seed] -= 1;
  plot.crop = state.seed;
  plot.growth = 0;
  plot.moisture = 0;
  state.stats.planted += 1;
  log(state, `Menanam ${crop.name}.`);
  return 'planted';
}

// Water a plot: +1 moisture (max 2), so a double watering carries growth
// into the next day even without another visit.
export function waterAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return 'no-plot';
  if (plot.pest) { removePest(state, index); return 'pest'; }
  if (state.water <= 0) return 'no-water';
  if (plot.moisture >= 2) return 'wet';
  state.water -= 1;
  plot.moisture += 1;
  state.stats.watered += 1;
  return 'watered';
}

// Harvest a mature crop: it sells at once, at the season price.
export function harvestAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return 'no-plot';
  if (plot.pest) { removePest(state, index); return 'pest'; }
  if (!plot.crop) return 'empty';
  if (!isMature(plot)) return 'growing';
  const crop = CROPS[plot.crop];
  const price = sellPrice(crop, state.day);
  state.coins += price;
  state.earned += price;
  state.harvest[plot.crop] += 1;
  state.stats.harvested += 1;
  log(state, `Panen ${crop.name} +${price} koin.`);
  state.plots[index] = emptyPlot();
  return 'harvested';
}

// The shovel clears a weed (or an unwanted young crop).
export function clearAt(state, index) {
  const plot = state.plots[index];
  if (!plot) return 'no-plot';
  if (plot.pest) { removePest(state, index); return 'pest'; }
  if (plot.weed) {
    plot.weed = false;
    state.stats.weedsCleared += 1;
    log(state, 'Gulma dicabut.');
    return 'cleared';
  }
  if (plot.crop && !isMature(plot)) {
    state.plots[index] = emptyPlot();
    log(state, 'Tanaman muda dicabut.');
    return 'cleared';
  }
  return 'nothing';
}

export function removePest(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.pest) return false;
  plot.pest = false;
  state.stats.pestsRemoved += 1;
  log(state, 'Ulat diusir dari bedeng!');
  return true;
}

export function refillCan(state) {
  if (state.water >= CAN_MAX) return 'full';
  state.water = CAN_MAX;
  log(state, 'Kendi diisi penuh dari sumur.');
  return 'refilled';
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return 'no-crop';
  if (state.coins < crop.cost) return 'no-coins';
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  log(state, `Beli 1 benih ${crop.name} (-${crop.cost}).`);
  return 'bought';
}

// Overnight: watered crops grow one stage, moisture dries by one,
// weeds and caterpillars may appear, the season may turn.
export function endDay(state, random) {
  const lines = [];
  let grew = 0;
  let dried = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      if (plot.moisture > 0) {
        if (plot.growth < CROPS[plot.crop].growDays) {
          plot.growth += 1;
          grew += 1;
        }
        plot.moisture -= 1;
      } else {
        dried += 1;
      }
      if (plot.pest && plot.growth > 0) {
        plot.growth -= 1;
        lines.push(`Ulat menggigit ${CROPS[plot.crop].name}!`);
      }
    }
  }
  if (grew > 0) lines.push(`${grew} tanaman tumbuh semalam.`);
  if (dried > 0) lines.push(`${dried} tanaman kehausan (tidak disiram).`);

  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (!plot.crop && !plot.weed && random() < 0.12) {
      plot.weed = true;
      lines.push('Gulma tumbuh di bedeng kosong.');
    } else if (plot.crop && !plot.pest && !isMature(plot) && random() < 0.08) {
      plot.pest = true;
      lines.push(`Ulat muncul di ${CROPS[plot.crop].name}!`);
    }
  }

  state.day += 1;
  const seasonChanged = state.day <= TOTAL_DAYS && (state.day - 1) % 7 === 0;
  if (seasonChanged) {
    const season = SEASONS[seasonOf(state.day)];
    lines.push(`${season.name} tiba! Bonus panen: ${CROPS[season.bonusCrop].name}.`);
  }
  const goal = SEASON_GOALS[seasonOf(Math.min(state.day, TOTAL_DAYS))];
  if (state.coins >= goal && state.day <= TOTAL_DAYS) {
    lines.push(`Target musim tercapai: ${state.coins} koin!`);
  }

  state.summary = lines;
  if (state.day > TOTAL_DAYS) {
    state.screen = 'over';
    state.won = state.coins >= GOAL_COINS;
  } else if (isBroke(state)) {
    state.screen = 'over';
    state.won = false;
    state.broke = true;
  } else {
    state.screen = 'summary';
  }
  return lines;
}

export function isBroke(state) {
  if (state.coins >= CROPS.wortel.cost) return false;
  if (CROP_ORDER.some((id) => state.seeds[id] > 0)) return false;
  if (state.plots.some((p) => p.crop)) return false;
  return true;
}

export function goalForDay(day) {
  return SEASON_GOALS[seasonOf(Math.min(day, TOTAL_DAYS))];
}
