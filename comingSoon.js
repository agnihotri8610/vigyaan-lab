import { APP_CONFIG } from '../config.js';
import { getLang, t, pickText } from '../i18n.js';
import { escapeHTML } from '../components/ui.js';

export function renderComingSoonPage(container) {
  const isHi = getLang() === 'hi';

  container.innerHTML = `
    <div style="max-width:920px;margin:1rem auto;">
      <div class="card" style="margin-bottom:1.5rem;">
        <span class="badge badge-progress" style="margin-bottom:0.65rem;">${escapeHTML(t('wipBadge'))}</span>
        <h1 style="margin-bottom:0.45rem;">${escapeHTML(t('workingOnItTitle'))}</h1>
        <p style="color:var(--text-muted);margin:0 0 1rem;">
          ${escapeHTML(t('workingOnItDesc'))}
        </p>
        <a href="#/class-10" class="btn btn-primary">${escapeHTML(t('backToClass10'))} →</a>
      </div>

      <div class="grid-2">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
            <h3 style="margin:0;">${isHi ? 'कक्षा 11 भौतिक विज्ञान' : 'Class 11 Physics Modules'}</h3>
            <span class="badge badge-progress">${escapeHTML(t('wipBadge'))}</span>
          </div>
          <ul style="margin:0;padding-left:1.2rem;">
            ${APP_CONFIG.upcomingSenior.class11.map((item) => `
              <li style="margin-bottom:0.55rem;font-weight:600;display:flex;justify-content:space-between;gap:0.5rem;align-items:center;">
                <span>${escapeHTML(pickText(item))}</span>
                <span class="badge badge-new">${escapeHTML(t('wipBadge'))}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
            <h3 style="margin:0;">${isHi ? 'कक्षा 12 भौतिक विज्ञान' : 'Class 12 Physics Modules'}</h3>
            <span class="badge badge-progress">${escapeHTML(t('wipBadge'))}</span>
          </div>
          <ul style="margin:0;padding-left:1.2rem;">
            ${APP_CONFIG.upcomingSenior.class12.map((item) => `
              <li style="margin-bottom:0.55rem;font-weight:600;display:flex;justify-content:space-between;gap:0.5rem;align-items:center;">
                <span>${escapeHTML(pickText(item))}</span>
                <span class="badge badge-new">${escapeHTML(t('wipBadge'))}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>
    </div>
  `;
}
