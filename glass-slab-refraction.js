import { prepCanvas, drawChalkboardBg, drawMidArrow, chalkText } from './canvasUtils.js';

export const MEDIUMS = {
  water: { n: 1.33, en: 'Water (n = 1.33)', hi: 'पानी (n = 1.33)', fill: 'rgba(103, 198, 227, 0.24)' },
  glass: { n: 1.50, en: 'Crown Glass (n = 1.50)', hi: 'कांच (n = 1.50)', fill: 'rgba(200, 235, 220, 0.22)' },
  diamond: { n: 2.42, en: 'Diamond (n = 2.42)', hi: 'हीरा (n = 2.42)', fill: 'rgba(255, 248, 236, 0.28)' }
};

export const defaultParams = {
  angleI: 40,
  medium: 'glass',
  thickness: 6, // cm (2..10)
  showProtractor: true
};

export function computeState(params) {
  const { angleI = 40, medium = 'glass', thickness = 6 } = params;
  const med = MEDIUMS[medium] || MEDIUMS.glass;
  const n = med.n;
  const iRad = (angleI * Math.PI) / 180;
  const sinR = Math.sin(iRad) / n;
  const rRad = Math.asin(Math.max(-1, Math.min(1, sinR)));
  const angleR = (rRad * 180) / Math.PI;
  const lateralShift = angleI === 0 ? 0 : (thickness * Math.sin(iRad - rRad)) / Math.cos(rRad);

  return {
    angleI: Number(angleI.toFixed(2)),
    angleR: Number(angleR.toFixed(2)),
    angleE: Number(angleI.toFixed(2)),
    n: Number(n.toFixed(2)),
    thickness: Number(thickness.toFixed(2)),
    lateralShift: Number(lateralShift.toFixed(2)),
    medium
  };
}

