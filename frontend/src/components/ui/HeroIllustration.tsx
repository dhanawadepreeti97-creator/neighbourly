export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1440 810"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* ── Sky ── */}
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4ecd9" />
          <stop offset="100%" stopColor="#f5f0e8" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8b99a" />
          <stop offset="100%" stopColor="#b5a085" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a9e68" />
          <stop offset="100%" stopColor="#3d7a4e" />
        </linearGradient>
        <linearGradient id="roofA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c0392b" />
          <stop offset="100%" stopColor="#922b21" />
        </linearGradient>
        <linearGradient id="roofB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2e7d32" />
          <stop offset="100%" stopColor="#1b5e20" />
        </linearGradient>
        <linearGradient id="roofC" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e67e22" />
          <stop offset="100%" stopColor="#b05916" />
        </linearGradient>
        <linearGradient id="roofD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1565c0" />
          <stop offset="100%" stopColor="#0d47a1" />
        </linearGradient>
        <linearGradient id="skin1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4a261" />
          <stop offset="100%" stopColor="#e07b3a" />
        </linearGradient>
        <linearGradient id="skin2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c68642" />
          <stop offset="100%" stopColor="#a0522d" />
        </linearGradient>
        <linearGradient id="skin3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4956a" />
          <stop offset="100%" stopColor="#b5693a" />
        </linearGradient>
        <linearGradient id="path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4b896" />
          <stop offset="100%" stopColor="#b89878" />
        </linearGradient>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="2" dy="4" stdDeviation="4" floodColor="#00000022" />
        </filter>
        <filter id="softShadow">
          <feDropShadow dx="1" dy="2" stdDeviation="3" floodColor="#00000018" />
        </filter>
      </defs>

      {/* Sky background */}
      <rect width="1440" height="810" fill="url(#sky)" />

      {/* Soft sun glow */}
      <ellipse cx="1200" cy="120" rx="160" ry="120" fill="#fff8e1" opacity="0.5" />
      <ellipse cx="1200" cy="120" rx="80" ry="65" fill="#ffe082" opacity="0.4" />
      <circle cx="1200" cy="120" r="42" fill="#ffd54f" opacity="0.55" />

      {/* Distant cloud 1 */}
      <g opacity="0.8">
        <ellipse cx="300" cy="95" rx="72" ry="28" fill="white" />
        <ellipse cx="255" cy="102" rx="42" ry="22" fill="white" />
        <ellipse cx="345" cy="105" rx="36" ry="18" fill="white" />
      </g>
      {/* Distant cloud 2 */}
      <g opacity="0.7">
        <ellipse cx="820" cy="70" rx="90" ry="32" fill="white" />
        <ellipse cx="770" cy="78" rx="52" ry="24" fill="white" />
        <ellipse cx="870" cy="80" rx="44" ry="20" fill="white" />
      </g>
      {/* Distant cloud 3 */}
      <g opacity="0.6">
        <ellipse cx="1300" cy="55" rx="78" ry="26" fill="white" />
        <ellipse cx="1255" cy="62" rx="45" ry="20" fill="white" />
        <ellipse cx="1345" cy="64" rx="38" ry="17" fill="white" />
      </g>

      {/* ── Far background hills ── */}
      <ellipse cx="720" cy="440" rx="900" ry="200" fill="#a8c5a0" opacity="0.35" />
      <ellipse cx="200" cy="460" rx="400" ry="160" fill="#8db88a" opacity="0.3" />
      <ellipse cx="1300" cy="430" rx="380" ry="150" fill="#8db88a" opacity="0.3" />

      {/* ── Ground / street ── */}
      {/* Main pavement */}
      <rect x="0" y="570" width="1440" height="240" fill="url(#ground)" />
      {/* Sidewalk strip */}
      <rect x="0" y="570" width="1440" height="34" fill="#e8d8c0" />
      {/* Street */}
      <rect x="0" y="604" width="1440" height="80" fill="#b0a090" />
      {/* Road markings */}
      <rect x="0" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="200" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="400" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="600" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="800" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="1000" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      <rect x="1200" y="641" width="140" height="6" rx="3" fill="#e8d8c0" opacity="0.6" />
      {/* Grass strip in front of houses */}
      <rect x="0" y="490" width="1440" height="84" fill="url(#grass)" />
      {/* Fence line */}
      <rect x="0" y="490" width="1440" height="5" fill="#6b8f5e" opacity="0.6" />

      {/* ── BACKGROUND HOUSES (distant row) ── */}

      {/* House BG-1 — small red-roof */}
      <g opacity="0.6">
        <rect x="60" y="370" width="110" height="135" rx="2" fill="#f5e6d0" />
        <polygon points="60,370 115,318 170,370" fill="url(#roofA)" />
        <rect x="85" y="405" width="28" height="35" rx="2" fill="#a8d5b5" />
        <rect x="125" y="398" width="22" height="20" rx="2" fill="#a8d5b5" opacity="0.8" />
        <rect x="88" y="395" width="22" height="15" rx="1" fill="#7ec8a0" opacity="0.5" />
      </g>

      {/* House BG-2 — green roof */}
      <g opacity="0.6">
        <rect x="195" y="355" width="130" height="150" rx="2" fill="#ede0cc" />
        <polygon points="195,355 260,298 325,355" fill="url(#roofB)" />
        <rect x="220" y="395" width="32" height="40" rx="2" fill="#90c4a8" />
        <rect x="265" y="388" width="26" height="24" rx="2" fill="#90c4a8" opacity="0.8" />
        <rect x="218" y="383" width="28" height="16" rx="1" fill="#6aab88" opacity="0.5" />
      </g>

      {/* House BG-3 — orange roof bg */}
      <g opacity="0.55">
        <rect x="1080" y="365" width="115" height="140" rx="2" fill="#f0e4d0" />
        <polygon points="1080,365 1138,312 1195,365" fill="url(#roofC)" />
        <rect x="1105" y="400" width="28" height="38" rx="2" fill="#a8c8b0" />
        <rect x="1145" y="393" width="24" height="22" rx="2" fill="#a8c8b0" opacity="0.8" />
      </g>

      {/* House BG-4 — blue roof */}
      <g opacity="0.55">
        <rect x="1220" y="350" width="125" height="155" rx="2" fill="#ebd8c2" />
        <polygon points="1220,350 1283,292 1345,350" fill="url(#roofD)" />
        <rect x="1245" y="388" width="30" height="42" rx="2" fill="#8bbfaa" />
        <rect x="1288" y="381" width="25" height="25" rx="2" fill="#8bbfaa" opacity="0.8" />
      </g>

      {/* ── BACKGROUND TREES (distant) ── */}
      {/* Tree B1 */}
      <g opacity="0.65">
        <rect x="384" y="418" width="12" height="75" fill="#8B6914" />
        <ellipse cx="390" cy="395" rx="38" ry="44" fill="#4a8c5c" />
        <ellipse cx="378" cy="405" rx="24" ry="28" fill="#5aa068" />
      </g>
      {/* Tree B2 */}
      <g opacity="0.65">
        <rect x="1044" y="420" width="12" height="72" fill="#8B6914" />
        <ellipse cx="1050" cy="398" rx="36" ry="42" fill="#4a8c5c" />
        <ellipse cx="1038" cy="408" rx="22" ry="26" fill="#5aa068" />
      </g>

      {/* ── MAIN FOREGROUND HOUSES ── */}

      {/* === HOUSE LEFT — warm ochre === */}
      <g filter="url(#shadow)">
        {/* Body */}
        <rect x="380" y="295" width="230" height="280" rx="3" fill="#f5deb3" />
        {/* Roof */}
        <polygon points="360,295 495,198 630,295" fill="#c0392b" />
        <polygon points="360,295 495,198 630,295" fill="#a93226" opacity="0.3" />
        {/* Chimney */}
        <rect x="520" y="205" width="22" height="48" rx="2" fill="#8b7355" />
        <rect x="516" y="201" width="30" height="8" rx="2" fill="#7a6245" />
        {/* Main door */}
        <rect x="460" y="430" width="70" height="90" rx="4" fill="#6b4423" />
        <rect x="463" y="433" width="30" height="45" rx="2" fill="#7a4f2a" />
        <rect x="497" y="433" width="30" height="45" rx="2" fill="#7a4f2a" />
        <circle cx="493" cy="480" r="4" fill="#d4a96a" />
        <circle cx="497" cy="480" r="4" fill="#d4a96a" />
        {/* Door arch */}
        <path d="M460,450 Q495,420 530,450" fill="none" stroke="#5a3518" strokeWidth="3" />
        {/* Windows */}
        <rect x="398" y="335" width="75" height="62" rx="3" fill="#a8d8ea" />
        <rect x="398" y="335" width="75" height="62" rx="3" fill="none" stroke="#8b7355" strokeWidth="3" />
        <line x1="436" y1="335" x2="436" y2="397" stroke="#8b7355" strokeWidth="2" />
        <line x1="398" y1="366" x2="473" y2="366" stroke="#8b7355" strokeWidth="2" />
        <rect x="520" y="335" width="75" height="62" rx="3" fill="#a8d8ea" />
        <rect x="520" y="335" width="75" height="62" rx="3" fill="none" stroke="#8b7355" strokeWidth="3" />
        <line x1="558" y1="335" x2="558" y2="397" stroke="#8b7355" strokeWidth="2" />
        <line x1="520" y1="366" x2="595" y2="366" stroke="#8b7355" strokeWidth="2" />
        {/* Flower box under left window */}
        <rect x="396" y="396" width="79" height="14" rx="3" fill="#8b4513" />
        <ellipse cx="410" cy="394" rx="7" ry="9" fill="#e74c3c" />
        <ellipse cx="425" cy="392" rx="7" ry="9" fill="#f39c12" />
        <ellipse cx="440" cy="394" rx="7" ry="9" fill="#e74c3c" />
        <ellipse cx="455" cy="392" rx="7" ry="9" fill="#f39c12" />
        <ellipse cx="468" cy="394" rx="7" ry="9" fill="#e74c3c" />
        {/* Light reflection on windows */}
        <rect x="403" y="339" width="14" height="8" rx="2" fill="white" opacity="0.45" />
        <rect x="525" y="339" width="14" height="8" rx="2" fill="white" opacity="0.45" />
      </g>

      {/* === HOUSE CENTRE — cream with green roof === */}
      <g filter="url(#shadow)">
        <rect x="620" y="270" width="200" height="305" rx="3" fill="#fef9f0" />
        <polygon points="600,270 720,172 840,270" fill="#2e7d32" />
        <polygon points="600,270 720,172 840,270" fill="#1b5e20" opacity="0.3" />
        {/* Chimney */}
        <rect x="742" y="185" width="20" height="46" rx="2" fill="#9e9e9e" />
        <rect x="738" y="181" width="28" height="8" rx="2" fill="#757575" />
        {/* Main door */}
        <rect x="675" y="420" width="65" height="100" rx="4" fill="#4e342e" />
        <rect x="677" y="422" width="28" height="50" rx="2" fill="#5d4037" />
        <rect x="708" y="422" width="28" height="50" rx="2" fill="#5d4037" />
        <circle cx="705" cy="475" r="4" fill="#ffcc80" />
        <circle cx="709" cy="475" r="4" fill="#ffcc80" />
        {/* Door window */}
        <rect x="690" y="430" width="36" height="26" rx="3" fill="#a8d8ea" opacity="0.8" />
        {/* Windows */}
        <rect x="632" y="308" width="70" height="58" rx="3" fill="#a8d8ea" />
        <rect x="632" y="308" width="70" height="58" rx="3" fill="none" stroke="#9e9e9e" strokeWidth="3" />
        <line x1="667" y1="308" x2="667" y2="366" stroke="#9e9e9e" strokeWidth="2" />
        <line x1="632" y1="337" x2="702" y2="337" stroke="#9e9e9e" strokeWidth="2" />
        <rect x="740" y="308" width="70" height="58" rx="3" fill="#a8d8ea" />
        <rect x="740" y="308" width="70" height="58" rx="3" fill="none" stroke="#9e9e9e" strokeWidth="3" />
        <line x1="775" y1="308" x2="775" y2="366" stroke="#9e9e9e" strokeWidth="2" />
        <line x1="740" y1="337" x2="810" y2="337" stroke="#9e9e9e" strokeWidth="2" />
        {/* Flower boxes */}
        <rect x="630" y="365" width="74" height="13" rx="3" fill="#8b4513" />
        <ellipse cx="643" cy="363" rx="6" ry="8" fill="#9b59b6" />
        <ellipse cx="657" cy="361" rx="6" ry="8" fill="#f39c12" />
        <ellipse cx="671" cy="363" rx="6" ry="8" fill="#9b59b6" />
        <ellipse cx="685" cy="361" rx="6" ry="8" fill="#f39c12" />
        {/* Potted plant beside door */}
        <rect x="651" y="502" width="18" height="20" rx="3" fill="#8b6914" />
        <ellipse cx="660" cy="498" rx="18" ry="22" fill="#2e7d32" />
        <ellipse cx="650" cy="492" rx="12" ry="14" fill="#388e3c" />
        <ellipse cx="672" cy="494" rx="10" ry="12" fill="#388e3c" />
        {/* Light on windows */}
        <rect x="637" y="312" width="12" height="7" rx="2" fill="white" opacity="0.45" />
        <rect x="745" y="312" width="12" height="7" rx="2" fill="white" opacity="0.45" />
      </g>

      {/* === HOUSE RIGHT — sage green walls === */}
      <g filter="url(#shadow)">
        <rect x="830" y="308" width="210" height="267" rx="3" fill="#e8f5e9" />
        <polygon points="810,308 935,215 1060,308" fill="#e67e22" />
        <polygon points="810,308 935,215 1060,308" fill="#b05916" opacity="0.3" />
        {/* Chimney */}
        <rect x="952" y="224" width="20" height="45" rx="2" fill="#8b7355" />
        <rect x="948" y="220" width="28" height="8" rx="2" fill="#7a6245" />
        {/* Door */}
        <rect x="890" y="428" width="62" height="92" rx="4" fill="#37474f" />
        <rect x="892" y="430" width="26" height="48" rx="2" fill="#455a64" />
        <rect x="921" y="430" width="26" height="48" rx="2" fill="#455a64" />
        <circle cx="918" cy="478" r="4" fill="#ffcc80" />
        <circle cx="922" cy="478" r="4" fill="#ffcc80" />
        {/* Windows */}
        <rect x="840" y="345" width="68" height="56" rx="3" fill="#a8d8ea" />
        <rect x="840" y="345" width="68" height="56" rx="3" fill="none" stroke="#78909c" strokeWidth="3" />
        <line x1="874" y1="345" x2="874" y2="401" stroke="#78909c" strokeWidth="2" />
        <line x1="840" y1="373" x2="908" y2="373" stroke="#78909c" strokeWidth="2" />
        <rect x="955" y="345" width="68" height="56" rx="3" fill="#a8d8ea" />
        <rect x="955" y="345" width="68" height="56" rx="3" fill="none" stroke="#78909c" strokeWidth="3" />
        <line x1="989" y1="345" x2="989" y2="401" stroke="#78909c" strokeWidth="2" />
        <line x1="955" y1="373" x2="1023" y2="373" stroke="#78909c" strokeWidth="2" />
        {/* Flower box */}
        <rect x="838" y="400" width="72" height="13" rx="3" fill="#6d4c41" />
        <ellipse cx="851" cy="398" rx="6" ry="8" fill="#e91e63" />
        <ellipse cx="864" cy="396" rx="6" ry="8" fill="#ffeb3b" />
        <ellipse cx="877" cy="398" rx="6" ry="8" fill="#e91e63" />
        <ellipse cx="890" cy="396" rx="6" ry="8" fill="#ffeb3b" />
        {/* Light reflections */}
        <rect x="845" y="349" width="12" height="7" rx="2" fill="white" opacity="0.45" />
        <rect x="960" y="349" width="12" height="7" rx="2" fill="white" opacity="0.45" />
      </g>

      {/* ── FOREGROUND TREES ── */}
      {/* Tree left */}
      <g filter="url(#softShadow)">
        <rect x="328" y="425" width="16" height="130" rx="4" fill="#7d5e2a" />
        <ellipse cx="336" cy="395" rx="58" ry="68" fill="#3d7a4e" />
        <ellipse cx="316" cy="412" rx="38" ry="44" fill="#4a8c5c" />
        <ellipse cx="358" cy="408" rx="35" ry="42" fill="#4a8c5c" />
        <ellipse cx="336" cy="376" rx="40" ry="36" fill="#5aa068" />
      </g>
      {/* Tree right */}
      <g filter="url(#softShadow)">
        <rect x="1095" y="425" width="16" height="130" rx="4" fill="#7d5e2a" />
        <ellipse cx="1103" cy="392" rx="60" ry="70" fill="#3d7a4e" />
        <ellipse cx="1082" cy="410" rx="40" ry="46" fill="#4a8c5c" />
        <ellipse cx="1125" cy="406" rx="36" ry="44" fill="#4a8c5c" />
        <ellipse cx="1103" cy="373" rx="42" ry="38" fill="#5aa068" />
      </g>
      {/* Shrub left */}
      <ellipse cx="400" cy="494" rx="40" ry="22" fill="#4a8c5c" />
      <ellipse cx="430" cy="490" rx="28" ry="18" fill="#5aa068" />
      {/* Shrub right */}
      <ellipse cx="1040" cy="494" rx="38" ry="20" fill="#4a8c5c" />
      <ellipse cx="1010" cy="490" rx="26" ry="17" fill="#5aa068" />

      {/* ── BICYCLE (leaning on fence, left side) ── */}
      <g transform="translate(378, 498)" filter="url(#softShadow)">
        {/* Wheels */}
        <circle cx="0" cy="46" r="28" fill="none" stroke="#2d2d2d" strokeWidth="3.5" />
        <circle cx="70" cy="46" r="28" fill="none" stroke="#2d2d2d" strokeWidth="3.5" />
        {/* Spokes */}
        <line x1="0" y1="18" x2="0" y2="74" stroke="#555" strokeWidth="1.5" />
        <line x1="-28" y1="46" x2="28" y2="46" stroke="#555" strokeWidth="1.5" />
        <line x1="-20" y1="26" x2="20" y2="66" stroke="#555" strokeWidth="1.5" />
        <line x1="20" y1="26" x2="-20" y2="66" stroke="#555" strokeWidth="1.5" />
        <line x1="70" y1="18" x2="70" y2="74" stroke="#555" strokeWidth="1.5" />
        <line x1="42" y1="46" x2="98" y2="46" stroke="#555" strokeWidth="1.5" />
        <line x1="50" y1="26" x2="90" y2="66" stroke="#555" strokeWidth="1.5" />
        <line x1="90" y1="26" x2="50" y2="66" stroke="#555" strokeWidth="1.5" />
        {/* Hubs */}
        <circle cx="0" cy="46" r="4" fill="#888" />
        <circle cx="70" cy="46" r="4" fill="#888" />
        {/* Frame */}
        <line x1="0" y1="46" x2="35" y2="18" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
        <line x1="35" y1="18" x2="70" y2="46" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
        <line x1="0" y1="46" x2="35" y2="30" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
        <line x1="35" y1="30" x2="35" y2="18" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        {/* Seat */}
        <line x1="35" y1="18" x2="30" y2="8" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        <rect x="22" y="4" width="20" height="7" rx="3.5" fill="#4e342e" />
        {/* Handlebars */}
        <line x1="70" y1="46" x2="72" y2="22" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        <line x1="64" y1="19" x2="82" y2="19" stroke="#2d2d2d" strokeWidth="3" strokeLinecap="round" />
        {/* Basket on front */}
        <rect x="72" y="19" width="20" height="16" rx="3" fill="#c8a96e" />
        <line x1="72" y1="22" x2="92" y2="22" stroke="#a0824a" strokeWidth="1" />
        <line x1="72" y1="26" x2="92" y2="26" stroke="#a0824a" strokeWidth="1" />
        <line x1="72" y1="30" x2="92" y2="30" stroke="#a0824a" strokeWidth="1" />
        {/* Leaves in basket */}
        <ellipse cx="78" cy="17" rx="5" ry="7" fill="#4a8c5c" transform="rotate(-15,78,17)" />
        <ellipse cx="86" cy="16" rx="5" ry="7" fill="#2e7d32" transform="rotate(10,86,16)" />
      </g>

      {/* ── TOOLBOX (on ground, between characters) ── */}
      <g transform="translate(694, 538)" filter="url(#softShadow)">
        {/* Box body */}
        <rect x="0" y="14" width="72" height="44" rx="5" fill="#e53935" />
        {/* Box lid */}
        <rect x="0" y="8" width="72" height="18" rx="4" fill="#c62828" />
        {/* Handle */}
        <path d="M24,8 Q36,-2 48,8" fill="none" stroke="#b71c1c" strokeWidth="5" strokeLinecap="round" />
        {/* Latch */}
        <rect x="30" y="20" width="12" height="8" rx="2" fill="#ffcc02" />
        {/* Tool compartments hint */}
        <rect x="6" y="36" width="18" height="14" rx="2" fill="#ef9a9a" opacity="0.6" />
        <rect x="28" y="36" width="18" height="14" rx="2" fill="#ef9a9a" opacity="0.6" />
        <rect x="50" y="36" width="16" height="14" rx="2" fill="#ef9a9a" opacity="0.6" />
        {/* Wrench sticking out */}
        <rect x="52" y="2" width="8" height="22" rx="3" fill="#78909c" transform="rotate(15,56,13)" />
        <circle cx="55" cy="2" r="5" fill="#546e7a" />
        {/* Screwdriver sticking out */}
        <rect x="32" y="0" width="6" height="20" rx="2" fill="#f57c00" />
        <rect x="32" y="15" width="6" height="8" rx="1" fill="#ffcc02" />
      </g>

      {/* ── POTTED PLANT (right side) ── */}
      <g transform="translate(1000, 498)">
        <rect x="18" y="50" width="50" height="40" rx="5" fill="#c0392b" />
        <rect x="12" y="44" width="62" height="14" rx="4" fill="#e74c3c" />
        <ellipse cx="43" cy="24" rx="28" ry="32" fill="#2e7d32" />
        <ellipse cx="27" cy="32" rx="18" ry="22" fill="#388e3c" />
        <ellipse cx="58" cy="30" rx="16" ry="20" fill="#388e3c" />
        <ellipse cx="43" cy="8" rx="18" ry="16" fill="#4caf50" />
        <ellipse cx="38" cy="2" rx="8" ry="10" fill="#66bb6a" />
        <ellipse cx="50" cy="4" rx="7" ry="9" fill="#66bb6a" />
      </g>

      {/* ══════════════════════════════════════════════════ */}
      {/* ── CHARACTERS ── */}
      {/* ══════════════════════════════════════════════════ */}

      {/* === CHARACTER A — woman handing over toolbox, centre-left === */}
      <g transform="translate(620, 365)">
        {/* Shadow */}
        <ellipse cx="52" cy="180" rx="38" ry="8" fill="#00000022" />
        {/* Legs */}
        <rect x="34" y="138" width="18" height="48" rx="6" fill="#1565c0" />
        <rect x="56" y="138" width="18" height="48" rx="6" fill="#1a237e" />
        {/* Shoes */}
        <ellipse cx="43" cy="186" rx="12" ry="6" fill="#212121" />
        <ellipse cx="65" cy="186" rx="12" ry="6" fill="#212121" />
        {/* Torso */}
        <rect x="26" y="82" width="56" height="64" rx="12" fill="#e91e63" />
        {/* Collar */}
        <path d="M46,82 Q54,70 62,82" fill="#c2185b" />
        {/* Left arm — reaching forward with toolbox */}
        <rect x="4" y="88" width="24" height="14" rx="7" fill="url(#skin1)" transform="rotate(30,16,95)" />
        {/* Right arm — natural */}
        <rect x="78" y="88" width="24" height="14" rx="7" fill="url(#skin1)" transform="rotate(-20,90,95)" />
        {/* Neck */}
        <rect x="44" y="66" width="20" height="20" rx="8" fill="url(#skin1)" />
        {/* Head */}
        <ellipse cx="54" cy="50" rx="26" ry="28" fill="url(#skin1)" />
        {/* Hair */}
        <ellipse cx="54" cy="30" rx="26" ry="16" fill="#3e2723" />
        <ellipse cx="30" cy="46" rx="9" ry="18" fill="#3e2723" />
        <ellipse cx="78" cy="44" rx="8" ry="16" fill="#3e2723" />
        {/* Eyes */}
        <ellipse cx="44" cy="50" rx="4.5" ry="5" fill="white" />
        <ellipse cx="64" cy="50" rx="4.5" ry="5" fill="white" />
        <circle cx="46" cy="51" r="2.5" fill="#3e2723" />
        <circle cx="66" cy="51" r="2.5" fill="#3e2723" />
        <circle cx="47" cy="50" r="1" fill="white" />
        <circle cx="67" cy="50" r="1" fill="white" />
        {/* Smile */}
        <path d="M44,60 Q54,68 64,60" fill="none" stroke="#c0694a" strokeWidth="2.5" strokeLinecap="round" />
        {/* Earring */}
        <circle cx="28" cy="52" r="3" fill="#ffd700" />
        {/* Dupatta / scarf */}
        <path d="M26,82 Q10,110 14,140" fill="none" stroke="#9c27b0" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      </g>

      {/* === CHARACTER B — man receiving, smiling, centre === */}
      <g transform="translate(730, 348)">
        {/* Shadow */}
        <ellipse cx="52" cy="200" rx="42" ry="9" fill="#00000020" />
        {/* Legs */}
        <rect x="30" y="155" width="20" height="52" rx="7" fill="#4e342e" />
        <rect x="54" y="155" width="20" height="52" rx="7" fill="#3e2723" />
        {/* Shoes */}
        <ellipse cx="40" cy="207" rx="14" ry="6" fill="#1a1a1a" />
        <ellipse cx="64" cy="207" rx="14" ry="6" fill="#1a1a1a" />
        {/* Torso */}
        <rect x="22" y="94" width="60" height="68" rx="13" fill="#e8f5e9" />
        {/* Shirt collar / buttons */}
        <line x1="52" y1="94" x2="52" y2="148" stroke="#c8e6c9" strokeWidth="2" />
        <circle cx="52" cy="108" r="2" fill="#a5d6a7" />
        <circle cx="52" cy="120" r="2" fill="#a5d6a7" />
        <circle cx="52" cy="132" r="2" fill="#a5d6a7" />
        {/* Belt */}
        <rect x="22" y="155" width="60" height="9" rx="3" fill="#5d4037" />
        <rect x="44" y="155" width="16" height="9" rx="2" fill="#795548" />
        {/* Left arm — reaching out to receive */}
        <rect x="0" y="96" width="26" height="15" rx="7" fill="url(#skin2)" transform="rotate(-25,13,103)" />
        {/* Right arm — relaxed at side */}
        <rect x="80" y="100" width="22" height="14" rx="7" fill="url(#skin2)" transform="rotate(12,91,107)" />
        {/* Neck */}
        <rect x="42" y="76" width="20" height="22" rx="8" fill="url(#skin2)" />
        {/* Head */}
        <ellipse cx="52" cy="56" rx="28" ry="30" fill="url(#skin2)" />
        {/* Hair */}
        <ellipse cx="52" cy="30" rx="28" ry="14" fill="#212121" />
        <ellipse cx="26" cy="50" rx="8" ry="14" fill="#212121" />
        {/* Eyes */}
        <ellipse cx="41" cy="54" rx="5" ry="5.5" fill="white" />
        <ellipse cx="63" cy="54" rx="5" ry="5.5" fill="white" />
        <circle cx="43" cy="55" r="2.8" fill="#3e2723" />
        <circle cx="65" cy="55" r="2.8" fill="#3e2723" />
        <circle cx="44" cy="54" r="1.1" fill="white" />
        <circle cx="66" cy="54" r="1.1" fill="white" />
        {/* Eyebrows — raised / happy */}
        <path d="M37,46 Q41,42 45,46" fill="none" stroke="#3e2723" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M59,46 Q63,42 67,46" fill="none" stroke="#3e2723" strokeWidth="2.5" strokeLinecap="round" />
        {/* Big smile */}
        <path d="M39,65 Q52,76 65,65" fill="none" stroke="#a0522d" strokeWidth="2.8" strokeLinecap="round" />
        {/* Teeth hint */}
        <path d="M42,66 Q52,72 62,66" fill="white" opacity="0.55" />
        {/* Moustache */}
        <path d="M41,63 Q52,68 63,63" fill="#3e2723" opacity="0.5" />
      </g>

      {/* === CHARACTER C — older woman, right, with plant === */}
      <g transform="translate(975, 372)">
        {/* Shadow */}
        <ellipse cx="46" cy="178" rx="35" ry="7" fill="#00000020" />
        {/* Legs */}
        <rect x="28" y="136" width="18" height="46" rx="7" fill="#6a1b9a" />
        <rect x="50" y="136" width="18" height="46" rx="7" fill="#4a148c" />
        {/* Shoes */}
        <ellipse cx="37" cy="182" rx="12" ry="6" fill="#1a1a1a" />
        <ellipse cx="59" cy="182" rx="12" ry="6" fill="#1a1a1a" />
        {/* Saree / skirt */}
        <path d="M22,120 Q46,152 90,135 Q90,155 22,165 Z" fill="#f3e5f5" opacity="0.8" />
        {/* Torso */}
        <rect x="22" y="78" width="52" height="62" rx="11" fill="#ce93d8" />
        {/* Dupatta */}
        <path d="M22,78 Q2,105 8,140" fill="none" stroke="#ab47bc" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
        {/* Right arm — holding plant */}
        <rect x="70" y="84" width="26" height="14" rx="7" fill="url(#skin3)" transform="rotate(-35,83,91)" />
        {/* Left arm */}
        <rect x="0" y="90" width="24" height="14" rx="7" fill="url(#skin3)" transform="rotate(25,12,97)" />
        {/* Neck */}
        <rect x="36" y="62" width="20" height="20" rx="8" fill="url(#skin3)" />
        {/* Head */}
        <ellipse cx="46" cy="46" rx="24" ry="27" fill="url(#skin3)" />
        {/* Hair — grey bun */}
        <ellipse cx="46" cy="26" rx="24" ry="12" fill="#9e9e9e" />
        <ellipse cx="46" cy="20" rx="14" ry="10" fill="#bdbdbd" />
        <ellipse cx="46" cy="15" rx="9" ry="8" fill="#e0e0e0" />
        {/* Bindi */}
        <circle cx="46" cy="36" r="3" fill="#e53935" />
        {/* Eyes */}
        <ellipse cx="36" cy="46" rx="4" ry="4.5" fill="white" />
        <ellipse cx="56" cy="46" rx="4" ry="4.5" fill="white" />
        <circle cx="38" cy="47" r="2.2" fill="#3e2723" />
        <circle cx="58" cy="47" r="2.2" fill="#3e2723" />
        <circle cx="39" cy="46" r="0.9" fill="white" />
        <circle cx="59" cy="46" r="0.9" fill="white" />
        {/* Smile — warm wrinkle lines */}
        <path d="M34,57 Q46,65 58,57" fill="none" stroke="#b06040" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M28,50 Q26,54 28,57" fill="none" stroke="#c07850" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <path d="M64,50 Q66,54 64,57" fill="none" stroke="#c07850" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        {/* Nose ring */}
        <circle cx="40" cy="52" r="2" fill="none" stroke="#ffd700" strokeWidth="1.5" />
      </g>

      {/* ── SPEECH BUBBLE / floating leaf deco ── */}
      <g transform="translate(660, 330)" opacity="0.9">
        <rect x="0" y="0" width="90" height="32" rx="16" fill="white" />
        <polygon points="18,32 10,46 32,32" fill="white" />
        <text x="45" y="21" textAnchor="middle" fontFamily="Manrope,system-ui,sans-serif" fontSize="12" fontWeight="700" fill="#16a34a">Thanks! 😊</text>
      </g>

      {/* ── FLOATING EMOJI HEARTS (ambient) ── */}
      <text x="590" y="360" fontSize="22" opacity="0.7">💚</text>
      <text x="840" y="325" fontSize="18" opacity="0.65">🏡</text>
      <text x="1100" y="350" fontSize="20" opacity="0.6">🌿</text>

      {/* ── FENCE (front) ── */}
      {/* Left fence section */}
      <g fill="#f5deb3" stroke="#d4b896" strokeWidth="1.5">
        <rect x="0" y="498" width="360" height="6" rx="3" />
        <rect x="0" y="518" width="360" height="6" rx="3" />
        {[0,22,44,66,88,110,132,154,176,198,220,242,264,286,308,330].map((x, i) => (
          <rect key={i} x={x} y="490" width="10" height="40" rx="2" />
        ))}
      </g>
      {/* Right fence section */}
      <g fill="#f5deb3" stroke="#d4b896" strokeWidth="1.5">
        <rect x="1100" y="498" width="340" height="6" rx="3" />
        <rect x="1100" y="518" width="340" height="6" rx="3" />
        {[1100,1122,1144,1166,1188,1210,1232,1254,1276,1298,1320,1342,1364,1386,1408].map((x, i) => (
          <rect key={i} x={x} y="490" width="10" height="40" rx="2" />
        ))}
      </g>

      {/* ── LAMP POST ── */}
      <g transform="translate(570, 395)">
        <rect x="8" y="0" width="8" height="175" rx="4" fill="#546e7a" />
        <ellipse cx="12" cy="-4" rx="22" ry="9" fill="#78909c" />
        <ellipse cx="12" cy="-4" rx="16" ry="6" fill="#fff8e1" opacity="0.9" />
        <circle cx="12" cy="-4" r="5" fill="#fff176" />
        {/* Glow */}
        <ellipse cx="12" cy="-4" rx="30" ry="24" fill="#fff9c4" opacity="0.18" />
        <rect x="4" y="168" width="16" height="10" rx="3" fill="#455a64" />
      </g>

      {/* ── LAMP POST RIGHT ── */}
      <g transform="translate(1180, 405)">
        <rect x="8" y="0" width="8" height="165" rx="4" fill="#546e7a" />
        <ellipse cx="12" cy="-4" rx="22" ry="9" fill="#78909c" />
        <ellipse cx="12" cy="-4" rx="16" ry="6" fill="#fff8e1" opacity="0.9" />
        <circle cx="12" cy="-4" r="5" fill="#fff176" />
        <ellipse cx="12" cy="-4" rx="30" ry="24" fill="#fff9c4" opacity="0.15" />
        <rect x="4" y="158" width="16" height="10" rx="3" fill="#455a64" />
      </g>

      {/* ── FOREGROUND GROUND DETAILS ── */}
      {/* Cobblestone hints on path */}
      {[
        [480,576],[510,582],[540,575],[570,581],[600,576],[630,580],
        [660,575],[700,580],[740,575],[780,580],[820,576],[860,581],
        [900,575],[940,580],[980,576],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="14" ry="6" fill="#d4b896" opacity="0.45" />
      ))}

      {/* ── FLOWERS on grass strip ── */}
      {[
        { x: 450, y: 510, c: '#e74c3c' },
        { x: 480, y: 507, c: '#f39c12' },
        { x: 510, y: 511, c: '#9b59b6' },
        { x: 540, y: 508, c: '#e74c3c' },
        { x: 890, y: 509, c: '#f39c12' },
        { x: 920, y: 506, c: '#9b59b6' },
        { x: 950, y: 510, c: '#e74c3c' },
        { x: 980, y: 507, c: '#f39c12' },
      ].map(({ x, y, c }, i) => (
        <g key={i}>
          <line x1={x} y1={y} x2={x} y2={y + 12} stroke="#4a8c5c" strokeWidth="2" />
          <circle cx={x} cy={y} r="6" fill={c} />
          <circle cx={x} cy={y} r="3" fill="#fff9c4" />
        </g>
      ))}
    </svg>
  );
}
