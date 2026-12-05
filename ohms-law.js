import { prepCanvas, drawChalkboardBg, drawChalkBulb, chalkText } from './canvasUtils.js';

export const defaultParams = {
  cells: 2,    // 1..4 (each 1.5 V)
  resistance: 6 // Ohms (2..30)
};

export function computeState(params) {
  const { cells = 2, resistance = 6 } = params;
  const voltage = cells * 1.5;
  const current = voltage / Math.max(0.1, resistance); // Amperes
  const power = voltage * current; // Watts
  const brightness = Math.min(1, power / 9); // 6V across 4 ohm = 9W -> full glow

  return {
    cells,
    voltage: Number(voltage.toFixed(2)),
    resistance: Number(resistance.toFixed(2)),
    current: Number(current.toFixed(2)),
    currentMa: Number((current * 1000).toFixed(0)),
    power: Number(power.toFixed(2)),
    brightness: Number(brightness.toFixed(2))
  };
}

export function getControls(lang) {
  return [
    {
      key: 'cells',
      type: 'range',
      min: 1,
      max: 4,
      step: 1,
      unit: lang === 'hi' ? 'सेल (×1.5V)' : 'cells (×1.5V)',
      label: lang === 'hi' ? 'बैटरी सेल की संख्या' : 'Battery Cells'
    },
    {
      key: 'resistance',
      type: 'range',
      min: 2,
      max: 30,
      step: 1,
      unit: 'Ω',
      label: lang === 'hi' ? 'प्रतिरोध (R)' : 'Resistor (R)'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'वोल्टेज (V)' : 'Voltmeter (V)', val: `${state.voltage.toFixed(2)} V` },
    { label: lang === 'hi' ? 'विद्युत धारा (I)' : 'Ammeter (I)', val: `${state.current.toFixed(2)} A` },
    { label: lang === 'hi' ? 'प्रतिरोध (R)' : 'Resistance (R)', val: `${state.resistance.toFixed(2)} Ω` },
    { label: lang === 'hi' ? 'शक्ति (P = VI)' : 'Power (P)', val: `${state.power.toFixed(2)} W` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['V (Volts)', 'R (Ω)', 'I (Amp)', 'V / I (Ω)'],
    xLabel: 'Current I (A)',
    yLabel: 'Voltage V (V)',
    extractRow: (_params, state) => ({
      cells: [
        state.voltage.toFixed(2),
        state.resistance.toFixed(2),
        state.current.toFixed(2),
        (state.voltage / Math.max(0.01, state.current)).toFixed(2)
      ],
      xVal: state.current,
      yVal: state.voltage
    })
  };
}

export function draw(canvas, _params, state, anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  // Circuit rectangle coordinates
  const left = 130;
  const right = 670;
  const top = 110;
  const bot = 370;

  // Circuit Wire Loop
  ctx.save();
  ctx.strokeStyle = '#EADCC4';
  ctx.lineWidth = 6;
  ctx.strokeRect(left, top, right - left, bot - top);

  // Animated blue electrons moving clockwise/counter-clockwise
  const speed = Math.min(4.5, 0.35 + state.current * 1.1);
  const offset = ((anim?.t || 0) * speed * 2) % 60;
  const perimeter = 2 * ((right - left) + (bot - top));
  ctx.fillStyle = '#67C6E3';
  for (let d = offset; d < perimeter; d += 44) {
    const pt = pointOnRect(d, left, top, right - left, bot - top);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Battery cells on bottom wire
  const batCenterX = (left + right) / 2;
  ctx.fillStyle = '#23372E';
  ctx.fillRect(batCenterX - 90, bot - 26, 180, 52);
  const startBatX = batCenterX - (state.cells * 34) / 2;
  for (let c = 0; c < state.cells; c++) {
    const cx = startBatX + c * 34;
    // Long thin (+) line & short thick (-) line
    ctx.strokeStyle = '#F4A422';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 8, bot - 22);
    ctx.lineTo(cx + 8, bot + 22);
    ctx.stroke();

    ctx.strokeStyle = '#E2553B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + 22, bot - 12);
    ctx.lineTo(cx + 22, bot + 12);
    ctx.stroke();
  }
  chalkText(ctx, `${state.cells} × 1.5V = ${state.voltage.toFixed(1)} V`, batCenterX, bot + 42, {
    size: 14,
    align: 'center',
    color: '#F4A422'
  });

  // Resistor zig-zag on top-left
  const resX = 280;
  ctx.fillStyle = '#23372E';
  ctx.fillRect(resX - 55, top - 20, 110, 40);
  ctx.strokeStyle = '#F4A422';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(resX - 55, top);
  for (let i = 0; i < 6; i++) {
    ctx.lineTo(resX - 42 + i * 16, top + (i % 2 === 0 ? -15 : 15));
  }
  ctx.lineTo(resX + 55, top);
  ctx.stroke();
  chalkText(ctx, `R = ${state.resistance} Ω`, resX, top - 32, { size: 15, align: 'center', color: '#F4A422' });

  // Bulb on top-right
  ctx.fillStyle = '#23372E';
  ctx.fillRect(510, top - 35, 60, 70);
  drawChalkBulb(ctx, 540, top - 2, state.brightness, lang === 'hi' ? 'बल्ब' : 'Bulb');

  // Ammeter in series on left wire
  drawMeter(ctx, left, (top + bot) / 2, 'A', `${state.current.toFixed(2)} A`, '#3E9B4F');

  // Voltmeter in parallel across Resistor
  ctx.strokeStyle = '#EADCC4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(resX - 65, top);
  ctx.lineTo(resX - 65, top + 85);
  ctx.lineTo(resX + 65, top + 85);
  ctx.lineTo(resX + 65, top);
  ctx.stroke();
  drawMeter(ctx, resX, top + 85, 'V', `${state.voltage.toFixed(2)} V`, '#E2553B');

  chalkText(ctx, `V / I = ${state.resistance.toFixed(2)} Ω  (${lang === 'hi' ? 'ढलान = प्रतिरोध' : 'Slope of V-I = R'})`, w / 2, 34, {
    size: 16,
    align: 'center',
    color: '#8DE09C'
  });
  ctx.restore();
}

function drawMeter(ctx, x, y, symbol, reading, ringColor) {
  ctx.save();
  ctx.fillStyle = '#FFF8EC';
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  chalkText(ctx, symbol, x, y - 8, { size: 14, align: 'center', color: '#2B2420', weight: '800' });
  chalkText(ctx, reading, x, y + 10, { size: 11, align: 'center', color: ringColor, weight: '800' });
  ctx.restore();
}

function pointOnRect(d, x, y, w, h) {
  if (d < w) return { x: x + d, y };
  d -= w;
  if (d < h) return { x: x + w, y: y + d };
  d -= h;
  if (d < w) return { x: x + w - d, y: y + h };
  d -= w;
  return { x, y: y + h - d };
}
