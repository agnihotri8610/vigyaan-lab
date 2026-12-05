import { prepCanvas, drawChalkboardBg, drawChalkBulb, chalkText } from './canvasUtils.js';

// NCERT Class 10 Science Table 11.2 Resistivity values (Ohm-m at 20°C)
export const MATERIALS = {
  copper: { rho: 1.62e-8, labelEn: 'Copper (1.62×10⁻⁸ Ω·m)', labelHi: 'तांबा / Copper (1.62×10⁻⁸ Ω·m)', color: '#E68A47' },
  aluminium: { rho: 2.63e-8, labelEn: 'Aluminium (2.63×10⁻⁸ Ω·m)', labelHi: 'एल्युमीनियम (2.63×10⁻⁸ Ω·m)', color: '#D3D9DE' },
  iron: { rho: 10.0e-8, labelEn: 'Iron (10.0×10⁻⁸ Ω·m)', labelHi: 'लोहा / Iron (10.0×10⁻⁸ Ω·m)', color: '#9BA4AD' },
  nichrome: { rho: 100.0e-8, labelEn: 'Nichrome (100×10⁻⁸ Ω·m)', labelHi: 'नाइक्रोम (100×10⁻⁸ Ω·m)', color: '#E2553B' }
};

export const defaultParams = {
  length: 1.5,        // meters (0.5 .. 3.0)
  areaMm2: 0.5,       // mm^2 (0.1 .. 2.0)
  material: 'nichrome'
};

export function computeState(params) {
  const { length = 1.5, areaMm2 = 0.5, material = 'nichrome' } = params;
  const mat = MATERIALS[material] || MATERIALS.nichrome;
  const areaSI = areaMm2 * 1e-6; // m^2
  const resistance = (mat.rho * length) / areaSI; // Ohms
  const voltage = 4.5; // 3 cells
  const bulbR = 1.5;   // internal bulb resistance
  const current = voltage / (bulbR + resistance);
  const brightness = Math.min(1, Math.pow(current / 2.2, 1.3));

  return {
    material,
    rho: mat.rho,
    length: Number(length.toFixed(2)),
    areaMm2: Number(areaMm2.toFixed(2)),
    resistance: Number(resistance.toFixed(2)),
    current: Number(current.toFixed(2)),
    brightness: Number(brightness.toFixed(2))
  };
}

