import { prepCanvas, drawChalkboardBg, drawArrow, chalkText } from './canvasUtils.js';

export const defaultParams = {
  sourceType: 'solenoid', // 'bar' | 'wire' | 'loop' | 'solenoid'
  direction: 1,           // 1 (normal) | -1 (reversed)
  current: 3,             // Amperes (1..5)
  showIronFilings: true,
  compassX: 400,
  compassY: 130
};

// Pure vector magnetic field B(x,y) in canvas coordinates (800x500)
export function computeFieldAt(x, y, params) {
  const { sourceType = 'solenoid', direction = 1, current = 3 } = params;
  const cx = 400;
  const cy = 260;
  const dir = direction >= 0 ? 1 : -1;
  const strength = sourceType === 'bar' ? 3 : current;

  if (sourceType === 'straight' || sourceType === 'wire') {
    const dx = x - cx;
    const dy = y - cy;
    const r2 = Math.max(400, dx * dx + dy * dy);
    const r = Math.sqrt(r2);
    // Concentric circular field: tangent (-dy, dx) for current out-of-page (+1)
    const mag = (strength * 40) / r;
    const bx = dir * (-dy / r) * mag;
    const by = dir * (dx / r) * mag;
    return { bx, by, mag };
  }

  // Dipole-like field for bar magnet, circular loop, and solenoid along horizontal axis
  // Two magnetic poles separated horizontally
  const poleSep = sourceType === 'solenoid' ? 120 : sourceType === 'bar' ? 105 : 22;
  const northX = dir > 0 ? cx + poleSep : cx - poleSep;
  const southX = dir > 0 ? cx - poleSep : cx + poleSep;

  const dnx = x - northX;
  const dny = y - cy;
  const rn3 = Math.pow(Math.max(480, dnx * dnx + dny * dny), 1.5);

  const dsx = x - southX;
  const dsy = y - cy;
  const rs3 = Math.pow(Math.max(480, dsx * dsx + dsy * dsy), 1.5);

  const k = strength * 14000;
  let bx = k * (dnx / rn3 - dsx / rs3);
  let by = k * (dny / rn3 - dsy / rs3);

  // Inside solenoid / magnet, field lines flow South -> North
  if (Math.abs(x - cx) < poleSep && Math.abs(y - cy) < 42) {
    bx = dir * strength * 0.9;
    by = 0;
  }

  const mag = Math.hypot(bx, by);
  return { bx, by, mag };
}

export function computeState(params) {
  const { sourceType = 'solenoid', direction = 1, current = 3, compassX = 400, compassY = 130 } = params;
  const dir = direction >= 0 ? 1 : -1;
  const field = computeFieldAt(compassX, compassY, params);
  const angleDeg = (Math.atan2(field.by, field.bx) * 180) / Math.PI;

  const northPoleSide = dir > 0 ? 'Right' : 'Left';
  const southPoleSide = dir > 0 ? 'Left' : 'Right';

  return {
    sourceType,
    direction: dir,
    current: Number(current.toFixed(2)),
    compassAngleDeg: Number(angleDeg.toFixed(1)),
    fieldRelative: Number(Math.min(10, field.mag).toFixed(2)),
    northPoleSide,
    southPoleSide
  };
}

