// Petal Patch — screen geometry, shared by the renderer and the input layer
// so a click always lands where the picture says it does.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 56 };
export const CALENDAR = { x: 12, y: 62, w: 1256, h: 26, cells: 28 };

export const LEFT_PANEL = { x: 8, y: 96, w: 188, h: 616 };
export const RIGHT_PANEL = { x: 1076, y: 96, w: 196, h: 616 };

// Garden beds: 6 columns x 4 rows of plots.
export const GARDEN = { x: 208, y: 100, w: 856, h: 502 };
export const PLOT = { w: 132, h: 118, gapX: 10, gapY: 10 };

export const WELL = { x: 208, y: 614, w: 180, h: 96 };
export const END_DAY = { x: 884, y: 614, w: 180, h: 96 };

// Tool buttons and seed rows live in the left panel.
export const TOOL_BUTTONS = [
  { tool: 'seed', label: 'Benih', key: '1-4' },
  { tool: 'water', label: 'Penyiram', key: 'Q' },
  { tool: 'harvest', label: 'Panen', key: 'E' },
  { tool: 'shovel', label: 'Cangkul', key: 'X' },
];

export function toolButtonRect(i) {
  return { x: LEFT_PANEL.x + 10, y: 128 + i * 46, w: LEFT_PANEL.w - 20, h: 40 };
}

export function seedRowRect(i) {
  return { x: LEFT_PANEL.x + 10, y: 420 + i * 54, w: LEFT_PANEL.w - 20, h: 48 };
}

export function seedBuyRect(i) {
  const row = seedRowRect(i);
  return { x: row.x + row.w - 52, y: row.y + 9, w: 44, h: 30 };
}

export function plotRect(index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  return {
    x: GARDEN.x + col * (PLOT.w + PLOT.gapX),
    y: GARDEN.y + row * (PLOT.h + PLOT.gapY),
    w: PLOT.w,
    h: PLOT.h,
  };
}

export function plotAt(px, py) {
  for (let i = 0; i < 24; i++) {
    const r = plotRect(i);
    if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return i;
  }
  return -1;
}

export function calendarCellRect(day) {
  const cellW = CALENDAR.w / CALENDAR.cells;
  return { x: CALENDAR.x + (day - 1) * cellW, y: CALENDAR.y, w: cellW - 1, h: CALENDAR.h };
}

export function inRect(rect, px, py) {
  return px >= rect.x && px < rect.x + rect.w && py >= rect.y && py < rect.y + rect.h;
}
