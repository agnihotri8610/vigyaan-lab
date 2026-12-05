import { prepCanvas, drawChalkboardBg, drawChalkBulb, chalkText } from './canvasUtils.js';

export const defaultParams = {
  mode: 'parallel', // 'series' | 'parallel'
  voltage: 12,      // 6 .. 12 V
  r1: 6,            // Ohms
  r2: 6,
  r3: 6,
  b1Connected: true,
  b2Connected: true,
  b3Connected: true,
  switchOn: true
};

export function computeState(params) {
  const {
    mode = 'parallel',
    voltage = 12,
    r1 = 6,
    r2 = 6,
    r3 = 6,
    b1Connected = true,
    b2Connected = true,
    b3Connected = true,
    switchOn = true
  } = params;

  const bulbs = [
    { id: 1, r: r1, connected: Boolean(b1Connected) },
    { id: 2, r: r2, connected: Boolean(b2Connected) },
    { id: 3, r: r3, connected: Boolean(b3Connected) }
  ];

  let req = null; // null means open circuit (infinity)
  let totalCurrent = 0;
  let branchCurrents = [0, 0, 0];
  let brightnesses = [0, 0, 0];

  if (mode === 'series') {
    const allConnected = bulbs.every((b) => b.connected);
    if (allConnected) {
      req = bulbs.reduce((s, b) => s + b.r, 0);
      if (switchOn) {
        totalCurrent = voltage / req;
        branchCurrents = [totalCurrent, totalCurrent, totalCurrent];
        brightnesses = bulbs.map((b) => Math.min(1, (totalCurrent * totalCurrent * b.r) / 24));
      }
    }
  } else {
    const active = bulbs.filter((b) => b.connected);
    if (active.length > 0) {
      const invReq = active.reduce((s, b) => s + 1 / b.r, 0);
      req = 1 / invReq;
      if (switchOn) {
        branchCurrents = bulbs.map((b) => (b.connected ? voltage / b.r : 0));
        totalCurrent = branchCurrents.reduce((s, c) => s + c, 0);
        brightnesses = bulbs.map((b, idx) =>
          b.connected ? Math.min(1, (branchCurrents[idx] * branchCurrents[idx] * b.r) / 24) : 0
        );
      }
    }
  }

  return {
    mode,
    voltage: Number(voltage.toFixed(2)),
    switchOn: Boolean(switchOn),
    req: req === null ? null : Number(req.toFixed(2)),
    totalCurrent: Number(totalCurrent.toFixed(2)),
    branchCurrents: branchCurrents.map((c) => Number(c.toFixed(2))),
    brightnesses: brightnesses.map((x) => Number(x.toFixed(2))),
    bulbs
  };
}

export function getControls(lang) {
  return [
    {
      key: 'mode',
      type: 'select',
      label: lang === 'hi' ? 'परिपथ प्रकार (Circuit Mode)' : 'Circuit Arrangement',
      options: [
        { value: 'series', label: lang === 'hi' ? 'श्रेणीक्रम (Series)' : 'Series (End-to-End)' },
        { value: 'parallel', label: lang === 'hi' ? 'समानांतर (Parallel - घर जैसी वायरिंग)' : 'Parallel (Home Wiring)' }
      ]
    },
    {
      key: 'switchOn',
      type: 'toggle',
      label: lang === 'hi' ? 'मुख्य स्विच ON/OFF' : 'Main Switch ON/OFF'
    },
    {
      key: 'voltage',
      type: 'range',
      min: 6,
      max: 12,
      step: 1,
      unit: 'V',
      label: lang === 'hi' ? 'बैटरी वोल्टेज (V)' : 'Battery Voltage (V)'
    },
    {
      key: 'b1Connected',
      type: 'toggle',
      label: lang === 'hi' ? 'बल्ब 1 लगाएं/निकालें' : 'Bulb 1 Inserted'
    },
    {
      key: 'b2Connected',
      type: 'toggle',
      label: lang === 'hi' ? 'बल्ब 2 लगाएं/निकालें' : 'Bulb 2 Inserted'
    },
    {
      key: 'b3Connected',
      type: 'toggle',
      label: lang === 'hi' ? 'बल्ब 3 लगाएं/निकालें' : 'Bulb 3 Inserted'
    },
    {
      key: 'r1',
      type: 'range',
      min: 2,
      max: 20,
      step: 1,
      unit: 'Ω',
      label: lang === 'hi' ? 'बल्ब 1 प्रतिरोध (R₁)' : 'Bulb 1 Resistance (R₁)'
    },
    {
      key: 'r2',
      type: 'range',
      min: 2,
      max: 20,
      step: 1,
      unit: 'Ω',
      label: lang === 'hi' ? 'बल्ब 2 प्रतिरोध (R₂)' : 'Bulb 2 Resistance (R₂)'
    },
    {
      key: 'r3',
      type: 'range',
      min: 2,
      max: 20,
      step: 1,
      unit: 'Ω',
      label: lang === 'hi' ? 'बल्ब 3 प्रतिरोध (R₃)' : 'Bulb 3 Resistance (R₃)'
    }
  ];
}

