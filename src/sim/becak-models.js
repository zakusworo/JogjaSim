/**
 * Yogyakarta's three-wheelers in place of Jakarta's bajaj: the becak motor and the pedalled becak. Both carry the
 * passengers in front, between the two front wheels, under a folding hood. Same slots, size and wheel tags as the
 * vehicles they replace, so traffic, parking and lights need no other change.
 */
export function buildBecak({ stampWheelPivot, box, ext, cyl, cap, ball, addRider, vehGeo, merge, CHRM, TRIM, HEAD, TAIL, SKIN }) {
  const TYRE = [0.05, 0.05, 0.06], CREAM = [0.90, 0.86, 0.74], RED = [0.72, 0.13, 0.10], wheel = (P, x, z, r, w, stag) => {
    P.push(stampWheelPivot(cyl(r, r, w, 12, x, r, z, TYRE, 0, 0, 'x', Math.PI * 0.5, 2), x, r, z, stag));
    P.push(stampWheelPivot(cyl(r * 0.8, r * 0.8, w + 0.015, 12, x, r, z, CHRM, 0, 0, 'x', Math.PI * 0.5, 3), x, r, z, stag));
  };
  const carriage = (P, BODY, HOOD, TRIMCOL) => {
    for (const s of [-1, 1]) { wheel(P, 0.72, s * 0.66, 0.31, 0.07, 2); P.push(ext([[0.34, 0.60], [1.10, 0.60], [1.02, 0.72], [0.42, 0.72]], 0.13, 0.01, BODY, 0, 0, s * 0.66)); }
    P.push(ext([[0.10, 0.40], [1.22, 0.36], [1.38, 0.46], [1.30, 0.56], [0.62, 0.62], [0.30, 1.02], [0.06, 1.04]], 1.10, 0.03, BODY));
    P.push(box(0.50, 0.14, 1.0, 0.52, 0.68, 0, RED)); P.push(box(0.10, 0.46, 1.0, 0.24, 0.96, 0, RED));
    P.push(box(0.05, 0.10, 1.12, 1.36, 0.50, 0, TRIMCOL)); for (const s of [-1, 1]) { P.push(box(0.86, 0.05, 0.05, 0.62, 0.86, s * 0.56, CHRM)); P.push(box(0.05, 0.72, 0.05, 0.12, 1.36, s * 0.55, CHRM)); }
    P.push(ext([[0.02, 1.02], [0.12, 1.62], [0.40, 1.82], [0.86, 1.80], [1.12, 1.62], [1.06, 1.58], [0.84, 1.72], [0.42, 1.74], [0.20, 1.58], [0.10, 1.02]], 1.16, 0.01, HOOD, 0, 0, 0, 4));
    P.push(box(0.05, 0.09, 1.18, 1.11, 1.58, 0, TRIMCOL));
    for (const [z, c, h] of [[-0.24, [0.80, 0.42, 0.50], [0.12, 0.10, 0.09]], [0.24, [0.24, 0.42, 0.60], [0.86, 0.80, 0.72]]]) { P.push(cap(0.14, 0.24, 0.46, 1.02, z, c, 0, 2, 0, 0, 4)); P.push(ball(0.10, 0.48, 1.36, z, SKIN, 0, 0, 1, 1.08, 0.96, 4)); P.push(ball(0.11, 0.46, 1.41, z, h, 0, 0, 1, 0.8, 1, 4)); P.push(box(0.40, 0.13, 0.26, 0.66, 0.80, z, [0.16, 0.18, 0.26])); }
  };
  const motor = [];
  carriage(motor, [0.10, 0.28, 0.58], [0.12, 0.13, 0.15], [0.94, 0.78, 0.22]); wheel(motor, -0.98, 0, 0.29, 0.11, 1);
  motor.push(ext([[-1.24, 0.62], [-0.30, 0.46], [0.04, 0.60], [0.04, 0.72], [-0.36, 0.70], [-0.44, 0.84], [-1.22, 0.84]], 0.26, 0.02, [1, 1, 1], 0, 2)); motor.push(box(0.62, 0.10, 0.28, -0.76, 0.86, 0, TRIM)); motor.push(box(0.34, 0.24, 0.22, -0.52, 0.40, 0, TRIM));
  motor.push(box(0.06, 0.05, 0.72, -0.12, 1.06, 0, TRIM)); motor.push(box(0.05, 0.12, 0.16, -1.27, 0.74, 0, TAIL, 2)); motor.push(box(0.05, 0.12, 0.16, 1.40, 0.62, 0, HEAD, 1));
  addRider(motor, { x: -0.70, ySeat: 0.88, lean: -0.08, jacketPt: 1, helmetPt: 3, gripX: -0.14, gripY: 1.06, gripZ: 0.30, footX: -0.42, footY: 0.40 });
  const kayuh = [];
  carriage(kayuh, [0.62, 0.12, 0.12], CREAM, [0.14, 0.42, 0.26]); wheel(kayuh, -1.02, 0, 0.33, 0.06, 1);
  for (const [a, b] of [[[-1.02, 0.33], [-0.62, 0.90]], [[-0.62, 0.90], [0.06, 0.98]], [[-0.62, 0.90], [-0.42, 0.34]], [[-0.42, 0.34], [0.10, 0.50]], [[-1.02, 0.33], [-0.42, 0.34]]]) { const dx = b[0] - a[0], dy = b[1] - a[1]; kayuh.push(box(Math.hypot(dx, dy), 0.05, 0.05, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, [0.14, 0.42, 0.26], 0, 0, Math.atan2(dy, dx))); }
  kayuh.push(box(0.26, 0.08, 0.18, -0.66, 0.98, 0, TRIM)); kayuh.push(box(0.04, 0.10, 0.10, -1.36, 0.60, 0, TAIL, 2)); kayuh.push(box(0.04, 0.08, 0.10, 1.40, 0.62, 0, HEAD, 1)); kayuh.push(box(0.30, 0.03, 0.10, -1.08, 0.70, 0, CREAM));
  addRider(kayuh, { x: -0.66, ySeat: 1.00, lean: -0.16, jacketPt: 1, helmetPt: 0, helmetCol: [0.76, 0.66, 0.44], gripX: -0.06, gripY: 1.10, gripZ: 0.30, footX: -0.40, footY: 0.34 });
  const far = (body, hood) => vehGeo([[1.3, 0.5, 1.12, 0.72, 0.62, 0, body], [1.0, 0.16, 1.18, 0.6, 1.72, 0, hood], [0.9, 0.4, 0.3, -0.7, 0.62, 0, [1, 1, 1], 0, 2], [0.3, 0.6, 0.44, -0.68, 1.24, 0, [1, 1, 1], 0, 1], [0.62, 0.62, 0.1, 0.72, 0.31, 0.66, TYRE, 0, 0, 2], [0.62, 0.62, 0.1, 0.72, 0.31, -0.66, TYRE, 0, 0, 2], [0.58, 0.58, 0.1, -0.98, 0.29, 0, TYRE, 0, 0, 2]]);
  return { bajaj: merge(motor), _bajajBox: far([0.10, 0.28, 0.58], [0.12, 0.13, 0.15]), bajajOrg: merge(kayuh), _bajajOrgBox: far([0.62, 0.12, 0.12], CREAM) };
}