export function getControls(lang) {
  return [
    {
      key: 'material',
      type: 'select',
      label: lang === 'hi' ? 'तार की धातु (Material)' : 'Wire Material',
      options: Object.entries(MATERIALS).map(([val, m]) => ({
        value: val,
        label: lang === 'hi' ? m.labelHi : m.labelEn
      }))
    },
    {
      key: 'length',
      type: 'range',
      min: 0.5,
      max: 3.0,
      step: 0.1,
      unit: 'm',
      label: lang === 'hi' ? 'तार की लंबाई (L)' : 'Wire Length (L)'
    },
    {
      key: 'areaMm2',
      type: 'range',
      min: 0.1,
      max: 2.0,
      step: 0.1,
      unit: 'mm²',
      label: lang === 'hi' ? 'मोटाई / क्षेत्रफल (A)' : 'Cross-Section Area (A)'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'प्रतिरोध (R)' : 'Resistance (R)', val: `${state.resistance.toFixed(2)} Ω` },
    { label: lang === 'hi' ? 'प्रतिरोधकता (ρ)' : 'Resistivity (ρ)', val: `${(state.rho * 1e8).toFixed(2)}×10⁻⁸` },
    { label: lang === 'hi' ? 'परिपथ धारा (I)' : 'Current (I)', val: `${state.current.toFixed(2)} A` },
    { label: lang === 'hi' ? 'बल्ब चमक' : 'Bulb Glow', val: `${Math.round(state.brightness * 100)}%` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['Material', 'L (m)', 'A (mm²)', 'R (Ω)'],
    xLabel: 'Length L (m)',
    yLabel: 'Resistance R (Ω)',
    extractRow: (_params, state) => ({
      cells: [
        state.material,
        state.length.toFixed(2),
        state.areaMm2.toFixed(2),
        state.resistance.toFixed(2)
      ],
      xVal: state.length,
      yVal: state.resistance
    })
  };
}

export function draw(canvas, _params, state, anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const mat = MATERIALS[state.material] || MATERIALS.nichrome;
  const wireMinX = 120;
  const wireMaxLenPx = 420;
  const wireLenPx = (state.length / 3.0) * wireMaxLenPx;
  const wireX1 = wireMinX + (wireMaxLenPx - wireLenPx) / 2;
  const wireX2 = wireX1 + wireLenPx;
  const wireY = 195;
  const wireThick = 14 + state.areaMm2 * 14; // 15..42 px

  // Circuit loop connecting battery & bulb to the variable wire
  ctx.save();
  ctx.strokeStyle = '#EADCC4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wireX1, wireY);
  ctx.lineTo(75, wireY);
  ctx.lineTo(75, 365);
  ctx.lineTo(680, 365);
  ctx.lineTo(680, wireY);
  ctx.lineTo(wireX2, wireY);
  ctx.stroke();

  // Battery at bottom-left
  ctx.fillStyle = '#23372E';
  ctx.fillRect(190, 342, 74, 46);
  ctx.strokeStyle = '#F4A422';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(212, 345);
  ctx.lineTo(212, 385);
  ctx.stroke();
  ctx.strokeStyle = '#E2553B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(240, 353);
  ctx.lineTo(240, 377);
  ctx.stroke();
  chalkText(ctx, '4.5 V', 226, 405, { size: 14, align: 'center', color: '#F4A422' });

  // Bulb at bottom-right
  ctx.fillStyle = '#23372E';
  ctx.fillRect(500, 330, 70, 70);
  drawChalkBulb(ctx, 535, 365, state.brightness, lang === 'hi' ? 'बल्ब' : 'Bulb');

  // Test Wire Cylinder
  ctx.fillStyle = mat.color;
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(wireX1, wireY - wireThick / 2, wireLenPx, wireThick, 8);
  ctx.fill();
  ctx.stroke();

  // Animated blue electrons drifting inside wire (faster = higher current)
  const driftSpeed = 0.5 + state.current * 1.4;
  const t = anim?.t || 0;
  const rows = state.areaMm2 > 1.0 ? 3 : state.areaMm2 > 0.45 ? 2 : 1;
  ctx.fillStyle = '#38BDF8';
  for (let r = 0; r < rows; r++) {
    const ey = wireY - wireThick * 0.25 + (rows === 1 ? wireThick * 0.25 : (r * wireThick * 0.5) / (rows - 1));
    const spacing = 36;
    const shift = (t * driftSpeed * 2.2 + r * 14) % spacing;
    for (let ex = wireX1 + 12 + shift; ex < wireX2 - 10; ex += spacing) {
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Length dimension line
  ctx.strokeStyle = '#F4A422';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wireX1, wireY - wireThick / 2 - 26);
  ctx.lineTo(wireX2, wireY - wireThick / 2 - 26);
  ctx.stroke();
  chalkText(ctx, `L = ${state.length.toFixed(1)} m   |   A = ${state.areaMm2.toFixed(1)} mm²`, (wireX1 + wireX2) / 2, wireY - wireThick / 2 - 44, {
    size: 15,
    align: 'center',
    color: '#F4A422'
  });

  // Resistance banner
  chalkText(ctx, `R = ${state.resistance.toFixed(2)} Ω  (${lang === 'hi' ? 'लंबा/पतला तार = ज़्यादा प्रतिरोध' : 'Longer / Thinner wire = Higher R'})`, w / 2, 42, {
    size: 16,
    align: 'center',
    color: '#FFF8EC'
  });
  ctx.restore();
}
