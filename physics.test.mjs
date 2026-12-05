import { computeState as mirrorState } from '../js/sims/spherical-mirrors.js';
import { computeState as slabState } from '../js/sims/glass-slab-refraction.js';
import { computeState as lensState } from '../js/sims/lens-lab.js';
import { computeState as eyeState } from '../js/sims/human-eye-defects.js';
import { computeState as prismState } from '../js/sims/prism-dispersion.js';
import { computeState as ohmState } from '../js/sims/ohms-law.js';
import { computeState as taarState } from '../js/sims/wire-resistance.js';
import { computeState as circuitState } from '../js/sims/series-parallel-circuits.js';
import { computeState as billState } from '../js/sims/heating-effect-power.js';
import { computeState as magnetState } from '../js/sims/magnetic-field-current.js';
import { validateIndianMobile, maskMobile } from '../js/store.js';

function approx(a, b, eps = 0.05) {
  return Math.abs(a - b) <= eps;
}

export function runAllPhysicsTests() {
  const results = [];
  const check = (name, cond, detail = '') => {
    results.push({ name, pass: Boolean(cond), detail });
  };

  // 1. Spherical Mirrors
  const mAtC = mirrorState({ mirrorType: 'concave', u: -30, fMag: 15 });
  check('Mirror: concave object at C gives v=-30, m=-1, real', mAtC.v === -30 && mAtC.m === -1 && mAtC.nature === 'real', JSON.stringify(mAtC));

  const mVirt = mirrorState({ mirrorType: 'concave', u: -10, fMag: 15 });
  check('Mirror: concave object inside F gives virtual erect image (v>0, m>0)', mVirt.v > 0 && mVirt.m > 1 && mVirt.nature === 'virtual', JSON.stringify(mVirt));

  const mFocus = mirrorState({ mirrorType: 'concave', u: -15, fMag: 15 });
  check('Mirror: concave object at F gives infinity (v=null)', mFocus.atFocus && mFocus.v === null);

  const mConvex = mirrorState({ mirrorType: 'convex', u: -20, fMag: 10 });
  check('Mirror: convex always virtual & diminished (v>0, 0<m<1)', mConvex.v > 0 && mConvex.m > 0 && mConvex.m < 1 && mConvex.nature === 'virtual');

  // 2. Glass Slab Refraction
  const sNormal = slabState({ angleI: 0, medium: 'glass', thickness: 6 });
  check('Slab: normal incidence i=0 gives r=0 and lateralShift=0', sNormal.angleR === 0 && sNormal.lateralShift === 0);

  const sGlass = slabState({ angleI: 45, medium: 'glass', thickness: 6 });
  check('Slab: glass (n=1.5) at i=45 deg gives r~28.13 deg, e=45 deg, d>0', approx(sGlass.angleR, 28.13, 0.2) && sGlass.angleE === 45 && sGlass.lateralShift > 0, JSON.stringify(sGlass));

  // 3. Convex & Concave Lenses
  const lAt2F = lensState({ lensType: 'convex', u: -30, fMag: 15, screenMode: true, screenPos: 30 });
  check('Lens: convex at 2F1 gives v=+30, m=-1, sharp on screen at 30cm', lAt2F.v === 30 && lAt2F.m === -1 && lAt2F.isSharpOnScreen);

  const lPow = lensState({ lensType: 'convex', u: -30, fMag: 25 });
  check('Lens: power of +25cm convex lens is +4.00 D', lPow.powerD === 4);

  const lConcave = lensState({ lensType: 'concave', u: -30, fMag: 15 });
  check('Lens: concave has negative power and virtual image (v<0)', lConcave.powerD < 0 && lConcave.v < 0 && lConcave.nature === 'virtual');

  // 4. Human Eye Defects
  const eNormal = eyeState({ eyeType: 'normal', objectDist: 0.25, lensPower: 0 });
  check('Eye: normal eye focuses 25cm object on retina', eNormal.isClear && eNormal.focusLocation === 'retina');

  const eMyopia = eyeState({ eyeType: 'myopia', objectDist: 5, lensPower: 0 });
  const eMyopiaFixed = eyeState({ eyeType: 'myopia', objectDist: 5, lensPower: -2.0 });
  check('Eye: myopia blurs in front of retina, fixed by -2.0 D concave lens', eMyopia.focusLocation === 'front' && eMyopiaFixed.isClear);

  const eHyperFixed = eyeState({ eyeType: 'hypermetropia', objectDist: 0.25, lensPower: 3.0 });
  check('Eye: hypermetropia fixed by +3.0 D convex lens', eHyperFixed.isClear);

  // 5. Prism Dispersion
  const pDisp = prismState({ angleI: 45, prismAngle: 60, secondPrism: false });
  check('Prism: violet deviates more than red (angularSpread > 0)', pDisp.violetDeviation > pDisp.redDeviation && pDisp.angularSpread > 0);

  const pNewton = prismState({ angleI: 45, prismAngle: 60, secondPrism: true });
  check('Prism: 2nd inverted prism recombines spectrum', pNewton.recombined === true);

  // 6. Ohm's Law
  const oRes = ohmState({ cells: 4, resistance: 12 });
  check('Ohm: 4 cells (6V) / 12 Ohm = 0.50 A and 3.00 W', oRes.voltage === 6 && oRes.current === 0.5 && oRes.power === 3);

  // 7. Wire Resistance
  const tNich = taarState({ length: 2.0, areaMm2: 0.2, material: 'nichrome' });
  check('Wire: Nichrome L=2m, A=0.2mm2 gives R=10.00 Ohm', approx(tNich.resistance, 10.0, 0.01), JSON.stringify(tNich));

  const tCop = taarState({ length: 2.0, areaMm2: 0.2, material: 'copper' });
  check('Wire: Copper has much lower R than Nichrome for same dimensions', tCop.resistance < tNich.resistance);

  // 8. Series & Parallel Circuits
  const cSerOpen = circuitState({ mode: 'series', voltage: 12, r1: 6, r2: 6, r3: 6, b1Connected: true, b2Connected: false, b3Connected: true, switchOn: true });
  check('Circuit: removing 1 bulb in Series stops all current (I=0)', cSerOpen.totalCurrent === 0 && cSerOpen.req === null);

  const cParOpen = circuitState({ mode: 'parallel', voltage: 12, r1: 6, r2: 6, r3: 6, b1Connected: true, b2Connected: false, b3Connected: true, switchOn: true });
  check('Circuit: removing 1 bulb in Parallel keeps other two at 2A each (total 4A, Req=3)', approx(cParOpen.req, 3) && cParOpen.totalCurrent === 4 && cParOpen.branchCurrents[0] === 2);

  // 9. Heating Effect & Power
  const bAc = billState({ appliance: 'ac', hoursPerDay: 4, days: 30, ratePerUnit: 7, fuseLimitAmp: 10 });
  check('Power: 1500W AC x 4h x 30d = 180 kWh = Rs 1260', bAc.energyKwh === 180 && bAc.billRs === 1260 && !bAc.fuseMelted);

  const bFuse = billState({ appliance: 'geyser', hoursPerDay: 1, days: 1, ratePerUnit: 7, fuseLimitAmp: 5 });
  check('Power: 2000W geyser (9.09A) melts 5A fuse', bFuse.fuseMelted === true);

  // 10. Magnetic Field & Current
  const mag1 = magnetState({ sourceType: 'solenoid', direction: 1, current: 3, compassX: 400, compassY: 130 });
  const mag2 = magnetState({ sourceType: 'solenoid', direction: -1, current: 3, compassX: 400, compassY: 130 });
  check('Magnet: reversing current flips North pole side and compass angle', mag1.northPoleSide !== mag2.northPoleSide && mag1.compassAngleDeg !== mag2.compassAngleDeg);

  // 11. Anti-Dummy Mobile Validation & Masking
  check('Auth: blocks dummy 1234567890', !validateIndianMobile('1234567890').ok);
  check('Auth: blocks repeated digits 9999999999', !validateIndianMobile('9999999999').ok);
  check('Auth: accepts valid +91 mobile 9811245601', validateIndianMobile('+91 9811245601').ok);
  check('Auth: masks mobile cleanly (+91-98XXXX5601)', maskMobile('9811245601') === '+91-98XXXX5601');

  return results;
}
