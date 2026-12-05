import { APP_CONFIG } from '../config.js';
import { getLang, t, pickText } from '../i18n.js';
import { Store, calculateOverallPercent, calculateSimPercent } from '../store.js';
import { renderPhysicsIcon } from '../mascot.js';
import { escapeHTML, renderProgressRing, renderStatusBadge, showToast, openModal, closeModal } from '../components/ui.js';
import { openProgressCardModal } from '../components/printables.js';
import { playSound } from '../audio.js';

export function renderStudentDashboard(container) {
  const lang = getLang();
  const isHi = lang === 'hi';
  const student = Store.getActiveStudent();
  if (!student) {
    window.location.hash = '#/';
    return;
  }

  const simsMap = student.sims || {};
  const assignments = Store.getAssignments();
  const totalSims = APP_CONFIG.sims.length;
  const completedCount = APP_CONFIG.sims.filter((s) => simsMap[s.slug]?.status === 'completed').length;
  const overallPercent = calculateOverallPercent(simsMap);

  const chapterStats = APP_CONFIG.chapters.map((ch) => {
    const chSims = APP_CONFIG.sims.filter((s) => s.chapterId === ch.id);
    const avgPct = Math.round(chSims.reduce((sum, s) => sum + calculateSimPercent(simsMap[s.slug]), 0) / chSims.length);
    const doneCount = chSims.filter((s) => simsMap[s.slug]?.status === 'completed').length;
    return { ch, avgPct, doneCount, total: chSims.length };
  });

  const deviceBadge = student.deviceStatus === 'multi_device'
    ? `<span class="badge badge-warn">${escapeHTML(t('deviceMulti'))}</span>`
    : `<span class="badge badge-done">${escapeHTML(t('deviceSingle'))}</span>`;

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.25rem;">
      <div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.25rem;">
          <span class="badge badge-progress">${escapeHTML(t('rollNoLabel'))}: ${escapeHTML(student.rollNo)}</span>
          ${deviceBadge}
        </div>
        <h1 style="margin:0;">${escapeHTML(student.name)} — ${escapeHTML(t('navMyProgress'))}</h1>
        <p style="margin:0.15rem 0 0;color:var(--text-muted);">${escapeHTML(student.maskedMobile)} · ${escapeHTML(APP_CONFIG.classCode)}</p>
      </div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" id="btn-print-progress">${escapeHTML(t('printCardBtn'))}</button>
        <button class="btn btn-sm btn-secondary" id="btn-delete-data">${escapeHTML(t('deleteMyData'))}</button>
      </div>
    </div>

    <div class="grid-3" style="margin-bottom:1.4rem;">
      <div class="card" style="display:flex;align-items:center;gap:1rem;">
        ${renderProgressRing(overallPercent, 84)}
        <div>
          <div style="font-size:0.88rem;color:var(--text-muted);font-weight:700;">${escapeHTML(t('overallProgressLabel'))}</div>
          <h2 style="margin:0;font-size:1.75rem;">${overallPercent}%</h2>
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;justify-content:center;">
        <div style="font-size:0.88rem;color:var(--text-muted);font-weight:700;">${escapeHTML(t('simsCompletedLabel'))}</div>
        <h2 style="margin:0.15rem 0;font-size:1.75rem;">${completedCount} / ${totalSims}</h2>
      </div>

      <div class="sticky-note white" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <h4 style="margin-bottom:0.35rem;">${escapeHTML(t('navClass10'))}</h4>
          <p style="margin:0 0 0.65rem;font-size:0.9rem;color:var(--text-muted);">
            ${isHi ? 'सभी 10 भौतिक विज्ञान प्रयोग एवं प्रश्नोत्तरी' : 'Explore all 10 interactive Class 10 simulations'}
          </p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <a href="#/class-10" class="btn btn-primary btn-sm">${escapeHTML(t('navClass10'))} →</a>
          <a href="#/class-11-12" class="btn btn-sm">${escapeHTML(t('navClass1112Wip'))}</a>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:1.5rem;">
      <div class="card">
        <h3 style="margin-bottom:0.85rem;">${escapeHTML(t('chapterProgressLabel'))}</h3>
        ${chapterStats.map((st) => `
          <div style="margin-bottom:0.8rem;">
            <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:0.25rem;">
              <span>${escapeHTML(isHi ? st.ch.hi : st.ch.en)}</span>
              <span>${st.avgPct}% (${st.doneCount}/${st.total})</span>
            </div>
            <div class="skill-bar-track">
              <div class="skill-bar-fill" style="width:${st.avgPct}%;"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h3 style="margin-bottom:0.75rem;">${escapeHTML(t('assignedWorkTitle'))}</h3>
        ${assignments.length === 0
          ? `<p style="color:var(--text-muted);">${isHi ? 'अभी कोई असाइनमेंट नहीं सौंपा गया है।' : 'No pending assignments from evaluator.'}</p>`
          : `<ul style="margin:0;padding-left:1.2rem;">
              ${assignments.map((a) => {
                const sim = APP_CONFIG.sims.find((s) => s.slug === a.sim_slug);
                return `<li style="margin-bottom:0.45rem;">
                  <a href="#/class-10/sim/${a.sim_slug}" style="font-weight:700;text-decoration:underline;">${escapeHTML(sim ? pickText(sim.title) : a.sim_slug)}</a>
                  — <span class="badge">${isHi ? 'अंतिम तिथि:' : 'Due:'} ${escapeHTML(a.due_date)}</span>
                </li>`;
              }).join('')}
            </ul>`
        }
      </div>
    </div>

    <div class="card">
      <h3 style="margin-bottom:0.75rem;">${isHi ? 'कक्षा 10 — प्रयोग-वार प्रगति' : 'Class 10 — Simulation Progress'}</h3>
      <div class="lab-table-wrap">
        <table class="lab-table">
          <thead>
            <tr>
              <th>#</th>
              <th>${isHi ? 'प्रयोग' : 'Simulation'}</th>
              <th>${isHi ? 'स्थिति' : 'Status'}</th>
              <th>${isHi ? 'प्रगति (%)' : 'Progress (%)'}</th>
              <th>${isHi ? 'सर्वोच्च क्विज़ स्कोर' : 'Best Quiz Score'}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${APP_CONFIG.sims.map((sim) => {
              const rec = simsMap[sim.slug] || { status: 'not_started', bestScore: 0 };
              const pct = calculateSimPercent(rec);
              return `
                <tr>
                  <td>${sim.number}</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                      ${renderPhysicsIcon(sim.icon, 28)}
                      <strong>${escapeHTML(pickText(sim.title))}</strong>
                    </div>
                  </td>
                  <td>${renderStatusBadge(rec.status)}</td>
                  <td><strong>${pct}%</strong></td>
                  <td>${rec.bestScore || 0}%</td>
                  <td><a href="#/class-10/sim/${sim.slug}" class="btn btn-primary btn-sm">${escapeHTML(t('openSim'))}</a></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('#btn-print-progress')?.addEventListener('click', () => {
    playSound('click');
    openProgressCardModal({ name: student.name, email: `${student.rollNo} · ${student.maskedMobile}` }, simsMap);
  });

  container.querySelector('#btn-delete-data')?.addEventListener('click', () => {
    openModal(`
      <h3>${escapeHTML(t('deleteMyData'))}</h3>
      <p>${isHi ? 'क्या आप वाकई अपनी सभी प्रयोग प्रगति हटाना चाहते हैं?' : 'Are you sure you want to clear your simulation progress?'}</p>
      <div style="display:flex;gap:0.6rem;justify-content:flex-end;">
        <button class="btn btn-sm" id="del-cancel">${isHi ? 'रद्द करें' : 'Cancel'}</button>
        <button class="btn btn-sm btn-secondary" id="del-confirm">${isHi ? 'हाँ, हटाएं' : 'Delete Progress'}</button>
      </div>
    `);
    document.getElementById('del-cancel')?.addEventListener('click', closeModal);
    document.getElementById('del-confirm')?.addEventListener('click', () => {
      Store.deleteActiveStudentProgress();
      closeModal();
      showToast(isHi ? 'प्रगति हटाई गई।' : 'Progress cleared.');
      renderStudentDashboard(container);
    });
  });
}
