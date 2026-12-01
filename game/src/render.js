// Harvest Hollow — all drawing: the garden, the gardener with the watering
// can, every crop at every stage, and the heads up display: the season
// calendar, the coins, the sun dial, the seed inventory, the harvest
// basket, the tool slot and the shop strip. The beds stay the hero.

import { CANVAS_WIDTH, CANVAS_HEIGHT, BED_LAYOUT, SEASON_DAYS, SEASON_NAME, GOAL_COINS } from './config.js';
import { CROP_ORDER, CROPS, cropById } from './crops.js';
import { plotStage } from './garden.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || '700') + ' ' + size + 'px Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function plotRect(bed, slot) {
  return {
    x: BED_LAYOUT.x + slot * (BED_LAYOUT.plotWidth + BED_LAYOUT.plotGap),
    y: BED_LAYOUT.rowY[bed],
    w: BED_LAYOUT.plotWidth,
    h: BED_LAYOUT.plotHeight,
  };
}

export function plotAtPoint(x, y, garden) {
  for (let i = 0; i < garden.plots.length; i += 1) {
    const plot = garden.plots[i];
    const r = plotRect(plot.bed, plot.slot);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function drawSky(ctx, weather) {
  const sky = ctx.createLinearGradient(0, 0, 0, 580);
  if (weather === 'rainy') {
    sky.addColorStop(0, '#7fa8c9');
    sky.addColorStop(1, '#a8c4d6');
  } else if (weather === 'cloudy') {
    sky.addColorStop(0, '#8ec3e8');
    sky.addColorStop(1, '#cfe8f5');
  } else {
    sky.addColorStop(0, '#6db9ec');
    sky.addColorStop(1, '#cfeefb');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 580);
  // Sun with rays in the top right of the garden sky.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1180, 130, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1180 + Math.cos(a) * 44, 130 + Math.sin(a) * 44);
    ctx.lineTo(1180 + Math.cos(a) * 58, 130 + Math.sin(a) * 58);
    ctx.stroke();
  }
  if (weather !== 'sunny') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[300, 100], [700, 80], [950, 110]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.arc(cx + 28, cy - 8, 22, 0, Math.PI * 2);
      ctx.arc(cx + 54, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Grass ground.
  ctx.fillStyle = '#69b455';
  ctx.fillRect(0, 84, CANVAS_WIDTH, 496);
  ctx.fillStyle = '#5da84b';
  for (let x = 0; x < CANVAS_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 580);
    ctx.lineTo(x + 12, 556);
    ctx.lineTo(x + 24, 580);
    ctx.fill();
  }
}

function drawShed(ctx) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(18, 180, 150, 130);
  ctx.fillStyle = '#a06a3e';
  ctx.beginPath();
  ctx.moveTo(8, 182);
  ctx.lineTo(93, 130);
  ctx.lineTo(178, 182);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(68, 240, 50, 70);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(108, 275, 4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'TOOL SHED', 93, 165, 13, '#fff', 'center');
}

