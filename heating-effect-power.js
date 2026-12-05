import { prepCanvas, drawChalkboardBg, chalkText } from './canvasUtils.js';

export const APPLIANCES = {
  bulb: { watts: 15, en: 'LED Bulb (15 W)', hi: 'LED बल्ब (15 W)' },
  fan: { watts: 75, en: 'Ceiling Fan (75 W)', hi: 'छत का पंखा (75 W)' },
  iron: { watts: 1000, en: 'Electric Iron (1000 W)', hi: 'बिजली की इस्त्री (1000 W)' },
  geyser: { watts: 2000, en: 'Water Geyser (2000 W)', hi: 'गीज़र (2000 W)' },
  ac: { watts: 1500, en: 'Room AC (1500 W)', hi: 'एयर कंडीशनर (1500 W)' }
};

export const defaultParams = {
  appliance: 'geyser',
  hoursPerDay: 2,
  days: 30,
  ratePerUnit: 7,     // Rs 7 per kWh
  fuseLimitAmp: 10    // 5A or 10A or 15A fuse test
};

export function computeState(params) {
  const {
    appliance = 'geyser',
    hoursPerDay = 2,
    days = 30,
    ratePerUnit = 7,
    fuseLimitAmp = 10
  } = params;

  const app = APPLIANCES[appliance] || APPLIANCES.geyser;
  const voltage = 220; // Indian domestic mains (simulation-only display)
  const powerW = app.watts;
  const currentA = powerW / voltage;
  const resistance = voltage / currentA;
  const totalHours = hoursPerDay * days;
  const energyKwh = (powerW * totalHours) / 1000;
  const billRs = energyKwh * ratePerUnit;
  const heatPerMinKJ = (powerW * 60) / 1000; // H = P*t = I^2*R*t in kJ/min
  const fuseMelted = currentA > fuseLimitAmp;

  return {
    appliance,
    powerW,
    voltage,
    currentA: Number(currentA.toFixed(2)),
    resistance: Number(resistance.toFixed(2)),
    energyKwh: Number(energyKwh.toFixed(2)),
    billRs: Number(billRs.toFixed(2)),
    heatPerMinKJ: Number(heatPerMinKJ.toFixed(2)),
    fuseLimitAmp,
    fuseMelted,
    underBudget: billRs <= 500
  };
}

