import { prepCanvas, drawChalkboardBg, drawArrow, drawMidArrow, chalkText } from './canvasUtils.js';

export const defaultParams = {
  mirrorType: 'concave', // 'concave' | 'convex'
  u: -30,                // object distance in cm (negative by NCERT Cartesian convention)
  fMag: 15               // focal length magnitude in cm (5..30)
};

export function computeState(params) {
  const { mirrorType = 'concave', u = -30, fMag = 15 } = params;
  const f = mirrorType === 'concave' ? -Math.abs(fMag) : Math.abs(fMag);
  const denom = u - f;
  const atFocus = Math.abs(denom) < 0.05;

  let v = null;
  let m = null;
  let nature = 'infinity';
  let orientation = 'infinity';
  let sizeDesc = 'highly_enlarged';

  if (!atFocus) {
    v = (u * f) / denom;
    m = -v / u;
    nature = v < 0 ? 'real' : 'virtual';
    orientation = m < 0 ? 'inverted' : 'erect';
    const absM = Math.abs(m);
    if (Math.abs(absM - 1) < 0.06) sizeDesc = 'same';
    else if (absM > 1) sizeDesc = 'enlarged';
    else sizeDesc = 'diminished';
  }

  return {
    mirrorType,
    u: Number(u.toFixed(2)),
    f: Number(f.toFixed(2)),
    R: Number((2 * f).toFixed(2)),
    v: v === null ? null : Number(v.toFixed(2)),
    m: m === null ? null : Number(m.toFixed(2)),
    atFocus,
    nature,
    orientation,
    sizeDesc,
    atCenter: mirrorType === 'concave' && Math.abs(u - 2 * f) < 1.2
  };
}

export function getControls(lang) {
  return [
    {
      key: 'mirrorType',
      type: 'select',
      label: lang === 'hi' ? 'दर्पण का प्रकार' : 'Mirror Type',
      options: [
        { value: 'concave', label: lang === 'hi' ? 'अवतल दर्पण (Concave)' : 'Concave Mirror' },
        { value: 'convex', label: lang === 'hi' ? 'उत्तल दर्पण (Convex)' : 'Convex Mirror' }
      ]
    },
    {
      key: 'u',
      type: 'range',
      min: -60,
      max: -5,
      step: 1,
      unit: 'cm',
      label: lang === 'hi' ? 'वस्तु की दूरी (u)' : 'Object Distance (u)'
    },
    {
      key: 'fMag',
      type: 'range',
      min: 5,
      max: 30,
      step: 1,
      unit: 'cm',
      label: lang === 'hi' ? 'फ़ोकस दूरी |f|' : 'Focal Length |f|'
    }
  ];
}

export function getReadouts(state, lang) {
  const natMap = {
    real: lang === 'hi' ? 'वास्तविक, उल्टा' : 'Real, Inverted',
    virtual: lang === 'hi' ? 'आभासी, सीधा' : 'Virtual, Erect',
    infinity: lang === 'hi' ? 'अनंत पर (At ∞)' : 'At Infinity (∞)'
  };
  const sizeMap = {
    same: lang === 'hi' ? 'वस्तु के बराबर' : 'Same Size',
    enlarged: lang === 'hi' ? 'बड़ा (Enlarged)' : 'Enlarged',
    diminished: lang === 'hi' ? 'छोटा (Diminished)' : 'Diminished',
    highly_enlarged: lang === 'hi' ? 'अत्यधिक बड़ा' : 'Highly Enlarged'
  };
  return [
    { label: 'u (cm)', val: `${state.u.toFixed(2)}` },
    { label: 'f (cm)', val: `${state.f.toFixed(2)}` },
    { label: 'v (cm)', val: state.v === null ? '∞' : `${state.v.toFixed(2)}` },
    { label: 'm', val: state.m === null ? '∞' : `${state.m.toFixed(2)} (${natMap[state.nature]})` },
    { label: lang === 'hi' ? 'आकार' : 'Size', val: sizeMap[state.sizeDesc] }
  ];
}

export function getObservationMeta(lang) {
  return {
    headers: ['u (cm)', 'f (cm)', 'v (cm)', '|m|'],
    xLabel: '|u| (cm)',
    yLabel: '|v| (cm)',
    extractRow: (params, state) => ({
      cells: [
        state.u.toFixed(2),
        state.f.toFixed(2),
        state.v === null ? '∞' : state.v.toFixed(2),
        state.m === null ? '∞' : Math.abs(state.m).toFixed(2)
      ],
      xVal: Math.abs(state.u),
      yVal: state.v === null ? 80 : Math.min(80, Math.abs(state.v))
    })
  };
}

