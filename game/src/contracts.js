// Terrace Duster — contracts and rivals. 24 village contracts rotate as
// you clear zones; each one is a live objective with a score bonus and an
// upgrade reward. 12 rival dusters fly the same valley on the same clock
// and their scores chase yours on the HUD and the results screen.
export const CONTRACTS = [
  { name: 'Ember Steps Harvest', goal: 'coverage', at: 75, bonus: 600 },
  { name: 'Mirror Flats Shine', goal: 'rings', at: 4, bonus: 700 },
  { name: 'Volcano Apron Ash', goal: 'coverage', at: 80, bonus: 800 },
  { name: 'River Braid Run', goal: 'combo', at: 5, bonus: 750 },
  { name: 'Palm Shelf Shade', goal: 'lanterns', at: 6, bonus: 650 },
  { name: 'Summit Bowls Gold', goal: 'coverage', at: 85, bonus: 900 },
  { name: 'Lantern Hollow Glow', goal: 'lanterns', at: 8, bonus: 850 },
  { name: 'Ashen Terrace Pact', goal: 'rings', at: 6, bonus: 800 },
  { name: 'Monsoon Steps Rush', goal: 'combo', at: 7, bonus: 950 },
  { name: 'Copper Channel Flow', goal: 'coverage', at: 82, bonus: 880 },
  { name: 'Firefly Bank Lights', goal: 'lanterns', at: 10, bonus: 920 },
  { name: 'Crown Sunset Oath', goal: 'coverage', at: 90, bonus: 1200 },
  { name: 'Seedling Promise', goal: 'rings', at: 5, bonus: 720 },
  { name: 'Tillering Trust', goal: 'coverage', at: 78, bonus: 760 },
  { name: 'Panicle Parade', goal: 'combo', at: 6, bonus: 820 },
  { name: 'Golden Terrace Bond', goal: 'coverage', at: 88, bonus: 1050 },
  { name: 'Night Market Wings', goal: 'lanterns', at: 12, bonus: 1100 },
  { name: 'Thermal Stair Climb', goal: 'rings', at: 8, bonus: 980 },
  { name: 'Rain Edge Gamble', goal: 'combo', at: 9, bonus: 1150 },
  { name: 'Mirror Drift Waltz', goal: 'coverage', at: 84, bonus: 900 },
  { name: 'Ember Return Flight', goal: 'rings', at: 7, bonus: 940 },
  { name: 'Canyon Funnel Dare', goal: 'combo', at: 8, bonus: 1080 },
  { name: 'Sea Turn Crossing', goal: 'lanterns', at: 9, bonus: 960 },
  { name: 'Last Light Delivery', goal: 'coverage', at: 92, bonus: 1400 },
];

export const RIVALS = [
  { name: 'Sinta Vale', paint: '#ff8ab0', pace: 0.94 },
  { name: 'Bimo Hart', paint: '#7fd4e8', pace: 0.97 },
  { name: 'Rara Quinn', paint: '#ffd94e', pace: 1.0 },
  { name: 'Damar Flint', paint: '#ff9a3e', pace: 1.02 },
  { name: 'Laras Moon', paint: '#c98ae8', pace: 0.92 },
  { name: 'Tono Reed', paint: '#8ae8a8', pace: 0.9 },
  { name: 'Mira Sol', paint: '#ffe98a', pace: 1.04 },
  { name: 'Jati Storm', paint: '#9fe8ff', pace: 1.06 },
  { name: 'Nila Ash', paint: '#e8c9a8', pace: 0.95 },
  { name: 'Raka Ember', paint: '#ff7a3e', pace: 1.03 },
  { name: 'Sari Mist', paint: '#d8ffb0', pace: 0.93 },
  { name: 'Vera Crown', paint: '#ffb37f', pace: 1.08 },
];

// Rival scores grow with elapsed time at each pilot's pace, with a
// deterministic wobble so the standings breathe but never jump.
export function rivalScores(t, base = 0) {
  return RIVALS.map((r, i) => ({
    name: r.name, paint: r.paint,
    score: Math.round(base + t * 255 * r.pace + Math.sin(t * 0.35 + i * 2.1) * 240 + i * 130),
  })).sort((a, b) => b.score - a.score);
}

// A fresh contract every zone, rotating with the season.
export function contractFor(zone, season) {
  return CONTRACTS[(zone * 2 + season) % CONTRACTS.length];
}

export function contractProgress(c, s) {
  if (c.goal === 'coverage') return Math.round(s.coverage[s.field]);
  if (c.goal === 'rings') return s.ringsHit % 12;
  if (c.goal === 'combo') return s.bestCombo;
  return s.lanterns % 16;
}