export function getControls(lang) {
  return [
    {
      key: 'angleI',
      type: 'range',
      min: 0,
      max: 80,
      step: 1,
      unit: '°',
      label: lang === 'hi' ? 'आपतन कोण (∠i)' : 'Angle of Incidence (∠i)'
    },
    {
      key: 'medium',
      type: 'select',
      label: lang === 'hi' ? 'स्लैब का माध्यम' : 'Slab Medium',
      options: Object.entries(MEDIUMS).map(([val, m]) => ({ value: val, label: lang === 'hi' ? m.hi : m.en }))
    },
    {
      key: 'thickness',
      type: 'range',
      min: 2,
      max: 10,
      step: 0.5,
      unit: 'cm',
      label: lang === 'hi' ? 'स्लैब की मोटाई (t)' : 'Slab Thickness (t)'
    },
    {
      key: 'showProtractor',
      type: 'toggle',
      label: lang === 'hi' ? 'चांदा (Protractor) दिखाएं' : 'Show Protractor Overlay'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'आपतन कोण (∠i)' : 'Incidence (∠i)', val: `${state.angleI.toFixed(2)}°` },
    { label: lang === 'hi' ? 'अपवर्तन कोण (∠r)' : 'Refraction (∠r)', val: `${state.angleR.toFixed(2)}°` },
    { label: lang === 'hi' ? 'निर्गत कोण (∠e)' : 'Emergence (∠e)', val: `${state.angleE.toFixed(2)}°` },
    { label: lang === 'hi' ? 'पार्श्विक विस्थापन (d)' : 'Lateral Shift (d)', val: `${state.lateralShift.toFixed(2)} cm` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['∠i (°)', '∠r (°)', 'n', 'Shift d (cm)'],
    xLabel: '∠i (°)',
    yLabel: 'Lateral Shift (cm)',
    extractRow: (_params, state) => ({
      cells: [
        state.angleI.toFixed(2),
        state.angleR.toFixed(2),
        state.n.toFixed(2),
        state.lateralShift.toFixed(2)
      ],
      xVal: state.angleI,
      yVal: state.lateralShift
    })
  };
}

export function draw(canvas, params, state, _anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const med = MEDIUMS[state.medium] || MEDIUMS.glass;
  const pxPerCm = 18;
  const slabH = state.thickness * pxPerCm;
  const slabW = 420;
  const slabX = (w - slabW) / 2;
  const slabTopY = (h - slabH) / 2;
  const slabBotY = slabTopY + slabH;

  // Draw Slab
  ctx.save();
  ctx.fillStyle = med.fill;
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 3;
  ctx.fillRect(slabX, slabTopY, slabW, slabH);
  ctx.strokeRect(slabX, slabTopY, slabW, slabH);
  chalkText(ctx, lang === 'hi' ? med.hi : med.en, slabX + slabW - 14, slabTopY + 18, {
    size: 13,
    align: 'right',
    color: '#EADCC4'
  });
  ctx.restore();

  const iRad = (state.angleI * Math.PI) / 180;
  const rRad = (state.angleR * Math.PI) / 180;

  // Entry point on top face
  const entryX = w * 0.44;
  const entryY = slabTopY;

  // Normal 1 at entry
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.5)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(entryX, entryY - 110);
  ctx.lineTo(entryX, entryY + 110);
  ctx.stroke();
  ctx.restore();

  // Optional Protractor at entry
  if (params.showProtractor) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 164, 34, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(entryX, entryY, 72, Math.PI, Math.PI * 2);
    ctx.stroke();
    for (let deg = 0; deg <= 180; deg += 15) {
      const a = Math.PI + (deg * Math.PI) / 180;
      const r1 = deg % 30 === 0 ? 60 : 66;
      ctx.beginPath();
      ctx.moveTo(entryX + r1 * Math.cos(a), entryY + r1 * Math.sin(a));
      ctx.lineTo(entryX + 72 * Math.cos(a), entryY + 72 * Math.sin(a));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Incident ray (from upper-left toward entry)
  const incLen = 140;
  const incStartX = entryX - incLen * Math.sin(iRad);
  const incStartY = entryY - incLen * Math.cos(iRad);
  drawMidArrow(ctx, incStartX, incStartY, entryX, entryY, '#F4A422', 3.2);

  // Refracted ray inside slab
  const exitX = entryX + slabH * Math.tan(rRad);
  const exitY = slabBotY;
  drawMidArrow(ctx, entryX, entryY, exitX, exitY, '#E2553B', 3.2);

  // Normal 2 at exit
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.5)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(exitX, exitY - 70);
  ctx.lineTo(exitX, exitY + 100);
  ctx.stroke();
  ctx.restore();

  // Emergent ray (parallel to incident ray)
  const emLen = 135;
  const emEndX = exitX + emLen * Math.sin(iRad);
  const emEndY = exitY + emLen * Math.cos(iRad);
  drawMidArrow(ctx, exitX, exitY, emEndX, emEndY, '#3E9B4F', 3.2);

  // Dashed continuation of original incident ray to show lateral shift
  const origEndX = entryX + (slabH + emLen * Math.cos(iRad)) * Math.tan(iRad);
  const origEndY = slabBotY + emLen * Math.cos(iRad);
  drawMidArrow(ctx, entryX, entryY, origEndX, origEndY, 'rgba(244, 164, 34, 0.45)', 2, true);

  // Labels
  chalkText(ctx, `∠i = ${state.angleI}°`, entryX - 58, entryY - 46, { size: 14, color: '#F4A422' });
  chalkText(ctx, `∠r = ${state.angleR.toFixed(1)}°`, entryX + 20, entryY + 34, { size: 14, color: '#FF8A75' });
  chalkText(ctx, `∠e = ${state.angleE}°`, exitX + 18, exitY + 42, { size: 14, color: '#8DE09C' });
  chalkText(ctx, `${lang === 'hi' ? 'पार्श्विक विस्थापन d' : 'Lateral Shift d'} = ${state.lateralShift.toFixed(2)} cm`, w / 2, h - 24, {
    size: 15,
    align: 'center',
    color: '#FFF8EC'
  });
}