export function getControls(lang) {
  return [
    {
      key: 'appliance',
      type: 'select',
      label: lang === 'hi' ? 'घरेलू उपकरण चुनें' : 'Choose Appliance',
      options: Object.entries(APPLIANCES).map(([k, a]) => ({ value: k, label: lang === 'hi' ? a.hi : a.en }))
    },
    {
      key: 'hoursPerDay',
      type: 'range',
      min: 0.5,
      max: 16,
      step: 0.5,
      unit: lang === 'hi' ? 'घंटे/दिन' : 'hr/day',
      label: lang === 'hi' ? 'रोज़ उपयोग (घंटे)' : 'Hours per Day'
    },
    {
      key: 'days',
      type: 'range',
      min: 1,
      max: 30,
      step: 1,
      unit: lang === 'hi' ? 'दिन' : 'days',
      label: lang === 'hi' ? 'दिनों की संख्या' : 'Number of Days'
    },
    {
      key: 'ratePerUnit',
      type: 'range',
      min: 3,
      max: 12,
      step: 0.5,
      unit: '₹/unit',
      label: lang === 'hi' ? 'बिजली दर (₹/यूनिट)' : 'Tariff (₹ / kWh unit)'
    },
    {
      key: 'fuseLimitAmp',
      type: 'range',
      min: 2,
      max: 16,
      step: 1,
      unit: 'A',
      label: lang === 'hi' ? 'फ़्यूज़ क्षमता (A)' : 'Fuse Rating (A)'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'शक्ति P = VI' : 'Power (P)', val: `${state.powerW} W` },
    { label: lang === 'hi' ? 'धारा (I = P/220V)' : 'Current (I)', val: `${state.currentA.toFixed(2)} A` },
    { label: lang === 'hi' ? 'खपत (Units = kWh)' : 'Energy (Units)', val: `${state.energyKwh.toFixed(2)} kWh` },
    { label: lang === 'hi' ? 'अनुमानित बिल' : 'Estimated Bill', val: `₹${state.billRs.toFixed(2)}` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['Appliance', 'Power (W)', 'Units (kWh)', 'Bill (₹)'],
    xLabel: 'Energy (kWh)',
    yLabel: 'Bill (₹)',
    extractRow: (_params, state) => ({
      cells: [
        state.appliance,
        String(state.powerW),
        state.energyKwh.toFixed(2),
        '₹' + state.billRs.toFixed(2)
      ],
      xVal: state.energyKwh,
      yVal: state.billRs
    })
  };
}

export function draw(canvas, _params, state, anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const t = anim?.t || 0;
  ctx.save();

  // Left: Heating Element Coil (colour shifts from brown -> orange -> bright hot red-yellow with current!)
  const heatFactor = state.fuseMelted ? 0.1 : Math.min(1, state.powerW / 2000);
  const coilX = 110;
  const coilY = 230;
  const rCol = Math.round(140 + heatFactor * 115);
  const gCol = Math.round(90 + heatFactor * 75);
  const bCol = Math.round(70 - heatFactor * 40);

  // Heat glow
  if (!state.fuseMelted && heatFactor > 0.08) {
    const grad = ctx.createRadialGradient(240, coilY, 15, 240, coilY, 130);
    grad.addColorStop(0, `rgba(226, 85, 59, ${0.15 + heatFactor * 0.45})`);
    grad.addColorStop(1, 'rgba(226, 85, 59, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(240, coilY, 130, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw coil loops
  ctx.strokeStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(coilX, coilY);
  for (let i = 0; i < 8; i++) {
    const lx = coilX + 20 + i * 30;
    ctx.bezierCurveTo(lx - 10, coilY - 48, lx + 10, coilY - 48, lx + 15, coilY);
    ctx.bezierCurveTo(lx + 20, coilY + 48, lx + 25, coilY + 48, lx + 30, coilY);
  }
  ctx.stroke();

  // Rising heat waves when active
  if (!state.fuseMelted && heatFactor > 0.1) {
    ctx.strokeStyle = 'rgba(244, 164, 34, 0.7)';
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 5; k++) {
      const hx = 145 + k * 48;
      const offset = ((t * 1.4 + k * 17) % 45);
      ctx.beginPath();
      ctx.moveTo(hx, coilY - 55 - offset);
      ctx.quadraticCurveTo(hx + 10, coilY - 70 - offset, hx, coilY - 85 - offset);
      ctx.stroke();
    }
  }
  chalkText(ctx, `H = I²Rt  (${state.heatPerMinKJ.toFixed(1)} kJ/min)`, 240, coilY + 75, {
    size: 14,
    align: 'center',
    color: '#F4A422'
  });

  // Top-left Fuse Box Indicator
  ctx.fillStyle = '#FFF8EC';
  ctx.strokeStyle = state.fuseMelted ? '#E2553B' : '#3E9B4F';
  ctx.lineWidth = 4;
  ctx.fillRect(75, 42, 220, 66);
  ctx.strokeRect(75, 42, 220, 66);
  chalkText(ctx, `${lang === 'hi' ? 'फ़्यूज़' : 'Fuse'} (${state.fuseLimitAmp} A)`, 185, 60, { size: 13, align: 'center', color: '#2B2420' });
  if (state.fuseMelted) {
    ctx.strokeStyle = '#E2553B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(100, 86);
    ctx.lineTo(165, 86);
    ctx.moveTo(205, 86);
    ctx.lineTo(270, 86);
    ctx.stroke();
    chalkText(ctx, lang === 'hi' ? 'पिघल गया!' : 'MELTED!', 185, 86, { size: 13, align: 'center', color: '#E2553B' });
  } else {
    ctx.strokeStyle = '#3E9B4F';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(100, 86);
    ctx.lineTo(270, 86);
    ctx.stroke();
    chalkText(ctx, 'SAFE', 185, 97, { size: 11, align: 'center', color: '#3E9B4F' });
  }

  // Right: Energy Meter & Monthly Bill Card
  const mx = 485;
  const my = 72;
  ctx.fillStyle = '#FFF2C6';
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 4;
  ctx.fillRect(mx, my, 255, 290);
  ctx.strokeRect(mx, my, 255, 290);

  chalkText(ctx, lang === 'hi' ? 'बिजली मीटर (kWh)' : 'ELECTRICITY METER', mx + 127, my + 28, { size: 15, align: 'center', color: '#2B2420' });
  ctx.fillStyle = '#23372E';
  ctx.fillRect(mx + 25, my + 52, 205, 54);
  chalkText(ctx, `${state.energyKwh.toFixed(2)} kWh`, mx + 127, my + 79, { size: 22, align: 'center', color: '#8DE09C' });

  // Spinning meter disc visual
  const discW = 140;
  const markerX = mx + 57 + ((Math.sin(t * 0.08 * Math.max(0.2, state.powerW / 400)) + 1) / 2) * discW;
  ctx.fillStyle = '#EADCC4';
  ctx.fillRect(mx + 57, my + 122, discW, 12);
  ctx.fillStyle = '#E2553B';
  ctx.fillRect(markerX - 6, my + 120, 12, 16);

  chalkText(ctx, lang === 'hi' ? 'अनुमानित बिल:' : 'Monthly Bill:', mx + 127, my + 166, { size: 15, align: 'center', color: '#2B2420' });
  chalkText(ctx, `₹ ${state.billRs.toFixed(2)}`, mx + 127, my + 205, {
    size: 32,
    align: 'center',
    color: state.underBudget ? '#3E9B4F' : '#E2553B',
    weight: '800'
  });

  const budgetMsg = state.underBudget
    ? (lang === 'hi' ? '★ ₹500 बजट के अंदर! शाबाश!' : '★ Within ₹500 Budget! Great Saving!')
    : (lang === 'hi' ? '₹500 से ज़्यादा — घंटे कम करें!' : 'Over ₹500! Reduce hours or wattage!');
  chalkText(ctx, budgetMsg, mx + 127, my + 254, {
    size: 13,
    align: 'center',
    color: state.underBudget ? '#3E9B4F' : '#E2553B'
  });

  ctx.restore();
}
