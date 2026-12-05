import { APP_CONFIG } from '../config.js';
import { SIM_MODULES } from '../sims/index.js';
import { getLang, setLang, t, pickText } from '../i18n.js';
import { Store } from '../store.js';
import { playSound, isMuted, toggleMute } from '../audio.js';
import { renderLabGuideSVG } from '../mascot.js';
import {
  escapeHTML,
  renderStatusBadge,
  showToast,
  openModal,
  closeModal,
  drawObservationChart,
  setTeacherMode
} from './ui.js';
import { openWorksheetModal } from './printables.js';

const contentCache = new Map();

export async function loadSimContent(slug, lang) {
  const key = `${lang}:${slug}`;
  if (contentCache.has(key)) return contentCache.get(key);
  const res = await fetch(`./content/${lang}/sims/${slug}.json`);
  if (!res.ok) throw new Error(`Failed to load content for ${slug}`);
  const data = await res.json();
  contentCache.set(key, data);
  return data;
}

export async function renderSimPage(container, slug, onLangChange) {
  const simMeta = APP_CONFIG.sims.find((s) => s.slug === slug);
  const simMod = SIM_MODULES[slug];

  if (!simMeta || !simMod) {
    container.innerHTML = `<div class="card"><h2>Simulation not found</h2><a class="btn btn-primary" href="#/class-10">Back to Class 10 Labs</a></div>`;
    return () => {};
  }

  const lang = getLang();
  const isHi = lang === 'hi';
  let content;
  try {
    content = await loadSimContent(slug, lang);
  } catch (err) {
    container.innerHTML = `<div class="card"><h2>Unable to load simulation content</h2><p>${escapeHTML(err.message)}</p></div>`;
    return () => {};
  }

  let params = { ...simMod.defaultParams };
  let state = simMod.computeState(params);
  let activeTab = 'explore'; // 'explore' | 'understand' | 'quiz' | 'worksheet'
  let hintIdx = 0;
  let hookDismissed = false;
  let teacherModeOn = document.body.classList.contains('teacher-mode');
  let rafId = null;
  let animT = 0;
  let isDragging = false;

  // Quiz state
  let quizIndex = 0;
  let quizSelected = null;
  let quizChecked = false;
  let quizWrongIds = [];
  let quizFinished = false;

  // Time spent ticker (syncs every 10 seconds to Supabase)
  const timerId = setInterval(async () => {
    await Store.addTimeSpent(slug, 10);
    const statusBadgeEl = container.querySelector('#sim-status-badge');
    if (statusBadgeEl) {
      statusBadgeEl.innerHTML = renderStatusBadge(Store.getSimProgress(slug).status);
    }
  }, 10000);

  function refreshProgressSnapshot() {
    return Store.getSimProgress(slug);
  }

  function renderAll() {
    const progress = refreshProgressSnapshot();
    const obsMeta = simMod.getObservationMeta(lang);
    const showHook = progress.hookGuess === null && !hookDismissed;

    container.innerHTML = `
      <div class="sim-page" id="sim-root">
        <div class="sim-topbar no-print">
          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
            <a href="#/class-10" class="btn btn-sm">← ${isHi ? 'प्रयोगशाला' : 'Labs'}</a>
            <span class="badge badge-progress">${escapeHTML(simMeta.chapterTag)}</span>
            <h1 style="font-size:1.35rem;margin:0;">${escapeHTML(pickText(simMeta.title))}</h1>
            <span id="sim-status-badge">${renderStatusBadge(progress.status)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            <button class="btn btn-sm" id="btn-sim-lang">${escapeHTML(t('langSwitch'))}</button>
            <button class="btn btn-sm ${teacherModeOn ? 'btn-secondary' : ''}" id="btn-teacher-mode">
              ${escapeHTML(t('teacherMode'))}${teacherModeOn ? ': ON (Off)' : ''}
            </button>
            <button class="btn btn-sm" id="btn-sound-toggle" title="Toggle Sound">${isMuted() ? '🔇' : '🔊'}</button>
            <button class="btn btn-sm" id="btn-fullscreen">${escapeHTML(t('fullscreen'))}</button>
            <button class="btn btn-sm" id="btn-reset-sim">${escapeHTML(t('resetSim'))}</button>
            <button class="btn btn-sm btn-secondary" id="btn-report-bug">${escapeHTML(t('reportBug'))}</button>
          </div>
        </div>

        ${simMeta.isElectrical ? `
          <div class="safety-banner no-print" style="margin-bottom:0.9rem;">
            ${escapeHTML(t('electricalSafety'))}
          </div>
        ` : ''}

        ${showHook ? renderHookCard(content.hook) : ''}

        <div class="sim-workspace" id="sim-workspace-area">
          <div class="sim-canvas-wrap">
            <canvas id="sim-canvas" class="sim-canvas" width="800" height="500" aria-label="${escapeHTML(pickText(simMeta.title))}"></canvas>
            <div class="sim-canvas-hint no-print" id="canvas-hint-strip">
              ${escapeHTML(content.challenge)}
            </div>
          </div>

          <aside class="sim-controls-panel no-print" aria-label="Simulation Controls">
            <h3 style="margin-bottom:0.75rem;">${isHi ? 'नियंत्रण पैनल' : 'Parameters & Controls'}</h3>
            <div id="controls-list">
              ${renderControlsHTML(simMod.getControls(lang), params)}
            </div>
            <div class="readout-grid" id="readouts-grid">
              ${renderReadoutsHTML(simMod.getReadouts(state, lang))}
            </div>
          </aside>
        </div>

        <div class="tab-bar no-print" role="tablist">
          <button class="tab-btn ${activeTab === 'explore' ? 'active' : ''}" data-tab="explore" role="tab">${escapeHTML(t('tabExplore'))}</button>
          <button class="tab-btn ${activeTab === 'understand' ? 'active' : ''}" data-tab="understand" role="tab">${escapeHTML(t('tabUnderstand'))}</button>
          <button class="tab-btn ${activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz" role="tab">${escapeHTML(t('tabQuiz'))}</button>
          <button class="tab-btn ${activeTab === 'worksheet' ? 'active' : ''}" data-tab="worksheet" role="tab">${escapeHTML(t('tabWorksheet'))}</button>
        </div>

        <section id="sim-tab-body"></section>
      </div>
    `;

    bindHeaderActions();
    bindHookActions();
    bindControlListeners();
    bindCanvasInteractions();
    bindTabListeners();
    renderTabBody(obsMeta);
  }

  function renderHookCard(hook) {
    return `
      <div class="sticky-note peach no-print" style="margin-bottom:1rem;">
        <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;">
          <div>${renderLabGuideSVG({ mood: 'thinking', size: 68 })}</div>
          <div style="flex:1;min-width:240px;">
            <span class="badge badge-warn">${escapeHTML(t('hookTitle'))}</span>
            <h3 style="margin-top:0.4rem;">${escapeHTML(hook.question)}</h3>
            <div style="display:flex;flex-direction:column;gap:0.45rem;margin:0.6rem 0;">
              ${hook.options.map((opt, idx) => `
                <button class="quiz-option hook-opt-btn" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${escapeHTML(opt)}</button>
              `).join('')}
            </div>
            <button class="btn btn-sm btn-ghost" id="btn-skip-hook">${escapeHTML(t('hookSkip'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderControlsHTML(controls, currParams) {
    return controls.map((c) => {
      const val = currParams[c.key];
      if (c.type === 'range') {
        return `
          <div class="control-group">
            <div class="control-label-row">
              <label for="ctrl-${c.key}">${escapeHTML(c.label)}</label>
              <span class="control-val" id="val-${c.key}">${val} ${escapeHTML(c.unit || '')}</span>
            </div>
            <input id="ctrl-${c.key}" class="lab-slider" type="range"
              data-key="${c.key}" data-unit="${escapeHTML(c.unit || '')}"
              min="${c.min}" max="${c.max}" step="${c.step}" value="${val}" />
          </div>
        `;
      }
      if (c.type === 'select') {
        return `
          <div class="control-group">
            <label for="ctrl-${c.key}" style="display:block;font-weight:700;margin-bottom:0.3rem;">${escapeHTML(c.label)}</label>
            <select id="ctrl-${c.key}" class="lab-select" data-key="${c.key}">
              ${c.options.map((o) => `<option value="${o.value}" ${String(val) === String(o.value) ? 'selected' : ''}>${escapeHTML(o.label)}</option>`).join('')}
            </select>
          </div>
        `;
      }
      if (c.type === 'toggle') {
        return `
          <div class="control-group" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <label for="ctrl-${c.key}" style="font-weight:700;cursor:pointer;">${escapeHTML(c.label)}</label>
            <input id="ctrl-${c.key}" type="checkbox" data-key="${c.key}" ${val ? 'checked' : ''} style="width:22px;height:22px;accent-color:#3E9B4F;cursor:pointer;" />
          </div>
        `;
      }
      return '';
    }).join('');
  }

  function renderReadoutsHTML(readouts) {
    return readouts.map((r) => `
      <div class="readout-box">
        <div class="label">${escapeHTML(r.label)}</div>
        <div class="val">${escapeHTML(r.val)}</div>
      </div>
    `).join('');
  }

  function updateControlsUIOnly() {
    const readoutsEl = container.querySelector('#readouts-grid');
    if (readoutsEl) {
      readoutsEl.innerHTML = renderReadoutsHTML(simMod.getReadouts(state, lang));
    }
    for (const c of simMod.getControls(lang)) {
      const valEl = container.querySelector(`#val-${c.key}`);
      if (valEl) valEl.textContent = `${params[c.key]} ${c.unit || ''}`;
      const inputEl = container.querySelector(`#ctrl-${c.key}`);
      if (inputEl && inputEl.type === 'range') inputEl.value = params[c.key];
      if (inputEl && inputEl.type === 'checkbox') inputEl.checked = Boolean(params[c.key]);
      if (inputEl && inputEl.tagName === 'SELECT') inputEl.value = String(params[c.key]);
    }
  }

  function bindHeaderActions() {
    container.querySelector('#btn-sim-lang')?.addEventListener('click', () => {
      playSound('click');
      setLang(isHi ? 'en' : 'hi');
      if (onLangChange) onLangChange();
    });

    container.querySelector('#btn-teacher-mode')?.addEventListener('click', () => {
      playSound('click');
      teacherModeOn = !teacherModeOn;
      setTeacherMode(teacherModeOn);
      renderAll();
    });

    container.querySelector('#btn-sound-toggle')?.addEventListener('click', () => {
      toggleMute();
      playSound('click');
      renderAll();
    });

    container.querySelector('#btn-fullscreen')?.addEventListener('click', () => {
      playSound('click');
      const el = container.querySelector('#sim-workspace-area');
      if (!document.fullscreenElement && el?.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });

    container.querySelector('#btn-reset-sim')?.addEventListener('click', () => {
      playSound('click');
      params = { ...simMod.defaultParams };
      state = simMod.computeState(params);
      updateControlsUIOnly();
    });

    container.querySelector('#btn-report-bug')?.addEventListener('click', () => {
      playSound('click');
      openModal(`
        <h3>${escapeHTML(t('reportBug'))}</h3>
        <p style="font-size:0.95rem;">${isHi ? 'यदि किसी सूत्र, उत्तर या अनुवाद में कोई त्रुटि दिखे तो कृपया सूचित करें:' : 'Describe any physics calculation issue or translation error:'}</p>
        <textarea id="fb-text" class="lab-input" rows="4" placeholder="${isHi ? 'यहाँ विवरण लिखें...' : 'Describe the issue...'}"></textarea>
        <div style="display:flex;gap:0.6rem;margin-top:0.8rem;justify-content:flex-end;">
          <button class="btn btn-sm" id="fb-cancel">${isHi ? 'रद्द करें' : 'Cancel'}</button>
          <button class="btn btn-sm btn-primary" id="fb-send">${isHi ? 'रिपोर्ट भेजें' : 'Submit Report'}</button>
        </div>
      `);
      document.getElementById('fb-cancel')?.addEventListener('click', closeModal);
      document.getElementById('fb-send')?.addEventListener('click', async () => {
        const msg = document.getElementById('fb-text')?.value.trim();
        if (msg) {
          await Store.submitFeedback({ slug, message: msg });
          showToast(isHi ? 'धन्यवाद। आपकी रिपोर्ट दर्ज कर ली गई है।' : 'Thank you. Your report has been submitted.');
        }
        closeModal();
      });
    });
  }

  function bindHookActions() {
    container.querySelectorAll('.hook-opt-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.idx);
        const isCorrect = idx === content.hook.correctIndex;
        playSound(isCorrect ? 'ding' : 'click');
        await Store.recordHookGuess(slug, idx, isCorrect);
        showToast(isCorrect ? t('guessWasRight') : (isHi ? 'उत्तर दर्ज हो गया। अब प्रयोग करके स्वयं जांचें।' : 'Prediction recorded. Now test it in the simulation.'));
        renderAll();
      });
    });
    container.querySelector('#btn-skip-hook')?.addEventListener('click', () => {
      hookDismissed = true;
      renderAll();
    });
  }

  function bindControlListeners() {
    container.querySelectorAll('[data-key]').forEach((el) => {
      const eventName = el.type === 'range' ? 'input' : 'change';
      el.addEventListener(eventName, () => {
        const key = el.dataset.key;
        let val;
        if (el.type === 'checkbox') val = el.checked;
        else if (el.type === 'range') val = Number(el.value);
        else {
          const num = Number(el.value);
          val = Number.isNaN(num) || el.value === '' ? el.value : num;
        }
        params = { ...params, [key]: val };
        state = simMod.computeState(params);
        updateControlsUIOnly();
      });
    });
  }

  function bindCanvasInteractions() {
    const canvas = container.querySelector('#sim-canvas');
    if (!canvas) return;

    const handleDrag = (e) => {
      if (!simMod.onPointerDrag) return;
      const rect = canvas.getBoundingClientRect();
      const updated = simMod.onPointerDrag(canvas, e.clientX - rect.left, e.clientY - rect.top, params);
      if (updated) {
        params = updated;
        state = simMod.computeState(params);
        updateControlsUIOnly();
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      if (simMod.onCanvasClick) {
        const rect = canvas.getBoundingClientRect();
        const updated = simMod.onCanvasClick(canvas, e.clientX - rect.left, e.clientY - rect.top, params);
        if (updated) {
          playSound('click');
          params = updated;
          state = simMod.computeState(params);
          updateControlsUIOnly();
        }
      }
      handleDrag(e);
    });
    window.addEventListener('pointermove', (e) => {
      if (isDragging) handleDrag(e);
    });
    window.addEventListener('pointerup', () => {
      isDragging = false;
    });

    if (rafId) cancelAnimationFrame(rafId);
    let lastTs = 0;
    const loop = (ts) => {
      if (!document.body.contains(canvas)) return;
      if (ts - lastTs >= 16) {
        animT += 1;
        lastTs = ts;
        simMod.draw(canvas, params, state, { t: animT }, lang);
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  function bindTabListeners() {
    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        activeTab = btn.dataset.tab;
        container.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTabBody(simMod.getObservationMeta(lang));
      });
    });
  }

  function renderTabBody(obsMeta) {
    const body = container.querySelector('#sim-tab-body');
    if (!body) return;
    const progress = refreshProgressSnapshot();

    if (activeTab === 'explore') {
      const readings = progress.readings || [];
      body.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem;">
              <h3 style="margin:0;">${isHi ? 'अवलोकन तालिका' : 'Observation Table'} (${readings.length}/6)</h3>
              <div style="display:flex;gap:0.45rem;">
                <button class="btn btn-sm btn-primary" id="btn-record-reading">+ ${escapeHTML(t('recordReading'))}</button>
                <button class="btn btn-sm" id="btn-clear-readings">${escapeHTML(t('clearReadings'))}</button>
              </div>
            </div>
            ${readings.length === 0 ? `<p style="color:var(--text-muted);">${escapeHTML(t('noReadingsYet'))}</p>` : `
              <div class="lab-table-wrap">
                <table class="lab-table">
                  <thead>
                    <tr><th>#</th>${obsMeta.headers.map((h) => `<th>${escapeHTML(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${readings.map((r, i) => `
                      <tr><td>${i + 1}</td>${r.cells.map((c) => `<td>${escapeHTML(c)}</td>`).join('')}</tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
            <div style="margin-top:0.85rem;padding:0.75rem;background:var(--sticky-mint);border:2px solid var(--text);border-radius:10px;font-size:0.92rem;">
              ${escapeHTML(t('formulaLockedHint'))}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:1rem;">
            <div class="card">
              <h3 style="margin-bottom:0.5rem;">${escapeHTML(t('obsGraphTitle'))}</h3>
              <canvas id="obs-chart-canvas" width="460" height="230" style="width:100%;height:auto;border:2px solid var(--text);border-radius:10px;"></canvas>
            </div>
            <div class="sticky-note" style="display:flex;align-items:center;gap:0.85rem;">
              <div>${renderLabGuideSVG({ mood: 'curious', size: 68 })}</div>
              <div style="flex:1;">
                <div style="font-size:0.98rem;font-weight:700;" id="lab-hint-text">
                  ${escapeHTML(content.hints[hintIdx % content.hints.length])}
                </div>
                <button class="btn btn-sm" id="btn-next-hint" style="margin-top:0.45rem;">${escapeHTML(t('hintBtn'))}</button>
              </div>
            </div>
          </div>
        </div>
      `;

      drawObservationChart(
        body.querySelector('#obs-chart-canvas'),
        readings,
        obsMeta.xLabel,
        obsMeta.yLabel
      );

      body.querySelector('#btn-record-reading')?.addEventListener('click', async () => {
        const curr = refreshProgressSnapshot().readings || [];
        if (curr.length >= 6) {
          playSound('oops');
          showToast(t('maxReadingsMsg'));
          return;
        }
        playSound('ding');
        const nextRow = obsMeta.extractRow(params, state);
        await Store.saveReadings(slug, [...curr, nextRow]);
        const statusBadgeEl = container.querySelector('#sim-status-badge');
        if (statusBadgeEl) statusBadgeEl.innerHTML = renderStatusBadge(Store.getSimProgress(slug).status);
        renderTabBody(obsMeta);
      });

      body.querySelector('#btn-clear-readings')?.addEventListener('click', async () => {
        playSound('click');
        await Store.saveReadings(slug, []);
        renderTabBody(obsMeta);
      });

      body.querySelector('#btn-next-hint')?.addEventListener('click', () => {
        playSound('click');
        hintIdx = (hintIdx + 1) % content.hints.length;
        const txt = body.querySelector('#lab-hint-text');
        if (txt) txt.textContent = content.hints[hintIdx];
      });
    } else if (activeTab === 'understand') {
      const exp = content.explain;
      let hookFeedback = '';
      if (progress.hookGuess !== null) {
        hookFeedback = progress.hookCorrect
          ? `<div class="sticky-note mint" style="margin-bottom:1rem;"><strong>${escapeHTML(t('guessWasRight'))}</strong><p style="margin:0.3rem 0 0;">${escapeHTML(content.hook.explanation)}</p></div>`
          : `<div class="sticky-note peach" style="margin-bottom:1rem;"><strong>${escapeHTML(t('guessWasWrong'))}</strong><p style="margin:0.3rem 0 0;">${escapeHTML(content.hook.explanation)}</p></div>`;
      }

      body.innerHTML = `
        <div class="card">
          ${hookFeedback}
          <div class="sticky-note" style="margin-bottom:1rem;">
            <div style="font-size:0.85rem;font-weight:800;color:var(--secondary);">${escapeHTML(t('formulaTitle'))}</div>
            <div style="font-family:var(--font-heading);font-size:1.4rem;font-weight:800;margin-top:0.25rem;">${escapeHTML(exp.formula)}</div>
          </div>
          <h3>${isHi ? 'NCERT अवधारणा व्याख्या' : 'NCERT Concept Explanation'}</h3>
          <p style="font-size:1.05rem;">${escapeHTML(exp.summary)}</p>

          <h3 style="margin-top:1rem;">${escapeHTML(t('realLifeTitle'))}</h3>
          <ul style="margin:0.4rem 0 1rem 1.25rem;">
            ${exp.realLife.map((item) => `<li style="margin-bottom:0.3rem;">${escapeHTML(item)}</li>`).join('')}
          </ul>

          <div class="sticky-note mint">
            <strong>${escapeHTML(t('challengeTitle'))}</strong>
            <p style="margin:0.3rem 0 0;">${escapeHTML(content.challenge)}</p>
          </div>
        </div>
      `;
    } else if (activeTab === 'quiz') {
      renderQuizSection(body, progress, obsMeta);
    } else if (activeTab === 'worksheet') {
      const home = content.gharPeKarkeDekho;
      const lp = content.lessonPlan;
      body.innerHTML = `
        <div class="grid-2">
          <div class="card">
            <h3>${escapeHTML(t('homeActivityTitle'))}: ${escapeHTML(home.title)}</h3>
            <p><strong>${isHi ? 'सामग्री:' : 'Materials:'}</strong> ${escapeHTML(home.materials.join(', '))}</p>
            <ol style="margin-left:1.25rem;">
              ${home.steps.map((s) => `<li style="margin-bottom:0.4rem;">${escapeHTML(s)}</li>`).join('')}
            </ol>
            <button class="btn btn-primary" id="btn-open-printable" style="margin-top:0.75rem;">${escapeHTML(t('printWorksheetBtn'))}</button>
          </div>

          <div class="sticky-note white">
            <h3>${escapeHTML(t('lessonPlanTitle'))}</h3>
            <ul style="margin:0.5rem 0 0 1.15rem;">
              <li style="margin-bottom:0.45rem;"><strong>0–5 min (${isHi ? 'परिचय' : 'Hook'}):</strong> ${escapeHTML(lp.hook5min)}</li>
              <li style="margin-bottom:0.45rem;"><strong>5–20 min (${isHi ? 'प्रयोग' : 'Simulation'}):</strong> ${escapeHTML(lp.sim15min)}</li>
              <li style="margin-bottom:0.45rem;"><strong>20–30 min (${isHi ? 'चर्चा' : 'Discussion'}):</strong> ${escapeHTML(lp.discuss10min)}</li>
              <li><strong>30–35 min (${isHi ? 'मूल्यांकन' : 'Assessment'}):</strong> ${escapeHTML(lp.quiz5min)}</li>
            </ul>
          </div>
        </div>
      `;
      body.querySelector('#btn-open-printable')?.addEventListener('click', () => {
        playSound('click');
        openWorksheetModal(simMeta, content, obsMeta);
      });
    }
  }

  function renderQuizSection(body, progress, obsMeta) {
    const questions = content.quiz || [];
    if (quizFinished) {
      const correctCount = questions.length - quizWrongIds.length;
      const pct = Math.round((correctCount / questions.length) * 100);
      const passed = pct >= 60;
      body.innerHTML = `
        <div class="card" style="text-align:center;">
          ${renderLabGuideSVG({ mood: passed ? 'happy' : 'oops', size: 96 })}
          <h2>${escapeHTML(t('quizScoreTitle'))}: ${correctCount} / ${questions.length} (${pct}%)</h2>
          <p style="font-size:1.05rem;">
            ${passed
              ? (isHi ? 'उत्कृष्ट प्रदर्शन। आपने इस अध्याय में दक्षता स्तर प्राप्त कर लिया है।' : 'Well done. You have demonstrated strong mastery in this topic.')
              : (isHi ? 'प्रयोग का पुनः अवलोकन करें और 60% से अधिक अंक प्राप्त करने का प्रयास करें।' : 'Review the simulation observations and attempt the quiz again to reach 60% or higher.')}
          </p>
          <button class="btn btn-primary" id="btn-retry-quiz">${escapeHTML(t('quizRetry'))}</button>
        </div>
      `;
      body.querySelector('#btn-retry-quiz')?.addEventListener('click', () => {
        quizIndex = 0;
        quizSelected = null;
        quizChecked = false;
        quizWrongIds = [];
        quizFinished = false;
        renderQuizSection(body, refreshProgressSnapshot(), obsMeta);
      });
      return;
    }

    const q = questions[quizIndex];
    const guideMood = !quizChecked ? 'curious' : (quizSelected === q.correctIndex ? 'happy' : 'oops');
    const guideMsg = !quizChecked
      ? (isHi ? 'प्रश्न को ध्यानपूर्वक पढ़ें और सही विकल्प चुनें।' : 'Read the question carefully and select the best option.')
      : (quizSelected === q.correctIndex
        ? (isHi ? 'सही उत्तर!' : 'Correct answer!')
        : (isHi ? 'सही उत्तर नहीं। नीचे दी गई व्याख्या देखें।' : 'Incorrect. Review the explanation below.'));

    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;flex-wrap:wrap;gap:0.5rem;">
          <span class="badge badge-progress">${isHi ? 'प्रश्न' : 'Question'} ${quizIndex + 1} / ${questions.length} · ${escapeHTML(q.type)}</span>
          <span style="font-weight:700;">${isHi ? 'सर्वोच्च अंक:' : 'Best Score:'} ${progress.bestScore || 0}%</span>
        </div>

        <div style="display:flex;gap:1rem;align-items:flex-start;flex-wrap:wrap;">
          <div style="flex:1;min-width:260px;">
            <h3 style="margin-bottom:0.8rem;">${escapeHTML(q.question)}</h3>
            ${q.options.map((opt, idx) => {
              let cls = 'quiz-option';
              if (quizChecked) {
                if (idx === q.correctIndex) cls += ' correct';
                else if (idx === quizSelected) cls += ' wrong';
              } else if (idx === quizSelected) {
                cls += ' selected';
              }
              return `<button class="${cls}" data-qopt="${idx}" ${quizChecked ? 'disabled' : ''}>${String.fromCharCode(65 + idx)}. ${escapeHTML(opt)}</button>`;
            }).join('')}

            ${quizChecked ? `
              <div class="sticky-note ${quizSelected === q.correctIndex ? 'mint' : 'peach'}" style="margin-top:0.75rem;">
                <strong>${quizSelected === q.correctIndex ? (isHi ? 'सही उत्तर' : 'Correct') : (isHi ? 'गलत उत्तर' : 'Incorrect')}</strong>
                <p style="margin:0.25rem 0 0;">${escapeHTML(q.reason)}</p>
              </div>
            ` : ''}

            <div style="margin-top:0.9rem;">
              ${!quizChecked
                ? `<button class="btn btn-primary" id="btn-check-q" ${quizSelected === null ? 'disabled' : ''}>${escapeHTML(t('quizSubmit'))}</button>`
                : `<button class="btn btn-success" id="btn-next-q">${quizIndex + 1 < questions.length ? escapeHTML(t('quizNext')) : (isHi ? 'परिणाम देखें' : 'View Result')} →</button>`
              }
            </div>
          </div>

          <div class="chintu-bubble-wrap" style="width:170px;">
            ${renderLabGuideSVG({ mood: guideMood, size: 84 })}
            <div class="speech-bubble" style="font-size:0.9rem;">${escapeHTML(guideMsg)}</div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-qopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSound('click');
        quizSelected = Number(btn.dataset.qopt);
        renderQuizSection(body, progress, obsMeta);
      });
    });

    body.querySelector('#btn-check-q')?.addEventListener('click', () => {
      if (quizSelected === null) return;
      quizChecked = true;
      const isRight = quizSelected === q.correctIndex;
      if (!isRight) quizWrongIds.push(q.id);
      playSound(isRight ? 'ding' : 'oops');
      renderQuizSection(body, progress, obsMeta);
    });

    body.querySelector('#btn-next-q')?.addEventListener('click', async () => {
      playSound('click');
      if (quizIndex + 1 < questions.length) {
        quizIndex++;
        quizSelected = null;
        quizChecked = false;
        renderQuizSection(body, progress, obsMeta);
      } else {
        quizFinished = true;
        const pct = Math.round(((questions.length - quizWrongIds.length) / questions.length) * 100);
        await Store.recordQuizAttempt(slug, pct, quizWrongIds);
        const statusBadgeEl = container.querySelector('#sim-status-badge');
        if (statusBadgeEl) {
          statusBadgeEl.innerHTML = renderStatusBadge(Store.getSimProgress(slug).status);
        }
        renderQuizSection(body, refreshProgressSnapshot(), obsMeta);
      }
    });
  }

  renderAll();

  const onTeacherModeChange = (e) => {
    teacherModeOn = Boolean(e.detail?.enabled);
    const btn = container.querySelector('#btn-teacher-mode');
    if (btn) {
      btn.classList.toggle('btn-secondary', teacherModeOn);
      btn.textContent = `${t('teacherMode')}${teacherModeOn ? ': ON (Off)' : ''}`;
    }
  };
  window.addEventListener('vigyanlab-teacher-mode', onTeacherModeChange);

  return () => {
    clearInterval(timerId);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('vigyanlab-teacher-mode', onTeacherModeChange);
  };
}
