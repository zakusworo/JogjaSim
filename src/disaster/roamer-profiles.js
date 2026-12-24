// Moving disasters: saucers, giant monsters and tornadoes. Shared by simulation.js, roamers.js and ui.js.
// Fictional gameplay scales. reach sizes the aiming ring, frame the camera width, lifetime is in seconds.
export const ROAMER_PROFILES = Object.freeze({
  scouts: Object.freeze({ roam: 'ufo', kind: 'scouts', label: 'Scout saucers', note: '3 saucers', count: 3, R: 13, alt: 95, speed: 46, shotEvery: 2.1, reach: 260, crater: 0, frame: 760, lifetime: 80 }),
  mothership: Object.freeze({ roam: 'ufo', kind: 'mothership', label: 'Mothership', note: 'main beam', count: 1, R: 150, alt: 330, speed: 22, shotEvery: 26, reach: 420, crater: 34, frame: 1500, lifetime: 84 }),
  kaiju: Object.freeze({ roam: 'kaiju', kind: 'kaiju', label: 'Kaiju', note: '70 m tall', count: 1, H: 70, speed: 9, padR: 5, breathEvery: 15, reach: 240, crater: 0, frame: 520, lifetime: 130 }),
  kaijuTitan: Object.freeze({ roam: 'kaiju', kind: 'kaijuTitan', label: 'Kaiju Titan', note: '140 m tall', count: 1, H: 140, speed: 13, padR: 10, breathEvery: 17, reach: 430, crater: 0, frame: 980, lifetime: 140 }),
  whirlwind: Object.freeze({ roam: 'tornado', kind: 'whirlwind', label: 'Whirlwind', note: 'puting beliung', count: 1, core: 16, top: 190, speed: 11, power: 0.5, reach: 55, crater: 0, frame: 460, lifetime: 70 }),
  tornado: Object.freeze({ roam: 'tornado', kind: 'tornado', label: 'Tornado', note: 'violent', count: 1, core: 42, top: 460, speed: 16, power: 0.95, reach: 140, crater: 0, frame: 1000, lifetime: 100 }),
});
