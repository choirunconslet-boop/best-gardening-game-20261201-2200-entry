// Petal Patch — everything the player sees, drawn on one canvas.
// The garden is the hero: beds, plants at every growth stage, the watering
// can in hand, the seed and harvest inventories and the season calendar.

import { CROPS, CROP_ORDER, SEASONS, TOTAL_DAYS, GOAL_COINS, seasonOf, seasonDay, sellPrice, isBonusCrop } from './crops.js';
import { isMature, goalForDay } from './garden.js';
import {
  VIEW_W, VIEW_H, TOP_BAR, CALENDAR, LEFT_PANEL, RIGHT_PANEL, GARDEN, WELL,
  END_DAY, TOOL_BUTTONS, toolButtonRect, seedRowRect, seedBuyRect, plotRect, calendarCellRect,
} from './layout.js';

const CREAM = '#f7f3e3';
const INK = '#2c3a26';
const PANEL_LINE = '#cbbf9a';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn by crop and growth stage: 0 mound, 1 sprout,
// 2 growing bush, 3 mature with fruit.
export function drawPlant(ctx, crop, growth, x, y, w, h, time) {
  const cx = x + w / 2;
  const base = y + h - 14;
  const sway = Math.sin(time / 700 + x * 0.13) * 1.6;
  const stage = growth === 0 ? 0 : growth >= crop.growDays ? 3 : growth === 1 ? 1 : 2;
  if (stage === 0) {
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.ellipse(cx, base, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.arc(cx - 4, base - 3, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 4, base - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - 16, cx + sway * 1.4, base - 26);
  ctx.stroke();
  drawLeaf(ctx, cx + sway, base - 18, 16, crop.leaf, -0.6);
  drawLeaf(ctx, cx + sway, base - 18, 16, crop.leaf, 0.6);
  if (stage === 1) return;
  drawLeaf(ctx, cx - 10 + sway, base - 26, 18, crop.leaf, -1.1);
  drawLeaf(ctx, cx + 10 + sway, base - 26, 18, crop.leaf, 1.1);
  drawLeaf(ctx, cx + sway, base - 32, 18, crop.leaf, 0);
  if (stage === 2) return;
  // Mature: the crop's own fruit, drawn differently per crop.
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'wortel') {
    ctx.beginPath();
    ctx.moveTo(cx - 9, base - 8);
    ctx.lineTo(cx + 9, base - 8);
    ctx.lineTo(cx, base + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c85a17';
    ctx.beginPath();
    ctx.moveTo(cx - 9, base - 8);
    ctx.lineTo(cx + 9, base - 8);
    ctx.lineTo(cx, base + 2);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomat') {
    for (const [dx, dy, r] of [[-11, -30, 7], [10, -26, 8], [0, -38, 7]]) {
      ctx.beginPath();
      ctx.arc(cx + dx + sway, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'stroberi') {
    for (const [dx, dy] of [[-12, -24], [11, -28], [0, -20], [-4, -34], [8, -36]]) {
      ctx.beginPath();
      ctx.arc(cx + dx + sway, base + dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // labu: two big pumpkins resting on the soil.
    ctx.beginPath();
    ctx.ellipse(cx - 12, base - 8, 15, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 13, base - 6, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 12, base - 18);
    ctx.lineTo(cx - 12, base + 2);
    ctx.moveTo(cx + 13, base - 15);
    ctx.lineTo(cx + 13, base + 3);
    ctx.stroke();
  }
}

function drawWeed(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const base = y + h - 12;
  ctx.strokeStyle = '#3d7a2e';
  ctx.lineWidth = 3;
  for (const dx of [-14, -5, 5, 14]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.5, base);
    ctx.quadraticCurveTo(cx + dx, base - 18, cx + dx * 1.2, base - 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(cx + 16, y + 16, 9, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '!', cx + 16, y + 17, 14, '#b3541e', 'bold', 'center');
}

function drawPest(ctx, x, y, w, h, time) {
  const cx = x + w / 2;
  const base = y + h - 34;
  const wiggle = Math.sin(time / 200) * 2;
  ctx.fillStyle = '#7ed321';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(cx - 10 + i * 10, base + wiggle * (i % 2 === 0 ? 1 : -1), 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(cx + 13, base - 8, 1.8, 0, Math.PI * 2);
  ctx.arc(cx + 17, base - 8, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawDroplets(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = '#3a9bdc';
    ctx.beginPath();
    ctx.arc(x + i * 12, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + i * 12, y - 7);
    ctx.lineTo(x + i * 12 - 3, y - 1);
    ctx.lineTo(x + i * 12 + 3, y - 1);
    ctx.closePath();
    ctx.fill();
  }
}

// The watering can, drawn at the cursor when the can is the active tool:
// this is the "watering can in hand" the screenshots must show.
export function drawWateringCan(ctx, x, y, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -16, -10, 30, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#2f6a94';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(30, -14);
  ctx.lineTo(34, -10);
  ctx.lineTo(16, 2);
  ctx.closePath();
  ctx.fillStyle = '#4a90c2';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-30, -8, -28, 6);
  ctx.quadraticCurveTo(-26, 12, -16, 8);
  ctx.stroke();
  ctx.fillStyle = '#7fb8dd';
  ctx.fillRect(-12, -6, 22, 4);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e5233';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  drawLeaf(ctx, 30, 28, 26, '#7cc46a', -0.5);
  drawLeaf(ctx, 38, 30, 26, '#5da24a', 0.5);
  text(ctx, 'PETAL PATCH', 58, 29, 24, '#f7f3e3', 'bold');
  text(ctx, 'Kebun Empat Musim', 216, 31, 13, '#cfe3b8');
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, `Hari ${state.day} / ${TOTAL_DAYS}  •  ${season.name} (hari ke-${seasonDay(state.day)})`, 640, 29, 18, '#ffffff', 'bold', 'center');
  // Coins.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(1010, 28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87e1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'K', 1010, 29, 14, '#7a5a10', 'bold', 'center');
  text(ctx, `${state.coins}`, 1032, 29, 22, '#ffffff', 'bold');
  // Goal progress: bar on top, label beneath it so the fill never covers text.
  const goal = GOAL_COINS;
  const pct = Math.min(1, state.coins / goal);
  ctx.fillStyle = '#1d3a22';
  roundRect(ctx, 1100, 14, 160, 20, 10);
  ctx.fill();
  ctx.fillStyle = pct >= 1 ? '#7ed321' : '#f2c14e';
  if (pct > 0) {
    roundRect(ctx, 1100, 14, Math.max(20, 160 * pct), 20, 10);
    ctx.fill();
  }
  text(ctx, `Target ${goal}`, 1180, 47, 12, '#ffffff', 'bold', 'center');
}

function drawCalendar(ctx, state) {
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const r = calendarCellRect(day);
    const season = SEASONS[seasonOf(day)];
    ctx.fillStyle = season.color;
    ctx.globalAlpha = day < state.day ? 0.35 : 1;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#23401f';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(day), r.x + r.w / 2, r.y + r.h / 2 + 0.5);
    if (day === state.day) {
      ctx.strokeStyle = '#ffd94a';
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
    }
  }
}

function drawLeftPanel(ctx, state) {
  panel(ctx, LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, LEFT_PANEL.h);
  text(ctx, 'ALAT', LEFT_PANEL.x + 12, 116, 13, INK, 'bold');
  TOOL_BUTTONS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.tool;
    ctx.fillStyle = active ? '#2e5233' : '#e9e2c8';
    ctx.strokeStyle = active ? '#ffd94a' : PANEL_LINE;
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (tool.tool === 'water') drawWateringCan(ctx, r.x + 26, r.y + r.h / 2, 0.62);
    else text(ctx, { seed: '🌱', harvest: '🧺', shovel: '⛏' }[tool.tool] || '', r.x + 26, r.y + r.h / 2 + 1, 18, INK, 'normal', 'center');
    text(ctx, tool.label, r.x + 46, r.y + r.h / 2, 15, active ? '#ffffff' : INK, 'bold');
    text(ctx, tool.key, r.x + r.w - 10, r.y + r.h / 2, 11, active ? '#cfe3b8' : '#8a7f5c', 'normal', 'right');
  });
  // Water meter.
  text(ctx, 'AIR KENDI', LEFT_PANEL.x + 12, 318, 13, INK, 'bold');
  drawWateringCan(ctx, LEFT_PANEL.x + 22, 344, 0.55);
  text(ctx, `${state.water} / 10`, LEFT_PANEL.x + 52, 344, 16, INK, 'bold');
  ctx.fillStyle = '#d8e8f0';
  roundRect(ctx, LEFT_PANEL.x + 12, 360, LEFT_PANEL.w - 24, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#3a9bdc';
  if (state.water > 0) {
    roundRect(ctx, LEFT_PANEL.x + 12, 360, (LEFT_PANEL.w - 24) * (state.water / 10), 12, 6);
    ctx.fill();
  }
  text(ctx, 'Isi di sumur (R)', LEFT_PANEL.x + 12, 384, 11, '#8a7f5c');
  // Seed shop / inventory: name on the first line, counts on the second,
  // so nothing is ever clipped by the BELI button.
  text(ctx, 'BENIH', LEFT_PANEL.x + 12, 404, 13, INK, 'bold');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.tool === 'seed' && state.seed === id;
    ctx.fillStyle = selected ? '#dcebc8' : '#efe9d2';
    ctx.strokeStyle = selected ? '#2e5233' : PANEL_LINE;
    ctx.lineWidth = selected ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 14, r.y + 14, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.short, r.x + 28, r.y + 14, 12.5, INK, 'bold');
    const bonus = isBonusCrop(id, state.day) ? ' ★+50%' : '';
    text(ctx, `punya ${state.seeds[id]} • ${crop.cost} koin${bonus}`, r.x + 28, r.y + 33, 11, '#6b5d3f');
    const buy = seedBuyRect(i);
    ctx.fillStyle = '#2e5233';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    text(ctx, 'BELI', buy.x + buy.w / 2, buy.y + buy.h / 2, 11, '#ffffff', 'bold', 'center');
  });
  text(ctx, '1-4 pilih benih • Q siram', LEFT_PANEL.x + 12, 640, 11, '#8a7f5c');
  text(ctx, 'E panen • X cangkul • Spasi hari', LEFT_PANEL.x + 12, 656, 11, '#8a7f5c');
  text(ctx, 'M suara • klik nama = pilih', LEFT_PANEL.x + 12, 672, 11, '#8a7f5c');
}

function drawGarden(ctx, state, time) {
  const season = SEASONS[seasonOf(state.day)];
  for (let i = 0; i < 24; i++) {
    const r = plotRect(i);
    const plot = state.plots[i];
    ctx.fillStyle = plot.moisture > 0 ? '#5d3a22' : season.soil;
    ctx.strokeStyle = '#3f2a18';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 26 + row * 34);
      ctx.lineTo(r.x + r.w - 10, r.y + 26 + row * 34);
      ctx.stroke();
    }
    if (plot.weed) drawWeed(ctx, r.x, r.y, r.w, r.h);
    if (plot.crop) {
      drawPlant(ctx, CROPS[plot.crop], plot.growth, r.x + 8, r.y + 6, r.w - 16, r.h - 20, time);
      if (isMature(plot)) {
        ctx.fillStyle = '#ffd94a';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14, r.y + 14, 9, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, '✓', r.x + r.w - 14, r.y + 15, 12, '#4a3200', 'bold', 'center');
      } else if (plot.moisture === 0) {
        drawDroplets(ctx, r.x + 12, r.y + 16, 1);
        ctx.globalAlpha = 0.45;
        drawDroplets(ctx, r.x + 12, r.y + 16, 1);
        ctx.globalAlpha = 1;
      }
      if (plot.moisture > 0) drawDroplets(ctx, r.x + 12, r.y + 16, plot.moisture);
    }
    if (plot.pest) drawPest(ctx, r.x, r.y, r.w, r.h, time);
  }
}

