import { prepCanvas, drawChalkboardBg, drawArrow, drawMidArrow, chalkText } from './canvasUtils.js';

export const defaultParams = {
  lensType: 'convex', // 'convex' | 'concave'
  u: -30,             // cm
  fMag: 15,           // cm (5..30)
  screenMode: true,
  screenPos: 30       // cm on right side (+5..+80)
};

export function computeState(params) {
  const { lensType = 'convex', u = -30, fMag = 15, screenMode = false, screenPos = 30 } = params;
  const f = lensType === 'convex' ? Math.abs(fMag) : -Math.abs(fMag);
  const powerD = 100 / f; // in Dioptres (since f is in cm)
  const denom = u + f;
  const atFocus = Math.abs(denom) < 0.05;

  let v = null;
  let m = null;
  let nature = 'infinity';
  let sharpness = 0;

  if (!atFocus) {
    v = (u * f) / denom;
    m = v / u;
    nature = v > 0 ? 'real' : 'virtual';
    if (screenMode && v > 0) {
      sharpness = Math.max(0, 1 - Math.abs(v - screenPos) / 14);
    }
  }

  return {
    lensType,
    u: Number(u.toFixed(2)),
    f: Number(f.toFixed(2)),
    powerD: Number(powerD.toFixed(2)),
    v: v === null ? null : Number(v.toFixed(2)),
    m: m === null ? null : Number(m.toFixed(2)),
    atFocus,
    nature,
    sharpness: Number(sharpness.toFixed(2)),
    isSharpOnScreen: Boolean(screenMode && v !== null && v > 0 && Math.abs(v - screenPos) <= 1.5)
  };
}

export function getControls(lang) {
  return [
    {
      key: 'lensType',
      type: 'select',
      label: lang === 'hi' ? 'लेंस का प्रकार' : 'Lens Type',
      options: [
        { value: 'convex', label: lang === 'hi' ? 'उत्तल लेंस (Convex)' : 'Convex Lens (Converging)' },
        { value: 'concave', label: lang === 'hi' ? 'अवतल लेंस (Concave)' : 'Concave Lens (Diverging)' }
      ]
    },
    {
      key: 'u',
      type: 'range',
      min: -60,
      max: -5,
      step: 1,
      unit: 'cm',
      label: lang === 'hi' ? 'वस्तु दूरी (u)' : 'Object Distance (u)'
    },
    {
      key: 'fMag',
      type: 'range',
      min: 5,
      max: 30,
      step: 1,
      unit: 'cm',
      label: lang === 'hi' ? 'फ़ोकस दूरी |f|' : 'Focal Length |f|'
    },
    {
      key: 'screenMode',
      type: 'toggle',
      label: lang === 'hi' ? 'पर्दे (Screen) पर छवि पकड़ो' : 'Screen Catch Mode'
    },
    {
      key: 'screenPos',
      type: 'range',
      min: 5,
      max: 80,
      step: 1,
      unit: 'cm',
      label: lang === 'hi' ? 'पर्दे की स्थिति' : 'Screen Position (+v)'
    }
  ];
}

export function getReadouts(state, lang) {
  const natText = state.atFocus
    ? (lang === 'hi' ? 'अनंत पर' : 'At ∞')
    : state.nature === 'real'
      ? (lang === 'hi' ? 'वास्तविक, उल्टा' : 'Real, Inverted')
      : (lang === 'hi' ? 'आभासी, सीधा' : 'Virtual, Erect');

  return [
    { label: 'v (cm)', val: state.v === null ? '∞' : state.v.toFixed(2) },
    { label: 'm', val: state.m === null ? '∞' : state.m.toFixed(2) },
    { label: lang === 'hi' ? 'क्षमता P (D)' : 'Power P (D)', val: `${state.powerD >= 0 ? '+' : ''}${state.powerD.toFixed(2)} D` },
    { label: lang === 'hi' ? 'प्रकृति' : 'Nature', val: natText }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['u (cm)', 'f (cm)', 'v (cm)', 'P (D)'],
    xLabel: '|u| (cm)',
    yLabel: '|v| (cm)',
    extractRow: (_params, state) => ({
      cells: [
        state.u.toFixed(2),
        state.f.toFixed(2),
        state.v === null ? '∞' : state.v.toFixed(2),
        state.powerD.toFixed(2)
      ],
      xVal: Math.abs(state.u),
      yVal: state.v === null ? 80 : Math.min(80, Math.abs(state.v))
    })
  };
}

