import { APP_CONFIG } from '../config.js';
import { getLang, t } from '../i18n.js';
import { Store } from '../store.js';
import { escapeHTML, showToast } from '../components/ui.js';
import { playSound } from '../audio.js';

export function renderAuthPage(container, onAuthenticated) {
  const lang = getLang();
  const isHi = lang === 'hi';

  let step = 'lookup'; // 'lookup' | 'pin'
  let mobileInput = '';
  let classCodeInput = '';
  let matchedEntry = null;
  let hasPin = false;
  let errorMsg = '';

  function render() {
    container.innerHTML = `
      <div style="max-width:520px;margin:1.25rem auto;">
        <div style="text-align:center;margin-bottom:1.25rem;">
          <h1 style="font-size:1.95rem;margin-bottom:0.35rem;">${escapeHTML(t('portalTitle'))}</h1>
          <p style="color:var(--text-muted);margin:0;">${escapeHTML(t('portalSubtitle'))}</p>
        </div>

        <div class="card">
          ${errorMsg ? `<div class="safety-banner" style="margin-bottom:0.9rem;">${escapeHTML(errorMsg)}</div>` : ''}

          ${step === 'lookup' ? `
            <form id="lookup-form">
              <div class="control-group">
                <label for="stu-mobile" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('mobileLabel'))} *</label>
                <div style="display:flex;align-items:center;gap:0.45rem;">
                  <span class="badge" style="padding:0.55rem 0.75rem;font-size:1rem;">+91</span>
                  <input id="stu-mobile" class="lab-input" type="tel" inputmode="numeric" maxlength="14" required
                    placeholder="9811245601" value="${escapeHTML(mobileInput)}" />
                </div>
              </div>

              <div class="control-group">
                <label for="stu-classcode" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('classCodeLabel'))} *</label>
                <input id="stu-classcode" class="lab-input" type="text" required
                  placeholder="PHY10-2026" value="${escapeHTML(classCodeInput)}" />
              </div>

              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-bottom:0.75rem;">
                ${escapeHTML(t('verifyMobileBtn'))} →
              </button>
            </form>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;padding-top:0.65rem;border-top:2px solid var(--grid);">
              <button type="button" class="btn btn-sm" id="btn-fill-sample">
                ${escapeHTML(t('fillSampleBtn'))}
              </button>
              <span style="font-size:0.82rem;color:var(--text-muted);font-weight:700;">
                ${isHi ? 'कक्षा कोड:' : 'Class Code:'} <code>${escapeHTML(APP_CONFIG.classCode)}</code>
              </span>
            </div>
          ` : `
            <!-- Locked Matched Student Identity -->
            <div class="sticky-note mint" style="margin-bottom:1rem;">
              <div style="font-size:0.82rem;font-weight:800;text-transform:uppercase;margin-bottom:0.35rem;">
                ${escapeHTML(t('matchedStudentTitle'))}
              </div>
              <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:0.5rem;">
                <div>
                  <div style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">${escapeHTML(t('rollNoLabel'))}</div>
                  <div style="font-weight:800;font-size:1.1rem;">${escapeHTML(matchedEntry.rollNo)}</div>
                </div>
                <div>
                  <div style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">${escapeHTML(t('studentNameLabel'))}</div>
                  <div style="font-weight:800;font-size:1.1rem;">${escapeHTML(matchedEntry.name)}</div>
                </div>
              </div>
            </div>

            <form id="pin-form">
              ${!hasPin ? `
                <div class="control-group">
                  <label for="stu-pin" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('setPinLabel'))} *</label>
                  <input id="stu-pin" class="lab-input" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" required placeholder="••••" />
                </div>
                <div class="control-group">
                  <label for="stu-pin2" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('confirmPinLabel'))} *</label>
                  <input id="stu-pin2" class="lab-input" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" required placeholder="••••" />
                </div>
                <div class="sticky-note" style="margin-bottom:1rem;padding:0.7rem;">
                  <label style="display:flex;align-items:flex-start;gap:0.55rem;cursor:pointer;font-size:0.9rem;font-weight:700;">
                    <input type="checkbox" id="stu-consent" required style="width:20px;height:20px;margin-top:2px;accent-color:#3E9B4F;" />
                    <span>${escapeHTML(t('parentConsentLabel'))}</span>
                  </label>
                </div>
                <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-bottom:0.65rem;">
                  ${escapeHTML(t('setPinLoginBtn'))} →
                </button>
              ` : `
                <div class="control-group">
                  <label for="stu-pin" style="font-weight:700;display:block;margin-bottom:0.3rem;">${escapeHTML(t('pinLabel'))} *</label>
                  <input id="stu-pin" class="lab-input" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" required placeholder="••••" />
                </div>
                <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-bottom:0.65rem;">
                  ${escapeHTML(t('completeLoginBtn'))} →
                </button>
              `}
            </form>

            <button type="button" class="btn btn-sm btn-ghost" id="btn-back-lookup">
              ← ${escapeHTML(t('backBtn'))}
            </button>
          `}
        </div>
      </div>
    `;

    container.querySelector('#btn-fill-sample')?.addEventListener('click', () => {
      playSound('click');
      const roster = Store.getRoster();
      const first = roster[0];
      if (first) {
        mobileInput = first.mobile;
        classCodeInput = APP_CONFIG.classCode;
        errorMsg = '';
        render();
      }
    });

    container.querySelector('#lookup-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      mobileInput = container.querySelector('#stu-mobile')?.value || '';
      classCodeInput = container.querySelector('#stu-classcode')?.value || '';
      const res = Store.lookupRosterStudent(mobileInput, classCodeInput);
      if (!res.ok) {
        playSound('oops');
        errorMsg = res.error;
        render();
        return;
      }
      playSound('ding');
      matchedEntry = res.rosterEntry;
      hasPin = res.hasPin;
      errorMsg = '';
      step = 'pin';
      render();
    });

    container.querySelector('#pin-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = container.querySelector('#stu-pin')?.value || '';

      if (!hasPin) {
        const confirmPin = container.querySelector('#stu-pin2')?.value || '';
        const parentConsent = container.querySelector('#stu-consent')?.checked || false;
        const res = Store.completeFirstLogin({
          rollNo: matchedEntry.rollNo,
          pin,
          confirmPin,
          parentConsent
        });
        if (!res.ok) {
          playSound('oops');
          errorMsg = res.error;
          render();
          return;
        }
        playSound('ding');
        showToast(isHi ? 'पिन सहेजा गया और डिवाइस सत्यापित हुआ।' : 'PIN set & device verified.');
        if (onAuthenticated) onAuthenticated(res.student);
      } else {
        const res = Store.completeReturningLogin({
          rollNo: matchedEntry.rollNo,
          pin
        });
        if (!res.ok) {
          playSound('oops');
          errorMsg = res.error;
          render();
          return;
        }
        playSound(res.multiDeviceAlert ? 'oops' : 'ding');
        if (res.multiDeviceAlert) {
          showToast(isHi ? 'चेतावनी: नया डिवाइस पहचाना गया (Multi-Device Alert)।' : 'Multi-Device Alert flagged on this login.');
        }
        if (onAuthenticated) onAuthenticated(res.student);
      }
    });

    container.querySelector('#btn-back-lookup')?.addEventListener('click', () => {
      step = 'lookup';
      errorMsg = '';
      render();
    });
  }

  render();
}
