/**
 * Reduces Overpass answers (route relations with their ways and nodes) to ringan/data/rute-osm.json.
 *   node ringan/bake/rute.mjs <answer.json> [<answer.json> ...]     later answers replace earlier ones
 * Ways need their tags ("out body"), or the direction of a street is unknown. Data: OpenStreetMap contributors, ODbL.
 * Lines are cut to the province; intervals and hours are the OSM tags. Bus lines come from rute-bus.mjs.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { ruteBus } from './rute-bus.mjs';

const BOX = [109.98, -8.22, 110.78, -7.5], files = process.argv.slice(2); if (!files.length) throw new Error('usage: node ringan/bake/rute.mjs <overpass.json> [...]');
const jawab = files.map(f => JSON.parse(readFileSync(f, 'utf8'))), semuaE = new Map(); for (const q of jawab) for (const e of q.elements) { const k = e.type + e.id; if (e.tags || !semuaE.has(k)) semuaE.set(k, e); }
const d = { elements: [...semuaE.values()], osm3s: { timestamp_osm_base: jawab.map(q => q.osm3s?.timestamp_osm_base).filter(Boolean).sort().at(-1) } }, N = new Map(), W = new Map(), out = [];
for (const e of d.elements) { if (e.type === 'node') N.set(e.id, [e.lon, e.lat]); if (e.type === 'way') W.set(e.id, e); }
const inside = p => p[0] > BOX[0] && p[0] < BOX[2] && p[1] > BOX[1] && p[1] < BOX[3], XY = p => [p[0] * 110290, p[1] * 110594], dist = (a, b) => Math.hypot((a[0] - b[0]) * 110290, (a[1] - b[1]) * 110594);

const one = () => 0; // trains use every track both ways
/** Directed graph over ways, with a shortest path from a node to any of `goals`. */
function jaring(ways) {
  const G = new Map(), link = (a, b) => { const l = dist(N.get(a), N.get(b)); (G.get(a) || G.set(a, []).get(a)).push([b, l]); };
  for (const w of ways) for (let i = 0; i + 1 < w.n.length; i++) { if (one(w) >= 0) link(w.n[i], w.n[i + 1]); if (one(w) <= 0) link(w.n[i + 1], w.n[i]); }
  return (s, goals, max) => { const D = new Map([[s, 0]]), from = new Map(), open = [[0, s]]; while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [c, u] = open.splice(k, 1)[0]; if (goals.has(u)) { const o = [u]; while (o[0] !== s) o.unshift(from.get(o[0])); return o; } if (c > D.get(u)) continue; for (const [v, l] of G.get(u) || []) if (c + l < max && c + l < (D.get(v) ?? 1e9)) { D.set(v, c + l); from.set(v, u); open.push([c + l, v]); } } return null; };
}
/** The relation's own order has jumps: takes the pieces one after another, in the order with the shortest jumps, and drives between them over streets that some bus uses. */
function sambung(runs, semua) {
  const P = q => N.get(q), n = runs.length, gap = (a, b) => dist(P(runs[a].at(-1)), P(runs[b][0])); let ord = [0], left = runs.map((r, i) => i).slice(1);
  while (left.length) { const e = ord.at(-1), k = left.reduce((a, b) => (gap(e, b) < gap(e, a) ? b : a)); ord.push(k); left = left.filter(q => q !== k); }
  const cost = o => o.reduce((t, q, i) => t + gap(q, o[(i + 1) % n]), 0); // closed: the bus returns to its terminal
  for (let better = true, c = cost(ord); better;) { better = false; for (let i = 1; i < n; i++) for (let l = 1; l <= 4 && i + l <= n; l++) for (let j = 1; j <= n - l; j++) { const o = ord.slice(), cut = o.splice(i, l); o.splice(j, 0, ...cut); const k = cost(o); if (k < c - 1) { c = k; ord = o; better = true; } } }
  const line = runs[0].slice(); let far = 0;
  for (const i of ord.slice(1)) { const r = runs[i], e = line.at(-1), g = dist(P(e), P(r[0])), p = g < 1 ? [e] : semua(e, new Set([r[0]]), g * 3 + 900); if (!p && g > 250) { far++; continue; } if (p) line.push(...p.slice(1)); line.push(...r.slice(p && p.at(-1) === r[0] ? 1 : 0)); }
  return { line, far };
}

/** Lines of a route: its ways in listed order, joined at the nodes they share. */
function rangkai(ways) {
  const cari = jaring(ways);
  const runs = []; let line = [], breaks = 0;
  ways.forEach((w, i) => {
    const next = ways[i + 1], share = next ? new Set(w.n.filter(q => next.n.includes(q))) : new Set(), ends = one(w) > 0 ? [w.n.at(-1)] : one(w) < 0 ? [w.n[0]] : [w.n[0], w.n.at(-1)];
    if (!line.length) line.push(share.has(w.n[0]) && one(w) <= 0 ? w.n.at(-1) : w.n[0]);
    let at = line.at(-1);
    if (!w.n.includes(at)) { const p = cari(at, new Set(w.n), 500), near = w.n.reduce((a, b) => (dist(N.get(b), N.get(at)) < dist(N.get(a), N.get(at)) ? b : a)); if (p) line.push(...p.slice(1)); else if (dist(N.get(near), N.get(at)) < 160) line.push(near); else { runs.push(line); breaks++; line = [share.has(w.n[0]) && one(w) <= 0 ? w.n.at(-1) : w.n[0]]; } at = line.at(-1); }
    const goals = share.size ? share : new Set(ends.filter(q => q !== at).length ? ends.filter(q => q !== at) : ends);
    if (goals.has(at)) return;
    const p = cari(at, goals, 4000); if (p) { line.push(...p.slice(1)); return; }
    const k = w.n.indexOf(at), m = w.n.findIndex(q => goals.has(q)); if (m >= 0) line.push(...(m > k ? w.n.slice(k + 1, m + 1) : w.n.slice(m, k).reverse()));
  });
  if (line.length > 1) runs.push(line);
  return runs;
}