function drawPond(ctx) {
  ctx.fillStyle = '#4aa3d8';
  ctx.beginPath();
  ctx.ellipse(1180, 470, 95, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f7fb0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(1180, 470, 95, 62, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(1170, 460, 55, 18, 0, 0.3, Math.PI - 0.6);
  ctx.stroke();
  text(ctx, 'POND', 1180, 545, 12, '#1d5c86', 'center');
}

function drawScarecrow(ctx, owned) {
  const x = 1120;
  const y = 150;
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 90);
  ctx.moveTo(x - 34, y + 26);
  ctx.lineTo(x + 34, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 4);
  ctx.lineTo(x + 26, y + 4);
  ctx.lineTo(x, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 22, y - 2, 44, 8);
  ctx.fillStyle = owned ? '#c0392b' : '#4a90d9';
  ctx.fillRect(x - 30, y + 10, 60, 46);
  ctx.fillStyle = '#f5d76e';
  ctx.beginPath();
  ctx.arc(x, y - 8, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, owned ? 'SCARECROW ✓' : 'SCARECROW POST', x, y + 108, 11, '#2c4a1e', 'center');
}

function drawCropPlant(ctx, crop, stage, cx, cy, now) {
  if (stage === 0) {
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 12, 3, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 14, 3, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy + 10, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.quadraticCurveTo(cx - 14, cy - 2, cx - 18, cy - 12);
    ctx.moveTo(cx, cy + 16);
    ctx.quadraticCurveTo(cx + 14, cy - 2, cx + 18, cy - 12);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy - 12, 7, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 18, cy - 12, 7, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stage 2: a leafy bush. Stage 3: the fruit or flower itself.
  const sway = Math.sin(now * 1.4 + cx * 0.05) * 2;
  ctx.fillStyle = crop.leaf;
  for (const [lx, ly, r] of [[-20, 2, 13], [0, -6, 16], [20, 2, 13], [-10, -14, 12], [10, -14, 12]]) {
    ctx.beginPath();
    ctx.arc(cx + lx + sway, cy + ly, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage !== 3) return;
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'sunflower') {
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 9, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = crop.ripe;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 24, cy - 26 + Math.sin(a) * 24, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 18);
    ctx.quadraticCurveTo(cx - 10, cy + 20, cx - 12, cy + 22);
    ctx.moveTo(cx + 12, cy - 18);
    ctx.quadraticCurveTo(cx + 10, cy + 20, cx + 12, cy + 22);
    ctx.stroke();
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 4);
    ctx.lineTo(cx + 12, cy - 4);
    ctx.lineTo(cx, cy + 26);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sparkle on ripe crops so the player sees what is ready at a glance.
  const tw = 0.5 + 0.5 * Math.sin(now * 4 + cx);
  ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * tw) + ')';
  ctx.beginPath();
  ctx.arc(cx - 24, cy - 30, 3, 0, Math.PI * 2);
  ctx.arc(cx + 26, cy - 34, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#1e6b1e';
  ctx.lineWidth = 4;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 18);
    ctx.quadraticCurveTo(cx + dx - 6, cy - 6, cx + dx + 4, cy - 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#7b1fa2';
  ctx.beginPath();
  ctx.arc(cx + 4, cy - 22, 5, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'WEED! click to pull', cx, cy - 34, 11, '#7b1fa2', 'center');
}

function drawBeds(ctx, garden, now) {
  for (const plot of garden.plots) {
    const r = plotRect(plot.bed, plot.slot);
    // Wooden bed frame.
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
    ctx.fill();
    // Soil: dark and damp when wet, cracked and pale when dry.
    ctx.fillStyle = plot.moisture >= 1 ? '#5d3a1e' : '#c9a06a';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (plot.moisture === 0) {
      ctx.strokeStyle = 'rgba(90,50,20,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + 20, r.y + 30);
      ctx.lineTo(r.x + 60, r.y + 55);
      ctx.lineTo(r.x + 45, r.y + 85);
      ctx.moveTo(r.x + 130, r.y + 20);
      ctx.lineTo(r.x + 110, r.y + 60);
      ctx.stroke();
      text(ctx, 'DRY', r.x + r.w - 14, r.y + 22, 11, '#7a4a12', 'right');
    } else {
      // Moisture drops show how wet the soil is.
      ctx.fillStyle = '#4aa3d8';
      for (let d = 0; d < plot.moisture; d += 1) {
        ctx.beginPath();
        ctx.arc(r.x + 18 + d * 16, r.y + 18, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 6;
    if (plot.crop) {
      drawCropPlant(ctx, cropById(plot.crop), plotStage(plot), cx, cy, now);
      if (plotStage(plot) === 3) {
        ctx.fillStyle = '#1d7a1d';
        roundRect(ctx, cx - 34, r.y + r.h - 24, 68, 18, 9);
        ctx.fill();
        text(ctx, 'RIPE!', cx, r.y + r.h - 11, 11, '#fff', 'center');
      }
    } else {
      text(ctx, 'tilled soil', cx, cy + 8, 12, 'rgba(255,255,255,0.55)', 'center');
    }
    if (plot.weed) drawWeed(ctx, cx, cy);
  }
}

function drawGardener(ctx, game) {
  const g = game.gardener;
  const x = g.x;
  const y = g.y;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and blue shirt.
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(x - 12, y + 2, 10, 22);
  ctx.fillRect(x + 2, y + 2, 10, 22);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, x - 15, y - 16, 30, 22, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y - 24, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(x, y - 30, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 9, y - 42, 18, 12);
  // The watering can, always in hand.
  ctx.fillStyle = '#2f7fb0';
  roundRect(ctx, x + 12, y - 12, 22, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#2f7fb0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 8);
  ctx.quadraticCurveTo(x + 46, y - 2, x + 44, y + 8);
  ctx.stroke();
  ctx.fillStyle = '#7cc4e8';
  ctx.beginPath();
  ctx.arc(x + 44, y + 10, 4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'YOU', x, y + 42, 11, '#fff', 'center');
}

function drawCrow(ctx, game) {
  if (!game.crowActive) return;
  const x = game.crowX;
  const y = 170 + Math.sin(game.now * 3) * 14;
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(x, y, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 4);
  ctx.lineTo(x + 28, y - 8);
  ctx.lineTo(x + 24, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 8);
  ctx.quadraticCurveTo(x - 22, y - 30, x - 34, y - 12);
  ctx.moveTo(x - 2, y - 8);
  ctx.quadraticCurveTo(x - 12, y - 34, x - 26, y - 18);
  ctx.stroke();
}

function weatherIcon(ctx, weather, x, y) {
  if (weather === 'sunny') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'cloudy') {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 6, y, 9, 0, Math.PI * 2);
    ctx.arc(x + 6, y, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4aa3d8';
    ctx.beginPath();
    ctx.arc(x, y - 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f7fb0';
    ctx.fillRect(x - 8, y + 6, 3, 8);
    ctx.fillRect(x - 1, y + 6, 3, 8);
    ctx.fillRect(x + 6, y + 6, 3, 8);
  }
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 76);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 74, CANVAS_WIDTH, 4);
  // Season calendar: 28 day cells in four weeks, labelled SUMMER.
  text(ctx, SEASON_NAME.toUpperCase(), 16, 30, 15, '#7a4a12', 'left');
  text(ctx, 'SEASON', 16, 48, 10, '#a06a3e', 'left');
  const cellW = 19;
  const cellX0 = 96;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const cx = cellX0 + (d - 1) * cellW;
    const isToday = d === game.day;
    const isPast = d < game.day;
    ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#b7e4a8' : '#fff';
    roundRect(ctx, cx, 14, cellW - 3, 44, 5);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#c8860a' : '#c9a06a';
    ctx.lineWidth = isToday ? 3 : 1;
    roundRect(ctx, cx, 14, cellW - 3, 44, 5);
    ctx.stroke();
    text(ctx, String(d), cx + 8, 32, 10, '#5d3a1e', 'center');
    if (isPast) text(ctx, '✓', cx + 8, 52, 11, '#1d7a1d', 'center');
    if (isToday) weatherIcon(ctx, game.weather, cx + 8, 48);
    if (d === game.day + 1) weatherIcon(ctx, game.tomorrowWeather, cx + 8, 48);
  }
  // Coins at the top centre, large, with the season goal beside them.
  const coinX = 700;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(coinX - 58, 38, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8860a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(coinX - 58, 38, 17, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'C', coinX - 58, 45, 18, '#8a5a00', 'center');
  text(ctx, String(game.economy.coins), coinX - 32, 48, 30, '#5d3a1e', 'left');
  text(ctx, 'coins  ·  goal ' + game.economy.earnedTotal + ' / ' + GOAL_COINS, coinX - 32, 68, 12, '#7a4a12', 'left');
  // Streak badge beside the coins.
  ctx.fillStyle = game.economy.streak > 1 ? '#ff7a1a' : '#e8dcc0';
  roundRect(ctx, 872, 16, 96, 44, 10);
  ctx.fill();
  text(ctx, 'STREAK x' + game.economy.streak, 920, 33, 13, game.economy.streak > 1 ? '#fff' : '#7a4a12', 'center');
  text(ctx, 'harvest pays x' + game.economy.streak, 920, 50, 9, game.economy.streak > 1 ? '#fff' : '#a06a3e', 'center');
  // Sun dial for the day's remaining light, with the day and weather.
  // The dial sits left of the End Day button, so the day text is short.
  const dialX = 1006;
  const frac = game.screen === 'playing' ? Math.max(0, game.timeLeft / 75) : 1;
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(dialX, 44, 22, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.arc(dialX - 22 + 44 * (1 - frac), 44 - Math.sin(Math.PI * (1 - frac)) * 22, 8, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'DAY ' + game.day + ' / 28', dialX + 30, 32, 13, '#5d3a1e', 'left');
  weatherIcon(ctx, game.weather, dialX + 36, 56);
  text(ctx, game.weather.toUpperCase(), dialX + 52, 60, 11, '#7a4a12', 'left');
  // End Day button, top right: ends the day cleanly (or press N).
  ctx.fillStyle = '#2c5a1e';
  roundRect(ctx, 1152, 12, 112, 52, 10);
  ctx.fill();
  text(ctx, 'END DAY', 1208, 36, 15, '#fff', 'center');
  text(ctx, '(or press N)', 1208, 54, 10, '#cfe8b0', 'center');
}

function drawMiniCrop(ctx, cropId, x, y, size) {
  const crop = CROPS[cropId];
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawBottomBar(ctx, game) {
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(0, 568, CANVAS_WIDTH, 232);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 566, CANVAS_WIDTH, 4);
  // Seed inventory, bottom left: four seed types with counts and prices.
  text(ctx, 'SEED POUCH  (keys 1-4 to pick, click a plot to plant)', 16, 596, 13, '#7a4a12', 'left');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 16 + i * 108;
    const selected = game.tool === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, x, 606, 100, 96, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#c8860a' : '#c9a06a';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, 606, 100, 96, 10);
    ctx.stroke();
    drawMiniCrop(ctx, id, x + 50, 632, 26);
    text(ctx, crop.name, x + 50, 660, 12, '#5d3a1e', 'center');
    text(ctx, 'x' + game.economy.seeds[id] + '  ·  ' + crop.seedCost + 'c', x + 50, 678, 11, '#7a4a12', 'center');
    text(ctx, '[' + crop.key + ']', x + 50, 694, 10, '#a06a3e', 'center');
  });
  // Shop strip, centre: buy seeds and the three upgrades.
  text(ctx, 'SHOP — click to buy (coins: ' + game.economy.coins + ')', 452, 596, 13, '#7a4a12', 'left');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 452 + i * 96;
    ctx.fillStyle = '#eaf6e0';
    roundRect(ctx, x, 606, 88, 40, 8);
    ctx.fill();
    ctx.strokeStyle = '#7ab648';
    ctx.lineWidth = 1;
    roundRect(ctx, x, 606, 88, 40, 8);
    ctx.stroke();
    text(ctx, 'Buy ' + crop.name, x + 44, 624, 11, '#2c5a1e', 'center');
    text(ctx, crop.seedCost + ' coins', x + 44, 640, 10, '#5a7a3e', 'center');
  });
  const upgrades = [
    ['bigCan', 'BIG CAN', '60c'],
    ['sprinkler', 'SPRINKLER', '90c'],
    ['scarecrow', 'SCARECROW', '70c'],
  ];
  upgrades.forEach(([id, name, cost], i) => {
    const x = 452 + i * 128;
    const owned = game.economy.upgrades[id];
    ctx.fillStyle = owned ? '#b7e4a8' : '#fff3d6';
    roundRect(ctx, x, 654, 120, 48, 8);
    ctx.fill();
    ctx.strokeStyle = owned ? '#1d7a1d' : '#c8860a';
    ctx.lineWidth = 1;
    roundRect(ctx, x, 654, 120, 48, 8);
    ctx.stroke();
    text(ctx, owned ? name + ' ✓ OWNED' : name + ' ' + cost, x + 60, 674, 11, '#5d3a1e', 'center');
    text(ctx, owned ? 'ready' : 'click to buy', x + 60, 692, 10, '#7a4a12', 'center');
  });
  // Harvest basket, bottom right: harvested counts and coins earned today.
  text(ctx, 'HARVEST BASKET', 864, 596, 13, '#7a4a12', 'left');
  ctx.fillStyle = '#fff';
  roundRect(ctx, 864, 606, 240, 96, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 1;
  roundRect(ctx, 864, 606, 240, 96, 10);
  ctx.stroke();
  CROP_ORDER.forEach((id, i) => {
    const x = 892 + i * 56;
    drawMiniCrop(ctx, id, x, 632, 22);
    text(ctx, 'x' + game.economy.harvested[id], x, 660, 12, '#5d3a1e', 'center');
    text(ctx, CROPS[id].name.slice(0, 4), x, 678, 9, '#a06a3e', 'center');
  });
  text(ctx, 'Today: +' + game.economy.earnedToday + ' coins · Total harvests: ' + game.economy.harvestedTotal, 984, 696, 11, '#7a4a12', 'center');
  // Tool in hand, beside the basket, watering can always visible.
  text(ctx, 'IN HAND', 1120, 596, 13, '#7a4a12', 'left');
  ctx.fillStyle = game.tool === 'can' ? '#ffe9a8' : '#fff';
  roundRect(ctx, 1120, 606, 144, 96, 10);
  ctx.fill();
  ctx.strokeStyle = '#c8860a';
  ctx.lineWidth = 2;
  roundRect(ctx, 1120, 606, 144, 96, 10);
  ctx.stroke();
  ctx.fillStyle = '#2f7fb0';
  roundRect(ctx, 1152, 626, 52, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#2f7fb0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1204, 634);
  ctx.quadraticCurveTo(1224, 640, 1222, 654);
  ctx.stroke();
  const toolName = game.tool === 'can' ? 'Watering Can [5]'
    : game.tool === 'hand' ? 'Harvest Hand [6]'
    : CROPS[game.tool].name + ' Seed [' + CROPS[game.tool].key + ']';
  text(ctx, toolName, 1192, 682, 12, '#5d3a1e', 'center');
  text(ctx, '5 can · 6 hand · C can', 1192, 697, 9, '#a06a3e', 'center');
  // Controls line, so no space is empty and every key is on screen.
  text(ctx, 'Click a plot to use your tool  ·  Space: use tool here  ·  N: end day  ·  P: pause  ·  M: mute  ·  R: restart  ·  Goal: 400 coins by Day 28', 640, 786, 12, '#7a4a12', 'center');
}

function drawFloaters(ctx, game) {
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 18, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}

function drawParticles(ctx, game) {
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCrowBanner(ctx, game) {
  if (game.crowWarning <= 0 && !game.crowActive) return;
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, 490, 84, 300, 40, 10);
  ctx.fill();
  text(ctx, game.crowActive ? 'CROW! It is eating your crops!' : 'CROW COMING! Guard your ripe crops!', 640, 112, 16, '#fff', 'center');
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,20,10,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function drawTitle(ctx, game) {
  panel(ctx, 290, 150, 700, 460);
  text(ctx, 'HARVEST HOLLOW', 640, 230, 46, '#2c5a1e', 'center');
  text(ctx, 'A sunny garden game — plant, water, harvest, sell', 640, 268, 17, '#7a4a12', 'center');
  text(ctx, 'Reach 400 coins by the end of Day 28 to win the Harvest Festival.', 640, 300, 14, '#5d3a1e', 'center');
  text(ctx, 'Radish 2 days · Carrot 3 · Sunflower 4 (double in Summer!) · Pumpkin 6', 640, 330, 14, '#5d3a1e', 'center');
  text(ctx, 'Water keeps soil wet between days. Dry soil never grows.', 640, 356, 14, '#5d3a1e', 'center');
  text(ctx, 'Beware weeds and the crow — and keep your harvest streak alive!', 640, 382, 14, '#5d3a1e', 'center');
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 440, 420, 400, 56, 12);
  ctx.fill();
  text(ctx, 'PRESS ENTER TO START', 640, 457, 20, '#5d3a1e', 'center');
  text(ctx, 'Mouse moves the gardener · Click a plot to use your tool · 1-4 seeds · 5 can · 6 hand · Space use · N end day', 640, 520, 12, '#7a4a12', 'center');
  text(ctx, 'An original game: its own art, sounds, names and garden.', 640, 548, 12, '#a06a3e', 'center');
}

function drawNight(ctx, game) {
  const s = game.nightSummary || { grew: 0, earned: 0, weather: game.tomorrowWeather };
  panel(ctx, 340, 200, 600, 330);
  text(ctx, 'DAY ' + (game.day - 1) + ' ENDS — NIGHT FALLS', 640, 270, 24, '#2c5a1e', 'center');
  text(ctx, s.grew + ' crops grew today.', 640, 320, 16, '#5d3a1e', 'center');
  text(ctx, 'You earned ' + s.earned + ' coins today.', 640, 352, 16, '#5d3a1e', 'center');
  text(ctx, "Tomorrow's weather: " + s.weather.toUpperCase(), 640, 384, 16, '#5d3a1e', 'center');
  text(ctx, 'Harvest streak: x' + game.economy.streak, 640, 416, 16, '#5d3a1e', 'center');
  text(ctx, 'PRESS ENTER FOR DAY ' + game.day, 640, 478, 18, '#c8860a', 'center');
}

function drawEnd(ctx, game, festival) {
  panel(ctx, 290, 150, 700, 460);
  if (festival) {
    text(ctx, 'HARVEST FESTIVAL!', 640, 230, 38, '#c8860a', 'center');
    text(ctx, 'You reached 400 coins — the hollow celebrates you!', 640, 272, 16, '#5d3a1e', 'center');
  } else {
    text(ctx, 'SEASON OVER', 640, 230, 38, '#7a4a12', 'center');
    text(ctx, 'The 28 days of Summer have passed.', 640, 272, 16, '#5d3a1e', 'center');
  }
  text(ctx, 'Final coins: ' + game.economy.coins, 640, 330, 22, '#2c5a1e', 'center');
  text(ctx, 'Coins earned this season: ' + game.economy.earnedTotal + ' / ' + GOAL_COINS, 640, 366, 18, '#5d3a1e', 'center');
  text(ctx, 'Best coins (saved on this browser): ' + game.bestCoins, 640, 398, 16, '#5d3a1e', 'center');
  text(ctx, 'Harvest tally — Radish ' + game.economy.harvested.radish
    + ' · Carrot ' + game.economy.harvested.carrot
    + ' · Sunflower ' + game.economy.harvested.sunflower
    + ' · Pumpkin ' + game.economy.harvested.pumpkin, 640, 434, 15, '#5d3a1e', 'center');
  text(ctx, 'Total harvests: ' + game.economy.harvestedTotal, 640, 466, 15, '#5d3a1e', 'center');
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 440, 500, 400, 56, 12);
  ctx.fill();
  text(ctx, 'PRESS R TO RESTART', 640, 537, 20, '#5d3a1e', 'center');
}

export function drawGame(ctx, game) {
  drawSky(ctx, game.weather);
  drawShed(ctx);
  drawPond(ctx);
  drawScarecrow(ctx, game.economy.upgrades.scarecrow);
  drawBeds(ctx, game.garden, game.now);
  drawCrow(ctx, game);
  drawGardener(ctx, game);
  drawParticles(ctx, game);
  drawFloaters(ctx, game);
  drawTopBar(ctx, game);
  drawBottomBar(ctx, game);
  drawCrowBanner(ctx, game);
  if (game.message) {
    text(ctx, game.message, 640, 560, 15, '#2c5a1e', 'center');
  }
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'night') drawNight(ctx, game);
  else if (game.screen === 'festival') drawEnd(ctx, game, true);
  else if (game.screen === 'gameover') drawEnd(ctx, game, false);
  else if (game.screen === 'paused') {
    panel(ctx, 440, 300, 400, 140);
    text(ctx, 'PAUSED', 640, 360, 32, '#2c5a1e', 'center');
    text(ctx, 'Press P to keep gardening', 640, 398, 14, '#7a4a12', 'center');
  }
}
