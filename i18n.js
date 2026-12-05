const STORAGE_LANG_KEY = 'vigyanlab_lang';

export const UI_STRINGS = {
  en: {
    brandSub: 'NCERT Class 10 Physics Laboratory',
    navMyProgress: 'My Progress',
    navClass10: 'Class 10 Labs',
    navClass1112Wip: 'Class 11 & 12 (WIP)',
    navEvaluatorView: 'Evaluator View',
    navWorksheets: 'Worksheets',
    langSwitch: 'हिंदी',
    logoutBtn: 'Log Out',

    // Auth / Entry Portal (Option 1: +91 Mobile Whitelist + Anti-Dummy + 4-digit PIN)
    portalTitle: 'VigyanLab — Interactive Class 10 Physics Lab',
    portalSubtitle: 'Verified Student Login via +91 Mobile Whitelist, Class Code, and 4-Digit PIN.',
    mobileLabel: 'Registered Mobile Number (+91)',
    classCodeLabel: 'Class Code',
    pinLabel: '4-Digit PIN',
    setPinLabel: 'Create Your 4-Digit PIN (First Login)',
    confirmPinLabel: 'Confirm 4-Digit PIN',
    matchedStudentTitle: 'Matched Student Record (Locked)',
    rollNoLabel: 'Roll No',
    studentNameLabel: 'Student Name',
    verifyMobileBtn: 'Verify Mobile & Class Code',
    completeLoginBtn: 'Log In & Bind Device',
    setPinLoginBtn: 'Save PIN & Start Lab',
    fillSampleBtn: 'Fill Sample Registered Student',
    backBtn: 'Change Number',
    parentConsentLabel: 'I confirm parent/guardian consent for using VigyanLab (DPDP Act 2023).',

    // Evaluator Auth & Dashboard
    evaluatorPinTitle: 'Evaluator / Teacher Audit Access',
    evaluatorPinPrompt: 'Enter the 4-digit Evaluator PIN to open student audit records and roster controls:',
    unlockEvaluatorBtn: 'Unlock Evaluator Dashboard',
    teacherDashTitle: 'Evaluator / Teacher Audit Dashboard',
    exportCsvBtn: 'Export CSV Report',
    rosterTitle: 'Editable Student Roster (+91 Whitelist)',
    addStudentBtn: 'Add Student to Roster',
    deviceSingle: 'Verified Single Device',
    deviceMulti: 'Multi-Device Alert',

    // Student & Class 10
    allChapters: 'All Chapters',
    openSim: 'Open Simulation',
    statusNew: 'Not Started',
    statusProgress: 'In Progress',
    statusDone: 'Completed',
    overallProgressLabel: 'Overall Mastery',
    simsCompletedLabel: 'Simulations Completed',
    chapterProgressLabel: 'Chapter-wise Mastery',
    assignedWorkTitle: 'Assigned by Evaluator',
    printCardBtn: 'Download 360° Progress Card PDF',
    deleteMyData: 'Delete My Progress',

    // Simulation Layout
    tabExplore: 'Explore',
    tabUnderstand: 'Concept & Formula',
    tabQuiz: 'Practice Quiz',
    tabWorksheet: 'Worksheet & Lesson Plan',
    teacherMode: 'Teacher Mode',
    fullscreen: 'Fullscreen',
    resetSim: 'Reset',
    reportBug: 'Report an Issue',
    hookTitle: 'Prediction Question (Before You Begin)',
    hookSkip: 'Skip to Simulation',
    recordReading: 'Record Observation',
    clearReadings: 'Clear Table',
    maxReadingsMsg: 'Maximum 6 observations can be recorded in one table.',
    noReadingsYet: 'Adjust the parameters above and click "Record Observation" to populate your table and graph.',
    obsGraphTitle: 'Live Observation Graph',
    hintBtn: 'Show Hint',
    formulaLockedHint: 'Record your observations above, then open the "Concept & Formula" tab to review the derivation.',
    formulaTitle: 'NCERT Formula & Principle',
    guessWasRight: 'Correct prediction! Your initial intuition matched the physical law.',
    guessWasWrong: 'Good attempt! Compare your prediction with the experimental result.',
    realLifeTitle: 'Real-World Applications',
    challengeTitle: 'Investigation Challenge',
    quizTitle: 'Competency Practice Quiz (CBSE Pattern)',
    quizSubmit: 'Check Answer',
    quizNext: 'Next Question',
    quizScoreTitle: 'Quiz Score',
    quizRetry: 'Retake Quiz',
    homeActivityTitle: 'Low-Cost Home Experiment',
    lessonPlanTitle: '35-Minute Classroom Lesson Plan',
    printWorksheetBtn: 'Print / Save 1-Page Worksheet PDF',
    electricalSafety: 'Electrical Safety Notice: Never connect experiments to 220 V household wall sockets. Use only low-voltage 1.5 V cells.',

    // Class 11 & 12 (WIP)
    wipBadge: 'Work in Progress',
    workingOnItTitle: 'Class 11 & 12 Physics — Work in Progress',
    workingOnItDesc: 'Upcoming senior-secondary physics simulation modules are currently under development. Class 10 Physics simulations are active and ready to use.',
    upcomingTopicsTitle: 'Upcoming Physics Modules',
    backToClass10: 'Go to Class 10 Labs',

    footerNote: 'VigyanLab · NCERT Class 10 Physics Laboratory · Verified Student Access'
  },

  hi: {
    brandSub: 'NCERT कक्षा 10 भौतिक विज्ञान प्रयोगशाला',
    navMyProgress: 'मेरी प्रगति',
    navClass10: 'कक्षा 10 प्रयोगशाला',
    navClass1112Wip: 'कक्षा 11 एवं 12 (निर्माणाधीन)',
    navEvaluatorView: 'मूल्यांकनकर्ता दृश्य',
    navWorksheets: 'कार्यपत्रक',
    langSwitch: 'English',
    logoutBtn: 'लॉगआउट',

    // Auth
    portalTitle: 'VigyanLab — कक्षा 10 भौतिक विज्ञान प्रयोगशाला',
    portalSubtitle: 'सत्यापित +91 मोबाइल सूची, कक्षा कोड और 4-अंकीय पिन द्वारा सुरक्षित विद्यार्थी लॉगिन।',
    mobileLabel: 'पंजीकृत मोबाइल नंबर (+91)',
    classCodeLabel: 'कक्षा कोड',
    pinLabel: '4-अंकीय पिन (PIN)',
    setPinLabel: 'अपना 4-अंकीय पिन बनाएं (पहला लॉगिन)',
    confirmPinLabel: 'पिन की पुष्टि करें',
    matchedStudentTitle: 'सत्यापित विद्यार्थी विवरण (लॉक)',
    rollNoLabel: 'अनुक्रमांक (Roll No)',
    studentNameLabel: 'विद्यार्थी का नाम',
    verifyMobileBtn: 'मोबाइल और कक्षा कोड जांचें',
    completeLoginBtn: 'लॉगिन करें एवं डिवाइस जोड़ें',
    setPinLoginBtn: 'पिन सहेजें एवं प्रयोगशाला खोलें',
    fillSampleBtn: 'नमूना पंजीकृत विद्यार्थी भरें',
    backBtn: 'नंबर बदलें',
    parentConsentLabel: 'मैं पुष्टि करता/करती हूँ कि विद्यार्थी के इस उपयोग हेतु अभिभावक/शिक्षक की सहमति प्राप्त है (DPDP Act 2023)।',

    // Evaluator
    evaluatorPinTitle: 'मूल्यांकनकर्ता / शिक्षक ऑडिट प्रवेश',
    evaluatorPinPrompt: 'विद्यार्थी ऑडिट अभिलेख और रोस्टर प्रबंधन खोलने के लिए 4-अंकीय मूल्यांकनकर्ता पिन दर्ज करें:',
    unlockEvaluatorBtn: 'मूल्यांकनकर्ता डैशबोर्ड खोलें',
    teacherDashTitle: 'मूल्यांकनकर्ता / शिक्षक ऑडिट डैशबोर्ड',
    exportCsvBtn: 'CSV रिपोर्ट डाउनलोड करें',
    rosterTitle: 'संपादनीय विद्यार्थी रोस्टर (+91 श्वेतसूची)',
    addStudentBtn: 'रोस्टर में विद्यार्थी जोड़ें',
    deviceSingle: 'सत्यापित एकल डिवाइस',
    deviceMulti: 'बहु-डिवाइस चेतावनी',

    // Student & Class 10
    allChapters: 'सभी अध्याय',
    openSim: 'प्रयोग खोलें',
    statusNew: 'प्रारंभ नहीं',
    statusProgress: 'प्रगति पर',
    statusDone: 'पूर्ण',
    overallProgressLabel: 'समग्र प्रगति',
    simsCompletedLabel: 'पूर्ण किए गए प्रयोग',
    chapterProgressLabel: 'अध्याय-वार दक्षता',
    assignedWorkTitle: 'शिक्षक द्वारा प्रदत्त कार्य',
    printCardBtn: '360° प्रगति कार्ड PDF डाउनलोड करें',
    deleteMyData: 'मेरा प्रगति डेटा हटाएं',

    // Simulation Layout
    tabExplore: 'प्रयोग करें',
    tabUnderstand: 'सिद्धांत एवं सूत्र',
    tabQuiz: 'अभ्यास प्रश्नोत्तरी',
    tabWorksheet: 'कार्यपत्रक एवं पाठ योजना',
    teacherMode: 'शिक्षक मोड',
    fullscreen: 'पूर्ण स्क्रीन',
    resetSim: 'रीसेट',
    reportBug: 'त्रुटि सूचित करें',
    hookTitle: 'पूर्वानुमान प्रश्न (प्रयोग से पहले)',
    hookSkip: 'सीधे प्रयोग पर जाएं',
    recordReading: 'अवलोकन दर्ज करें',
    clearReadings: 'तालिका साफ़ करें',
    maxReadingsMsg: 'एक तालिका में अधिकतम 6 अवलोकन दर्ज किए जा सकते हैं।',
    noReadingsYet: 'मान बदलें और अपनी तालिका व ग्राफ़ भरने के लिए "अवलोकन दर्ज करें" पर क्लिक करें।',
    obsGraphTitle: 'लाइव अवलोकन ग्राफ़',
    hintBtn: 'संकेत देखें',
    formulaLockedHint: 'पहले अवलोकन दर्ज करें, फिर सिद्धांत समझने के लिए "सिद्धांत एवं सूत्र" टैब खोलें।',
    formulaTitle: 'NCERT सूत्र एवं सिद्धांत',
    guessWasRight: 'सही अनुमान! आपका प्रारंभिक अनुमान भौतिक नियम से मेल खाता है।',
    guessWasWrong: 'अच्छा प्रयास! अपने अनुमान की तुलना प्रयोगात्मक परिणाम से करें।',
    realLifeTitle: 'दैनिक जीवन में उपयोग',
    challengeTitle: 'प्रयोगात्मक चुनौती',
    quizTitle: 'अभ्यास प्रश्नोत्तरी (CBSE पैटर्न)',
    quizSubmit: 'उत्तर जांचें',
    quizNext: 'अगला प्रश्न',
    quizScoreTitle: 'क्विज़ स्कोर',
    quizRetry: 'पुनः प्रयास करें',
    homeActivityTitle: 'कम लागत वाला घरेलू प्रयोग',
    lessonPlanTitle: '35-मिनट कक्षा पाठ योजना',
    printWorksheetBtn: '1-पेज कार्यपत्रक PDF प्रिंट / सेव करें',
    electricalSafety: 'विद्युत सुरक्षा सूचना: प्रयोगों को कभी भी 220 V घरेलू सॉकेट से न जोड़ें। केवल 1.5 V बैटरी सेल का उपयोग करें।',

    // Class 11 & 12 (WIP)
    wipBadge: 'निर्माणाधीन (Work in Progress)',
    workingOnItTitle: 'कक्षा 11 एवं 12 भौतिक विज्ञान — निर्माणाधीन',
    workingOnItDesc: 'उच्चतर माध्यमिक भौतिक विज्ञान के संवादात्मक प्रयोग अभी विकसित किए जा रहे हैं। कक्षा 10 के सभी प्रयोग उपयोग के लिए तैयार हैं।',
    upcomingTopicsTitle: 'आगामी भौतिक विज्ञान मॉड्यूल',
    backToClass10: 'कक्षा 10 प्रयोगशाला में जाएं',

    footerNote: 'VigyanLab · NCERT कक्षा 10 भौतिक विज्ञान प्रयोगशाला · सत्यापित विद्यार्थी प्रवेश'
  }
};

export function getLang() {
  const saved = localStorage.getItem(STORAGE_LANG_KEY);
  return saved === 'hi' ? 'hi' : 'en';
}

export function setLang(lang) {
  const normalized = lang === 'hi' ? 'hi' : 'en';
  localStorage.setItem(STORAGE_LANG_KEY, normalized);
  document.documentElement.lang = normalized;
  return normalized;
}

export function t(key) {
  const lang = getLang();
  return (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS.en[key] || key;
}

export function pickText(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const lang = getLang();
  return obj[lang] ?? obj.en ?? obj.hi ?? '';
}