export function getReadouts(state, lang) {
  return [
    { label: lang === 'hi' ? 'तुल्य प्रतिरोध (Req)' : 'Equivalent R (Req)', val: state.req === null ? '∞ (Open)' : `${state.req.toFixed(2)} Ω` },
    { label: lang === 'hi' ? 'कुल धारा (I total)' : 'Total Current (I)', val: `${state.totalCurrent.toFixed(2)} A` },
    { label: 'I₁ / I₂ / I₃ (A)', val: state.branchCurrents.map((c) => c.toFixed(1)).join(' / ') },
    { label: lang === 'hi' ? 'वोल्टेज (V)' : 'Battery (V)', val: `${state.voltage.toFixed(2)} V` }
  ];
}

export function getObservationMeta() {
  return {
    headers: ['Mode', 'V (V)', 'Req (Ω)', 'I total (A)'],
    xLabel: 'Req (Ω)',
    yLabel: 'I total (A)',
    extractRow: (_params, state) => ({
      cells: [
        state.mode,
        state.voltage.toFixed(2),
        state.req === null ? '∞' : state.req.toFixed(2),
        state.totalCurrent.toFixed(2)
      ],
      xVal: state.req === null ? 60 : state.req,
      yVal: state.totalCurrent
    })
  };
}

export function draw(canvas, _params, state, anim, lang) {
  const { ctx, w, h } = prepCanvas(canvas);
  drawChalkboardBg(ctx, w, h, true);

  const t = anim?.t || 0;
  ctx.save();

  if (state.mode === 'series') {
    const left = 110;
    const right = 690;
    const top = 120;
    const bot = 370;

    ctx.strokeStyle = '#EADCC4';
    ctx.lineWidth = 5;
    ctx.strokeRect(left, top, right - left, bot - top);

    const bulbXs = [230, 400, 570];
    bulbXs.forEach((bx, idx) => {
      const b = state.bulbs[idx];
      ctx.fillStyle = '#23372E';
      ctx.fillRect(bx - 34, top - 34, 68, 68);
      if (b.connected) {
        drawChalkBulb(ctx, bx, top, state.brightnesses[idx], `B${idx + 1} (${b.r}Ω)`);
      } else {
        ctx.strokeStyle = '#E2553B';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(bx - 26, top - 24, 52, 48);
        ctx.setLineDash([]);
        chalkText(ctx, lang === 'hi' ? 'हटाया' : 'OUT', bx, top, { size: 12, align: 'center', color: '#FF8A75' });
      }
    });

    // Animated electrons if current flows
    if (state.totalCurrent > 0) {
      const speed = 0.6 + state.totalCurrent * 1.8;
      ctx.fillStyle = '#38BDF8';
      for (let x = left + ((t * speed * 2) % 45); x < right; x += 45) {
        ctx.beginPath();
        ctx.arc(x, bot, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawBatteryAndSwitch(ctx, (left + right) / 2, bot, state.voltage, state.switchOn, state.totalCurrent, lang);
  } else {
    // Parallel snap board: 3 horizontal rungs
    const busL = 160;
    const busR = 640;
    const ys = [95, 200, 305];
    const botY = 405;

    ctx.strokeStyle = '#EADCC4';
    ctx.lineWidth = 5;
    // Vertical rails
    ctx.beginPath();
    ctx.moveTo(busL, ys[0]);
    ctx.lineTo(busL, botY);
    ctx.lineTo(busR, botY);
    ctx.lineTo(busR, ys[0]);
    ctx.stroke();

    ys.forEach((ry, idx) => {
      const b = state.bulbs[idx];
      ctx.strokeStyle = '#EADCC4';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(busL, ry);
      ctx.lineTo(busR, ry);
      ctx.stroke();

      const bx = (busL + busR) / 2;
      ctx.fillStyle = '#23372E';
      ctx.fillRect(bx - 36, ry - 32, 72, 64);

      if (b.connected) {
        drawChalkBulb(ctx, bx, ry, state.brightnesses[idx], `B${idx + 1} (${b.r}Ω · ${state.branchCurrents[idx]}A)`);
        if (state.switchOn && state.branchCurrents[idx] > 0) {
          const speed = 0.6 + state.branchCurrents[idx] * 1.5;
          ctx.fillStyle = '#38BDF8';
          for (let x = busL + 16 + ((t * speed * 2) % 42); x < busR - 12; x += 42) {
            if (Math.abs(x - bx) > 30) {
              ctx.beginPath();
              ctx.arc(x, ry, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else {
        ctx.strokeStyle = '#E2553B';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(bx - 28, ry - 22, 56, 44);
        ctx.setLineDash([]);
        chalkText(ctx, lang === 'hi' ? 'हटाया' : 'REMOVED', bx, ry, { size: 11, align: 'center', color: '#FF8A75' });
      }
    });

    drawBatteryAndSwitch(ctx, (busL + busR) / 2, botY, state.voltage, state.switchOn, state.totalCurrent, lang);
  }

  chalkText(ctx, lang === 'hi' ? 'टिप: बल्ब जोड़ने/हटाने के लिए स्लाइडर पैनल या बल्ब पर क्लिक करें!' : 'Tip: Click any Bulb on the board (or toggle) to remove/insert it!', w / 2, 26, {
    size: 14,
    align: 'center',
    color: '#F4A422'
  });
  ctx.restore();
}

function drawBatteryAndSwitch(ctx, cx, y, voltage, switchOn, totalCurrent, lang) {
  ctx.fillStyle = '#23372E';
  ctx.fillRect(cx - 110, y - 22, 220, 44);
  // Battery
  ctx.strokeStyle = '#F4A422';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 58, y - 18);
  ctx.lineTo(cx - 58, y + 18);
  ctx.stroke();
  ctx.strokeStyle = '#E2553B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 42, y - 10);
  ctx.lineTo(cx - 42, y + 10);
  ctx.stroke();
  chalkText(ctx, `${voltage}V`, cx - 50, y + 32, { size: 13, align: 'center', color: '#F4A422' });

  // Switch
  ctx.strokeStyle = switchOn ? '#3E9B4F' : '#E2553B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 25, y);
  if (switchOn) ctx.lineTo(cx + 70, y);
  else ctx.lineTo(cx + 62, y - 20);
  ctx.stroke();
  chalkText(ctx, switchOn ? 'ON' : 'OFF', cx + 48, y + 26, { size: 13, align: 'center', color: switchOn ? '#8DE09C' : '#FF8A75' });

  // Ammeter badge
  chalkText(ctx, `A: ${totalCurrent.toFixed(2)} A`, 95, y - 30, { size: 14, color: '#8DE09C' });
}

export function onCanvasClick(canvas, xPx, yPx, params) {
  const rect = canvas.getBoundingClientRect();
  const cx = xPx * (800 / rect.width);
  const cy = yPx * (500 / rect.height);
  if (params.mode === 'series') {
    const bulbXs = [230, 400, 570];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(cx - bulbXs[i]) < 40 && Math.abs(cy - 120) < 45) {
        const key = `b${i + 1}Connected`;
        return { ...params, [key]: !params[key] };
      }
    }
  } else {
    const ys = [95, 200, 305];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(cx - 400) < 45 && Math.abs(cy - ys[i]) < 40) {
        const key = `b${i + 1}Connected`;
        return { ...params, [key]: !params[key] };
      }
    }
  }
  return null;
}