function drawWellAndEndDay(ctx, state) {
  panel(ctx, WELL.x, WELL.y, WELL.w, WELL.h);
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath();
  ctx.arc(WELL.x + 44, WELL.y + 48, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a9bdc';
  ctx.beginPath();
  ctx.arc(WELL.x + 44, WELL.y + 48, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5d3f';
  ctx.fillRect(WELL.x + 30, WELL.y + 14, 28, 8);
  text(ctx, 'SUMUR', WELL.x + 84, WELL.y + 34, 15, INK, 'bold');
  text(ctx, 'Klik: isi kendi (R)', WELL.x + 84, WELL.y + 56, 12, '#6b5d3f');
  text(ctx, state.water >= 10 ? 'Kendi penuh' : 'Kendi bisa diisi', WELL.x + 84, WELL.y + 74, 12, state.water >= 10 ? '#2e7d32' : '#b3541e');
  ctx.fillStyle = '#2e5233';
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 12);
  ctx.fill();
  ctx.stroke();
  text(ctx, 'AKHIRI HARI →', END_DAY.x + END_DAY.w / 2, END_DAY.y + 38, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'tumbuhkan tanaman (Spasi)', END_DAY.x + END_DAY.w / 2, END_DAY.y + 64, 12, '#cfe3b8', 'normal', 'center');
}

function drawRightPanel(ctx, state) {
  panel(ctx, RIGHT_PANEL.x, RIGHT_PANEL.y, RIGHT_PANEL.w, RIGHT_PANEL.h);
  text(ctx, 'PANEN', RIGHT_PANEL.x + 12, 116, 13, INK, 'bold');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 140 + i * 30;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(RIGHT_PANEL.x + 22, y, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, RIGHT_PANEL.x + 36, y, 13, INK);
    text(ctx, `× ${state.harvest[id]}`, RIGHT_PANEL.x + RIGHT_PANEL.w - 12, y, 13, INK, 'bold', 'right');
  });
  text(ctx, `Total hasil: ${state.earned} koin`, RIGHT_PANEL.x + 12, 268, 12, '#6b5d3f');
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, 'MUSIM', RIGHT_PANEL.x + 12, 300, 13, INK, 'bold');
  ctx.fillStyle = season.color;
  roundRect(ctx, RIGHT_PANEL.x + 12, 312, RIGHT_PANEL.w - 24, 34, 8);
  ctx.fill();
  text(ctx, season.name, RIGHT_PANEL.x + RIGHT_PANEL.w / 2, 330, 15, '#23401f', 'bold', 'center');
  const bonus = CROPS[season.bonusCrop];
  text(ctx, `Bonus: ${bonus.name} +50%`, RIGHT_PANEL.x + 12, 362, 12, INK);
  text(ctx, `jual ${sellPrice(bonus, state.day)} (biasa ${bonus.sell})`, RIGHT_PANEL.x + 12, 380, 11, '#6b5d3f');
  text(ctx, 'TARGET MUSIM', RIGHT_PANEL.x + 12, 412, 13, INK, 'bold');
  const goal = goalForDay(state.day);
  text(ctx, `${state.coins} / ${goal} koin`, RIGHT_PANEL.x + 12, 436, 14, INK, 'bold');
  const pct = Math.min(1, state.coins / goal);
  ctx.fillStyle = '#e0d8ba';
  roundRect(ctx, RIGHT_PANEL.x + 12, 450, RIGHT_PANEL.w - 24, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7ed321';
  if (pct > 0) {
    roundRect(ctx, RIGHT_PANEL.x + 12, 450, (RIGHT_PANEL.w - 24) * pct, 12, 6);
    ctx.fill();
  }
  text(ctx, `Target akhir: ${GOAL_COINS} koin di hari ${TOTAL_DAYS}`, RIGHT_PANEL.x + 12, 476, 11, '#6b5d3f');
  text(ctx, 'CATATAN', RIGHT_PANEL.x + 12, 508, 13, INK, 'bold');
  state.log.slice(-4).forEach((line, i) => {
    text(ctx, line.length > 30 ? line.slice(0, 29) + '…' : line, RIGHT_PANEL.x + 12, 530 + i * 20, 11.5, '#4a4433');
  });
  text(ctx, 'M: suara', RIGHT_PANEL.x + 12, 690, 11, '#8a7f5c');
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function overlayPanel(ctx, w, h) {
  ctx.fillStyle = 'rgba(20, 35, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, (VIEW_W - w) / 2, (VIEW_H - h) / 2, w, h);
}

function drawTitle(ctx) {
  overlayPanel(ctx, 640, 420);
  const cx = VIEW_W / 2;
  const top = (VIEW_H - 420) / 2;
  drawLeaf(ctx, cx - 150, top + 62, 44, '#7cc46a', -0.5);
  drawLeaf(ctx, cx - 120, top + 66, 44, '#5da24a', 0.5);
  text(ctx, 'PETAL PATCH', cx, top + 66, 44, INK, 'bold', 'center');
  text(ctx, 'Kebun Empat Musim — game berkebun 28 hari', cx, top + 108, 17, '#6b5d3f', 'normal', 'center');
  const lines = [
    '1. Pilih benih, klik bedeng untuk menanam.',
    '2. Siram tiap hari — kendi diisi di sumur.',
    '3. Panen saat matang; tiap musim memberi bonus +50%',
    '    untuk satu tanaman. Gulma dicangkul, ulat diklik.',
    '4. Kumpulkan 300 koin sebelum hari ke-28 berakhir!',
  ];
  lines.forEach((line, i) => text(ctx, line, cx, top + 158 + i * 26, 15, INK, 'normal', 'center'));
  ctx.fillStyle = '#2e5233';
  roundRect(ctx, cx - 130, top + 330, 260, 52, 12);
  ctx.fill();
  text(ctx, 'KLIK UNTUK MULAI', cx, top + 357, 19, '#ffffff', 'bold', 'center');
}

function drawSummary(ctx, state) {
  overlayPanel(ctx, 620, 380);
  const cx = VIEW_W / 2;
  const top = (VIEW_H - 380) / 2;
  text(ctx, `Fajar hari ke-${state.day}`, cx, top + 44, 26, INK, 'bold', 'center');
  const lines = state.summary.length > 0 ? state.summary : ['Malam yang tenang. Tidak ada yang berubah.'];
  lines.slice(0, 6).forEach((line, i) => {
    text(ctx, line.length > 64 ? line.slice(0, 63) + '…' : line, cx, top + 96 + i * 26, 15, INK, 'normal', 'center');
  });
  text(ctx, `Koin: ${state.coins}  •  Target musim: ${goalForDay(state.day)}`, cx, top + 268, 15, '#6b5d3f', 'normal', 'center');
  ctx.fillStyle = '#2e5233';
  roundRect(ctx, cx - 110, top + 296, 220, 48, 12);
  ctx.fill();
  text(ctx, 'LANJUT →', cx, top + 321, 18, '#ffffff', 'bold', 'center');
}

function drawOver(ctx, state) {
  overlayPanel(ctx, 640, 430);
  const cx = VIEW_W / 2;
  const top = (VIEW_H - 430) / 2;
  const title = state.won ? 'PANEN RAYA!' : state.broke ? 'KEBUN BANGKRUT' : 'MUSIM BERAKHIR';
  const sub = state.won
    ? `Target 300 koin tercapai dengan ${state.coins} koin. Kebunmu subur!`
    : state.broke
      ? 'Koin habis dan tak ada benih atau tanaman tersisa.'
      : `Kamu mengumpulkan ${state.coins} dari target 300 koin.`;
  text(ctx, title, cx, top + 52, 36, state.won ? '#2e7d32' : '#b3541e', 'bold', 'center');
  text(ctx, sub, cx, top + 96, 16, INK, 'normal', 'center');
  const rows = [
    ['Hari dimainkan', `${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`],
    ['Koin akhir', `${state.coins}`],
    ['Total hasil panen', `${state.earned} koin`],
    ['Ditanam / disiram / dipanen', `${state.stats.planted} / ${state.stats.watered} / ${state.stats.harvested}`],
    ['Ulat diusir / gulma dicabut', `${state.stats.pestsRemoved} / ${state.stats.weedsCleared}`],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, cx - 220, top + 150 + i * 28, 15, '#6b5d3f');
    text(ctx, value, cx + 220, top + 150 + i * 28, 15, INK, 'bold', 'right');
  });
  ctx.fillStyle = '#2e5233';
  roundRect(ctx, cx - 130, top + 330, 260, 52, 12);
  ctx.fill();
  text(ctx, 'MAIN LAGI (R)', cx, top + 357, 19, '#ffffff', 'bold', 'center');
}

export function drawGame(ctx, state, view) {
  const time = view.time;
  // Grass.
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 0; x < VIEW_W; x += 80) ctx.fillRect(x, 0, 40, VIEW_H);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawLeftPanel(ctx, state);
  drawGarden(ctx, state, time);
  drawWellAndEndDay(ctx, state);
  drawRightPanel(ctx, state);
  drawParticles(ctx, view.particles);
  // Hover highlight on the plot under the mouse.
  if (state.screen === 'play' && view.hoverPlot >= 0) {
    const r = plotRect(view.hoverPlot);
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
  if (state.screen === 'title') drawTitle(ctx);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else if (state.screen === 'over') drawOver(ctx, state);
  // The watering can in hand, following the mouse.
  if (state.screen === 'play' && state.tool === 'water' && view.mouse) {
    drawWateringCan(ctx, view.mouse.x + 8, view.mouse.y - 6, 1);
  }
}
