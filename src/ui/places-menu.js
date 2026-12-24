import { LITE, LITE_AREAS, MAP } from '../city.js';
import { mapXZ, YOGYA_MAPS } from '../data/yogya-maps.js';

const REGENCIES = ['Kota', 'Sleman', 'Bantul', 'Gunungkidul', 'Kulon Progo'];
const inside = ([x, z], [x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

/** Address of a place: another map, or in light mode another part of the city. Everything else in the address stays. */
export function placeUrl(search, key, i, lite) {
  const q = new URLSearchParams(search); q.delete('map'); if (key !== 'kota') q.set('map', key); q.set('at', i);
  if (lite) { const at = mapXZ(key, ...YOGYA_MAPS[key].places[i].slice(1, 3)); q.set('lite', key === 'kota' ? Object.keys(LITE_AREAS).find(k => inside(at, LITE_AREAS[k])) ?? 1 : 1); }
  return `?${q}`;
}

/** Places menu: jumps at once inside the loaded area, and loads another map otherwise. */
export function bindPlacesMenu(ctx, { toXZ, bounds }) {
  const btn = document.getElementById('places'); if (!btn) return;
  const el = document.createElement('div'); el.id = 'placesPanel'; el.className = 'ui glass'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Places');
  const go = (key, i) => {
    const [name, lon, lat, zoom, yaw, proj] = YOGYA_MAPS[key].places[i], at = toXZ(lon, lat);
    ctx.audio?.playUiTick?.('btn'); open(false);
    if (key === MAP && inside(at, bounds)) { window.__jaksimJump(...at, zoom, yaw, proj ?? ctx.CAM.goal.proj); return; }
    const t = document.createElement('div'); t.id = 'travel'; t.setAttribute('role', 'status'); t.textContent = `Menuju ${name}…`; document.body.append(t);
    requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { location.search = placeUrl(location.search, key, i, LITE); }, 320);
  };
  for (const r of REGENCIES) {
    const h = document.createElement('h2'); h.textContent = r === 'Kota' ? 'Kota Yogyakarta' : `Kabupaten ${r}`; el.append(h);
    for (const [key, m] of Object.entries(YOGYA_MAPS)) {
      if (m.regency !== r) continue;
      const d = document.createElement('details'), s = document.createElement('summary'), n = document.createElement('small'), here = key === MAP;
      s.textContent = m.name; n.textContent = here ? 'here' : m.places.length; s.append(n); d.append(s); d.open = here; d.classList.toggle('here', here);
      m.places.forEach(([name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => go(key, i)); d.append(b); });
      el.append(d);
    }
  }
  document.body.append(el);
  const open = v => { el.hidden = !v; btn.setAttribute('aria-expanded', v); if (v) el.querySelector('details.here summary')?.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => { ctx.audio?.playUiTick?.('btn'); open(el.hidden); });
  const away = e => { if (!el.hidden && !el.contains(e.target) && !btn.contains(e.target)) open(false); }, esc = e => { if (e.key === 'Escape' && !el.hidden) { open(false); btn.focus(); } };
  addEventListener('pointerdown', away); addEventListener('keydown', esc);
  ctx.resources?.getScope?.('hud-panels')?.trackCleanup?.(() => { removeEventListener('pointerdown', away); removeEventListener('keydown', esc); });
}
