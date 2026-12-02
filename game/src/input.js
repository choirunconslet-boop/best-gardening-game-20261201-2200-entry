// Petal Patch — mouse and keyboard input.
// Clicks are mapped through layout.js so they land exactly on the drawn
// buttons, plots, well and end-day button. No input reaches the game
// before the player starts it.

import {
  VIEW_W, VIEW_H, WELL, END_DAY, TOOL_BUTTONS, toolButtonRect, seedRowRect,
  seedBuyRect, plotAt, inRect,
} from './layout.js';
import { CROP_ORDER } from './crops.js';

// Convert a pointer event to canvas coordinates (the canvas is scaled
// to fit the window, so client pixels are not canvas pixels).
function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function createInput(canvas, hooks) {
  const input = { mouse: { x: VIEW_W / 2, y: VIEW_H / 2 }, hoverPlot: -1 };

  function updateHover(event) {
    input.mouse = toCanvas(canvas, event);
    input.hoverPlot = plotAt(input.mouse.x, input.mouse.y);
  }

  canvas.addEventListener('pointermove', updateHover);

  canvas.addEventListener('pointerdown', (event) => {
    updateHover(event);
    const { x, y } = input.mouse;
    hooks.onTap(x, y);
  });

  // Tools and seeds are also reachable from the keyboard, so the whole
  // game is playable without precise mouse work.
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') {
      hooks.onSelectSeed(CROP_ORDER[Number(key) - 1]);
    } else if (key === 'q') {
      hooks.onSelectTool('water');
    } else if (key === 'e') {
      hooks.onSelectTool('harvest');
    } else if (key === 'x') {
      hooks.onSelectTool('shovel');
    } else if (key === ' ') {
      event.preventDefault();
      hooks.onEndDay();
    } else if (key === 'r') {
      hooks.onRefillOrRestart();
    } else if (key === 'm') {
      hooks.onToggleMute();
    }
  });

  return input;
}

// Decide what a tap at canvas coordinates (x, y) means, in priority
// order: seed buy buttons, seed rows, tool buttons, well, end-day,
// then the garden plots.
export function tapAction(x, y, state) {
  if (state.screen === 'title') return { kind: 'start' };
  if (state.screen === 'summary') return { kind: 'continue' };
  if (state.screen === 'over') return { kind: 'restart' };

  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (inRect(seedBuyRect(i), x, y)) return { kind: 'buy', crop: CROP_ORDER[i] };
    if (inRect(seedRowRect(i), x, y)) return { kind: 'seed', crop: CROP_ORDER[i] };
  }
  for (let i = 0; i < TOOL_BUTTONS.length; i++) {
    if (inRect(toolButtonRect(i), x, y)) return { kind: 'tool', tool: TOOL_BUTTONS[i].tool };
  }
  if (inRect(WELL, x, y)) return { kind: 'well' };
  if (inRect(END_DAY, x, y)) return { kind: 'end-day' };
  const plot = plotAt(x, y);
  if (plot >= 0) return { kind: 'plot', plot };
  return { kind: 'none' };
}
