import { prepCanvas, drawChalkboardBg, drawMidArrow, chalkText } from './canvasUtils.js';

export const SPECTRUM = [
  { key: 'R', nameEn: 'Red', nameHi: 'लाल', n: 1.51, color: '#E2553B' },
  { key: 'O', nameEn: 'Orange', nameHi: 'नारंगी', n: 1.522, color: '#F48B22' },
  { key: 'Y', nameEn: 'Yellow', nameHi: 'पीला', n: 1.535, color: '#F4D022' },
  { key: 'G', nameEn: 'Green', nameHi: 'हरा', n: 1.55, color: '#3E9B4F' },
  { key: 'B', nameEn: 'Blue', nameHi: 'नीला', n: 1.57, color: '#3898EC' },
  { key: 'I', nameEn: 'Indigo', nameHi: 'जामुनी', n: 1.585, color: '#4B56D2' },
  { key: 'V', nameEn: 'Violet', nameHi: 'बैंगनी', n: 1.605, color: '#8E44AD' }
];

export const defaultParams = {
  sceneMode: 'prism', // 'prism' | 'raindrop' | 'sky'
  angleI: 45,         // deg (20..70)
  prismAngle: 60,     // deg (30..75)
  secondPrism: false  // Newton's inverted prism recombination
};

export function computeState(params) {
  const { sceneMode = 'prism', angleI = 45, prismAngle = 60, secondPrism = false } = params;
  const A = (prismAngle * Math.PI) / 180;
  const i1 = (angleI * Math.PI) / 180;

  const rays = SPECTRUM.map((band) => {
    const r1 = Math.asin(Math.sin(i1) / band.n);
    const r2 = A - r1;
    const sinI2 = band.n * Math.sin(r2);
    const tir = sinI2 > 1 || sinI2 < -1;
    const i2 = tir ? null : Math.asin(sinI2);
    const deviationDeg = tir ? null : ((i1 + i2 - A) * 180) / Math.PI;
    return {
      key: band.key,
      color: band.color,
      n: band.n,
      tir,
      deviationDeg: deviationDeg === null ? null : Number(deviationDeg.toFixed(2))
    };
  });

  const redDev = rays[0].deviationDeg;
  const violetDev = rays[rays.length - 1].deviationDeg;
  const angularSpread = redDev !== null && violetDev !== null
    ? Number((violetDev - redDev).toFixed(2))
    : 0;

  return {
    sceneMode,
    angleI: Number(angleI.toFixed(2)),
    prismAngle: Number(prismAngle.toFixed(2)),
    secondPrism: Boolean(secondPrism),
    redDeviation: redDev,
    violetDeviation: violetDev,
    angularSpread,
    recombined: Boolean(secondPrism && redDev !== null && violetDev !== null),
    rays
  };
}

export function getControls(lang) {
  return [
    {
      key: 'sceneMode',
      type: 'select',
      label: lang === 'hi' ? 'दृश्य चुनें' : 'Scene Mode',
      options: [
        { value: 'prism', label: lang === 'hi' ? 'प्रिज़्म वर्ण-विक्षेपण' : 'Prism Dispersion (VIBGYOR)' },
        { value: 'raindrop', label: lang === 'hi' ? 'बारिश की बूंद से इंद्रधनुष' : 'Raindrop Rainbow (Bonus)' },
        { value: 'sky', label: lang === 'hi' ? 'आसमान नीला क्यों? (प्रकीर्णन)' : 'Why Sky is Blue? (Scattering)' }
      ]
    },
    {
      key: 'angleI',
      type: 'range',
      min: 20,
      max: 70,
      step: 1,
      unit: '°',
      label: lang === 'hi' ? 'श्वेत प्रकाश कोण (∠i)' : 'White Light Angle (∠i)'
    },
    {
      key: 'prismAngle',
      type: 'range',
      min: 30,
      max: 75,
      step: 1,
      unit: '°',
      label: lang === 'hi' ? 'प्रिज़्म कोण (A)' : 'Prism Angle (A)'
    },
    {
      key: 'secondPrism',
      type: 'toggle',
      label: lang === 'hi' ? 'दूसरा उल्टा प्रिज़्म जोड़ें (न्यूटन प्रयोग)' : 'Add 2nd Inverted Prism (Newton)'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'लाल विचलन (δ Red)' : 'Red Deviation (δR)', val: state.redDeviation === null ? 'TIR' : `${state.redDeviation.toFixed(2)}°` },
    { label: lang === 'hi' ? 'बैंगनी विचलन (δ Violet)' : 'Violet Deviation (δV)', val: state.violetDeviation === null ? 'TIR' : `${state.violetDeviation.toFixed(2)}°` },
    { label: lang === 'hi' ? 'कोणीय फैलाव' : 'Angular Spread', val: `${state.angularSpread.toFixed(2)}°` },
    { label: lang === 'hi' ? 'निर्गत प्रकाश' : 'Output Light', val: state.recombined ? (lang === 'hi' ? 'फिर से श्वेत!' : 'Recombined White!') : 'VIBGYOR' }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['∠i (°)', 'A (°)', 'δ Red (°)', 'δ Violet (°)'],
    xLabel: 'Prism Angle A (°)',
    yLabel: 'Spread δV - δR (°)',
    extractRow: (_params, state) => ({
      cells: [
        state.angleI.toFixed(2),
        state.prismAngle.toFixed(2),
        state.redDeviation === null ? 'TIR' : state.redDeviation.toFixed(2),
        state.violetDeviation === null ? 'TIR' : state.violetDeviation.toFixed(2)
      ],
      xVal: state.prismAngle,
      yVal: state.angularSpread
    })
  };
}

