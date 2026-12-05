import { APP_CONFIG } from '../config.js';
import { getLang, t, pickText } from '../i18n.js';
import { Store, calculateSimPercent } from '../store.js';
import { renderPhysicsIcon } from '../mascot.js';
import { escapeHTML, renderProgressRing, renderStatusBadge } from '../components/ui.js';

export function renderClass10Page(container) {
  const lang = getLang();
  const isHi = lang === 'hi';
  const simsMap = Store.getAllSimProgressMap();
  let activeFilter = 'all';

  function render() {
    const filtered = activeFilter === 'all'
      ? APP_CONFIG.sims
      : APP_CONFIG.sims.filter((s) => s.chapterId === activeFilter);

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
        <div>
          <h1 style="margin:0;">${escapeHTML(t('navClass10'))}</h1>
          <p style="margin:0.2rem 0 0;color:var(--text-muted);">
            ${isHi ? 'NCERT कक्षा 10 भौतिक विज्ञान के 10 संवादात्मक प्रयोग।' : '10 interactive NCERT Class 10 Physics simulations.'}
          </p>
        </div>
      </div>

      <div class="tab-bar" role="group" aria-label="Chapter filter">
        <button class="tab-btn ${activeFilter === 'all' ? 'active' : ''}" data-ch="all">${escapeHTML(t('allChapters'))} (10)</button>
        ${APP_CONFIG.chapters.map((ch) => `
          <button class="tab-btn ${activeFilter === ch.id ? 'active' : ''}" data-ch="${ch.id}">
            ${escapeHTML(isHi ? `अध्याय ${ch.number}` : `Ch ${ch.number}: ${ch.key.charAt(0).toUpperCase() + ch.key.slice(1)}`)}
          </button>
        `).join('')}
      </div>

      <div class="grid-3">
        ${filtered.map((sim, i) => {
          const rec = simsMap[sim.slug] || { status: 'not_started' };
          const pct = calculateSimPercent(rec);
          const tint = i % 3 === 0 ? 'white' : i % 3 === 1 ? '' : 'mint';

          return `
            <a href="#/class-10/sim/${sim.slug}" class="sticky-note ${tint} interactive" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                  <div style="display:flex;align-items:center;gap:0.5rem;">
                    ${renderPhysicsIcon(sim.icon, 40)}
                    <span class="badge">${escapeHTML(sim.chapterTag)} · #${sim.number}</span>
                  </div>
                  ${renderProgressRing(pct, 46)}
                </div>
                <h3 style="margin:0.25rem 0;">${escapeHTML(pickText(sim.title))}</h3>
                <p style="margin:0 0 0.7rem;color:var(--text-muted);font-size:0.95rem;">${escapeHTML(pickText(sim.subtitle))}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                ${renderStatusBadge(rec.status)}
                <span class="btn btn-primary btn-sm">${escapeHTML(t('openSim'))} →</span>
              </div>
            </a>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.ch;
        render();
      });
    });
  }

  render();
}
