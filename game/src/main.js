// Petal Patch — bootstrap and game loop.
// One file, one job: own the state, run the frame, and translate taps
// into the garden rules. All drawing lives in render.js, all rules in
// garden.js, all input in input.js.

import { CROPS, TOTAL_DAYS, GOAL_COINS } from './crops.js';
import {
  newGameState, plantAt, waterAt, harvestAt, clearAt, refillCan,
  buySeed, endDay, log,
} from './garden.js';
import { drawGame } from './render.js';
import { createInput, tapAction } from './input.js';
import { applyShot, stageDemoGarden } from './shots.js';
import { playSound, toggleMute, isMuted } from './audio.js';
import { plotRect } from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = newGameState();
const particles = [];
const input = createInput(canvas, {
  onTap,
  onSelectSeed,
  onSelectTool,
  onEndDay,
  onRefillOrRestart,
  onToggleMute,
});

// A screenshot preset stages the garden and places the mouse for the shot.
// With no preset, the title screen shows a lively demo garden behind it.
const shotMouse = applyShot(state);
let titleDemo = false;
if (shotMouse) {
  input.mouse = shotMouse;
  input.hoverPlot = -1;
} else {
  stageDemoGarden(state);
  titleDemo = true;
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 70;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.7, maxLife: 0.7,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function applyTool(index) {
  const center = plotCenter(index);
  if (state.tool === 'seed') {
    const result = plantAt(state, index);
    if (result === 'planted') {
      playSound('plant');
      burst(center.x, center.y, '#7cc46a', 8);
    } else if (result === 'no-seed') {
      log(state, 'Benih habis — klik BELI di panel kiri.');
      playSound('error');
    } else if (result === 'weed') {
      log(state, 'Ada gulma! Pakai Cangkul (X).');
      playSound('error');
    } else if (result === 'occupied') {
      playSound('error');
    }
  } else if (state.tool === 'water') {
    const result = waterAt(state, index);
    if (result === 'watered') {
      playSound('water');
      burst(center.x, center.y - 10, '#3a9bdc', 10);
    } else if (result === 'no-water') {
      log(state, 'Kendi kosong — klik sumur (R).');
      playSound('error');
    } else if (result === 'wet') {
      log(state, 'Tanah sudah cukup basah.');
    }
  } else if (state.tool === 'harvest') {
    const before = state.coins;
    const result = harvestAt(state, index);
    if (result === 'harvested') {
      playSound('harvest');
      if (state.coins > before) playSound('coin');
      burst(center.x, center.y, '#ffd94a', 12);
    } else if (result === 'growing') {
      log(state, 'Belum matang — tunggu sehari lagi.');
      playSound('error');
    }
  } else if (state.tool === 'shovel') {
    const result = clearAt(state, index);
    if (result === 'cleared') playSound('click');
    else playSound('error');
  }
}

function onTap(x, y) {
  const action = tapAction(x, y, state);
  switch (action.kind) {
    case 'start':
      // The title screen's garden is only a demo backdrop: starting
      // replaces it with a fresh campaign so nobody inherits it.
      if (titleDemo) {
        const fresh = newGameState();
        Object.assign(state, fresh, { screen: 'play' });
        titleDemo = false;
      } else {
        state.screen = 'play';
      }
      playSound('day');
      break;
    case 'continue':
      state.screen = 'play';
      break;
    case 'restart':
      restart();
      break;
    case 'seed':
      state.seed = action.crop;
      state.tool = 'seed';
      playSound('click');
      break;
    case 'buy': {
      const result = buySeed(state, action.crop);
      if (result === 'bought') {
        state.seed = action.crop;
        state.tool = 'seed';
        playSound('coin');
      } else {
        log(state, 'Koin tidak cukup untuk benih itu.');
        playSound('error');
      }
      break;
    }
    case 'tool':
      state.tool = action.tool;
      playSound('click');
      break;
    case 'well': {
      const result = refillCan(state);
      if (result === 'refilled') playSound('water');
      else playSound('click');
      break;
    }
    case 'end-day':
      doEndDay();
      break;
    case 'plot':
      if (state.screen === 'play') applyTool(action.plot);
      break;
    default:
      break;
  }
}

function onSelectSeed(cropId) {
  if (state.screen !== 'play') return;
  state.seed = cropId;
  state.tool = 'seed';
  playSound('click');
}

function onSelectTool(tool) {
  if (state.screen !== 'play') return;
  state.tool = tool;
  playSound('click');
}

function onEndDay() {
  if (state.screen === 'play') doEndDay();
  else if (state.screen === 'summary') state.screen = 'play';
  else if (state.screen === 'title') state.screen = 'play';
}

function onRefillOrRestart() {
  if (state.screen === 'over') {
    restart();
    return;
  }
  if (state.screen !== 'play') return;
  const result = refillCan(state);
  if (result === 'refilled') playSound('water');
}

function onToggleMute() {
  toggleMute();
  log(state, isMuted() ? 'Suara dimatikan (M).' : 'Suara dinyalakan (M).');
}

function doEndDay() {
  endDay(state, Math.random);
  playSound('day');
  if (state.screen === 'over' && state.won) playSound('win');
}

function restart() {
  const fresh = newGameState();
  Object.assign(state, fresh, { screen: 'play' });
  playSound('day');
  log(state, 'Kebun baru dimulai. Semoga panen raya!');
}

let lastTime = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  drawGame(ctx, state, { time: now, mouse: input.mouse, hoverPlot: input.hoverPlot, particles });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the play-test driver reads state and drives taps through
// the same handlers a player uses. Nothing here changes the game.
window.PetalPatch = {
  state,
  version: '1.0.0',
  goal: GOAL_COINS,
  totalDays: TOTAL_DAYS,
  crops: CROPS,
};