export function draw(canvas, params, state, _anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const pxPerCm = 5.5;
  const optX = w * 0.48;
  const axisY = h * 0.54;
  const objH = 54;

  // Principal axis
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(15, axisY);
  ctx.lineTo(w - 15, axisY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw Lens shape
  const lensH = 140;
  ctx.save();
  ctx.fillStyle = 'rgba(103, 198, 227, 0.22)';
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  if (state.lensType === 'convex') {
    ctx.moveTo(optX, axisY - lensH);
    ctx.quadraticCurveTo(optX + 26, axisY, optX, axisY + lensH);
    ctx.quadraticCurveTo(optX - 26, axisY, optX, axisY - lensH);
  } else {
    ctx.moveTo(optX - 16, axisY - lensH);
    ctx.lineTo(optX + 16, axisY - lensH);
    ctx.quadraticCurveTo(optX + 4, axisY, optX + 16, axisY + lensH);
    ctx.lineTo(optX - 16, axisY + lensH);
    ctx.quadraticCurveTo(optX - 4, axisY, optX - 16, axisY - lensH);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Mark F1, 2F1, F2, 2F2, O
  const fAbs = Math.abs(state.f);
  const points = [
    { x: optX, lbl: 'O' },
    { x: optX - fAbs * pxPerCm, lbl: 'F₁' },
    { x: optX - 2 * fAbs * pxPerCm, lbl: '2F₁' },
    { x: optX + fAbs * pxPerCm, lbl: 'F₂' },
    { x: optX + 2 * fAbs * pxPerCm, lbl: '2F₂' }
  ];
  for (const pt of points) {
    if (pt.x > 16 && pt.x < w - 16) {
      ctx.fillStyle = '#F4A422';
      ctx.beginPath();
      ctx.arc(pt.x, axisY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      chalkText(ctx, pt.lbl, pt.x, axisY + 20, { size: 13, align: 'center', color: '#F4A422' });
    }
  }

  // Object
  const objX = optX + state.u * pxPerCm;
  const objTopY = axisY - objH;
  drawArrow(ctx, objX, axisY, objX, objTopY, '#3E9B4F', 4, 11);
  chalkText(ctx, lang === 'hi' ? 'वस्तु' : 'Object', objX, objTopY - 16, { size: 13, align: 'center', color: '#8DE09C' });

  // Ray 1: Parallel to axis -> refracts through F2 (convex) or diverges from F1 (concave)
  drawMidArrow(ctx, objX, objTopY, optX, objTopY, '#F4A422', 2.4);
  if (state.lensType === 'convex') {
    const f2x = optX + fAbs * pxPerCm;
    const slope1 = (axisY - objTopY) / (f2x - optX);
    const endX1 = w - 18;
    const endY1 = objTopY + slope1 * (endX1 - optX);
    drawMidArrow(ctx, optX, objTopY, endX1, endY1, '#F4A422', 2.4);
    if (state.v !== null && state.v < 0) {
      drawMidArrow(ctx, optX, objTopY, optX + state.v * pxPerCm, axisY - objH * state.m, '#F4A422', 1.8, true);
    }
  } else {
    const f1x = optX - fAbs * pxPerCm;
    const slope1 = (objTopY - axisY) / (optX - f1x);
    const endX1 = w - 18;
    const endY1 = objTopY + slope1 * (endX1 - optX);
    drawMidArrow(ctx, optX, objTopY, endX1, endY1, '#F4A422', 2.4);
    drawMidArrow(ctx, optX, objTopY, f1x, axisY, '#F4A422', 1.8, true);
  }

  // Ray 2: Through optical center O (undeviated)
  const slopeO = (axisY - objTopY) / (optX - objX);
  const endX2 = w - 18;
  const endY2 = axisY + slopeO * (endX2 - optX);
  drawMidArrow(ctx, objX, objTopY, optX, axisY, '#67C6E3', 2.3);
  drawMidArrow(ctx, optX, axisY, endX2, endY2, '#67C6E3', 2.3);
  if (state.v !== null && state.v < 0) {
    drawMidArrow(ctx, optX, axisY, optX + state.v * pxPerCm, axisY - objH * state.m, '#67C6E3', 1.8, true);
  }

  // Image
  if (!state.atFocus && state.v !== null) {
    const imgX = optX + state.v * pxPerCm;
    const imgH = Math.max(-175, Math.min(175, objH * state.m));
    const imgTopY = axisY - imgH;
    const isVirtual = state.v < 0;
    if (imgX > 16 && imgX < w - 16) {
      drawArrow(ctx, imgX, axisY, imgX, imgTopY, isVirtual ? '#F4A422' : '#E2553B', 4, 11, isVirtual);
    }
  }

  // Movable Screen in Screen Mode
  if (params.screenMode) {
    const sx = optX + params.screenPos * pxPerCm;
    if (sx > optX + 10 && sx < w - 12) {
      ctx.save();
      ctx.strokeStyle = state.isSharpOnScreen ? '#3E9B4F' : '#FFF8EC';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx, axisY - 120);
      ctx.lineTo(sx, axisY + 120);
      ctx.stroke();

      const statusTxt = state.nature !== 'real'
        ? (lang === 'hi' ? 'पर्दे पर आभासी छवि नहीं पकड़ी जा सकती' : 'Virtual image cannot be caught on screen')
        : state.isSharpOnScreen
          ? (lang === 'hi' ? '★ एकदम स्पष्ट (Sharp) प्रतिबिंब!' : '★ SHARP FOCUS ON SCREEN!')
          : `${lang === 'hi' ? 'धुंधला' : 'Blurry'} (${Math.round(state.sharpness * 100)}%)`;

      chalkText(ctx, statusTxt, w / 2, 28, {
        size: 15,
        align: 'center',
        color: state.isSharpOnScreen ? '#8DE09C' : '#F4A422'
      });
      ctx.restore();
    }
  }
}

export function onPointerDrag(canvas, xPx, _yPx, params) {
  const rect = canvas.getBoundingClientRect();
  const cx = xPx * (800 / rect.width);
  const optX = 800 * 0.48;
  const pxPerCm = 5.5;
  if (cx < optX - 10) {
    const newU = Math.round((cx - optX) / pxPerCm);
    return { ...params, u: Math.max(-60, Math.min(-5, newU)) };
  }
  if (params.screenMode && cx > optX + 10) {
    const newS = Math.round((cx - optX) / pxPerCm);
    return { ...params, screenPos: Math.max(5, Math.min(80, newS)) };
  }
  return params;
}