const semua = jaring([]), kode = l => { const P = []; let px = 0, pz = 0; for (const p of l) { const x = Math.round(p[0] * 1e6), z = Math.round(p[1] * 1e6); P.push(x - px, z - pz); px = x; pz = z; } return P; }, isi = (r, l, km, putar, h, nh) => { const t = r.tags; return { id: r.id, jenis: t.route, ref: t.ref || '', nama: t.name || '', warna: /^#/.test(t.colour || t.color || '') ? t.colour || t.color : null, dari: t.from || '', ke: t.to || '', lewat: t.via || '', jeda: parseInt(t.interval) || null, jam: t.opening_hours || null, op: t.operator || t.network || '', km, putus: 0, putar, p: kode(l), h, ...(nh ? { nh } : {}) }; };
for (const r of d.elements) {
  if (r.type !== 'relation' || r.tags.route !== 'train') continue;
  const ways = r.members.filter(m => m.type === 'way' && !/platform|stop/.test(m.role || '') && W.has(m.ref)).map(m => ({ n: W.get(m.ref).nodes.filter(q => N.has(q)), tags: null })).filter(w => w.n.length > 1);
  if (!ways.length) continue; const { line, far: breaks } = sambung(rangkai(ways), semua), runs = [line.map(q => N.get(q))];
  const cut = runs.flatMap(l => { const o = []; let c = null; for (const p of l) { if (inside(p)) { if (!c || dist(c.at(-1), p) > 0.3) (c ||= []).push(p); } else { if (c) o.push(c); c = null; } } if (c) o.push(c); return o; }).filter(l => l.length > 1);
  if (!cut.length) continue; const len = l => l.reduce((t, p, i) => t + (i ? dist(p, l[i - 1]) : 0), 0), best = cut.reduce((a, b) => (len(b) > len(a) ? b : a)); if (len(best) < 900) continue;
  const S = []; let s = 0; for (let i = 0; i < best.length; i++) { if (i) s += dist(best[i], best[i - 1]); S.push(s); }
  // Stops: each on the pass of the line that has it on the left hand, because traffic keeps left
  const pts = r.members.filter(m => m.type === 'node' && /stop|platform/.test(m.role || '') && N.has(m.ref)).map(m => ({ p: N.get(m.ref), side: /platform/.test(m.role) })).filter(q => inside(q.p)), marks = [];
  for (const q of pts.filter(q => q.side || !pts.some(o => o.side && dist(o.p, q.p) < 28))) {
    const [x, z] = XY(q.p); let b = null; for (let i = 0; i + 1 < best.length; i++) { const [ax, az] = XY(best[i]), [bx, bz] = XY(best[i + 1]), ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), e = Math.hypot(ax + ux * t - x, az + uz * t - z), left = ux * (z - az) - uz * (x - ax) > 0, m = e + (0); if (e < 40 && (!b || m < b.m - 0.01)) b = { m, s: S[i] + (S[i + 1] - S[i]) * t }; }
    if (b) marks.push(b.s);
  }
  marks.sort((a, b) => a - b); const stops = marks.filter((q, i) => !i || q - marks[i - 1] > 40).map(q => Math.round(q));
out.push({ ...isi(r, best, Math.round(s / 100) / 10, dist(best[0], best.at(-1)) < 400, stops), putus: breaks });
}
for (const b of ruteBus(d)) {
  if (!b.titik.every(inside)) continue; // Trans Jateng touches the province only in passing
  const h = b.henti.filter(([s], k) => !k || s - b.henti[k - 1][0] > 40); out.push(isi(b, b.titik, Math.round(b.km * 10) / 10, true, h.map(q => q[0]), h.map(q => q[1])));
  const c = b.periksa; console.log('bus', (b.tags.ref || '').padEnd(3), `${b.km.toFixed(1)} km, ${h.length} stops, ${Math.round(c.daftar * 100)}% on listed streets, breaks ${c.putus}, U-turns ${c.putarBalik}, against one-way ${c.lawan} m${c.buang.length ? ', left out: ' + c.buang.join('; ') : ''}`);
}
out.sort((a, b) => a.jenis.localeCompare(b.jenis) || a.ref.localeCompare(b.ref, 'id', { numeric: true }) || a.nama.localeCompare(b.nama));
writeFileSync(new URL('../data/rute-osm.json', import.meta.url), JSON.stringify({ sumber: 'OpenStreetMap contributors, ODbL (route relations via Overpass)', diambil: d.osm3s?.timestamp_osm_base || null, rute: out }));
console.log(out.filter(r => r.jenis === 'train').length, 'train routes,', out.filter(r => r.jenis === 'bus').length, 'bus lines');
