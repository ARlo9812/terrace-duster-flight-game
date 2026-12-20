// Terrace Duster — content data. Every number in the entry title is real
// here: 36 fields, 6 zones, 12 winds, 8 seasons, 3 modes.

export const ZONES = [
  { name: 'Ember Steps', hue: 96, water: '#7fd4c9' },
  { name: 'Mirror Flats', hue: 128, water: '#8fe3ff' },
  { name: 'Volcano Apron', hue: 78, water: '#ffd98a' },
  { name: 'River Braid', hue: 104, water: '#6fd8e8' },
  { name: 'Palm Shelf', hue: 118, water: '#a8ecc0' },
  { name: 'Summit Bowls', hue: 72, water: '#ffb37f' },
];

// 36 terraced fields, six per zone, each with its own size, crop stage and
// spray target. Coverage is tracked per field while you fly.
export const FIELDS = [];
for (let z = 0; z < ZONES.length; z++) {
  for (let i = 0; i < 6; i++) {
    const n = z * 6 + i;
    FIELDS.push({
      id: n,
      zone: z,
      name: `${ZONES[z].name} ${['I', 'II', 'III', 'IV', 'V', 'VI'][i]}`,
      width: 0.55 + ((n * 37) % 40) / 100,        // fraction of valley width
      offset: (((n * 53) % 70) - 35) / 100,       // lateral centre, -0.35..0.35
      crop: ['seedling', 'tillering', 'panicle', 'golden'][n % 4],
      target: 70 + ((n * 29) % 26),               // coverage % for a medal
    });
  }
}

// 12 named crosswinds. Direction in degrees, strength in knots; the spray
// plume drifts with the wind, so aim upwind of the field.
export const WINDS = [
  { name: 'Calm Dawn', dir: 90, kt: 2 }, { name: 'River Breath', dir: 70, kt: 6 },
  { name: 'Ember Gust', dir: 115, kt: 11 }, { name: 'Palm Sway', dir: 55, kt: 8 },
  { name: 'Volcano Thermal', dir: 140, kt: 14 }, { name: 'Mirror Drift', dir: 85, kt: 4 },
  { name: 'Summit Push', dir: 160, kt: 17 }, { name: 'Rain Edge', dir: 40, kt: 12 },
  { name: 'Dusk Settling', dir: 100, kt: 3 }, { name: 'Canyon Funnel', dir: 125, kt: 15 },
  { name: 'Sea Turn', dir: 30, kt: 9 }, { name: 'Night Fall', dir: 175, kt: 7 },
];

// 8 seasons recolour the valley and change how fast coverage dries.
export const SEASONS = [
  { name: 'First Rains', sky: ['#2b1a4d', '#7a2e5e', '#e86a4e', '#ffc46b'], dry: 0.4 },
  { name: 'Mirror Season', sky: ['#1d2a5e', '#5e3a7a', '#d95f6e', '#ffd98a'], dry: 0.2 },
  { name: 'Green Surge', sky: ['#173a4d', '#2e6e6a', '#e88a4e', '#ffe3a1'], dry: 0.5 },
  { name: 'Panicle Gold', sky: ['#3d1a3d', '#8a3050', '#f07f3e', '#ffcf6b'], dry: 0.8 },
  { name: 'Harvest Ember', sky: ['#40142e', '#93334a', '#ff7a3e', '#ffd166'], dry: 1.0 },
  { name: 'Ash Drift', sky: ['#2e2438', '#5e4258', '#c96a5e', '#f2c48d'], dry: 0.6 },
  { name: 'Monsoon Edge', sky: ['#14283e', '#2e4a6e', '#7a6a8e', '#e8b48a'], dry: 0.1 },
  { name: 'Last Light', sky: ['#1b1030', '#4d2060', '#c94e6e', '#ffb37f'], dry: 0.7 },
];

export const MODES = [
  { id: 'spray', name: 'Spray Season', blurb: 'Coat all 36 terraces on one tank.' },
  { id: 'seed', name: 'Seed Run', blurb: 'Drop seed through every ring, low and slow.' },
  { id: 'free', name: 'Free Flight', blurb: 'No tank, no timer. Chase the sunset.' },
];

export const MEDALS = [
  { name: 'Gold', at: 92 }, { name: 'Silver', at: 82 }, { name: 'Bronze', at: 70 },
];
