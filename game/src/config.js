// Harvest Hollow — every tuned number for the garden lives here.
// One place to balance the game: change a number here and the whole
// garden, shop and season follow it. No other file holds a magic number
// for prices, timings or the season goal.

export const GAME_TITLE = 'Harvest Hollow';
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

export const SEASON_NAME = 'Summer';
export const SEASON_DAYS = 28;
export const DAY_SECONDS = 75;
export const GOAL_COINS = 400;
export const START_COINS = 20;

export const START_SEEDS = { radish: 4, carrot: 3, sunflower: 2, pumpkin: 1 };

export const BED_COUNT = 3;
export const PLOTS_PER_BED = 4;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

export const MAX_MOISTURE = 3;
export const WATER_ADDED = 2;
export const SPRINKLER_MOISTURE = 1;

export const MAX_STREAK = 3;
export const WEED_CHANCE_EACH_MORNING = 0.25;
export const CROW_DAYS = [7, 14, 21];
export const CROW_WARNING_SECONDS = 10;

export const WEATHER_SUNNY_BELOW = 0.5;
export const WEATHER_CLOUDY_BELOW = 0.75;

export const UPGRADES = {
  bigCan: { name: 'Big Can', cost: 60, blurb: 'Waters a 2x2 block at once' },
  sprinkler: { name: 'Sprinkler', cost: 90, blurb: '+1 moisture every morning' },
  scarecrow: { name: 'Scarecrow', cost: 70, blurb: 'The crow never eats again' },
};

export const SHOP_SEED_PRICES = { radish: 3, carrot: 5, sunflower: 8, pumpkin: 12 };

// Where the three beds sit on the canvas, in pixels. The beds stay the
// hero: wide, centred, framed by the shed on the left and the pond on
// the right, with the gardener's paths running between them.
export const BED_LAYOUT = {
  x: 200,
  rowY: [118, 262, 406],
  plotWidth: 200,
  plotHeight: 108,
  plotGap: 20,
};

export const GARDENER_START = { x: 640, y: 560 };
export const GARDENER_SPEED = 340;
