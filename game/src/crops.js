// Harvest Hollow — the four crops. Each crop pays off on its own schedule,
// which is the heart of the game: fast and safe, or slow and rich, and the
// sunflower that doubles in the Summer season on screen.

export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Radish',
    daysToRipe: 2,
    seedCost: 3,
    sellPrice: 6,
    key: '1',
    leaf: '#3f9e4d',
    ripe: '#e8e8e8',
    fruit: '#d94f70',
    blurb: 'Fast and safe',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    daysToRipe: 3,
    seedCost: 5,
    sellPrice: 12,
    key: '2',
    leaf: '#2f8f3e',
    ripe: '#ff8c2e',
    fruit: '#ff7a1a',
    blurb: 'Steady earner',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    daysToRipe: 4,
    seedCost: 8,
    sellPrice: 22,
    key: '3',
    leaf: '#2e7d32',
    ripe: '#ffd21f',
    fruit: '#ffb400',
    blurb: 'Double in Summer!',
    summerDoubles: true,
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    daysToRipe: 6,
    seedCost: 12,
    sellPrice: 40,
    key: '4',
    leaf: '#2f7d3a',
    ripe: '#ff7a1a',
    fruit: '#e86a00',
    blurb: 'Big payoff, thirsty',
    needsWaterDaily: true,
  },
};

export const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'pumpkin'];

export function cropById(id) {
  return CROPS[id] || null;
}

// Growth stage from days grown: 0 seed mound, 1 sprout, 2 leafy bush,
// 3 ripe with sparkle. A crop is ripe exactly when its days are done.
export function growthStage(crop, daysGrown) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= crop.daysToRipe) return 3;
  const span = crop.daysToRipe - 1;
  return 1 + Math.floor(((daysGrown - 1) / span) * 2);
}

export function isRipe(crop, daysGrown) {
  return daysGrown >= crop.daysToRipe;
}

// A sunflower sold in Summer pays double: the season reward on screen.
export function salePrice(crop, seasonName) {
  if (crop.summerDoubles && seasonName === 'Summer') return crop.sellPrice * 2;
  return crop.sellPrice;
}
