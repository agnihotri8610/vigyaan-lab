import { t } from '../i18n.js';

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderProgressRing(percent, size = 56, label = '') {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (p / 100) * circ;
  const color = p >= 100 ? '#3E9B4F' : p > 0 ? '#F4A422' : '#EADCC4';

  return `
    <div style="display:inline-flex;align-items:center;gap:0.5rem;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="${p}%">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="#FFFCF5" stroke="#EADCC4" stroke-width="6"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
          stroke-linecap="round" transform="rotate(-90 ${size / 2} ${size / 2})"/>
        <text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle"
          font-family="Baloo 2, sans-serif" font-weight="800" font-size="${Math.round(size * 0.25)}" fill="#2B2420">${p}%</text>
      </svg>
      ${label ? `<span style="font-weight:700;">${escapeHTML(label)}</span>` : ''}
    </div>
  `;
}

export function renderStatusBadge(status) {
  if (status === 'completed') {
    return `<span class="badge badge-done">★ ${t('statusDone')}</span>`;
  }
  if (status === 'in_progress') {
    return `<span class="badge badge-progress">● ${t('statusProgress')}</span>`;
  }
  return `<span class="badge badge-new">${t('statusNew')}</span>`;
}

export function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export function openModal(htmlContent) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-card">${htmlContent}</div>`;
  root.hidden = false;
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.hidden = true;
  root.innerHTML = '';
}

export function drawObservationChart(canvas, readings, xLabel, yLabel) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Notebook graph paper background
  ctx.fillStyle = '#FFFCF5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#EADCC4';
  ctx.lineWidth = 1;
  for (let x = 44; x < w; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, h - 34); ctx.stroke();
  }
  for (let y = 14; y < h - 34; y += 24) {
    ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(w - 14, y); ctx.stroke();
  }

  // Axes
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 36;
  ctx.strokeStyle = '#2B2420';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, h - padB);
  ctx.lineTo(w - padR, h - padB);
  ctx.stroke();

  ctx.fillStyle = '#2B2420';
  ctx.font = '700 11px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(xLabel, (padL + w - padR) / 2, h - 10);

  ctx.save();
  ctx.translate(14, (padT + h - padB) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();

  if (!readings || readings.length === 0) {
    ctx.fillStyle = '#63554C';
    ctx.font = '600 13px Nunito, sans-serif';
    ctx.fillText('No readings recorded yet', w / 2 + 12, h / 2 - 8);
    return;
  }

  const pts = readings
    .map((r) => ({ x: Number(r.xVal), y: Number(r.yVal) }))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);

  if (pts.length === 0) return;

  const minX = Math.min(0, ...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x), minX + 1);
  const minY = Math.min(0, ...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y), minY + 1);

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (x) => padL + ((x - minX) / (maxX - minX)) * plotW;
  const toY = (y) => h - padB - ((y - minY) / (maxY - minY)) * plotH;

  // Line
  if (pts.length > 1) {
    ctx.strokeStyle = '#E2553B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = toX(p.x);
      const py = toY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  // Dots
  pts.forEach((p) => {
    const px = toX(p.x);
    const py = toY(p.y);
    ctx.fillStyle = '#F4A422';
    ctx.strokeStyle = '#2B2420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

let laserBound = false;
export function isTeacherMode() {
  return document.body.classList.contains('teacher-mode');
}

export function setTeacherMode(enabled) {
  document.body.classList.toggle('teacher-mode', Boolean(enabled));
  const laser = document.getElementById('teacher-laser');
  if (laser) {
    laser.classList.toggle('active', Boolean(enabled));
  }
  window.dispatchEvent(new CustomEvent('vigyanlab-teacher-mode', { detail: { enabled: Boolean(enabled) } }));
  if (!laserBound) {
    laserBound = true;
    window.addEventListener('pointermove', (e) => {
      if (!document.body.classList.contains('teacher-mode')) return;
      const dot = document.getElementById('teacher-laser');
      if (!dot) return;
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('teacher-mode')) {
        setTeacherMode(false);
      }
    });
  }
}
