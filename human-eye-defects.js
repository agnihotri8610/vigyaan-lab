import { prepCanvas, drawChalkboardBg, drawMidArrow, chalkText } from './canvasUtils.js';

export const defaultParams = {
  eyeType: 'myopia', // 'normal' | 'myopia' | 'hypermetropia'
  objectDist: 5.0,   // meters (0.25 .. 10)
  lensPower: 0.0     // Dioptres (-5.0 .. +5.0)
};

export function computeState(params) {
  const { eyeType = 'myopia', objectDist = 5.0, lensPower = 0.0 } = params;
  const neededPower = 40 + 1 / Math.max(0.25, objectDist); // D needed at retina

  let minEyeP = 40;
  let maxEyeP = 44;
  let recommendedPower = 0;

  if (eyeType === 'myopia') {
    // Far point at 0.5 m -> eye cannot relax below 42 D (excess +2.0 D)
    minEyeP = 42.0;
    maxEyeP = 46.0;
    recommendedPower = -2.0;
  } else if (eyeType === 'hypermetropia') {
    // Near point at 1.0 m -> eye cannot accommodate above 41 D (needs +3.0 D for 0.25 m)
    minEyeP = 38.5;
    maxEyeP = 41.0;
    recommendedPower = 3.0;
  }

  const effMin = minEyeP + lensPower;
  const effMax = maxEyeP + lensPower;

  let dioptreError = 0; // >0 means over-converged (in front of retina), <0 means under-converged (behind retina)
  if (neededPower < effMin) {
    dioptreError = effMin - neededPower;
  } else if (neededPower > effMax) {
    dioptreError = effMax - neededPower;
  }

  const focusLocation = Math.abs(dioptreError) <= 0.25
    ? 'retina'
    : dioptreError > 0
      ? 'front'
      : 'behind';

  const blurScore = Number(Math.min(1, Math.abs(dioptreError) / 3.5).toFixed(2));
  const isClear = focusLocation === 'retina';

  return {
    eyeType,
    objectDist: Number(objectDist.toFixed(2)),
    lensPower: Number(lensPower.toFixed(2)),
    dioptreError: Number(dioptreError.toFixed(2)),
    focusLocation,
    blurScore,
    isClear,
    recommendedPower: Number(recommendedPower.toFixed(2))
  };
}

export function getControls(lang) {
  return [
    {
      key: 'eyeType',
      type: 'select',
      label: lang === 'hi' ? 'आंख की स्थिति' : 'Eye Condition',
      options: [
        { value: 'normal', label: lang === 'hi' ? 'सामान्य आंख (Normal)' : 'Normal Eye' },
        { value: 'myopia', label: lang === 'hi' ? 'निकट-दृष्टि दोष (Myopia)' : 'Myopia (Near-sighted)' },
        { value: 'hypermetropia', label: lang === 'hi' ? 'दूर-दृष्टि दोष (Hypermetropia)' : 'Hypermetropia (Far-sighted)' }
      ]
    },
    {
      key: 'objectDist',
      type: 'range',
      min: 0.25,
      max: 10,
      step: 0.25,
      unit: 'm',
      label: lang === 'hi' ? 'वस्तु की दूरी' : 'Object Distance'
    },
    {
      key: 'lensPower',
      type: 'range',
      min: -5.0,
      max: 5.0,
      step: 0.5,
      unit: 'D',
      label: lang === 'hi' ? 'संशोधक लेंस की क्षमता (Power)' : 'Corrective Lens Power (D)'
    }
  ];
}

