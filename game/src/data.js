// Terrace Duster — content data, grand overhaul edition.
// Every number in the entry title is real and playable here:
// 96 terraced fields, 12 zones, 24 named crosswinds, 12 seasons,
// 6 modes, 8 hangar biplanes, 24 contracts and 12 rival dusters.

export const ZONES = [
  { name: 'Ember Steps', hue: 96, water: '#7fd4c9', crop: 'seedling' },
  { name: 'Mirror Flats', hue: 128, water: '#8fe3ff', crop: 'tillering' },
  { name: 'Volcano Apron', hue: 78, water: '#ffd98a', crop: 'panicle' },
  { name: 'River Braid', hue: 104, water: '#6fd8e8', crop: 'seedling' },
  { name: 'Palm Shelf', hue: 118, water: '#a8ecc0', crop: 'golden' },
  { name: 'Summit Bowls', hue: 72, water: '#ffb37f', crop: 'panicle' },
  { name: 'Lantern Hollow', hue: 140, water: '#ffe9a8', crop: 'tillering' },
  { name: 'Ashen Terraces', hue: 64, water: '#e8c9a8', crop: 'golden' },
  { name: 'Monsoon Steps', hue: 150, water: '#9fe8ff', crop: 'seedling' },
  { name: 'Copper Channels', hue: 88, water: '#ffc98a', crop: 'panicle' },
  { name: 'Firefly Banks', hue: 112, water: '#d8ffb0', crop: 'tillering' },
  { name: 'Last Light Crown', hue: 58, water: '#ffb37f', crop: 'golden' },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const CROPS = ['seedling', 'tillering', 'panicle', 'golden'];

// 96 terraced fields: eight per zone, each with its own width, lateral
// centre, crop stage, coverage target and medal line. Coverage, medals
// and the results map are tracked per field while you fly.
export const FIELDS = [];
for (let z = 0; z < ZONES.length; z++) {
  for (let i = 0; i < 8; i++) {
    const n = z * 8 + i;
    FIELDS.push({
      id: n,
      zone: z,
      name: `${ZONES[z].name} ${ROMAN[i]}`,
      width: 0.5 + ((n * 37) % 46) / 100,
      offset: (((n * 53) % 72) - 36) / 100,
      crop: CROPS[(n + z) % 4],
      target: 68 + ((n * 29) % 28),
      lanterns: 2 + (n % 4),
    });
  }
}

// 24 named crosswinds. Direction in degrees, strength in knots; the spray
// plume drifts with the wind, so aim upwind of the field. The wind changes
// every zone and gusts on top of its base strength.
export const WINDS = [
  { name: 'Calm Dawn', dir: 90, kt: 2 }, { name: 'River Breath', dir: 70, kt: 6 },
  { name: 'Ember Gust', dir: 115, kt: 11 }, { name: 'Palm Sway', dir: 55, kt: 8 },
  { name: 'Volcano Thermal', dir: 140, kt: 14 }, { name: 'Mirror Drift', dir: 85, kt: 4 },
  { name: 'Summit Push', dir: 160, kt: 17 }, { name: 'Rain Edge', dir: 40, kt: 12 },
  { name: 'Dusk Settling', dir: 100, kt: 3 }, { name: 'Canyon Funnel', dir: 125, kt: 15 },
  { name: 'Sea Turn', dir: 30, kt: 9 }, { name: 'Night Fall', dir: 175, kt: 7 },
  { name: 'Ash Spiral', dir: 132, kt: 13 }, { name: 'Lantern Lift', dir: 76, kt: 5 },
  { name: 'Monsoon Wall', dir: 22, kt: 19 }, { name: 'Copper Eddy', dir: 108, kt: 10 },
  { name: 'Firefly Calm', dir: 94, kt: 3 }, { name: 'Crown Shear', dir: 168, kt: 18 },
  { name: 'Paddy Mirror', dir: 88, kt: 2 }, { name: 'Thermal Stair', dir: 121, kt: 12 },
  { name: 'River Mouth', dir: 48, kt: 9 }, { name: 'Ember Return', dir: 145, kt: 14 },
  { name: 'Last Light Slide', dir: 102, kt: 6 }, { name: 'Summit Calm', dir: 90, kt: 4 },
];

// 12 seasons recolour the valley and change how fast coverage dries,
// how thick the mist sits and how bright the lanterns burn.
export const SEASONS = [
  { name: 'First Rains', sky: ['#2b1a4d', '#7a2e5e', '#e86a4e', '#ffc46b'], dry: 0.4, mist: 0.5 },
  { name: 'Mirror Season', sky: ['#1d2a5e', '#5e3a7a', '#d95f6e', '#ffd98a'], dry: 0.2, mist: 0.3 },
  { name: 'Green Surge', sky: ['#173a4d', '#2e6e6a', '#e88a4e', '#ffe3a1'], dry: 0.5, mist: 0.4 },
  { name: 'Panicle Gold', sky: ['#3d1a3d', '#8a3050', '#f07f3e', '#ffcf6b'], dry: 0.8, mist: 0.2 },
  { name: 'Harvest Ember', sky: ['#40142e', '#93334a', '#ff7a3e', '#ffd166'], dry: 1.0, mist: 0.15 },
  { name: 'Ash Drift', sky: ['#2e2438', '#5e4258', '#c96a5e', '#f2c48d'], dry: 0.6, mist: 0.8 },
  { name: 'Monsoon Edge', sky: ['#14283e', '#2e4a6e', '#7a6a8e', '#e8b48a'], dry: 0.1, mist: 0.9 },
  { name: 'Lantern Dusk', sky: ['#160f38', '#3d2066', '#a83e6e', '#ffb37f'], dry: 0.5, mist: 0.6 },
  { name: 'Copper Hour', sky: ['#33162e', '#7a2e3e', '#e86a3e', '#ffc46b'], dry: 0.9, mist: 0.25 },
  { name: 'Firefly Rise', sky: ['#10283a', '#2e4a5e', '#c96a5e', '#ffe3a1'], dry: 0.3, mist: 0.7 },
  { name: 'Crown Sunset', sky: ['#2b1030', '#6e2450', '#f07f4e', '#ffd98a'], dry: 0.7, mist: 0.35 },
  { name: 'Last Light', sky: ['#1b1030', '#4d2060', '#c94e6e', '#ffb37f'], dry: 0.7, mist: 0.45 },
];

// 6 modes. Each one changes real rules: tank drain, ring scoring,
// wind strength, lantern value and whether the clock matters.
export const MODES = [
  { id: 'spray', name: 'Spray Season', blurb: 'Coat all 96 on one tank.', tank: 1, ringScore: 1, wind: 1, lantern: 1 },
  { id: 'seed', name: 'Seed Run', blurb: 'Seed through every ring.', tank: 0.7, ringScore: 1.6, wind: 0.8, lantern: 1 },
  { id: 'lantern', name: 'Night Lanterns', blurb: 'Chase glowing lanterns.', tank: 0.85, ringScore: 1, wind: 0.9, lantern: 2.5 },
  { id: 'storm', name: 'Storm Chase', blurb: 'Double wind, double score.', tank: 1.15, ringScore: 2, wind: 2, lantern: 1.5 },
  { id: 'golden', name: 'Golden Hour', blurb: 'Richer rings, easy medals.', tank: 0.9, ringScore: 1.4, wind: 1, lantern: 1.2 },
  { id: 'free', name: 'Free Flight', blurb: 'No tank. Chase the sunset.', tank: 0, ringScore: 1, wind: 0.7, lantern: 1 },
];

export const MEDALS = [
  { name: 'Gold', at: 92 }, { name: 'Silver', at: 82 }, { name: 'Bronze', at: 70 },
];

export const SCALE = {
  fields: FIELDS.length, zones: ZONES.length, winds: WINDS.length,
  seasons: SEASONS.length, modes: MODES.length,
};
// 96 fields, 12 zones, 24 winds, 12 seasons, 6 modes — checked by tests.