export function draw(canvas, _params, state, anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  if (state.sceneMode === 'raindrop') {
    drawRaindropScene(ctx, w, h, lang);
    return;
  }
  if (state.sceneMode === 'sky') {
    drawSkyScene(ctx, w, h, anim, lang);
    return;
  }

  // Prism geometry
  const apexX = state.secondPrism ? 260 : 320;
  const apexY = 120;
  const side = 230;
  const halfA = (state.prismAngle * Math.PI) / 360;
  const dx = side * Math.sin(halfA);
  const dy = side * Math.cos(halfA);

  const p1 = { x: apexX, y: apexY };
  const p2 = { x: apexX - dx, y: apexY + dy };
  const p3 = { x: apexX + dx, y: apexY + dy };

  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 236, 0.14)';
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hit point on left face
  const entryX = (p1.x + p2.x) / 2;
  const entryY = (p1.y + p2.y) / 2;
  const faceAngle = Math.atan2(p1.y - p2.y, p1.x - p2.x);
  const normalAngle = faceAngle - Math.PI / 2;
  const iRad = (state.angleI * Math.PI) / 180;
  const incAngle = normalAngle + iRad;
  const startX = entryX + 145 * Math.cos(incAngle);
  const startY = entryY + 145 * Math.sin(incAngle);

  drawMidArrow(ctx, startX, startY, entryX, entryY, '#FFF8EC', 4.5);
  chalkText(ctx, lang === 'hi' ? 'श्वेत प्रकाश' : 'White Light', startX - 10, startY - 18, { size: 13, color: '#FFF8EC' });

  // Spectrum rays across prism and out
  const exitBaseX = (p1.x + p3.x) / 2;
  const exitBaseY = (p1.y + p3.y) / 2;

  if (state.secondPrism) {
    // Draw 2nd inverted prism
    const p2Apex = { x: apexX + dx * 2.15, y: apexY + dy };
    const p2Left = { x: p2Apex.x - dx, y: apexY };
    const p2Right = { x: p2Apex.x + dx, y: apexY };
    ctx.fillStyle = 'rgba(255, 248, 236, 0.14)';
    ctx.strokeStyle = '#FFF8EC';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(p2Apex.x, p2Apex.y);
    ctx.lineTo(p2Left.x, p2Left.y);
    ctx.lineTo(p2Right.x, p2Right.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const p2EntryX = (p2Apex.x + p2Left.x) / 2;
    const p2EntryY = (p2Apex.y + p2Left.y) / 2;
    const p2ExitX = (p2Apex.x + p2Right.x) / 2;
    const p2ExitY = (p2Apex.y + p2Right.y) / 2;

    SPECTRUM.forEach((band, idx) => {
      const spread = (idx - 3) * 5;
      ctx.strokeStyle = band.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(entryX, entryY);
      ctx.lineTo(exitBaseX, exitBaseY + spread * 0.45);
      ctx.lineTo(p2EntryX, p2EntryY + spread * 1.4);
      ctx.lineTo(p2ExitX, p2ExitY + 4);
      ctx.stroke();
    });
    drawMidArrow(ctx, p2ExitX, p2ExitY + 4, w - 35, p2ExitY + 18, '#FFF8EC', 4.5);
    chalkText(ctx, lang === 'hi' ? '★ फिर से श्वेत प्रकाश (न्यूटन का प्रयोग)' : "★ White Light Restored (Newton's Experiment!)", w / 2, h - 28, {
      size: 15,
      align: 'center',
      color: '#8DE09C'
    });
  } else {
    state.rays.forEach((ray, idx) => {
      const inY = exitBaseY + (idx - 2) * 3.8;
      ctx.strokeStyle = ray.color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(entryX, entryY);
      ctx.lineTo(exitBaseX, inY);
      if (ray.tir) {
        ctx.lineTo(exitBaseX - 60, inY + 80);
      } else {
        const outAngle = ((ray.deviationDeg - 15) * Math.PI) / 180;
        const endX = exitBaseX + 260 * Math.cos(outAngle);
        const endY = inY + 260 * Math.sin(outAngle);
        ctx.lineTo(endX, endY);
      }
      ctx.stroke();
    });
    chalkText(ctx, 'R  O  Y  G  B  I  V', w - 95, 195, { size: 14, color: '#F4A422' });
    chalkText(ctx, lang === 'hi' ? 'बैंगनी (Violet) सबसे ज़्यादा मुड़ता है!' : 'Violet bends the MOST, Red bends the LEAST!', w / 2, h - 28, {
      size: 15,
      align: 'center',
      color: '#F4A422'
    });
  }
  ctx.restore();
}

