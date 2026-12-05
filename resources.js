import { APP_CONFIG } from '../config.js';
import { SIM_MODULES } from '../sims/index.js';
import { getLang, t, pickText } from '../i18n.js';
import { loadSimContent } from '../components/simLayout.js';
import { openWorksheetModal } from '../components/printables.js';
import { escapeHTML, setTeacherMode } from '../components/ui.js';
import { playSound } from '../audio.js';

export async function renderTlmSection(container, { showBackHeader = true } = {}) {
  const lang = getLang();
  const isHi = lang === 'hi';

  container.innerHTML = `<div class="card"><p>${isHi ? 'शिक्षण-अधिगम सामग्री (TLM) लोड हो रही है...' : 'Loading Digital TLM lesson plans and worksheets...'}</p></div>`;

  const loaded = await Promise.all(
    APP_CONFIG.sims.map(async (sim) => {
      const content = await loadSimContent(sim.slug, lang);
      return { sim, content };
    })
  );

  container.innerHTML = `
    ${showBackHeader ? `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.25rem;">
        <div>
          <h1 style="margin:0;">${isHi ? 'डिजिटल TLM — पाठ योजना एवं कार्यपत्रक' : 'Digital TLM — Lesson Plans & Printable Worksheets'}</h1>
          <p style="margin:0.2rem 0 0;color:var(--text-muted);">
            ${isHi ? 'सभी 10 प्रयोगों की 35-मिनट पाठ योजना, 1-पेज प्रिंटेबल कार्यपत्रक और कम लागत वाले प्रयोग।' : '35-minute classroom lesson plans, 1-page printable PDF worksheets, and low-cost activities for all 10 simulations.'}
          </p>
        </div>
        <a href="#/evaluator" class="btn btn-primary btn-sm">← ${escapeHTML(t('navEvaluatorView'))}</a>
      </div>
    ` : ''}

    <div class="grid-2">
      ${loaded.map(({ sim, content }) => {
        const lp = content.lessonPlan;
        const home = content.gharPeKarkeDekho;
        return `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.5rem;">
              <span class="badge badge-progress">${escapeHTML(sim.chapterTag)} · #${sim.number}</span>
              <div style="display:flex;gap:0.4rem;">
                <button class="btn btn-sm launch-teacher-sim" data-slug="${sim.slug}">${escapeHTML(t('teacherMode'))} →</button>
                <button class="btn btn-primary btn-sm print-ws-btn" data-slug="${sim.slug}">${isHi ? 'कार्यपत्रक PDF' : 'Worksheet PDF'}</button>
              </div>
            </div>
            <h3>${escapeHTML(pickText(sim.title))}</h3>
            <p style="font-size:0.9rem;color:var(--text-muted);margin:0 0 0.65rem;">${escapeHTML(pickText(sim.subtitle))}</p>

            <div class="sticky-note" style="padding:0.75rem;margin-bottom:0.75rem;">
              <strong>${escapeHTML(t('lessonPlanTitle'))}:</strong>
              <ul style="margin:0.3rem 0 0 1.15rem;font-size:0.88rem;">
                <li><strong>0–5 min:</strong> ${escapeHTML(lp.hook5min)}</li>
                <li><strong>5–20 min:</strong> ${escapeHTML(lp.sim15min)}</li>
                <li><strong>20–30 min:</strong> ${escapeHTML(lp.discuss10min)}</li>
                <li><strong>30–35 min:</strong> ${escapeHTML(lp.quiz5min)}</li>
              </ul>
            </div>

            <div style="font-size:0.9rem;">
              <strong>${escapeHTML(t('homeActivityTitle'))}:</strong> ${escapeHTML(home.title)}
              <div style="color:var(--text-muted);font-size:0.85rem;margin-top:0.2rem;">
                <strong>${isHi ? 'सामग्री:' : 'Materials:'}</strong> ${escapeHTML((home.materials || []).join(', '))}
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('.print-ws-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      const slug = btn.dataset.slug;
      const item = loaded.find((x) => x.sim.slug === slug);
      const mod = SIM_MODULES[slug];
      if (item && mod) {
        openWorksheetModal(item.sim, item.content, mod.getObservationMeta(lang));
      }
    });
  });

  container.querySelectorAll('.launch-teacher-sim').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      setTeacherMode(true);
      window.location.hash = `#/class-10/sim/${btn.dataset.slug}`;
    });
  });
}

export async function renderResourcesPage(container) {
  await renderTlmSection(container, { showBackHeader: true });
}
