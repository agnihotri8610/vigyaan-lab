import { getLang, setLang, t } from './i18n.js';
import { Store } from './store.js';
import { playSound } from './audio.js';
import { escapeHTML, isTeacherMode, setTeacherMode } from './components/ui.js';
import { renderAuthPage } from './pages/auth.js';
import { renderStudentDashboard } from './pages/studentDashboard.js';
import { renderClass10Page } from './pages/class10.js';
import { renderSimPage } from './components/simLayout.js';
import { renderComingSoonPage } from './pages/comingSoon.js';
import { renderTeacherPage } from './pages/teacher.js';
import { renderResourcesPage } from './pages/resources.js';

let activeCleanup = null;

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return raw.startsWith('/') ? raw : '/' + raw;
}

export function renderHeader(currentRoute, student) {
  const header = document.getElementById('app-header');
  if (!header) return;
  const isHi = getLang() === 'hi';

  const evaluatorOn = Store.isEvaluatorUnlocked();
  const teacherModeActive = isTeacherMode();

  const navLinksHTML = student
    ? `
      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="#/student" class="nav-link ${currentRoute === '/student' ? 'active' : ''}">${escapeHTML(t('navMyProgress'))}</a>
        <a href="#/class-10" class="nav-link ${currentRoute.startsWith('/class-10') ? 'active' : ''}">${escapeHTML(t('navClass10'))}</a>
        <a href="#/class-11-12" class="nav-link ${currentRoute === '/class-11-12' ? 'active' : ''}">${escapeHTML(t('navClass1112Wip'))}</a>
      </nav>
    `
    : evaluatorOn
      ? `
      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="#/class-10" class="nav-link ${currentRoute.startsWith('/class-10') ? 'active' : ''}">${escapeHTML(t('navClass10'))}</a>
        <a href="#/class-11-12" class="nav-link ${currentRoute === '/class-11-12' ? 'active' : ''}">${escapeHTML(t('navClass1112Wip'))}</a>
      </nav>
    `
      : `
      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="#/class-11-12" class="nav-link ${currentRoute === '/class-11-12' ? 'active' : ''}">${escapeHTML(t('navClass1112Wip'))}</a>
      </nav>
    `;

  header.innerHTML = `
    <div class="header-inner">
      <a href="#/" class="brand-link">
        <span class="brand-badge" aria-hidden="true">V</span>
        <span>VigyanLab</span>
      </a>

      ${navLinksHTML}

      <div class="header-actions">
        ${teacherModeActive ? `
          <button class="btn btn-sm btn-secondary" id="btn-exit-teacher-mode" title="Press Esc or click to turn off Teacher Mode">
            ${isHi ? 'शिक्षक मोड बंद करें (ON)' : 'Teacher Mode: ON (Turn Off)'}
          </button>
        ` : ''}
        <a href="#/evaluator" class="btn btn-sm ${currentRoute === '/evaluator' || currentRoute === '/teacher' ? 'btn-primary' : ''}">
          ${escapeHTML(t('navEvaluatorView'))}
        </a>
        <button class="btn btn-sm" id="btn-global-lang">${escapeHTML(t('langSwitch'))}</button>
        ${student ? `<button class="btn btn-sm btn-secondary" id="btn-global-logout">${escapeHTML(t('logoutBtn'))}</button>` : ''}
      </div>
    </div>
  `;

  header.querySelector('#btn-exit-teacher-mode')?.addEventListener('click', () => {
    playSound('click');
    setTeacherMode(false);
    handleRoute();
  });

  header.querySelector('#btn-global-lang')?.addEventListener('click', () => {
    playSound('click');
    setLang(isHi ? 'en' : 'hi');
    handleRoute();
  });

  header.querySelector('#btn-global-logout')?.addEventListener('click', () => {
    playSound('click');
    Store.logout();
    window.location.hash = '#/';
    handleRoute();
  });
}

window.addEventListener('vigyanlab-teacher-mode', () => {
  renderHeader(parseHash(), Store.getActiveStudent());
});

export function renderMobileNav(currentRoute, student) {
  const nav = document.getElementById('mobile-bottom-nav');
  if (!nav) return;

  if (!student) {
    nav.style.display = 'none';
    return;
  }
  nav.style.display = '';

  nav.innerHTML = `
    <a href="#/student" class="mobile-tab ${currentRoute === '/student' ? 'active' : ''}">
      <span>📊</span><span>${escapeHTML(t('navMyProgress'))}</span>
    </a>
    <a href="#/class-10" class="mobile-tab ${currentRoute.startsWith('/class-10') ? 'active' : ''}">
      <span>🔬</span><span>${escapeHTML(t('navClass10'))}</span>
    </a>
    <a href="#/class-11-12" class="mobile-tab ${currentRoute === '/class-11-12' ? 'active' : ''}">
      <span>11/12</span><span>WIP</span>
    </a>
    <a href="#/evaluator" class="mobile-tab ${currentRoute === '/evaluator' ? 'active' : ''}">
      <span>🛡️</span><span>${escapeHTML(t('navEvaluatorView'))}</span>
    </a>
  `;
}

export function renderFooter() {
  const footer = document.getElementById('app-footer');
  if (!footer) return;
  footer.innerHTML = `
    <div class="footer-inner">
      <div><strong>VigyanLab</strong> — ${escapeHTML(t('footerNote'))}</div>
    </div>
  `;
}

export async function handleRoute() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const route = parseHash();
  const main = document.getElementById('main-content');
  if (!main) return;

  const student = Store.getActiveStudent();
  renderHeader(route, student);
  renderMobileNav(route, student);
  renderFooter();

  // Evaluator View (PIN 2026) and Class 11 & 12 WIP are accessible directly from navbar
  if (route === '/evaluator' || route === '/teacher') {
    renderTeacherPage(main);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  if (route === '/teachers/resources') {
    await renderResourcesPage(main);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  if (route === '/class-11-12' || route === '/class-11' || route === '/class-12') {
    renderComingSoonPage(main);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Student routes (also allow unlocked Evaluator to preview Class 10 labs & Teacher Mode)
  const canAccessLabs = Boolean(student || Store.isEvaluatorUnlocked());
  if (!canAccessLabs) {
    renderAuthPage(main, () => {
      window.location.hash = '#/student';
      handleRoute();
    });
    return;
  }

  if (route === '/' || route === '/login') {
    window.location.hash = student ? '#/student' : '#/evaluator';
    return;
  }

  if (route === '/student') {
    renderStudentDashboard(main);
  } else if (route === '/class-10') {
    renderClass10Page(main);
  } else if (route.startsWith('/class-10/sim/')) {
    const slug = route.replace('/class-10/sim/', '').split('?')[0];
    activeCleanup = await renderSimPage(main, slug, handleRoute);
  } else {
    renderStudentDashboard(main);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}
