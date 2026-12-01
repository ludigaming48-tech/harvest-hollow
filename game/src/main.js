// Harvest Hollow — the animation loop, the day timer, the state machine
// and the screenshot staging. Plant seeds, keep the soil wet, harvest when
// ripe, sell for coins: reach 400 coins by the end of Day 28 and the
// Harvest Festival is yours.

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  DAY_SECONDS,
  SEASON_DAYS,
  GOAL_COINS,
  GARDENER_START,
  GARDENER_SPEED,
  CROW_DAYS,
  CROW_WARNING_SECONDS,
} from './config.js';
import { makeSeededRandom } from './random.js';
import { CROPS, CROP_ORDER, cropById } from './crops.js';
import {
  makeGarden,
  rollWeather,
  runMorning,
  runEndOfDay,
  crowVisitsToday,
  crowStrike,
  plantSeed,
  waterPlot,
  waterBlock,
  pullWeed,
  plotIsRipe,
} from './garden.js';
import { makeEconomy, buySeed, buyUpgrade, recordHarvest, endDayStreak, totalHarvested } from './economy.js';
import { makeInput, attachInput, takePressedKeys, takeClick } from './input.js';
import { makeAudio, playPlant, playWater, playHarvest, playCrow, playFanfare, playClick, toggleMute } from './audio.js';
import { drawGame, plotRect, plotAtPoint } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function readBestCoins() {
  try {
    return Number(window.localStorage.getItem('harvest-hollow-best') || 0) || 0;
  } catch (err) {
    return 0;
  }
}

function saveBestCoins(value) {
  try {
    window.localStorage.setItem('harvest-hollow-best', String(value));
  } catch (err) {
    // A browser without storage still plays; the best score just is not kept.
  }
}

function newGameState(seed) {
  const random = makeSeededRandom(seed);
  const garden = makeGarden();
  const economy = makeEconomy();
  economy.harvestedTotal = 0;
  const tomorrowWeather = rollWeather(random);
  return {
    random,
    garden,
    economy,
    day: 1,
    weather: 'sunny',
    tomorrowWeather,
    timeLeft: DAY_SECONDS,
    screen: 'title',
    tool: 'can',
    gardener: { x: GARDENER_START.x, y: GARDENER_START.y },
    gardenerTarget: null,
    floaters: [],
    particles: [],
    message: 'Welcome to Harvest Hollow! Press Enter to start your season.',
    now: 0,
    crowWarning: 0,
    crowActive: false,
    crowX: 640,
    crowStruck: false,
    bestCoins: readBestCoins(),
    nightSummary: null,
    seed,
  };
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);
let game;
let staged = false;
if (shotName) {
  const stagedState = stageShot(shotName, shotSeed);
  if (stagedState) {
    game = stagedState;
    game.bestCoins = game.bestCoins || readBestCoins();
    staged = true;
  }
}
if (!game) game = newGameState(20261201);

const input = makeInput();
attachInput(input, canvas);
const audio = makeAudio();

function addFloater(x, y, textValue, color) {
  game.floaters.push({ x, y, text: textValue, life: 1, color: color || '#1d7a1d' });
}

function addPuff(x, y, color) {
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * 40,
      vy: Math.sin(angle) * 40 - 20,
      life: 0.7,
      color: color || '#ffd94d',
      size: 4,
    });
  }
}

function addDroplets(x, y) {
  for (let i = 0; i < 8; i += 1) {
    game.particles.push({
      x: x - 24 + i * 7,
      y: y - 34 - (i % 3) * 10,
      vx: 0,
      vy: 60,
      life: 0.5,
      color: '#4aa3d8',
      size: 3.5,
    });
  }
}

