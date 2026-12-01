// Harvest Hollow — the economy: coins, the seed shop, the three upgrades
// and the harvest streak. A harvest pays its crop price times the streak,
// so bold play on a good day is worth more than the same crop tomorrow.

import { START_COINS, START_SEEDS, MAX_STREAK, UPGRADES } from './config.js';
import { CROP_ORDER, salePrice } from './crops.js';

export function makeEconomy() {
  return {
    coins: START_COINS,
    earnedTotal: 0,
    earnedToday: 0,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    harvestedTotal: 0,
    harvestedToday: 0,
    streak: 1,
    upgrades: { bigCan: false, sprinkler: false, scarecrow: false },
  };
}

export function buySeed(economy, cropId, crop) {
  if (economy.coins < crop.seedCost) return false;
  economy.coins -= crop.seedCost;
  economy.seeds[cropId] += 1;
  return true;
}

export function buyUpgrade(economy, upgradeId) {
  if (economy.upgrades[upgradeId]) return false;
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade || economy.coins < upgrade.cost) return false;
  economy.coins -= upgrade.cost;
  economy.upgrades[upgradeId] = true;
  return true;
}

// Harvest pays the crop's sale price times the current streak. The streak
// itself only rises at the end of a day that had at least one harvest.
export function harvestValue(economy, crop, seasonName) {
  return salePrice(crop, seasonName) * economy.streak;
}

export function recordHarvest(economy, crop, seasonName) {
  const value = harvestValue(economy, crop, seasonName);
  economy.coins += value;
  economy.earnedTotal += value;
  economy.earnedToday += value;
  economy.harvested[crop.id] += 1;
  economy.harvestedToday += 1;
  return value;
}

export function endDayStreak(economy, weedLeftOvernight) {
  if (economy.harvestedToday > 0 && !weedLeftOvernight) {
    economy.streak = Math.min(MAX_STREAK, economy.streak + 1);
  } else {
    economy.streak = 1;
  }
  economy.harvestedToday = 0;
  economy.earnedToday = 0;
}

export function totalHarvested(economy) {
  return CROP_ORDER.reduce((sum, id) => sum + economy.harvested[id], 0);
}
