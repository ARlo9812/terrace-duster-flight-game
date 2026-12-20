// Terrace Duster — living weather. Gust fronts, thermal stairs, rain
// veils and lantern calms roll through the valley on a deterministic
// clock; each one pushes the plane, bends the plume or lifts the wings,
// and the HUD names it so the pilot can compensate.
export const EVENTS = [
  { id: 'gust', name: 'Gust Front', push: 1.0, lift: 0, score: 1.2 },
  { id: 'thermal', name: 'Thermal Stair', push: 0.2, lift: 0.55, score: 1.1 },
  { id: 'rain', name: 'Rain Veil', push: -0.5, lift: -0.2, score: 1.35 },
  { id: 'calm', name: 'Lantern Calm', push: 0, lift: 0.08, score: 1.0 },
  { id: 'shear', name: 'Crown Shear', push: -1.0, lift: 0.25, score: 1.45 },
  { id: 'ember', name: 'Ember Drift', push: 0.55, lift: 0.3, score: 1.25 },
];

// One event every 14 seconds of flight, easing in and out so the push
// never snaps. Returns the event plus its 0..1 strength envelope.
export function weatherAt(t, season = 0) {
  const slot = Math.floor(t / 14);
  const phase = (t % 14) / 14;
  const ev = EVENTS[(slot + season) % EVENTS.length];
  const strength = Math.sin(Math.min(1, phase * 1.15) * Math.PI);
  return { ...ev, strength, slot };
}

// Effective wind over the boom right now, gusts included.
export function gustKt(wind, weather, modeWind = 1) {
  return wind.kt * modeWind * (1 + weather.strength * 0.55 * Math.abs(weather.push));
}