export function getControls(lang) {
  return [
    {
      key: 'sourceType',
      type: 'select',
      label: lang === 'hi' ? 'चुंबकीय स्रोत चुनें' : 'Magnetic Source',
      options: [
        { value: 'bar', label: lang === 'hi' ? 'छड़ चुंबक (Bar Magnet)' : 'Bar Magnet' },
        { value: 'wire', label: lang === 'hi' ? 'सीधा तार (Straight Wire)' : 'Straight Current Wire' },
        { value: 'loop', label: lang === 'hi' ? 'वृत्ताकार लूप (Circular Loop)' : 'Circular Current Loop' },
        { value: 'solenoid', label: lang === 'hi' ? 'परिनालिका (Solenoid)' : 'Solenoid Coil' }
      ]
    },
    {
      key: 'direction',
      type: 'select',
      label: lang === 'hi' ? 'धारा / ध्रुव की दिशा' : 'Current / Polarity Direction',
      options: [
        { value: 1, label: lang === 'hi' ? 'सामान्य (Forward / Out)' : 'Forward / Out of Page (+)' },
        { value: -1, label: lang === 'hi' ? 'उल्टा (Reverse / Into)' : 'Reverse / Into Page (-)' }
      ]
    },
    {
      key: 'current',
      type: 'range',
      min: 1,
      max: 5,
      step: 0.5,
      unit: 'A',
      label: lang === 'hi' ? 'विद्युत धारा (I)' : 'Current Strength (I)'
    },
    {
      key: 'showIronFilings',
      type: 'toggle',
      label: lang === 'hi' ? 'लोहे का बुरादा (Iron Filings)' : 'Show Iron Filings Pattern'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'स्रोत' : 'Source', val: state.sourceType.toUpperCase() },
    { label: lang === 'hi' ? 'उत्तरी ध्रुव (N Pole)' : 'North Pole Side', val: state.sourceType === 'wire' ? 'Concentric' : state.northPoleSide },
    { label: lang === 'hi' ? 'कंपास कोण' : 'Compass Angle', val: `${state.compassAngleDeg.toFixed(1)}°` },
    { label: lang === 'hi' ? 'क्षेत्र तीव्रता' : 'Relative |B|', val: `${state.fieldRelative.toFixed(2)} mT` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['Source', 'Current (A)', 'N Pole', '|B| (mT)'],
    xLabel: 'Current (A)',
    yLabel: '|B| (mT)',
    extractRow: (_params, state) => ({
      cells: [
        state.sourceType,
        state.current.toFixed(2),
        state.sourceType === 'wire' ? 'Circular' : state.northPoleSide,
        state.fieldRelative.toFixed(2)
      ],
      xVal: state.current,
      yVal: state.fieldRelative
    })
  };
}

export function draw(canvas, params, state, _anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const cx = 400;
  const cy = 260;
  ctx.save();

  // Iron Filings pattern (deterministic pseudo-random grid aligned to B vector!)
  if (params.showIronFilings) {
    ctx.strokeStyle = 'rgba(234, 220, 196, 0.42)';
    ctx.lineWidth = 2;
    for (let gx = 60; gx <= w - 60; gx += 32) {
      for (let gy = 60; gy <= h - 60; gy += 28) {
        if (Math.hypot(gx - cx, gy - cy) < 35) continue;
        const f = computeFieldAt(gx, gy, params);
        const a = Math.atan2(f.by, f.bx);
        ctx.beginPath();
        ctx.moveTo(gx - 7 * Math.cos(a), gy - 7 * Math.sin(a));
        ctx.lineTo(gx + 7 * Math.cos(a), gy + 7 * Math.sin(a));
        ctx.stroke();
      }
    }
  }

  // Draw Field Lines
  if (state.sourceType === 'wire') {
    const radii = [55, 100, 150, 200];
    radii.forEach((r) => {
      ctx.strokeStyle = 'rgba(244, 164, 34, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Arrow on circle showing Right-Hand Thumb Rule direction
      const ax = cx;
      const ay = cy - r;
      const dir = state.direction;
      drawArrow(ctx, ax - dir * 8, ay, ax + dir * 10, ay, '#F4A422', 2.5, 8);
    });

    // Wire cross-section at center
    ctx.fillStyle = '#E68A47';
    ctx.strokeStyle = '#FFF8EC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.direction > 0) {
      // Dot = current coming out towards viewer
      ctx.fillStyle = '#2B2420';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cross = current going into page
      ctx.strokeStyle = '#2B2420';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 8);
      ctx.lineTo(cx + 8, cy + 8);
      ctx.moveTo(cx + 8, cy - 8);
      ctx.lineTo(cx - 8, cy + 8);
      ctx.stroke();
    }
    chalkText(ctx, state.direction > 0 ? '⊙ I (Out of page)' : '⊗ I (Into page)', cx, cy + 32, { size: 13, align: 'center', color: '#F4A422' });
  } else {
    // Closed dipole field loops for Bar Magnet / Loop / Solenoid
    const loopHeights = [52, 95, 145];
    const span = state.sourceType === 'loop' ? 65 : 145;
    loopHeights.forEach((lh) => {
      for (const sign of [-1, 1]) {
        ctx.strokeStyle = 'rgba(244, 164, 34, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - span, cy);
        ctx.bezierCurveTo(cx - span - 65, cy + sign * lh, cx + span + 65, cy + sign * lh, cx + span, cy);
        ctx.stroke();

        // Directional arrow on top/bottom apex (outside magnet: N -> S)
        const arrowDir = -state.direction;
        drawArrow(ctx, cx - arrowDir * 10, cy + sign * lh * 0.75, cx + arrowDir * 12, cy + sign * lh * 0.75, '#F4A422', 2.4, 8);
      }
    });

    if (state.sourceType === 'bar') {
      const nLeft = state.direction < 0;
      ctx.fillStyle = nLeft ? '#E2553B' : '#3E9B4F';
      ctx.fillRect(cx - 115, cy - 26, 115, 52);
      ctx.fillStyle = nLeft ? '#3E9B4F' : '#E2553B';
      ctx.fillRect(cx, cy - 26, 115, 52);
      ctx.strokeStyle = '#FFF8EC';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 115, cy - 26, 230, 52);
      chalkText(ctx, nLeft ? 'N' : 'S', cx - 60, cy, { size: 22, align: 'center', color: '#FFF8EC' });
      chalkText(ctx, nLeft ? 'S' : 'N', cx + 60, cy, { size: 22, align: 'center', color: '#FFF8EC' });
    } else if (state.sourceType === 'solenoid') {
      // Copper coil turns
      ctx.strokeStyle = '#E68A47';
      ctx.lineWidth = 5;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.ellipse(cx + i * 22, cy, 10, 42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Uniform field lines inside solenoid
      for (const dy of [-18, 0, 18]) {
        drawArrow(ctx, cx - state.direction * 95, cy + dy, cx + state.direction * 95, cy + dy, '#8DE09C', 2.4, 8);
      }
      const nLeft = state.direction < 0;
      chalkText(ctx, nLeft ? 'N Pole' : 'S Pole', cx - 150, cy, { size: 15, align: 'right', color: '#F4A422' });
      chalkText(ctx, nLeft ? 'S Pole' : 'N Pole', cx + 150, cy, { size: 15, align: 'left', color: '#F4A422' });
    } else {
      // Circular loop
      ctx.strokeStyle = '#E68A47';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 75, 0, 0, Math.PI * 2);
      ctx.stroke();
      chalkText(ctx, state.direction > 0 ? 'N →' : '← N', cx + state.direction * 46, cy - 55, { size: 14, color: '#8DE09C' });
    }
  }

  // Right-Hand Thumb Rule mini-card (top-left)
  ctx.fillStyle = 'rgba(255, 242, 198, 0.94)';
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 3;
  ctx.fillRect(18, 18, 225, 76);
  ctx.strokeRect(18, 18, 225, 76);
  chalkText(ctx, lang === 'hi' ? 'दाएं हाथ का अंगूठा नियम:' : 'Right-Hand Thumb Rule:', 30, 38, { size: 13, color: '#2B2420' });
  chalkText(ctx, lang === 'hi' ? '👍 अंगूठा = धारा (I)' : '👍 Thumb = Current (I)', 30, 58, { size: 12, color: '#E2553B' });
  chalkText(ctx, lang === 'hi' ? '🤞 उंगलियां = चुंबकीय क्षेत्र (B)' : '🤞 Fingers = Field (B)', 30, 77, { size: 12, color: '#3E9B4F' });

  // Draggable Magnetic Compass
  const compX = params.compassX ?? 400;
  const compY = params.compassY ?? 130;
  const ang = (state.compassAngleDeg * Math.PI) / 180;
  ctx.save();
  ctx.translate(compX, compY);
  ctx.fillStyle = '#FFF8EC';
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.rotate(ang);
  // Red North tip
  ctx.fillStyle = '#E2553B';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-2, -7);
  ctx.lineTo(-2, 7);
  ctx.closePath();
  ctx.fill();
  // Dark South tail
  ctx.fillStyle = '#2B2420';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-2, -7);
  ctx.lineTo(-2, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F4A422';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  chalkText(ctx, lang === 'hi' ? '🧭 कंपास को कहीं भी ड्रैग करें!' : '🧭 Drag the Compass anywhere on the board!', w / 2, h - 22, {
    size: 14,
    align: 'center',
    color: '#F4A422'
  });
  ctx.restore();
}

export function onPointerDrag(canvas, xPx, yPx, params) {
  const rect = canvas.getBoundingClientRect();
  const cx = Math.max(40, Math.min(760, xPx * (800 / rect.width)));
  const cy = Math.max(40, Math.min(460, yPx * (500 / rect.height)));
  return { ...params, compassX: Math.round(cx), compassY: Math.round(cy) };
}