export function getReadouts(state, lang) {
  const locMap = {
    retina: lang === 'hi' ? 'रेटीना पर (एकदम साफ़!)' : 'On Retina (Crystal Clear!)',
    front: lang === 'hi' ? 'रेटीना के आगे (धुंधला)' : 'In Front of Retina (Blurry)',
    behind: lang === 'hi' ? 'रेटीना के पीछे (धुंधला)' : 'Behind Retina (Blurry)'
  };
  return [
    { label: lang === 'hi' ? 'चश्मा पावर' : 'Lens Power', val: `${state.lensPower > 0 ? '+' : ''}${state.lensPower.toFixed(2)} D` },
    { label: lang === 'hi' ? 'चश्मे का लेंस' : 'Lens Type', val: state.lensPower === 0 ? 'None' : state.lensPower < 0 ? 'Concave (-)' : 'Convex (+)' },
    { label: lang === 'hi' ? 'फ़ोकस बिंदु' : 'Focus Point', val: locMap[state.focusLocation] },
    { label: lang === 'hi' ? 'दृष्टि स्पष्टता' : 'Clarity', val: `${Math.round((1 - state.blurScore) * 100)}%` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['Condition', 'Dist (m)', 'Power (D)', 'Clarity %'],
    xLabel: 'Lens Power (D)',
    yLabel: 'Clarity %',
    extractRow: (_params, state) => ({
      cells: [
        state.eyeType,
        state.objectDist.toFixed(2),
        state.lensPower.toFixed(2),
        String(Math.round((1 - state.blurScore) * 100)) + '%'
      ],
      xVal: state.lensPower,
      yVal: Math.round((1 - state.blurScore) * 100)
    })
  };
}

export function draw(canvas, _params, state, _anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const eyeCenterX = 410;
  const eyeCenterY = 265;
  const eyeR = 112;
  const lensX = eyeCenterX - 75;
  const specX = eyeCenterX - 150;
  const retinaX = eyeCenterX + eyeR - 4;

  // Eyeball cross-section
  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 236, 0.1)';
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(eyeCenterX, eyeCenterY, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Retina highlight arc on back
  ctx.strokeStyle = state.isClear ? '#3E9B4F' : '#E2553B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(eyeCenterX, eyeCenterY, eyeR - 2, -0.75, 0.75);
  ctx.stroke();
  chalkText(ctx, lang === 'hi' ? 'रेटिना' : 'Retina', eyeCenterX + eyeR + 12, eyeCenterY - 62, {
    size: 14,
    color: state.isClear ? '#8DE09C' : '#FF8A75'
  });

  // Eye crystalline lens
  ctx.fillStyle = 'rgba(103, 198, 227, 0.35)';
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(lensX, eyeCenterY, 13, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Corrective Spectacle Lens (if non-zero)
  if (state.lensPower !== 0) {
    ctx.fillStyle = 'rgba(244, 164, 34, 0.25)';
    ctx.strokeStyle = '#F4A422';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (state.lensPower > 0) {
      // Convex
      ctx.moveTo(specX, eyeCenterY - 58);
      ctx.quadraticCurveTo(specX + 18, eyeCenterY, specX, eyeCenterY + 58);
      ctx.quadraticCurveTo(specX - 18, eyeCenterY, specX, eyeCenterY - 58);
    } else {
      // Concave
      ctx.moveTo(specX - 10, eyeCenterY - 58);
      ctx.lineTo(specX + 10, eyeCenterY - 58);
      ctx.quadraticCurveTo(specX + 2, eyeCenterY, specX + 10, eyeCenterY + 58);
      ctx.lineTo(specX - 10, eyeCenterY + 58);
      ctx.quadraticCurveTo(specX - 2, eyeCenterY, specX - 10, eyeCenterY - 58);
    }
    ctx.fill();
    ctx.stroke();
    chalkText(ctx, `${state.lensPower > 0 ? '+' : ''}${state.lensPower.toFixed(1)} D`, specX, eyeCenterY - 75, {
      size: 13,
      align: 'center',
      color: '#F4A422'
    });
  }

  // Incoming light rays (diverging slightly for near object, parallel for far object)
  const spreadIn = state.objectDist < 1 ? 18 : 0;
  const rayOffsets = [-32, 32];
  const focusShiftPx = Math.max(-75, Math.min(75, state.dioptreError * -18));
  const focusX = retinaX + focusShiftPx;

  for (const dy of rayOffsets) {
    const startX = 40;
    const startY = eyeCenterY + dy * (state.objectDist < 1 ? 0.55 : 1) + (dy > 0 ? -spreadIn * 0.2 : spreadIn * 0.2);
    const specHitY = eyeCenterY + dy * 0.9;
    const eyeHitY = eyeCenterY + dy * (1 - state.lensPower * 0.045);

    if (state.lensPower !== 0) {
      drawMidArrow(ctx, startX, startY, specX, specHitY, '#F4A422', 2.4);
      drawMidArrow(ctx, specX, specHitY, lensX, eyeHitY, '#F4A422', 2.4);
    } else {
      drawMidArrow(ctx, startX, startY, lensX, eyeHitY, '#F4A422', 2.4);
    }

    // Ray inside eyeball toward focusX
    const endX = Math.max(focusX, retinaX + 22);
    const slope = (eyeCenterY - eyeHitY) / (focusX - lensX);
    const endY = eyeHitY + slope * (endX - lensX);
    drawMidArrow(ctx, lensX, eyeHitY, focusX, eyeCenterY, state.isClear ? '#3E9B4F' : '#E2553B', 2.5);
    if (focusX < retinaX) {
      ctx.strokeStyle = 'rgba(226, 85, 59, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(focusX, eyeCenterY);
      ctx.lineTo(retinaX, eyeCenterY + slope * (retinaX - focusX));
      ctx.stroke();
    }
  }

  // Focus dot
  ctx.fillStyle = state.isClear ? '#3E9B4F' : '#E2553B';
  ctx.beginPath();
  ctx.arc(focusX, eyeCenterY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Patient View Mini-Panel (top-right corner of chalkboard)
  const pvX = 560;
  const pvY = 26;
  const pvW = 216;
  const pvH = 128;
  ctx.fillStyle = '#FFF8EC';
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 3;
  ctx.fillRect(pvX, pvY, pvW, pvH);
  ctx.strokeRect(pvX, pvY, pvW, pvH);

  chalkText(ctx, lang === 'hi' ? 'मरीज़ को क्या दिख रहा है:' : "Patient's View:", pvX + pvW / 2, pvY + 18, {
    size: 13,
    align: 'center',
    color: '#2B2420'
  });

  ctx.save();
  if (state.blurScore > 0.05) {
    ctx.filter = `blur(${(state.blurScore * 6).toFixed(1)}px)`;
  }
  chalkText(ctx, 'E F P', pvX + pvW / 2, pvY + 58, { size: 30, align: 'center', color: '#2B2420', weight: '800' });
  chalkText(ctx, 'T O Z', pvX + pvW / 2, pvY + 95, { size: 20, align: 'center', color: '#E2553B', weight: '800' });
  ctx.restore();

  // Clear diagnosis message
  const msg = state.isClear
    ? (lang === 'hi' ? '★ बढ़िया डॉक्टर! मरीज़ को बिल्कुल साफ़ दिख रहा है!' : '★ Great Doctor! Patient has crystal-clear vision!')
    : (lang === 'hi' ? 'धुंधला दिख रहा है — सही क्षमता का संशोधक लेंस लगाएं!' : 'Blurry vision — adjust Corrective Lens Power to focus on Retina!');
  chalkText(ctx, msg, w / 2, h - 24, { size: 15, align: 'center', color: state.isClear ? '#8DE09C' : '#F4A422' });
  ctx.restore();
}