function useToolOnPlot(index) {
  const plot = game.garden.plots[index];
  if (!plot) return;
  const rect = plotRect(plot.bed, plot.slot);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  // A weed is pulled with one click, whatever tool is in hand.
  if (plot.weed) {
    pullWeed(plot);
    playClick(audio);
    addFloater(cx, cy - 20, 'Weed pulled!', '#7b1fa2');
    addPuff(cx, cy, '#7b1fa2');
    game.message = 'Weed pulled — this plot can grow again.';
    return;
  }
  if (game.tool === 'can') {
    if (game.economy.upgrades.bigCan) {
      waterBlock(game.garden, index);
      game.message = 'Big Can waters a 2x2 block at once!';
    } else {
      waterPlot(plot);
    }
    playWater(audio);
    addDroplets(cx, cy);
    return;
  }
  if (game.tool === 'hand') {
    if (plotIsRipe(plot)) {
      const crop = cropById(plot.crop);
      const value = recordHarvest(game.economy, crop, 'Summer');
      game.economy.harvestedTotal = totalHarvested(game.economy);
      plot.crop = null;
      plot.daysGrown = 0;
      playHarvest(audio, game.economy.streak);
      addFloater(cx, cy - 20, '+' + value + ' coins!', '#1d7a1d');
      addPuff(cx, cy, '#ffd94d');
      game.message = crop.name + ' harvested for ' + value + ' coins (streak x' + game.economy.streak + ').';
      if (game.economy.earnedTotal >= GOAL_COINS) endSeason(true);
    } else if (plot.crop) {
      game.message = 'Not ripe yet — keep it watered and wait.';
    } else {
      game.message = 'Nothing to harvest here. Plant a seed first (keys 1-4).';
    }
    return;
  }
  // A seed tool: plant if the pouch holds one.
  const crop = CROPS[game.tool];
  if (!crop) return;
  if (game.economy.seeds[game.tool] <= 0) {
    game.message = 'No ' + crop.name + ' seeds left — buy more in the shop strip.';
    return;
  }
  if (plot.crop) {
    game.message = 'This plot already has a crop growing.';
    return;
  }
  if (plantSeed(plot, game.tool)) {
    game.economy.seeds[game.tool] -= 1;
    playPlant(audio);
    addPuff(cx, cy, crop.leaf);
    addFloater(cx, cy - 20, crop.name + ' planted!', '#2c5a1e');
    game.message = crop.name + ' planted. Water it to help it grow!';
  }
}