function drawRaindropScene(ctx, w, h, lang) {
  const cx = 420;
  const cy = 240;
  const r = 105;

  // Water droplet
  ctx.save();
  ctx.fillStyle = 'rgba(103, 198, 227, 0.25)';
  ctx.strokeStyle = '#67C6E3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sunlight entering top-left, reflecting at back, dispersing downward-left
  const inX = cx - 88;
  const inY = cy - 55;
  drawMidArrow(ctx, 70, inY, inX, inY, '#FFF8EC', 4.5);
  chalkText(ctx, lang === 'hi' ? 'सूर्य का प्रकाश' : 'Sunlight', 120, inY - 20, { size: 14 });

  const backX = cx + 98;
  const backY = cy - 12;
  // Red and Violet internal paths
  ctx.strokeStyle = '#E2553B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(inX, inY);
  ctx.lineTo(backX, backY - 8);
  ctx.lineTo(cx - 70, cy + 78);
  ctx.lineTo(100, cy + 165);
  ctx.stroke();

  ctx.strokeStyle = '#8E44AD';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(inX, inY);
  ctx.lineTo(backX, backY + 12);
  ctx.lineTo(cx - 82, cy + 62);
  ctx.lineTo(95, cy + 130);
  ctx.stroke();

  chalkText(ctx, lang === 'hi' ? '1. अपवर्तन  2. आंतरिक परावर्तन  3. फिर अपवर्तन = इंद्रधनुष!' : '1. Refraction  2. Internal Reflection  3. Refraction = Rainbow!', w / 2, h - 30, {
    size: 15,
    align: 'center',
    color: '#F4A422'
  });
  ctx.restore();
}

function drawSkyScene(ctx, w, h, anim, lang) {
  ctx.save();
  // Sun on left
  ctx.fillStyle = '#F4A422';
  ctx.beginPath();
  ctx.arc(95, 110, 44, 0, Math.PI * 2);
  ctx.fill();
  chalkText(ctx, lang === 'hi' ? 'सूर्य' : 'Sun', 95, 110, { size: 15, align: 'center', color: '#2B2420' });

  // Air molecules scattering blue light in all directions
  const phase = (anim?.t || 0) * 0.04;
  const molecules = [
    { x: 310, y: 150 },
    { x: 430, y: 220 },
    { x: 540, y: 140 },
    { x: 380, y: 310 }
  ];
  drawMidArrow(ctx, 145, 125, 310, 150, '#FFF8EC', 3.5);
  drawMidArrow(ctx, 310, 150, 720, 150, '#E2553B', 3.5); // Red passes straight

  molecules.forEach((m, i) => {
    ctx.fillStyle = '#EADCC4';
    ctx.beginPath();
    ctx.arc(m.x, m.y, 10, 0, Math.PI * 2);
    ctx.fill();

    for (let k = 0; k < 6; k++) {
      const a = phase + k * (Math.PI / 3) + i;
      ctx.strokeStyle = '#67C6E3';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(m.x + 12 * Math.cos(a), m.y + 12 * Math.sin(a));
      ctx.lineTo(m.x + 38 * Math.cos(a), m.y + 38 * Math.sin(a));
      ctx.stroke();
    }
  });

  chalkText(ctx, lang === 'hi' ? 'छोटी तरंगदैर्ध्य (नीला प्रकाश) हवा के कणों से ज़्यादा बिखरती है → आसमान नीला!' : 'Short-wavelength Blue light scatters most by air molecules → Blue Sky!', w / 2, h - 30, {
    size: 15,
    align: 'center',
    color: '#67C6E3'
  });
  ctx.restore();
}
