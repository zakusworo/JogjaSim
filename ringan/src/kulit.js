/** Joints of the walking giant by name, found in the node tree that src/disaster/kaiju.js builds. */
export function rangkaKaiju(root) {
  const G = o => o.children.filter(c => !c.isMesh), [badan, ...sisa] = G(root), pinggul = G(badan)[0], [dada, ekor0] = G(pinggul), [leher, lenganKi, lenganKa] = G(dada), kepala = G(leher)[0], rahang = G(kepala)[0], N = { pinggul, dada, leher, kepala, rahang, lenganKi, hastaKi: G(lenganKi)[0], lenganKa, hastaKa: G(lenganKa)[0] };
  sisa.slice(0, 6).forEach((o, i) => { N[['pahaKa', 'betisKa', 'telapakKa', 'pahaKi', 'betisKi', 'telapakKi'][i]] = o; }); for (let o = ekor0, i = 0; o; o = G(o)[0]) N[`ekor${i++}`] = o; return N;
}
/** The pose the sculpture was made in: standing, looking ahead, tail straight. */
export function posisiDiam(root, N) {
  for (const [k, r] of [['dada', [0.26, 0, 0]], ['leher', [0.12, 0, 0]], ['kepala', [-0.2, 0, 0]], ['rahang', [0, 0, 0]], ['lenganKi', [-0.5, 0, -0.24]], ['lenganKa', [-0.5, 0, 0.24]], ['hastaKi', [-0.75, 0, 0]], ['hastaKa', [-0.75, 0, 0]]]) N[k].rotation.set(...r);
  for (let i = 0; N[`ekor${i}`]; i++) N[`ekor${i}`].rotation.y = 0; root.updateMatrixWorld(true);
}