function nearestPlotToGardener() {
  let best = -1;
  let bestDist = Infinity;
  game.garden.plots.forEach((plot, i) => {
    const rect = plotRect(plot.bed, plot.slot);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const dist = Math.hypot(cx - game.gardener.x, cy - game.gardener.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return bestDist < 260 ? best : -1;
}

function endDay() {
  if (game.screen !== 'playing') return;
  const result = runEndOfDay(game.garden, game.weather);
  endDayStreak(game.economy, result.weedLeftOvernight);
  const earned = game.economy.earnedToday;
  game.nightSummary = { grew: result.grew, earned, weather: game.tomorrowWeather };
  if (game.day >= SEASON_DAYS) {
    endSeason(game.economy.earnedTotal >= GOAL_COINS);
    return;
  }
  game.day += 1;
  game.weather = game.tomorrowWeather;
  game.tomorrowWeather = rollWeather(game.random);
  runMorning(game.garden, game.random, game.weather, game.economy.upgrades);
  game.timeLeft = DAY_SECONDS;
  game.crowWarning = 0;
  game.crowActive = false;
  game.crowStruck = false;
  game.screen = 'night';
  playClick(audio);
}

function endSeason(festival) {
  game.screen = festival ? 'festival' : 'gameover';
  if (game.economy.coins > game.bestCoins) {
    game.bestCoins = game.economy.coins;
    saveBestCoins(game.bestCoins);
  }
  if (festival) playFanfare(audio);
}

function restart() {
  const keepBest = game.bestCoins;
  const fresh = newGameState(game.seed || 20261201);
  fresh.bestCoins = Math.max(keepBest, readBestCoins());
  game = fresh;
  game.screen = 'playing';
  game.message = 'A new season begins. Plant, water, harvest!';
}

function handleClick(click) {
  if (!click) return;
  const { x, y } = click;
  // End Day button in the top bar, right of the sun dial.
  if (y < 76 && x > 1152 && x < 1264) {
    if (game.screen === 'playing') endDay();
    return;
  }
  if (y >= 568) {
    // Seed pouch: pick a seed. Shop strip: buy seeds and upgrades.
    if (y >= 606 && y <= 702) {
      for (let i = 0; i < CROP_ORDER.length; i += 1) {
        const cardX = 16 + i * 108;
        if (x >= cardX && x <= cardX + 100) {
          game.tool = CROP_ORDER[i];
          playClick(audio);
          return;
        }
      }
    }
    if (y >= 606 && y <= 646) {
      for (let i = 0; i < CROP_ORDER.length; i += 1) {
        const chipX = 452 + i * 96;
        if (x >= chipX && x <= chipX + 88) {
          const crop = CROPS[CROP_ORDER[i]];
          if (buySeed(game.economy, CROP_ORDER[i], crop)) {
            playClick(audio);
            game.message = 'Bought a ' + crop.name + ' seed for ' + crop.seedCost + ' coins.';
          } else {
            game.message = 'Not enough coins for a ' + crop.name + ' seed yet.';
          }
          return;
        }
      }
    }
    if (y >= 654 && y <= 702) {
      const ids = ['bigCan', 'sprinkler', 'scarecrow'];
      for (let i = 0; i < ids.length; i += 1) {
        const chipX = 452 + i * 128;
        if (x >= chipX && x <= chipX + 120) {
          if (buyUpgrade(game.economy, ids[i])) {
            playClick(audio);
            game.message = 'Upgrade bought! Check the shop strip — it shows OWNED.';
          } else {
            game.message = 'Already owned, or not enough coins for that upgrade.';
          }
          return;
        }
      }
    }
    return;
  }
  if (game.screen !== 'playing') return;
  const index = plotAtPoint(x, y, game.garden);
  if (index >= 0) useToolOnPlot(index);
}

function handleKeys(pressed) {
  for (const key of pressed) {
    if (key === 'enter') {
      if (game.screen === 'title') {
        game.screen = 'playing';
        game.message = 'Day 1 of Summer. Plant your first seeds!';
        playClick(audio);
      } else if (game.screen === 'night') {
        game.screen = 'playing';
        game.message = 'Day ' + game.day + ' — ' + game.weather + ' today. Water first, harvest second.';
      }
    } else if (key === 'r') {
      if (game.screen === 'festival' || game.screen === 'gameover' || game.screen === 'playing') restart();
    } else if (key === 'p') {
      if (game.screen === 'playing') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'playing';
    } else if (key === 'm') {
      const muted = toggleMute(audio);
      game.message = muted ? 'Sound muted (M to unmute).' : 'Sound on.';
    } else if (key === 'n') {
      if (game.screen === 'playing') endDay();
    } else if (key === ' ') {
      if (game.screen === 'playing') {
        const index = nearestPlotToGardener();
        if (index >= 0) useToolOnPlot(index);
      }
    } else if (key === '1' || key === '2' || key === '3' || key === '4') {
      game.tool = CROP_ORDER[Number(key) - 1];
      playClick(audio);
    } else if (key === '5' || key === 'c') {
      game.tool = 'can';
      playClick(audio);
    } else if (key === '6' || key === 'h') {
      game.tool = 'hand';
      playClick(audio);
    }
  }
}

function moveGardener(dt) {
  let vx = 0;
  let vy = 0;
  if (input.keys.has('arrowleft') || input.keys.has('a')) vx -= 1;
  if (input.keys.has('arrowright') || input.keys.has('d')) vx += 1;
  if (input.keys.has('arrowup') || input.keys.has('w')) vy -= 1;
  if (input.keys.has('arrowdown') || input.keys.has('s')) vy += 1;
  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    game.gardener.x += (vx / len) * GARDENER_SPEED * dt;
    game.gardener.y += (vy / len) * GARDENER_SPEED * dt;
    game.gardenerTarget = null;
  } else if (input.mouseMoved) {
    // The gardener follows the pointer along the paths, same frame.
    const dx = input.mouseX - game.gardener.x;
    const dy = input.mouseY - game.gardener.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const step = Math.min(dist, GARDENER_SPEED * dt * 1.6);
      game.gardener.x += (dx / dist) * step;
      game.gardener.y += (dy / dist) * step;
    }
  }
  game.gardener.x = Math.max(30, Math.min(CANVAS_WIDTH - 30, game.gardener.x));
  game.gardener.y = Math.max(96, Math.min(560, game.gardener.y));
}

let lastTime = performance.now();

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  game.now += dt;
  handleKeys(takePressedKeys(input));
  handleClick(takeClick(input));
  if (!staged && game.screen === 'playing') {
    game.timeLeft -= dt;
    moveGardener(dt);
    // The crow visits at midday on its three fixed days of the season.
    if (crowVisitsToday(game.day) && !game.crowStruck && game.timeLeft <= DAY_SECONDS / 2) {
      if (game.crowWarning <= 0 && !game.crowActive) {
        game.crowWarning = CROW_WARNING_SECONDS;
        game.message = 'CROW! Something is circling the garden...';
      }
    }
    if (game.crowWarning > 0) {
      game.crowWarning -= dt;
      game.crowActive = true;
      game.crowX = 640 + Math.sin(game.now * 1.5) * 320;
      if (game.crowWarning <= 0) {
        game.crowActive = false;
        game.crowStruck = true;
        if (!game.economy.upgrades.scarecrow) {
          const eaten = crowStrike(game.garden);
          playCrow(audio);
          game.message = eaten
            ? 'The crow ate your ripe ' + cropById(eaten).name + '! A scarecrow stops it.'
            : 'The crow found nothing ripe to eat.';
        } else {
          game.message = 'The scarecrow scared the crow away!';
        }
      }
    }
    if (game.timeLeft <= 0) endDay();
  }
  // Floaters rise and fade; particles drift and fade.
  for (const f of game.floaters) {
    f.y -= dt * 30;
    f.life -= dt * 0.9;
  }
  game.floaters = game.floaters.filter((f) => f.life > 0);
  for (const p of game.particles) {
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    p.life -= dt * 1.4;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  drawGame(ctx, game);
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
window.__harvestHollow = game;
requestAnimationFrame(frame);
