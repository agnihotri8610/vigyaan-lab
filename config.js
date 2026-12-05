export const APP_CONFIG = {
  appName: 'VigyanLab',
  classCode: 'PHY10-2026',
  evaluatorPin: '2026',

  defaultStudentRoster: [
    { rollNo: '1001', name: 'Ananya Deshmukh', mobile: '9811245601' },
    { rollNo: '1002', name: 'Kabir Malhotra', mobile: '9820356702' },
    { rollNo: '1003', name: 'Ishita Nair', mobile: '9833467803' },
    { rollNo: '1004', name: 'Vivaan Kulkarni', mobile: '9845578904' },
    { rollNo: '1005', name: 'Meera Iyer', mobile: '9871689005' }
  ],

  comingSoon: {
    class11: true,
    class12: true
  },

  chapters: [
    {
      id: 'ch9',
      number: 9,
      key: 'light',
      en: 'Ch 9: Light – Reflection and Refraction',
      hi: 'अध्याय 9: प्रकाश – परावर्तन तथा अपवर्तन'
    },
    {
      id: 'ch10',
      number: 10,
      key: 'eye',
      en: 'Ch 10: The Human Eye and the Colourful World',
      hi: 'अध्याय 10: मानव नेत्र तथा रंगबिरंगा संसार'
    },
    {
      id: 'ch11',
      number: 11,
      key: 'electricity',
      en: 'Ch 11: Electricity',
      hi: 'अध्याय 11: विद्युत'
    },
    {
      id: 'ch12',
      number: 12,
      key: 'magnetism',
      en: 'Ch 12: Magnetic Effects of Electric Current',
      hi: 'अध्याय 12: विद्युत धारा के चुंबकीय प्रभाव'
    }
  ],

  sims: [
    {
      slug: 'spherical-mirrors',
      number: 1,
      chapterId: 'ch9',
      chapterTag: 'Ch 9',
      icon: 'mirror',
      isElectrical: false,
      title: { en: 'Spherical Mirrors', hi: 'गोलीय दर्पण' },
      subtitle: { en: 'Concave & Convex Ray Diagrams', hi: 'अवतल एवं उत्तल दर्पण किरण आरेख' },
      formula: '1/v + 1/u = 1/f ,  m = -v/u',
      badge: { key: 'mirror-master', en: 'Spherical Mirrors', hi: 'गोलीय दर्पण' }
    },
    {
      slug: 'glass-slab-refraction',
      number: 2,
      chapterId: 'ch9',
      chapterTag: 'Ch 9',
      icon: 'slab',
      isElectrical: false,
      title: { en: 'Refraction through Glass Slab', hi: 'कांच के स्लैब से अपवर्तन' },
      subtitle: { en: "Snell's Law & Lateral Shift", hi: 'स्नेल का नियम एवं पार्श्विक विस्थापन' },
      formula: 'n = sin(i) / sin(r)',
      badge: { key: 'refraction-master', en: 'Refraction Lab', hi: 'अपवर्तन प्रयोग' }
    },
    {
      slug: 'lens-lab',
      number: 3,
      chapterId: 'ch9',
      chapterTag: 'Ch 9',
      icon: 'lens',
      isElectrical: false,
      title: { en: 'Convex & Concave Lenses', hi: 'उत्तल एवं अवतल लेंस' },
      subtitle: { en: 'Image Formation & Lens Power', hi: 'प्रतिबिंब निर्माण एवं लेंस क्षमता' },
      formula: '1/v - 1/u = 1/f ,  P = 1/f (D)',
      badge: { key: 'lens-master', en: 'Lens Optics', hi: 'लेंस प्रकाशिकी' }
    },
    {
      slug: 'human-eye-defects',
      number: 4,
      chapterId: 'ch10',
      chapterTag: 'Ch 10',
      icon: 'eye',
      isElectrical: false,
      title: { en: 'Human Eye & Vision Defects', hi: 'मानव नेत्र एवं दृष्टि दोष' },
      subtitle: { en: 'Myopia, Hypermetropia & Correction', hi: 'निकट-दृष्टि, दूर-दृष्टि एवं निवारण' },
      formula: 'P = 1 / f(m)  (Myopia: -D, Hypermetropia: +D)',
      badge: { key: 'eye-master', en: 'Human Eye', hi: 'मानव नेत्र' }
    },
    {
      slug: 'prism-dispersion',
      number: 5,
      chapterId: 'ch10',
      chapterTag: 'Ch 10',
      icon: 'prism',
      isElectrical: false,
      title: { en: 'Dispersion through a Prism', hi: 'प्रिज्म से वर्ण-विक्षेपण' },
      subtitle: { en: 'VIBGYOR Spectrum & Scattering', hi: 'सतरंगी स्पेक्ट्रम एवं प्रकीर्णन' },
      formula: 'δ = i₁ + i₂ - A',
      badge: { key: 'prism-master', en: 'Prism Optics', hi: 'प्रिज्म विक्षेपण' }
    },
    {
      slug: 'ohms-law',
      number: 6,
      chapterId: 'ch11',
      chapterTag: 'Ch 11',
      icon: 'ohm',
      isElectrical: true,
      title: { en: "Ohm's Law & V-I Graph", hi: 'ओम का नियम एवं V-I ग्राफ' },
      subtitle: { en: 'Potential Difference, Current & Resistance', hi: 'विभवांतर, धारा एवं प्रतिरोध संबंध' },
      formula: 'V = I × R',
      badge: { key: 'ohm-master', en: "Ohm's Law", hi: 'ओम का नियम' }
    },
    {
      slug: 'wire-resistance',
      number: 7,
      chapterId: 'ch11',
      chapterTag: 'Ch 11',
      icon: 'wire',
      isElectrical: true,
      title: { en: 'Resistance of a Wire', hi: 'तार का प्रतिरोध' },
      subtitle: { en: 'Length, Area & Resistivity (R = ρL/A)', hi: 'लंबाई, क्षेत्रफल एवं प्रतिरोधकता' },
      formula: 'R = ρ × (L / A)',
      badge: { key: 'wire-master', en: 'Resistivity', hi: 'प्रतिरोधकता' }
    },
    {
      slug: 'series-parallel-circuits',
      number: 8,
      chapterId: 'ch11',
      chapterTag: 'Ch 11',
      icon: 'circuit',
      isElectrical: true,
      title: { en: 'Series & Parallel Circuits', hi: 'श्रेणी एवं समानांतर परिपथ' },
      subtitle: { en: 'Equivalent Resistance & Branch Current', hi: 'तुल्य प्रतिरोध एवं शाखा धारा' },
      formula: 'Rs = R₁+R₂+R₃ ,  1/Rp = 1/R₁+1/R₂+1/R₃',
      badge: { key: 'circuit-master', en: 'Circuits', hi: 'विद्युत परिपथ' }
    },
    {
      slug: 'heating-effect-power',
      number: 9,
      chapterId: 'ch11',
      chapterTag: 'Ch 11',
      icon: 'bill',
      isElectrical: true,
      title: { en: 'Heating Effect & Electric Power', hi: 'तापीय प्रभाव एवं विद्युत शक्ति' },
      subtitle: { en: "Joule's Law, kWh Energy & Fuse", hi: 'जूल नियम, kWh ऊर्जा एवं सुरक्षा फ्यूज' },
      formula: 'P = V×I ,  H = I²Rt ,  1 Unit = 1 kWh',
      badge: { key: 'power-master', en: 'Electric Power', hi: 'विद्युत शक्ति' }
    },
    {
      slug: 'magnetic-field-current',
      number: 10,
      chapterId: 'ch12',
      chapterTag: 'Ch 12',
      icon: 'magnet',
      isElectrical: true,
      title: { en: 'Magnetic Field & Current', hi: 'चुंबकीय क्षेत्र एवं विद्युत धारा' },
      subtitle: { en: 'Field Lines, Solenoid & Right-Hand Rule', hi: 'क्षेत्र रेखाएं, परिनालिका एवं दाएं हाथ का नियम' },
      formula: 'Thumb = Current (I), Fingers = Magnetic Field (B)',
      badge: { key: 'magnet-master', en: 'Electromagnetism', hi: 'विद्युत चुंबकत्व' }
    }
  ],

  upcomingSenior: {
    class11: [
      { id: 'projectile', en: 'Projectile Motion', hi: 'प्रक्षेप्य गति' },
      { id: 'newtons-laws', en: "Newton's Laws of Motion", hi: 'न्यूटन के गति के नियम' },
      { id: 'pendulum', en: 'Simple Pendulum & SHM', hi: 'सरल लोलक एवं आवर्त गति' },
      { id: 'work-energy', en: 'Work, Energy & Power', hi: 'कार्य, ऊर्जा एवं शक्ति' },
      { id: 'kepler', en: "Kepler's Laws of Planetary Motion", hi: 'केप्लर के ग्रह गति नियम' }
    ],
    class12: [
      { id: 'coulomb', en: "Coulomb's Law & Electrostatics", hi: 'कूलॉम का नियम एवं स्थिरवैद्युतिकी' },
      { id: 'efield', en: 'Electric Field Lines & Potential', hi: 'विद्युत क्षेत्र रेखाएं एवं विभव' },
      { id: 'wheatstone', en: 'Wheatstone & Meter Bridge', hi: 'व्हीटस्टोन एवं मीटर सेतु' },
      { id: 'ydse', en: "Young's Double Slit Interference", hi: 'यंग का द्वि-झिरी व्यतिकरण' },
      { id: 'photoelectric', en: 'Photoelectric Effect', hi: 'प्रकाश-विद्युत प्रभाव' }
    ]
  }
};
