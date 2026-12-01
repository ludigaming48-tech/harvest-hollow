// Harvest Hollow — screenshot staging. The game reads the query string of
// its own page address: a shot parameter stages a deterministic scene for
// screenshots, driven by a seed parameter. Each staged scene is a real
// render of the game's own code, with the same heads up display the player
// sees: coins at the top, the calendar strip, the seed inventory and the
// harvest basket.

import { makeSeededRandom } from './random.js';
import { makeGarden } from './garden.js';
import { makeEconomy } from './economy.js';
import { GARDENER_START } from './config.js';

function baseShotState(shot, seed) {
  const random = makeSeededRandom(seed);
  const garden = makeGarden();
  const economy = makeEconomy();
  return {
    shot,
    random,
    garden,
    economy,
    day: 1,
    weather: 'sunny',
    tomorrowWeather: 'cloudy',
    timeLeft: 75,
    screen: 'playing',
    tool: 'can',
    gardener: { x: GARDENER_START.x, y: GARDENER_START.y },
    floaters: [],
    particles: [],
    message: '',
    now: 12.5,
    crowWarning: 0,
    crowActive: false,
    crowX: 640,
    bestCoins: 0,
    nightSummary: null,
  };
}

function setPlot(state, index, crop, daysGrown, moisture, weed) {
  const plot = state.garden.plots[index];
  plot.crop = crop;
  plot.daysGrown = daysGrown;
  plot.moisture = moisture;
  plot.weed = !!weed;
  return plot;
}

function dropletParticles(state, x, y) {
  const drops = [];
  for (let i = 0; i < 9; i += 1) {
    drops.push({
      x: x - 30 + i * 8,
      y: y - 30 - (i % 3) * 12,
      vx: 0,
      vy: 0,
      life: 0.9,
      color: '#4aa3d8',
      size: 4,
    });
  }
  state.particles = drops;
}

// Title screen at dawn on day one: empty tilled beds, the gardener holding
// the watering can, the seed pouch open, the calendar showing Summer day
// one, and the words press Enter to start.
export function stageStart(seed) {
  const state = baseShotState('start', seed);
  state.screen = 'title';
  state.day = 1;
  state.weather = 'sunny';
  state.tomorrowWeather = 'sunny';
  state.gardener = { x: 640, y: 540 };
  state.message = '';
  return state;
}

// Mid play on day twelve: beds showing all four growth stages at once,
// the gardener watering with droplets falling, the seed inventory and the
// harvest basket full, the calendar strip and the coins on screen.
export function stagePlay(seed) {
  const state = baseShotState('play', seed);
  state.day = 12;
  state.weather = 'sunny';
  state.tomorrowWeather = 'cloudy';
  state.timeLeft = 48;
  state.economy.coins = 187;
  state.economy.earnedTotal = 187;
  state.economy.earnedToday = 34;
  state.economy.streak = 3;
  state.economy.seeds = { radish: 3, carrot: 2, sunflower: 2, pumpkin: 1 };
  state.economy.harvested = { radish: 6, carrot: 4, sunflower: 2, pumpkin: 1 };
  state.economy.harvestedTotal = 13;
  state.economy.upgrades.bigCan = true;
  // Row one: radish at every stage across its two days and beyond.
  setPlot(state, 0, 'radish', 0, 3, false);
  setPlot(state, 1, 'radish', 1, 2, false);
  setPlot(state, 2, 'radish', 2, 3, false);
  setPlot(state, 3, 'carrot', 1, 1, false);
  // Row two: carrot growing, sunflower near ripe, one dry cracked plot.
  setPlot(state, 4, 'carrot', 2, 2, false);
  setPlot(state, 5, 'sunflower', 2, 3, false);
  setPlot(state, 6, 'sunflower', 4, 1, false);
  setPlot(state, 7, 'carrot', 0, 0, false);
  // Row three: pumpkin climbing, a ripe sunflower, a fresh sprout.
  setPlot(state, 8, 'pumpkin', 3, 3, false);
  setPlot(state, 9, 'pumpkin', 5, 2, false);
  setPlot(state, 10, 'sunflower', 3, 2, false);
  setPlot(state, 11, 'radish', 1, 0, false);
  state.gardener = { x: 560, y: 300 };
  dropletParticles(state, 620, 300);
  state.floaters = [{ x: 640, y: 250, text: '+44 coins!', life: 0.9, color: '#1d7a1d' }];
  state.message = 'Day 12 — the beds are bursting. Water the dry plots first!';
  return state;
}

// A weed choking the pumpkin bed and a crow circling a ripe sunflower,
// with the CROW banner on screen and the gardener hurrying over.
export function stageRisk(seed) {
  const state = baseShotState('risk', seed);
  state.day = 14;
  state.weather = 'cloudy';
  state.tomorrowWeather = 'rainy';
  state.timeLeft = 36;
  state.economy.coins = 156;
  state.economy.earnedTotal = 240;
  state.economy.earnedToday = 12;
  state.economy.streak = 2;
  state.economy.seeds = { radish: 2, carrot: 3, sunflower: 1, pumpkin: 0 };
  state.economy.harvested = { radish: 8, carrot: 5, sunflower: 3, pumpkin: 1 };
  state.economy.harvestedTotal = 17;
  setPlot(state, 0, 'radish', 2, 2, false);
  setPlot(state, 1, 'carrot', 3, 1, false);
  setPlot(state, 2, 'sunflower', 4, 3, false);
  setPlot(state, 3, 'carrot', 1, 0, false);
  setPlot(state, 4, 'pumpkin', 4, 2, true);
  setPlot(state, 5, 'pumpkin', 2, 1, false);
  setPlot(state, 6, 'sunflower', 4, 2, false);
  setPlot(state, 7, 'radish', 1, 2, false);
  setPlot(state, 8, 'carrot', 2, 3, false);
  setPlot(state, 9, null, 0, 0, false);
  setPlot(state, 10, 'sunflower', 1, 1, false);
  setPlot(state, 11, 'radish', 0, 2, false);
  state.crowWarning = 6;
  state.crowActive = true;
  state.crowX = 780;
  state.gardener = { x: 480, y: 330 };
  state.message = 'CROW! Pull that weed, then guard the ripe sunflower!';
  return state;
}

// The season end screen with the final coins, the best coins and the
// harvest tally, and the words press R to restart.
export function stageEnd(seed) {
  const state = baseShotState('end', seed);
  state.day = 28;
  state.weather = 'sunny';
  state.tomorrowWeather = 'sunny';
  state.screen = 'festival';
  state.economy.coins = 412;
  state.economy.earnedTotal = 412;
  state.economy.earnedToday = 44;
  state.economy.streak = 3;
  state.economy.harvested = { radish: 14, carrot: 10, sunflower: 7, pumpkin: 3 };
  state.economy.harvestedTotal = 34;
  state.bestCoins = 412;
  setPlot(state, 0, 'radish', 2, 2, false);
  setPlot(state, 4, 'sunflower', 4, 2, false);
  setPlot(state, 8, 'pumpkin', 6, 1, false);
  return state;
}

export function stageShot(shot, seed) {
  if (shot === 'start') return stageStart(seed);
  if (shot === 'play') return stagePlay(seed);
  if (shot === 'risk') return stageRisk(seed);
  if (shot === 'end') return stageEnd(seed);
  return null;
}
