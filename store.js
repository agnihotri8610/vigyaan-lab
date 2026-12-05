import { APP_CONFIG } from './config.js';

const KEYS = {
  ROSTER: 'vigyanlab_student_roster_v2',
  RECORDS: 'vigyanlab_student_records_v2',
  SESSION: 'vigyanlab_active_student_v2',
  DEVICE_TOKEN: 'vigyanlab_browser_device_token_v2',
  ASSIGNMENTS: 'vigyanlab_assignments_v2',
  FEEDBACK: 'vigyanlab_feedback_v2',
  EVAL_SESSION: 'vigyanlab_eval_unlocked_v2'
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function simpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'p_' + (h >>> 0).toString(16);
}

export function normalizeMobile(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

const BLOCKED_DUMMY_NUMBERS = new Set([
  '1234567890',
  '0123456789',
  '9876543210',
  '9876543211',
  '6789012345',
  '9988776655',
  '9000000000',
  '8000000000',
  '7000000000',
  '6000000000'
]);

export function validateIndianMobile(raw) {
  const digits = normalizeMobile(raw);
  if (digits.length !== 10) {
    return { ok: false, digits, error: 'Enter a valid 10-digit +91 mobile number.' };
  }
  if (/^(\d)\1{9}$/.test(digits)) {
    return { ok: false, digits, error: 'Blocked: Repeated-digit dummy mobile numbers are not allowed.' };
  }
  if (BLOCKED_DUMMY_NUMBERS.has(digits)) {
    return { ok: false, digits, error: 'Blocked: Invalid dummy mobile number detected.' };
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { ok: false, digits, error: 'Blocked: +91 mobile numbers must start with 6, 7, 8, or 9.' };
  }
  // Check long ascending/descending sequences (7+ consecutive steps)
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < digits.length; i++) {
    const diff = Number(digits[i]) - Number(digits[i - 1]);
    asc = diff === 1 ? asc + 1 : 1;
    desc = diff === -1 ? desc + 1 : 1;
    if (asc >= 7 || desc >= 7) {
      return { ok: false, digits, error: 'Blocked: Sequential dummy mobile numbers are not allowed.' };
    }
  }
  return { ok: true, digits };
}

export function maskMobile(digits) {
  const d = normalizeMobile(digits);
  if (d.length !== 10) return '+91-XXXXXXXXXX';
  return `+91-${d.slice(0, 2)}XXXX${d.slice(6)}`;
}

export function getOrCreateBrowserDeviceToken() {
  let token = localStorage.getItem(KEYS.DEVICE_TOKEN);
  if (!token) {
    token = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    localStorage.setItem(KEYS.DEVICE_TOKEN, token);
  }
  return token;
}

function seedRosterIfNeeded() {
  const existing = readJSON(KEYS.ROSTER, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    writeJSON(KEYS.ROSTER, APP_CONFIG.defaultStudentRoster);
    return APP_CONFIG.defaultStudentRoster;
  }
  return existing;
}

function emptySimRecord() {
  return {
    status: 'not_started',
    timeSpentSec: 0,
    hookGuess: null,
    hookCorrect: null,
    readings: [],
    bestScore: 0,
    attemptsCount: 0
  };
}

function computeStatus(rec) {
  const explored = (rec.timeSpentSec || 0) >= 120 || (rec.readings && rec.readings.length >= 3);
  const quizzed = (rec.attemptsCount || 0) > 0;
  if (explored && quizzed) return 'completed';
  if ((rec.timeSpentSec || 0) > 0 || rec.hookGuess !== null || (rec.readings && rec.readings.length > 0) || quizzed) {
    return 'in_progress';
  }
  return 'not_started';
}

export function calculateSimPercent(rec) {
  if (!rec || rec.status === 'not_started') return 0;
  const explorePts = Math.min(
    40,
    (rec.timeSpentSec || 0) >= 120 || (rec.readings?.length || 0) >= 3
      ? 40
      : (rec.readings?.length || 0) * 12 + Math.min(20, Math.floor((rec.timeSpentSec || 0) / 6))
  );
  const quizPts = Math.round(((rec.bestScore || 0) / 100) * 60);
  return Math.min(100, explorePts + quizPts);
}

export function calculateOverallPercent(simsMap) {
  const total = APP_CONFIG.sims.length;
  if (total === 0) return 0;
  let sum = 0;
  for (const sim of APP_CONFIG.sims) {
    sum += calculateSimPercent(simsMap?.[sim.slug]);
  }
  return Math.round(sum / total);
}

function getRecordsMap() {
  return readJSON(KEYS.RECORDS, {});
}

function saveRecordsMap(map) {
  writeJSON(KEYS.RECORDS, map);
}

function ensureStudentRecord(rollNo) {
  const map = getRecordsMap();
  if (!map[rollNo]) {
    map[rollNo] = {
      rollNo,
      pinHash: null,
      deviceToken: null,
      deviceStatus: 'not_bound', // 'single' | 'multi_device' | 'not_bound'
      sims: {},
      lastLoginAt: null
    };
    saveRecordsMap(map);
  }
  return map[rollNo];
}

