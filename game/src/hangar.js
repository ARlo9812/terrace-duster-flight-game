// Terrace Duster — the hangar. Eight biplanes you can actually pick on the
// title screen (Q / E to cycle). Every stat bites in the flight model:
// tank size, spray width, agility, top speed and plume colour.
export const PLANES = [
  { name: 'Canary', paint: ['#d98a1e', '#ffc93e'], trim: '#c93b2e', tank: 100, width: 1.0, agility: 1.0, speed: 1.0, plume: '255,250,235' },
  { name: 'Ember Hawk', paint: ['#b84a1e', '#ff9a3e'], trim: '#7a2e1e', tank: 88, width: 0.92, agility: 1.25, speed: 1.14, plume: '255,224,190' },
  { name: 'Mirror Gull', paint: ['#2e7a8a', '#7fd4e8'], trim: '#e8f6ff', tank: 112, width: 1.08, agility: 0.92, speed: 0.96, plume: '225,248,255' },
  { name: 'Palm Runner', paint: ['#2e7a4a', '#8ae8a8'], trim: '#ffd94e', tank: 104, width: 1.04, agility: 1.1, speed: 1.02, plume: '235,255,230' },
  { name: 'Volcano Moth', paint: ['#5e3a6e', '#c98ae8'], trim: '#ffb37f', tank: 96, width: 1.18, agility: 0.88, speed: 0.94, plume: '248,235,255' },
  { name: 'Copper Kite', paint: ['#a85e2e', '#ffc98a'], trim: '#5e3a1e', tank: 118, width: 1.12, agility: 0.84, speed: 0.9, plume: '255,240,215' },
  { name: 'Lantern Bee', paint: ['#e8b41e', '#ffe98a'], trim: '#2e2e3a', tank: 92, width: 0.96, agility: 1.32, speed: 1.08, plume: '255,252,220' },
  { name: 'Crown Albatross', paint: ['#8a2e4e', '#ff8ab0'], trim: '#ffd94e', tank: 126, width: 1.24, agility: 0.8, speed: 1.18, plume: '255,238,244' },
];

// 18 bolt-on upgrades, earned as contract rewards and shown in the
// hangar strip. Each one names the stat it improves; the flight model
// applies the first three you have unlocked.
export const UPGRADES = [
  { name: 'Wide Boom', stat: 'width', by: 0.08 }, { name: 'Deep Tank', stat: 'tank', by: 12 },
  { name: 'Feather Ailerons', stat: 'agility', by: 0.1 }, { name: 'Hot Prop', stat: 'speed', by: 0.07 },
  { name: 'Mist Nozzles', stat: 'width', by: 0.06 }, { name: 'Reserve Cell', stat: 'tank', by: 10 },
  { name: 'Rudder Trim', stat: 'agility', by: 0.08 }, { name: 'Thin Wings', stat: 'speed', by: 0.05 },
  { name: 'Double Boom', stat: 'width', by: 0.1 }, { name: 'Belly Tank', stat: 'tank', by: 14 },
  { name: 'Gust Vanes', stat: 'agility', by: 0.09 }, { name: 'Turbo Stack', stat: 'speed', by: 0.08 },
  { name: 'Fan Jets', stat: 'width', by: 0.07 }, { name: 'Wing Cells', stat: 'tank', by: 11 },
  { name: 'Snap Roll Kit', stat: 'agility', by: 0.11 }, { name: 'Racing Cowl', stat: 'speed', by: 0.06 },
  { name: 'Crown Boom', stat: 'width', by: 0.12 }, { name: 'Endurance Rig', stat: 'tank', by: 16 },
];

// Eight planes, eighteen upgrades — both lists are shown in the hangar.
export function planeStats(index, unlocked = 0) {
  const p = PLANES[index % PLANES.length];
  const s = { ...p };
  for (let i = 0; i < Math.min(unlocked, UPGRADES.length); i++) {
    s[UPGRADES[i].stat] += UPGRADES[i].by;
  }
  return s;
}
