import { APP_CONFIG } from '../config.js';
import { getLang, t, pickText } from '../i18n.js';
import { Store } from '../store.js';
import { escapeHTML, showToast } from '../components/ui.js';
import { renderTlmSection } from './resources.js';
import { playSound } from '../audio.js';

function formatTime(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

export function renderTeacherPage(container) {
  const lang = getLang();
  const isHi = lang === 'hi';
  let pinError = '';
  let rosterError = '';
  let activeSubTab = 'audit'; // 'audit' | 'tlm'

  function renderPinGate() {
    container.innerHTML = `
      <div style="max-width:460px;margin:2rem auto;">
        <div class="card">
          <h2>${escapeHTML(t('evaluatorPinTitle'))}</h2>
          <p style="color:var(--text-muted);">${escapeHTML(t('evaluatorPinPrompt'))}</p>
          ${pinError ? `<div class="safety-banner" style="margin-bottom:0.85rem;">${escapeHTML(pinError)}</div>` : ''}
          <form id="eval-pin-form">
            <div class="control-group">
              <label for="eval-pin-input" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('pinLabel'))} *</label>
              <input id="eval-pin-input" class="lab-input" type="password" inputmode="numeric" maxlength="4" required placeholder="••••"
                style="font-size:1.3rem;letter-spacing:0.35rem;text-align:center;" />
            </div>
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
              ${escapeHTML(t('unlockEvaluatorBtn'))} →
            </button>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#eval-pin-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = container.querySelector('#eval-pin-input')?.value || '';
      if (!Store.verifyEvaluatorPin(val)) {
        playSound('oops');
        pinError = isHi ? 'गलत मूल्यांकनकर्ता पिन। कृपया पुनः प्रयास करें।' : 'Incorrect Evaluator PIN.';
        renderPinGate();
        return;
      }
      playSound('ding');
      pinError = '';
      renderDashboard();
    });
  }

  function renderDashboard() {
    const rows = Store.getAuditRows();
    const assignments = Store.getAssignments();

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
        <div>
          <span class="badge badge-progress">${escapeHTML(APP_CONFIG.classCode)}</span>
          <h1 style="margin:0.25rem 0 0;">${escapeHTML(t('teacherDashTitle'))}</h1>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="btn-export-csv">${escapeHTML(t('exportCsvBtn'))}</button>
          <button class="btn btn-sm btn-secondary" id="btn-lock-eval">${isHi ? 'मूल्यांकनकर्ता लॉक करें' : 'Lock Evaluator'}</button>
        </div>
      </div>

      <!-- Evaluator Section Tabs: Audit & Roster | Digital TLM -->
      <div class="tab-bar" role="tablist">
        <button class="tab-btn ${activeSubTab === 'audit' ? 'active' : ''}" id="eval-tab-audit" role="tab">
          ${isHi ? 'ऑडिट तालिका एवं रोस्टर' : 'Student Audit & Roster'}
        </button>
        <button class="tab-btn ${activeSubTab === 'tlm' ? 'active' : ''}" id="eval-tab-tlm" role="tab">
          ${isHi ? 'डिजिटल TLM (पाठ योजना एवं कार्यपत्रक)' : 'Digital TLM (Lesson Plans & Worksheets)'}
        </button>
      </div>

      <div id="eval-subtab-body"></div>
    `;

    container.querySelector('#eval-tab-audit')?.addEventListener('click', () => {
      playSound('click');
      activeSubTab = 'audit';
      renderDashboard();
    });

    container.querySelector('#eval-tab-tlm')?.addEventListener('click', () => {
      playSound('click');
      activeSubTab = 'tlm';
      renderDashboard();
    });

    container.querySelector('#btn-lock-eval')?.addEventListener('click', () => {
      Store.lockEvaluator();
      window.location.hash = '#/';
    });

    container.querySelector('#btn-export-csv')?.addEventListener('click', () => {
      const header = ['Roll No', 'Student Name', 'Masked Mobile', 'Device Status', 'Completed Sims', 'Overall Mastery %', 'Active Time Spent', 'Quiz Score %'];
      const csvRows = rows.map((r) => [
        `"${r.rollNo}"`,
        `"${r.name.replace(/"/g, '""')}"`,
        `"${r.maskedMobile}"`,
        `"${r.deviceStatus === 'multi_device' ? 'Multi-Device Alert' : r.deviceStatus === 'single' ? 'Verified Single Device' : 'Not Bound'}"`,
        `"${r.completedCount}/10"`,
        `${r.overallPercent}%`,
        `"${formatTime(r.totalTimeSec)}"`,
        `${r.avgQuizScore}%`
      ]);
      const csv = [header.join(','), ...csvRows.map((x) => x.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vigyanlab-audit-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      playSound('ding');
      showToast(isHi ? 'CSV रिपोर्ट डाउनलोड हो गई।' : 'CSV Report exported.');
    });

    const subBody = container.querySelector('#eval-subtab-body');
    if (activeSubTab === 'tlm') {
      renderTlmSection(subBody, { showBackHeader: false });
      return;
    }

    subBody.innerHTML = `
      <!-- Main Evaluator Audit Table -->
      <div class="card" style="margin-bottom:1.4rem;">
        <h3 style="margin-bottom:0.75rem;">${isHi ? 'विद्यार्थी ऑडिट तालिका' : 'Student Audit Table'} (${rows.length})</h3>
        <div class="lab-table-wrap">
          <table class="lab-table">
            <thead>
              <tr>
                <th>${isHi ? 'अनुक्रमांक' : 'Roll No'}</th>
                <th>${isHi ? 'विद्यार्थी का नाम' : 'Student Name'}</th>
                <th>${isHi ? 'मास्क्ड मोबाइल' : 'Masked Mobile'}</th>
                <th>${isHi ? 'डिवाइस स्थिति' : 'Device Status'}</th>
                <th>${isHi ? 'पूर्ण प्रयोग (X/10)' : 'Completed Sims (X/10)'}</th>
                <th>${isHi ? 'सक्रिय समय' : 'Active Time Spent'}</th>
                <th>${isHi ? 'क्विज़ स्कोर' : 'Quiz Score'}</th>
                <th>${isHi ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => {
                let statusBadge = `<span class="badge badge-new">${isHi ? 'लॉगिन शेष' : 'Not Bound Yet'}</span>`;
                if (r.deviceStatus === 'single') {
                  statusBadge = `<span class="badge badge-done">${escapeHTML(t('deviceSingle'))}</span>`;
                } else if (r.deviceStatus === 'multi_device') {
                  statusBadge = `<span class="badge badge-warn">${escapeHTML(t('deviceMulti'))}</span>`;
                }
                return `
                  <tr>
                    <td><strong>${escapeHTML(r.rollNo)}</strong></td>
                    <td><strong>${escapeHTML(r.name)}</strong></td>
                    <td><code>${escapeHTML(r.maskedMobile)}</code></td>
                    <td>${statusBadge}</td>
                    <td><strong>${r.completedCount}/10</strong> (${r.overallPercent}%)</td>
                    <td>${escapeHTML(formatTime(r.totalTimeSec))}</td>
                    <td><strong>${r.avgQuizScore}%</strong></td>
                    <td style="white-space:nowrap;">
                      ${r.deviceStatus !== 'not_bound' ? `<button class="btn btn-sm btn-reset-dev" data-roll="${escapeHTML(r.rollNo)}" title="Reset device binding">${isHi ? 'डिवाइस रीसेट' : 'Reset Device'}</button>` : ''}
                      <button class="btn btn-sm btn-secondary btn-del-roster" data-roll="${escapeHTML(r.rollNo)}" title="Remove from roster">✕</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Editable Student Roster + Assign Simulation -->
      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:0.65rem;">${escapeHTML(t('rosterTitle'))}</h3>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-top:0;">
            ${isHi ? 'केवल इस श्वेतसूची में शामिल +91 नंबर ही कक्षा कोड से लॉगिन कर सकते हैं।' : 'Only +91 mobile numbers in this whitelist can register/login (dummy numbers are blocked automatically).'}
          </p>
          ${rosterError ? `<div class="safety-banner" style="margin-bottom:0.75rem;">${escapeHTML(rosterError)}</div>` : ''}
          <form id="form-add-roster">
            <div class="grid-2">
              <div class="control-group">
                <label for="add-roll" style="font-weight:700;display:block;margin-bottom:0.25rem;">${escapeHTML(t('rollNoLabel'))} *</label>
                <input id="add-roll" class="lab-input" type="text" required placeholder="1006" />
              </div>
              <div class="control-group">
                <label for="add-mobile" style="font-weight:700;display:block;margin-bottom:0.25rem;">+91 Mobile *</label>
                <input id="add-mobile" class="lab-input" type="tel" inputmode="numeric" maxlength="14" required placeholder="9812345678" />
              </div>
            </div>
            <div class="control-group">
              <label for="add-name" style="font-weight:700;display:block;margin-bottom:0.25rem;">${escapeHTML(t('studentNameLabel'))} *</label>
              <input id="add-name" class="lab-input" type="text" required placeholder="Full Name" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">+ ${escapeHTML(t('addStudentBtn'))}</button>
          </form>
        </div>

        <div class="card">
          <h3 style="margin-bottom:0.65rem;">${isHi ? 'प्रयोग कार्य सौंपें' : 'Assign Simulation'}</h3>
          <form id="form-assign-sim" style="display:grid;grid-template-columns:1fr auto auto;gap:0.5rem;margin-bottom:0.85rem;">
            <select id="assign-slug" class="lab-select">
              ${APP_CONFIG.sims.map((s) => `<option value="${s.slug}">${escapeHTML(pickText(s.title))}</option>`).join('')}
            </select>
            <input id="assign-due" class="lab-input" type="date" required />
            <button type="submit" class="btn btn-success btn-sm">${isHi ? 'सौंपें' : 'Assign'}</button>
          </form>
          ${assignments.length > 0 ? `
            <div style="font-size:0.9rem;">
              <strong>${isHi ? 'सौंपे गए कार्य:' : 'Active Assignments:'}</strong>
              <ul style="margin:0.4rem 0 0 1.2rem;">
                ${assignments.map((a) => `<li>${escapeHTML(a.sim_slug)} — Due ${escapeHTML(a.due_date)}</li>`).join('')}
              </ul>
            </div>
          ` : `<p style="color:var(--text-muted);font-size:0.9rem;">${isHi ? 'कोई कार्य नहीं सौंपा गया।' : 'No active assignments yet.'}</p>`}
        </div>
      </div>
    `;

    subBody.querySelector('#form-add-roster')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.addRosterStudent({
        rollNo: subBody.querySelector('#add-roll')?.value,
        name: subBody.querySelector('#add-name')?.value,
        mobile: subBody.querySelector('#add-mobile')?.value
      });
      if (!res.ok) {
        playSound('oops');
        rosterError = res.error;
        renderDashboard();
        return;
      }
      playSound('ding');
      rosterError = '';
      showToast(isHi ? 'विद्यार्थी रोस्टर में जोड़ा गया।' : 'Student added to whitelist roster.');
      renderDashboard();
    });

    subBody.querySelectorAll('.btn-reset-dev').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.resetStudentDevice(btn.dataset.roll);
        playSound('click');
        showToast(isHi ? 'डिवाइस बाइंडिंग रीसेट हो गई।' : 'Device binding reset.');
        renderDashboard();
      });
    });

    subBody.querySelectorAll('.btn-del-roster').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.removeRosterStudent(btn.dataset.roll);
        playSound('click');
        showToast(isHi ? 'विद्यार्थी रोस्टर से हटाया गया।' : 'Removed from roster.');
        renderDashboard();
      });
    });

    subBody.querySelector('#form-assign-sim')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const slug = subBody.querySelector('#assign-slug')?.value;
      const due = subBody.querySelector('#assign-due')?.value;
      Store.addAssignment(slug, due);
      playSound('ding');
      showToast(isHi ? 'कार्य सौंपा गया।' : 'Simulation assigned.');
      renderDashboard();
    });
  }

  if (Store.isEvaluatorUnlocked()) {
    renderDashboard();
  } else {
    renderPinGate();
  }
}
