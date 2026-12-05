/**
 * Shared HTML Canvas 2D chalkboard drawing helpers for all 10 simulations.
 * Keeps simulation renderers concise, crisp, and DRY.
 */

export function prepCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 800;
  const h = 500;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export function drawChalkboardBg(ctx, w, h, showGrid = true) {
  ctx.fillStyle = '#23372E';
  ctx.fillRect(0, 0, w, h);

  if (showGrid) {
    ctx.strokeStyle = 'rgba(255, 248, 236, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
}

export function drawArrow(ctx, x1, y1, x2, y2, color = '#F4A422', width = 3, headLen = 10, dashed = false) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([7, 6]);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawMidArrow(ctx, x1, y1, x2, y2, color = '#F4A422', width = 2.5, dashed = false) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  if (!dashed) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const hl = 8;
    ctx.beginPath();
    ctx.moveTo(mx + hl * 0.5 * Math.cos(angle), my + hl * 0.5 * Math.sin(angle));
    ctx.lineTo(mx - hl * Math.cos(angle - Math.PI / 6), my - hl * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(mx - hl * Math.cos(angle + Math.PI / 6), my - hl * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function chalkText(ctx, text, x, y, { color = '#FFF8EC', size = 15, align = 'left', weight = '700' } = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Baloo 2", "Nunito", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawChalkBulb(ctx, x, y, brightness01, label = '') {
  const b = Math.max(0, Math.min(1, brightness01));
  ctx.save();
  // Warm glow halo (only when lit)
  if (b > 0.03) {
    const grad = ctx.createRadialGradient(x, y - 6, 4, x, y - 6, 36 + b * 48);
    grad.addColorStop(0, `rgba(244, 164, 34, ${0.25 + b * 0.65})`);
    grad.addColorStop(1, 'rgba(244, 164, 34, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y - 6, 36 + b * 48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bulb glass
  ctx.fillStyle = b > 0.05 ? `rgba(244, 196, 62, ${0.3 + b * 0.7})` : 'rgba(255, 248, 236, 0.14)';
  ctx.strokeStyle = '#FFF8EC';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 6, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Filament
  ctx.strokeStyle = b > 0.1 ? '#FFF8EC' : '#9AA89F';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 8);
  ctx.lineTo(x - 5, y - 6);
  ctx.lineTo(x, y - 1);
  ctx.lineTo(x + 5, y - 6);
  ctx.lineTo(x + 8, y + 8);
  ctx.stroke();

  // Base
  ctx.fillStyle = '#EADCC4';
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 2;
  ctx.fillRect(x - 10, y + 15, 20, 11);
  ctx.strokeRect(x - 10, y + 15, 20, 11);

  if (label) {
    chalkText(ctx, label, x, y + 40, { size: 13, align: 'center' });
  }
  ctx.restore();
}
