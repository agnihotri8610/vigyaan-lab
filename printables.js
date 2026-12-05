import { APP_CONFIG } from '../config.js';
import { getLang, pickText } from '../i18n.js';
import { calculateOverallPercent } from '../store.js';
import { openModal, closeModal, escapeHTML } from './ui.js';

export function openWorksheetModal(simMeta, content, obsMeta) {
  const lang = getLang();
  const isHi = lang === 'hi';
  const headers = obsMeta?.headers || ['Trial', 'Input 1', 'Input 2', 'Result'];
  const quizThree = (content?.quiz || []).slice(0, 3);
  const home = content?.gharPeKarkeDekho || { title: '', materials: [], steps: [] };

  const html = `
    <div class="printable-sheet">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #2B2420;padding-bottom:0.6rem;margin-bottom:0.9rem;">
        <div>
          <div style="font-size:0.85rem;font-weight:800;">VigyanLab · ${escapeHTML(simMeta.chapterTag)} (${isHi ? 'कक्षा 10' : 'Class 10'})</div>
          <h2 style="margin:0;">${escapeHTML(pickText(simMeta.title))} — ${isHi ? 'प्रयोग कार्यपत्रक' : 'Student Lab Worksheet'}</h2>
        </div>
        <div class="no-print" style="display:flex;gap:0.5rem;">
          <button class="btn btn-primary btn-sm" id="btn-print-now">${isHi ? 'प्रिंट / PDF सेव करें' : 'Print / Save PDF'}</button>
          <button class="btn btn-sm" id="btn-close-print">✕</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:0.75rem;margin-bottom:0.9rem;font-weight:700;">
        <div>${isHi ? 'नाम:' : 'Name:'} _______________________</div>
        <div>${isHi ? 'कक्षा / अनुक्रमांक:' : 'Class / Roll:'} ____________</div>
        <div>${isHi ? 'दिनांक:' : 'Date:'} ____________</div>
      </div>

      ${simMeta.isElectrical ? `
        <div class="safety-banner" style="margin-bottom:0.85rem;font-size:0.9rem;">
          ${isHi ? 'सुरक्षा सूचना: घर के 220V सॉकेट से कभी प्रयोग न करें। केवल 1.5V बैटरी सेल का उपयोग करें।' : 'Safety Warning: Never experiment with 220V wall sockets. Use only 1.5V cells.'}
        </div>
      ` : ''}

      <h3>1. ${isHi ? 'अवलोकन तालिका' : 'Observation Table'}</h3>
      <table class="lab-table" style="margin-bottom:1rem;">
        <thead>
          <tr><th>#</th>${headers.map((h) => `<th>${escapeHTML(h)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${[1, 2, 3, 4, 5, 6].map((n) => `<tr><td>${n}</td>${headers.map(() => '<td style="height:26px;"></td>').join('')}</tr>`).join('')}
        </tbody>
      </table>

      <h3>2. ${isHi ? 'अभ्यास प्रश्न (3 प्रश्न)' : 'Practice Questions'}</h3>
      <ol style="margin:0.35rem 0 0.9rem 1.2rem;">
        ${quizThree.map((q) => `
          <li style="margin-bottom:0.55rem;">
            <strong>${escapeHTML(q.question)}</strong><br/>
            <span style="font-size:0.88rem;color:#63554C;">${isHi ? 'उत्तर:' : 'Answer:'} ___________________________________________________________</span>
          </li>
        `).join('')}
      </ol>

      <h3>3. ${isHi ? 'घरेलू प्रयोग:' : 'Home Experiment:'} ${escapeHTML(home.title)}</h3>
      <p style="margin:0.2rem 0;font-size:0.92rem;"><strong>${isHi ? 'सामग्री:' : 'Materials:'}</strong> ${escapeHTML((home.materials || []).join(', '))}</p>
      <ul style="margin:0.25rem 0 0 1.2rem;font-size:0.9rem;">
        ${(home.steps || []).map((s) => `<li>${escapeHTML(s)}</li>`).join('')}
      </ul>
    </div>
  `;

  openModal(html);
  document.getElementById('btn-print-now')?.addEventListener('click', () => window.print());
  document.getElementById('btn-close-print')?.addEventListener('click', closeModal);
}

export function openProgressCardModal(profile, simsMap) {
  const lang = getLang();
  const isHi = lang === 'hi';
  const totalSims = APP_CONFIG.sims.length;
  const completedCount = APP_CONFIG.sims.filter((s) => simsMap?.[s.slug]?.status === 'completed').length;
  const overallPercent = calculateOverallPercent(simsMap);

  const chapterRows = APP_CONFIG.chapters.map((ch) => {
    const chSims = APP_CONFIG.sims.filter((s) => s.chapterId === ch.id);
    let explored = 0;
    let understood = 0;
    let applied = 0;
    chSims.forEach((s) => {
      const rec = simsMap?.[s.slug];
      if (!rec) return;
      if ((rec.timeSpentSec || 0) >= 60 || (rec.readings && rec.readings.length >= 2)) explored++;
      if (rec.hookGuess !== null || (rec.attemptsCount || 0) > 0) understood++;
      if ((rec.bestScore || 0) >= 60) applied++;
    });

    const lvl = (cnt) => {
      if (cnt === chSims.length) return isHi ? 'प्रवीण (Mastery)' : 'Mastery (3/3)';
      if (cnt > 0) return isHi ? 'विकासशील (Developing)' : 'Developing (2/3)';
      return isHi ? 'प्रारंभिक (Beginning)' : 'Beginning (1/3)';
    };

    return `
      <tr>
        <td><strong>${escapeHTML(isHi ? ch.hi : ch.en)}</strong></td>
        <td>${lvl(explored)}</td>
        <td>${lvl(understood)}</td>
        <td>${lvl(applied)}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <div class="printable-sheet">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #2B2420;padding-bottom:0.6rem;margin-bottom:1rem;">
        <div>
          <div style="font-size:0.85rem;font-weight:800;">NEP 2020 · ${isHi ? '360° समग्र प्रगति पत्रक' : '360° Holistic Progress Card'}</div>
          <h2 style="margin:0;">VigyanLab — ${escapeHTML(profile?.name || '')}</h2>
          <div style="font-size:0.9rem;color:#63554C;">
            ${escapeHTML(profile?.email || '')} · ${isHi ? 'कक्षा 10' : 'Class 10'} ${profile?.school ? '· ' + escapeHTML(profile.school) : ''}
          </div>
        </div>
        <div class="no-print" style="display:flex;gap:0.5rem;">
          <button class="btn btn-primary btn-sm" id="btn-print-card">${isHi ? 'प्रिंट / PDF सेव करें' : 'Print / Save PDF'}</button>
          <button class="btn btn-sm" id="btn-close-card">✕</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.75rem;margin-bottom:1rem;">
        <div class="card" style="padding:0.7rem;text-align:center;">
          <div style="font-size:0.85rem;font-weight:700;">${isHi ? 'समग्र प्रगति (%)' : 'Overall Mastery (%)'}</div>
          <div style="font-size:1.55rem;font-weight:800;">${overallPercent}%</div>
        </div>
        <div class="card" style="padding:0.7rem;text-align:center;">
          <div style="font-size:0.85rem;font-weight:700;">${isHi ? 'पूर्ण प्रयोग' : 'Simulations Completed'}</div>
          <div style="font-size:1.55rem;font-weight:800;">${completedCount} / ${totalSims}</div>
        </div>
      </div>

      <h3>${isHi ? 'अध्याय-वार कौशल मूल्यांकन' : 'Chapter-wise Skill Assessment'}</h3>
      <table class="lab-table" style="margin-bottom:1rem;">
        <thead>
          <tr>
            <th>${isHi ? 'अध्याय' : 'Chapter'}</th>
            <th>${isHi ? 'प्रयोग अन्वेषण (Explore)' : 'Explore'}</th>
            <th>${isHi ? 'अवधारणा समझ (Understand)' : 'Understand'}</th>
            <th>${isHi ? 'अनुप्रयोग (Apply)' : 'Apply'}</th>
          </tr>
        </thead>
        <tbody>${chapterRows}</tbody>
      </table>

      <div style="display:flex;justify-content:space-between;margin-top:1.5rem;font-size:0.9rem;font-weight:700;">
        <div>${isHi ? 'शिक्षक हस्ताक्षर:' : 'Teacher Signature:'} ___________________</div>
        <div>${isHi ? 'अभिभावक हस्ताक्षर:' : 'Parent Signature:'} ___________________</div>
      </div>
    </div>
  `;

  openModal(html);
  document.getElementById('btn-print-card')?.addEventListener('click', () => window.print());
  document.getElementById('btn-close-card')?.addEventListener('click', closeModal);
}
