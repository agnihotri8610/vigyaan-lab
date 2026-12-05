/**
 * Lab Guide Bulb Icon & Hand-Drawn Physics SVG Icons
 */

export function renderLabGuideSVG({ mood = 'curious', size = 110, className = '' } = {}) {
  const animClass = mood === 'happy' ? 'chintu-happy' : mood === 'oops' ? 'chintu-oops' : '';
  const glowRays = mood === 'happy' || mood === 'curious'
    ? `<g stroke="#E2553B" stroke-width="3.5" stroke-linecap="round">
         <line x1="60" y1="8" x2="60" y2="17"/>
         <line x1="18" y1="30" x2="26" y2="36"/>
         <line x1="102" y1="30" x2="94" y2="36"/>
         <line x1="12" y1="58" x2="22" y2="58"/>
         <line x1="108" y1="58" x2="98" y2="58"/>
       </g>`
    : '';

  const helmet = mood === 'builder'
    ? `<g>
         <path d="M27,42 C27,20 93,20 93,42 Z" fill="#E2553B" stroke="#2B2420" stroke-width="3.5"/>
         <rect x="22" y="40" width="76" height="8" rx="4" fill="#F4A422" stroke="#2B2420" stroke-width="3"/>
         <rect x="55" y="20" width="10" height="14" rx="2" fill="#FFF8EC" stroke="#2B2420" stroke-width="2.5"/>
       </g>`
    : '';

  let eyesAndMouth = `
    <circle cx="48" cy="54" r="4" fill="#2B2420"/>
    <circle cx="72" cy="54" r="4" fill="#2B2420"/>
    <path d="M50,67 Q60,75 70,67" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
  `;

  if (mood === 'happy') {
    eyesAndMouth = `
      <path d="M43,54 Q48,47 53,54" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M67,54 Q72,47 77,54" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M48,65 Q60,79 72,65 Z" fill="#E2553B" stroke="#2B2420" stroke-width="3"/>
    `;
  } else if (mood === 'oops') {
    eyesAndMouth = `
      <circle cx="48" cy="54" r="4.5" fill="#2B2420"/>
      <circle cx="72" cy="54" r="4.5" fill="#2B2420"/>
      <path d="M50,71 Q60,64 70,71" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M42,45 L53,48 M78,45 L67,48" stroke="#2B2420" stroke-width="3" stroke-linecap="round"/>
    `;
  } else if (mood === 'thinking') {
    eyesAndMouth = `
      <circle cx="48" cy="53" r="3.8" fill="#2B2420"/>
      <circle cx="72" cy="51" r="3.8" fill="#2B2420"/>
      <line x1="51" y1="68" x2="68" y2="66" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
    `;
  }

  return `
    <svg viewBox="0 0 120 124" width="${size}" height="${size}" class="chintu-svg ${animClass} ${className}" role="img" aria-label="Lab guide bulb icon">
      ${mood !== 'builder' ? glowRays : ''}
      <!-- Bulb glass body -->
      <path d="M31,54 C31,32 45,22 60,22 C75,22 89,32 89,54 C89,69 77,77 75,88 L45,88 C43,77 31,69 31,54 Z"
        fill="#F4A422" stroke="#2B2420" stroke-width="4" stroke-linejoin="round"/>
      <!-- Filament hint -->
      <path d="M49,86 L53,77 L60,82 L67,77 L71,86" fill="none" stroke="#FFF8EC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${eyesAndMouth}
      ${helmet}
      <!-- Screw base -->
      <rect x="46" y="88" width="28" height="9" rx="3" fill="#EADCC4" stroke="#2B2420" stroke-width="3.5"/>
      <rect x="49" y="97" width="22" height="8" rx="3" fill="#EADCC4" stroke="#2B2420" stroke-width="3.5"/>
      <path d="M53,105 L67,105 L63,113 L57,113 Z" fill="#2B2420"/>
      <!-- Tiny arms -->
      <path d="M32,64 Q21,70 25,79" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M88,64 Q99,70 95,79" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderPhysicsIcon(type, size = 36) {
  const icons = {
    mirror: `<path d="M12,6 C24,14 24,34 12,42" fill="none" stroke="#2B2420" stroke-width="3.5" stroke-linecap="round"/>
             <path d="M16,10 L21,8 M19,18 L24,16 M20,26 L25,24 M17,34 L22,32" stroke="#E2553B" stroke-width="2.5" stroke-linecap="round"/>
             <path d="M36,16 L20,24 L36,32" fill="none" stroke="#F4A422" stroke-width="3" stroke-linecap="round"/>`,
    slab: `<rect x="12" y="14" width="24" height="20" rx="2" fill="#FFF2C6" stroke="#2B2420" stroke-width="3"/>
           <path d="M6,8 L18,20 L30,28 L42,40" fill="none" stroke="#E2553B" stroke-width="3" stroke-linecap="round"/>`,
    lens: `<path d="M24,6 C33,15 33,33 24,42 C15,33 15,15 24,6 Z" fill="#FFF2C6" stroke="#2B2420" stroke-width="3"/>
           <path d="M6,16 L24,16 L42,28 M6,32 L24,32 L42,20" fill="none" stroke="#3E9B4F" stroke-width="2.5" stroke-linecap="round"/>`,
    eye: `<path d="M5,24 Q24,9 43,24 Q24,39 5,24 Z" fill="#FFFCF5" stroke="#2B2420" stroke-width="3"/>
          <circle cx="24" cy="24" r="7" fill="#F4A422" stroke="#2B2420" stroke-width="2.5"/>
          <circle cx="24" cy="24" r="3" fill="#2B2420"/>`,
    prism: `<polygon points="24,7 41,38 7,38" fill="#FFF2C6" stroke="#2B2420" stroke-width="3" stroke-linejoin="round"/>
            <line x1="3" y1="24" x2="15" y2="24" stroke="#2B2420" stroke-width="3"/>
            <line x1="33" y1="23" x2="45" y2="19" stroke="#E2553B" stroke-width="2.5"/>
            <line x1="34" y1="26" x2="45" y2="27" stroke="#F4A422" stroke-width="2.5"/>
            <line x1="35" y1="29" x2="45" y2="35" stroke="#3E9B4F" stroke-width="2.5"/>`,
    ohm: `<circle cx="24" cy="24" r="17" fill="#FFF2C6" stroke="#2B2420" stroke-width="3"/>
          <path d="M15,32 L19,32 C16,25 18,15 24,15 C30,15 32,25 29,32 L33,32" fill="none" stroke="#2B2420" stroke-width="3" stroke-linecap="round"/>`,
    wire: `<rect x="6" y="17" width="36" height="14" rx="7" fill="#F4A422" stroke="#2B2420" stroke-width="3"/>
           <circle cx="15" cy="24" r="2.5" fill="#2B2420"/>
           <circle cx="24" cy="24" r="2.5" fill="#2B2420"/>
           <circle cx="33" cy="24" r="2.5" fill="#2B2420"/>`,
    circuit: `<rect x="8" y="10" width="32" height="28" rx="4" fill="none" stroke="#2B2420" stroke-width="3"/>
              <circle cx="24" cy="10" r="5" fill="#F4A422" stroke="#2B2420" stroke-width="2.5"/>
              <line x1="20" y1="38" x2="20" y2="33" stroke="#E2553B" stroke-width="3"/>
              <line x1="27" y1="41" x2="27" y2="35" stroke="#2B2420" stroke-width="3"/>`,
    bill: `<rect x="10" y="6" width="28" height="36" rx="4" fill="#FFF2C6" stroke="#2B2420" stroke-width="3"/>
           <path d="M25,13 L18,25 L24,25 L22,35 L30,22 L24,22 Z" fill="#E2553B" stroke="#2B2420" stroke-width="1.5"/>`,
    magnet: `<path d="M14,10 V26 C14,34 34,34 34,26 V10" fill="none" stroke="#E2553B" stroke-width="8" stroke-linecap="butt"/>
             <path d="M14,10 V26 C14,34 34,34 34,26 V10" fill="none" stroke="#2B2420" stroke-width="2"/>
             <rect x="10" y="7" width="8" height="6" fill="#FFF8EC" stroke="#2B2420" stroke-width="2.5"/>
             <rect x="30" y="7" width="8" height="6" fill="#3E9B4F" stroke="#2B2420" stroke-width="2.5"/>`
  };
  const inner = icons[type] || icons.wire;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}
