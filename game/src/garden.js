// Harvest Hollow — the garden: beds, plots, moisture, weeds, the crow and
// the end of day growth. Water and soil carry between days: a plot that
// stays wet grows, a dry plot stalls and its soil cracks pale.

import {
  BED_COUNT,
  PLOTS_PER_BED,
  MAX_MOISTURE,
  WATER_ADDED,
  WEATHER_SUNNY_BELOW,
  WEATHER_CLOUDY_BELOW,
  WEED_CHANCE_EACH_MORNING,
  CROW_DAYS,
} from './config.js';
import { cropById, growthStage, isRipe } from './crops.js';

export function makeEmptyPlot() {
  return { crop: null, daysGrown: 0, moisture: 0, weed: false, tilled: true };
}

export function makeGarden() {
  const plots = [];
  for (let bed = 0; bed < BED_COUNT; bed += 1) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot += 1) {
      plots.push({ bed, slot, ...makeEmptyPlot() });
    }
  }
  return { plots, crowWarning: 0, crowEaten: null };
}

export function rollWeather(random) {
  const roll = random();
  if (roll < WEATHER_SUNNY_BELOW) return 'sunny';
  if (roll < WEATHER_CLOUDY_BELOW) return 'cloudy';
  return 'rainy';
}

export function plotStage(plot) {
  if (!plot.crop) return -1;
  return growthStage(cropById(plot.crop), plot.daysGrown);
}

export function plotIsRipe(plot) {
  if (!plot.crop) return false;
  return isRipe(cropById(plot.crop), plot.daysGrown);
}

export function plantSeed(plot, cropId) {
  if (plot.crop || plot.weed) return false;
  plot.crop = cropId;
  plot.daysGrown = 0;
  return true;
}

export function waterPlot(plot) {
  plot.moisture = Math.min(MAX_MOISTURE, plot.moisture + WATER_ADDED);
  return plot.moisture;
}

// Water a two by two block starting at the plot's bed and slot.
export function waterBlock(garden, startIndex) {
  const start = garden.plots[startIndex];
  if (!start) return [];
  const watered = [];
  for (const plot of garden.plots) {
    if (plot.bed >= start.bed && plot.bed <= start.bed + 1
      && plot.slot >= start.slot && plot.slot <= start.slot + 1) {
      waterPlot(plot);
      watered.push(plot);
    }
  }
  return watered;
}

export function pullWeed(plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  return true;
}

// Morning chores: rain fills every plot, the sprinkler adds moisture,
// and a weed may sprout on one random planted plot.
export function runMorning(garden, random, weather, upgrades) {
  if (weather === 'rainy') {
    for (const plot of garden.plots) plot.moisture = MAX_MOISTURE;
  }
  if (upgrades.sprinkler) {
    for (const plot of garden.plots) {
      plot.moisture = Math.min(MAX_MOISTURE, plot.moisture + 1);
    }
  }
  let weedPlot = null;
  if (random() < WEED_CHANCE_EACH_MORNING) {
    const planted = garden.plots.filter((p) => p.crop && !p.weed);
    if (planted.length > 0) {
      weedPlot = planted[Math.floor(random() * planted.length)];
      weedPlot.weed = true;
    }
  }
  return weedPlot;
}

// End of day: a wet plot with no weed grows one stage and dries by one
// on a sunny day; a dry plot does not grow at all. A weed left standing
// overnight is reported so the harvest streak can reset.
export function runEndOfDay(garden, weather) {
  let grew = 0;
  let weedLeftOvernight = false;
  for (const plot of garden.plots) {
    if (plot.weed) {
      weedLeftOvernight = true;
      continue;
    }
    if (!plot.crop) continue;
    if (plot.moisture >= 1) {
      plot.daysGrown += 1;
      grew += 1;
    }
    if (weather === 'sunny') plot.moisture = Math.max(0, plot.moisture - 1);
  }
  return { grew, weedLeftOvernight };
}

export function crowVisitsToday(day) {
  return CROW_DAYS.includes(day);
}

// The crow eats the most valuable ripe crop standing unharvested.
export function crowStrike(garden) {
  const ripe = garden.plots.filter((p) => plotIsRipe(p));
  if (ripe.length === 0) return null;
  ripe.sort((a, b) => cropById(b.crop).sellPrice - cropById(a.crop).sellPrice);
  const victim = ripe[0];
  const eaten = victim.crop;
  victim.crop = null;
  victim.daysGrown = 0;
  garden.crowEaten = eaten;
  return eaten;
}

export function countRipe(garden) {
  return garden.plots.filter((p) => plotIsRipe(p)).length;
}

export function countPlanted(garden) {
  return garden.plots.filter((p) => p.crop).length;
}