export const Store = {
  getRoster() {
    return seedRosterIfNeeded();
  },

  getActiveStudent() {
    const sess = readJSON(KEYS.SESSION, null);
    if (!sess || !sess.rollNo) return null;
    const roster = this.getRoster();
    const entry = roster.find((s) => s.rollNo === sess.rollNo);
    if (!entry) return null;
    const rec = ensureStudentRecord(entry.rollNo);
    return {
      rollNo: entry.rollNo,
      name: entry.name,
      mobile: entry.mobile,
      maskedMobile: maskMobile(entry.mobile),
      deviceStatus: rec.deviceStatus,
      sims: rec.sims || {}
    };
  },

  getCachedProfile() {
    const stu = this.getActiveStudent();
    if (stu) return { ...stu, role: 'student' };
    if (this.isEvaluatorUnlocked()) return { name: 'Evaluator', role: 'evaluator' };
    return null;
  },

  lookupRosterStudent(mobileInput, classCodeInput) {
    const code = String(classCodeInput || '').trim().toUpperCase();
    if (code !== APP_CONFIG.classCode) {
      return { ok: false, error: `Invalid Class Code. Enter the authorized Class Code (${APP_CONFIG.classCode}).` };
    }

    const mobCheck = validateIndianMobile(mobileInput);
    if (!mobCheck.ok) {
      return { ok: false, error: mobCheck.error };
    }

    const roster = this.getRoster();
    const entry = roster.find((s) => normalizeMobile(s.mobile) === mobCheck.digits);
    if (!entry) {
      return {
        ok: false,
        error: 'Access Denied: This +91 mobile number is not whitelisted in the Class 10 studentRoster.'
      };
    }

    const rec = ensureStudentRecord(entry.rollNo);
    return {
      ok: true,
      rosterEntry: entry,
      hasPin: Boolean(rec.pinHash)
    };
  },

  completeFirstLogin({ rollNo, pin, confirmPin, parentConsent }) {
    if (!/^\d{4}$/.test(String(pin || ''))) {
      return { ok: false, error: 'PIN must be exactly 4 digits.' };
    }
    if (pin !== confirmPin) {
      return { ok: false, error: 'PIN and Confirm PIN do not match.' };
    }
    if (!parentConsent) {
      return { ok: false, error: 'Parent/Guardian consent is required (DPDP Act 2023).' };
    }

    const map = getRecordsMap();
    const rec = map[rollNo] || ensureStudentRecord(rollNo);
    const token = getOrCreateBrowserDeviceToken();
    rec.pinHash = simpleHash(pin);
    rec.deviceToken = token;
    rec.deviceStatus = 'single';
    rec.lastLoginAt = new Date().toISOString();
    map[rollNo] = rec;
    saveRecordsMap(map);

    writeJSON(KEYS.SESSION, { rollNo });
    return { ok: true, student: this.getActiveStudent() };
  },

  completeReturningLogin({ rollNo, pin }) {
    if (!/^\d{4}$/.test(String(pin || ''))) {
      return { ok: false, error: 'Enter your 4-digit PIN.' };
    }
    const map = getRecordsMap();
    const rec = map[rollNo];
    if (!rec || rec.pinHash !== simpleHash(pin)) {
      return { ok: false, error: 'Incorrect 4-digit PIN. Please try again.' };
    }

    const currentToken = getOrCreateBrowserDeviceToken();
    let multiDeviceAlert = false;
    if (!rec.deviceToken) {
      rec.deviceToken = currentToken;
      rec.deviceStatus = 'single';
    } else if (rec.deviceToken !== currentToken) {
      rec.deviceStatus = 'multi_device';
      multiDeviceAlert = true;
    }
    rec.lastLoginAt = new Date().toISOString();
    map[rollNo] = rec;
    saveRecordsMap(map);

    writeJSON(KEYS.SESSION, { rollNo });
    return { ok: true, multiDeviceAlert, student: this.getActiveStudent() };
  },

  logout() {
    localStorage.removeItem(KEYS.SESSION);
  },

  // Evaluator Authentication & Roster / Audit Controls
  isEvaluatorUnlocked() {
    return sessionStorage.getItem(KEYS.EVAL_SESSION) === 'true';
  },

  verifyEvaluatorPin(pin) {
    if (String(pin || '').trim() === APP_CONFIG.evaluatorPin) {
      sessionStorage.setItem(KEYS.EVAL_SESSION, 'true');
      return true;
    }
    return false;
  },

  lockEvaluator() {
    sessionStorage.removeItem(KEYS.EVAL_SESSION);
  },

  addRosterStudent({ rollNo, name, mobile }) {
    const cleanRoll = String(rollNo || '').trim();
    const cleanName = String(name || '').trim();
    if (!cleanRoll || !cleanName) {
      return { ok: false, error: 'Roll No and Student Name are required.' };
    }
    const mobCheck = validateIndianMobile(mobile);
    if (!mobCheck.ok) {
      return { ok: false, error: mobCheck.error };
    }

    const roster = this.getRoster();
    if (roster.some((s) => s.rollNo.toLowerCase() === cleanRoll.toLowerCase())) {
      return { ok: false, error: `Roll No ${cleanRoll} already exists in the roster.` };
    }
    if (roster.some((s) => normalizeMobile(s.mobile) === mobCheck.digits)) {
      return { ok: false, error: 'This +91 mobile number is already registered in the roster.' };
    }

    const updated = [...roster, { rollNo: cleanRoll, name: cleanName, mobile: mobCheck.digits }];
    writeJSON(KEYS.ROSTER, updated);
    return { ok: true, roster: updated };
  },

  removeRosterStudent(rollNo) {
    const updated = this.getRoster().filter((s) => s.rollNo !== rollNo);
    writeJSON(KEYS.ROSTER, updated);
    const active = readJSON(KEYS.SESSION, null);
    if (active && active.rollNo === rollNo) {
      localStorage.removeItem(KEYS.SESSION);
    }
    return updated;
  },

  resetStudentDevice(rollNo) {
    const map = getRecordsMap();
    if (map[rollNo]) {
      map[rollNo].deviceToken = null;
      map[rollNo].deviceStatus = 'not_bound';
      saveRecordsMap(map);
    }
  },

  getAuditRows() {
    const roster = this.getRoster();
    const map = getRecordsMap();

    return roster.map((entry) => {
      const rec = map[entry.rollNo] || {
        deviceStatus: 'not_bound',
        sims: {}
      };
      const simsMap = rec.sims || {};
      const completedCount = APP_CONFIG.sims.filter((s) => simsMap[s.slug]?.status === 'completed').length;
      const overallPercent = calculateOverallPercent(simsMap);

      let totalTimeSec = 0;
      const quizScores = [];
      for (const s of APP_CONFIG.sims) {
        const sr = simsMap[s.slug];
        if (!sr) continue;
        totalTimeSec += sr.timeSpentSec || 0;
        if ((sr.attemptsCount || 0) > 0) {
          quizScores.push(sr.bestScore || 0);
        }
      }
      const avgQuizScore = quizScores.length > 0
        ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
        : 0;

      return {
        rollNo: entry.rollNo,
        name: entry.name,
        mobile: entry.mobile,
        maskedMobile: maskMobile(entry.mobile),
        hasPin: Boolean(rec.pinHash),
        deviceStatus: rec.deviceStatus || 'not_bound',
        completedCount,
        overallPercent,
        totalTimeSec,
        avgQuizScore,
        sims: simsMap
      };
    });
  },

  // Student Simulation Progress
  getAllSimProgressMap() {
    const stu = this.getActiveStudent();
    return stu ? stu.sims : {};
  },

  getSimProgress(slug) {
    const stu = this.getActiveStudent();
    if (!stu) return emptySimRecord();
    return stu.sims[slug] || emptySimRecord();
  },

  _updateSimRecord(slug, updater) {
    const stu = this.getActiveStudent();
    if (!stu) return emptySimRecord();
    const map = getRecordsMap();
    const rec = map[stu.rollNo] || ensureStudentRecord(stu.rollNo);
    const prev = rec.sims[slug] || emptySimRecord();
    const next = updater({ ...prev });
    next.status = computeStatus(next);
    rec.sims[slug] = next;
    map[stu.rollNo] = rec;
    saveRecordsMap(map);
    return next;
  },

  recordHookGuess(slug, optionIndex, isCorrect) {
    return this._updateSimRecord(slug, (r) => ({
      ...r,
      hookGuess: optionIndex,
      hookCorrect: isCorrect
    }));
  },

  addTimeSpent(slug, seconds) {
    return this._updateSimRecord(slug, (r) => ({
      ...r,
      timeSpentSec: (r.timeSpentSec || 0) + seconds
    }));
  },

  saveReadings(slug, readings) {
    return this._updateSimRecord(slug, (r) => ({
      ...r,
      readings: (readings || []).slice(0, 6)
    }));
  },

  recordQuizAttempt(slug, scorePercent) {
    const next = this._updateSimRecord(slug, (r) => ({
      ...r,
      bestScore: Math.max(r.bestScore || 0, scorePercent),
      attemptsCount: (r.attemptsCount || 0) + 1
    }));
    return { rec: next };
  },

  deleteActiveStudentProgress() {
    const stu = this.getActiveStudent();
    if (!stu) return;
    const map = getRecordsMap();
    if (map[stu.rollNo]) {
      map[stu.rollNo].sims = {};
      saveRecordsMap(map);
    }
  },

  // Assignments & Feedback
  getAssignments() {
    return readJSON(KEYS.ASSIGNMENTS, []);
  },

  addAssignment(simSlug, dueDate) {
    const list = this.getAssignments();
    list.push({ id: 'asg_' + Date.now().toString(36), sim_slug: simSlug, due_date: dueDate });
    writeJSON(KEYS.ASSIGNMENTS, list);
    return list;
  },

  submitFeedback({ slug, message }) {
    const list = readJSON(KEYS.FEEDBACK, []);
    list.push({ id: 'fb_' + Date.now().toString(36), slug, message, date: new Date().toISOString() });
    writeJSON(KEYS.FEEDBACK, list);
  }
};