export function draw(canvas, params, state, _anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const pxPerCm = 6;
  const poleX = w * 0.56;
  const axisY = h * 0.54;
  const objH = 56;

  // Principal axis
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(20, axisY);
  ctx.lineTo(w - 20, axisY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw Spherical Mirror arc
  const arcHalfH = 145;
  const curveDepth = state.mirrorType === 'concave' ? 28 : -28;
  ctx.save();
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(poleX - curveDepth, axisY - arcHalfH);
  ctx.quadraticCurveTo(poleX + curveDepth, axisY, poleX - curveDepth, axisY + arcHalfH);
  ctx.stroke();

  // Polished hatching on back of mirror (right side)
  ctx.strokeStyle = '#E2553B';
  ctx.lineWidth = 2;
  for (let t = 0.08; t <= 0.92; t += 0.07) {
    const y = (axisY - arcHalfH) + t * (2 * arcHalfH);
    const x = (1 - t) * (1 - t) * (poleX - curveDepth) + 2 * (1 - t) * t * (poleX + curveDepth) + t * t * (poleX - curveDepth);
    ctx.beginPath();
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 11, y - 6);
    ctx.stroke();
  }
  ctx.restore();

  // P, F, C markers
  const fx = poleX + state.f * pxPerCm;
  const cx = poleX + state.R * pxPerCm;
  const markPoint = (x, label) => {
    if (x < 18 || x > w - 18) return;
    ctx.fillStyle = '#F4A422';
    ctx.beginPath();
    ctx.arc(x, axisY, 5, 0, Math.PI * 2);
    ctx.fill();
    chalkText(ctx, label, x, axisY + 20, { size: 14, align: 'center', color: '#F4A422' });
  };
  markPoint(poleX, 'P');
  markPoint(fx, 'F');
  markPoint(cx, 'C');

  // Object arrow
  const objX = poleX + state.u * pxPerCm;
  const objTopY = axisY - objH;
  drawArrow(ctx, objX, axisY, objX, objTopY, '#3E9B4F', 4, 11);
  chalkText(ctx, lang === 'hi' ? 'वस्तु (Object)' : 'Object', objX, objTopY - 16, { size: 13, align: 'center', color: '#8DE09C' });

  // Principal Rays from top of object (objX, objTopY)
  const hitMirrorX = poleX; // paraxial thin-mirror approximation on diagram
  // Ray 1: Parallel to principal axis -> reflects through F (concave) or appears from F (convex)
  drawMidArrow(ctx, objX, objTopY, hitMirrorX, objTopY, '#F4A422', 2.5);
  if (state.mirrorType === 'concave') {
    const slope1 = (axisY - objTopY) / (fx - hitMirrorX);
    const endX1 = 20;
    const endY1 = objTopY + slope1 * (endX1 - hitMirrorX);
    drawMidArrow(ctx, hitMirrorX, objTopY, endX1, endY1, '#F4A422', 2.5);
    if (state.v !== null && state.v > 0) {
      drawMidArrow(ctx, hitMirrorX, objTopY, poleX + state.v * pxPerCm, axisY - objH * state.m, '#F4A422', 2, true);
    }
  } else {
    // Convex: reflects diverging away from virtual F behind mirror
    const slope1 = (objTopY - axisY) / (hitMirrorX - fx);
    const endX1 = 20;
    const endY1 = objTopY + slope1 * (endX1 - hitMirrorX);
    drawMidArrow(ctx, hitMirrorX, objTopY, endX1, endY1, '#F4A422', 2.5);
    drawMidArrow(ctx, hitMirrorX, objTopY, fx, axisY, '#F4A422', 2, true);
  }

  // Ray 2: Aimed at Pole P -> reflects with equal angle (y -> -y)
  drawMidArrow(ctx, objX, objTopY, poleX, axisY, '#67C6E3', 2.3);
  const slopeP = (axisY - objTopY) / (poleX - objX); // positive going down-right
  const refEndX2 = 20;
  const refEndY2 = axisY + slopeP * (poleX - refEndX2); // goes down-left symmetrically
  drawMidArrow(ctx, poleX, axisY, refEndX2, refEndY2, '#67C6E3', 2.3);
  if (state.v !== null && state.v > 0) {
    drawMidArrow(ctx, poleX, axisY, poleX + state.v * pxPerCm, axisY - objH * state.m, '#67C6E3', 1.8, true);
  }

  // Image arrow (when not at infinity)
  if (!state.atFocus && state.v !== null) {
    const imgX = poleX + state.v * pxPerCm;
    const imgH = Math.max(-180, Math.min(180, objH * state.m));
    const imgTopY = axisY - imgH;
    const isVirtual = state.v > 0;
    if (imgX > 15 && imgX < w - 15) {
      drawArrow(ctx, imgX, axisY, imgX, imgTopY, isVirtual ? '#F4A422' : '#E2553B', 4, 11, isVirtual);
      const imgLabel = lang === 'hi'
        ? (isVirtual ? 'आभासी प्रतिबिंब' : 'वास्तविक प्रतिबिंब')
        : (isVirtual ? 'Virtual Image' : 'Real Image');
      chalkText(ctx, imgLabel, imgX, imgTopY + (imgH > 0 ? -16 : 18), {
        size: 13,
        align: 'center',
        color: isVirtual ? '#F4A422' : '#FF8A75'
      });
    }
  } else {
    chalkText(ctx, lang === 'hi' ? 'समानांतर किरणें — प्रतिबिंब अनंत पर!' : 'Parallel rays — Image forms at ∞!', 160, 48, {
      size: 16,
      color: '#F4A422'
    });
  }

  // Highlight challenge achievement (object at C)
  if (state.atCenter) {
    chalkText(ctx, lang === 'hi' ? '★ वस्तु C पर है: प्रतिबिंब समान आकार का (m = -1)!' : '★ Object at C: Same-size Real Image (m = -1)!', w / 2, 28, {
      size: 15,
      align: 'center',
      color: '#8DE09C'
    });
  }
}

export function onPointerDrag(canvas, xPx, _yPx, params) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 800 / rect.width;
  const cx = xPx * scaleX;
  const poleX = 800 * 0.56;
  const pxPerCm = 6;
  const newU = Math.round((cx - poleX) / pxPerCm);
  return { ...params, u: Math.max(-60, Math.min(-5, newU)) };
}
