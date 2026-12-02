// Petal Patch — screenshot staging presets (?shot=name).
// Each preset builds a fixed, deterministic garden state through the
// game's own rules data, so a screenshot is a real render of the code:
// beds with crops at several stages, the watering can in hand, the seed
// and harvest inventories, and the season calendar on screen.
// Nothing here is shown to the player unless the query asks for it.

import { CROPS } from './crops.js';
import { emptyPlot, newGameState, log } from './garden.js';

function setPlot(state, index, crop, growth, moisture) {
  const plot = emptyPlot();
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  state.plots[index] = plot;
}

// Cover: a busy mid-summer garden — sprouts, bushes and mature crops,
// the can in hand over a thirsty plot, a weed and a caterpillar.
function stageGarden(state) {
  state.screen = 'play';
  state.day = 10;
  state.coins = 127;
  state.earned = 118;
  state.water = 6;
  state.seeds = { wortel: 5, tomat: 3, stroberi: 2, labu: 1 };
  state.harvest = { wortel: 6, tomat: 4, stroberi: 2, labu: 0 };
  state.tool = 'water';
  setPlot(state, 0, 'wortel', 1, 1);
  setPlot(state, 1, 'tomat', 2, 1);
  setPlot(state, 2, 'stroberi', 1, 0);
  setPlot(state, 3, 'labu', 2, 2);
  setPlot(state, 4, 'tomat', 1, 1);
  setPlot(state, 6, 'wortel', 1, 0);
  setPlot(state, 7, 'stroberi', 2, 1);
  setPlot(state, 8, 'labu', 3, 1);
  setPlot(state, 9, 'tomat', 2, 0);
  setPlot(state, 12, 'wortel', 0, 1);
  setPlot(state, 13, 'labu', 1, 0);
  setPlot(state, 14, 'stroberi', 2, 2);
  setPlot(state, 18, 'tomat', 2, 1);
  setPlot(state, 19, 'wortel', 1, 1);
  state.plots[5].weed = true;
  state.plots[9].pest = true;
  log(state, 'Musim Panas tiba! Bonus panen: Tomat Mentari.');
  log(state, 'Ulat muncul di Tomat Mentari!');
  return { x: 560, y: 330 };
}

// Early spring: the first planting, sprouts just showing.
function stagePlant(state) {
  state.screen = 'play';
  state.day = 2;
  state.coins = 31;
  state.earned = 0;
  state.water = 9;
  state.seeds = { wortel: 2, tomat: 2, stroberi: 1, labu: 0 };
  state.harvest = { wortel: 0, tomat: 0, stroberi: 0, labu: 0 };
  state.tool = 'seed';
  state.seed = 'tomat';
  setPlot(state, 0, 'wortel', 1, 1);
  setPlot(state, 1, 'wortel', 0, 1);
  setPlot(state, 6, 'tomat', 1, 1);
  setPlot(state, 7, 'stroberi', 1, 0);
  log(state, 'Menanam Wortel Kilat.');
  log(state, 'Menanam Tomat Mentari.');
  return { x: 480, y: 240 };
}

// Autumn harvest: mature pumpkins and tomatoes, a full harvest basket.
function stageHarvest(state) {
  state.screen = 'play';
  state.day = 18;
  state.coins = 214;
  state.earned = 296;
  state.water = 4;
  state.seeds = { wortel: 3, tomat: 1, stroberi: 0, labu: 2 };
  state.harvest = { wortel: 11, tomat: 8, stroberi: 5, labu: 3 };
  state.tool = 'harvest';
  setPlot(state, 0, 'labu', 3, 1);
  setPlot(state, 1, 'tomat', 2, 1);
  setPlot(state, 2, 'labu', 3, 0);
  setPlot(state, 3, 'stroberi', 2, 1);
  setPlot(state, 6, 'tomat', 2, 1);
  setPlot(state, 7, 'labu', 2, 2);
  setPlot(state, 8, 'wortel', 1, 1);
  setPlot(state, 12, 'labu', 3, 1);
  setPlot(state, 13, 'tomat', 2, 0);
  setPlot(state, 14, 'stroberi', 2, 1);
  setPlot(state, 19, 'labu', 3, 1);
  log(state, 'Panen Labu Raksasa +51 koin.');
  log(state, 'Musim Gugur tiba! Bonus panen: Labu Raksasa.');
  return { x: 700, y: 330 };
}

// The last day: the campaign won, the score panel over the garden.
function stageWinter(state) {
  state.screen = 'over';
  state.day = 28;
  state.coins = 312;
  state.earned = 402;
  state.won = true;
  state.water = 3;
  state.seeds = { wortel: 2, tomat: 1, stroberi: 1, labu: 0 };
  state.harvest = { wortel: 18, tomat: 12, stroberi: 9, labu: 6 };
  state.stats = { planted: 46, watered: 58, harvested: 45, pestsRemoved: 5, weedsCleared: 8 };
  setPlot(state, 0, 'wortel', 1, 0);
  setPlot(state, 1, 'tomat', 2, 0);
  setPlot(state, 6, 'labu', 2, 0);
  setPlot(state, 7, 'stroberi', 2, 0);
  return { x: 640, y: 360 };
}

// A lively garden behind the title screen, so the first thing a player
// sees is a garden in full growth rather than empty beds. The demo is
// only a backdrop: starting the game replaces it with a fresh garden.
export function stageDemoGarden(state) {
  const fresh = newGameState();
  stageGarden(fresh);
  fresh.screen = 'title';
  Object.assign(state, fresh);
}

const STAGES = { garden: stageGarden, plant: stagePlant, harvest: stageHarvest, winter: stageWinter };

// Read ?shot=<name> from the page URL and stage the game for a
// screenshot. Returns the mouse position the shot wants, or null.
export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !(name in STAGES)) return null;
  const fresh = newGameState();
  const mouse = STAGES[name](fresh);
  Object.assign(state, fresh);
  return mouse;
}
