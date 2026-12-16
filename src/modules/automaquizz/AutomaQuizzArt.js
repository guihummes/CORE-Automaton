/**
 * AutomaQuizzArt.js — Vector SVG renderers for:
 * - Prof. Álvaro (fair skin, messy short black hair with neon pink bangs, black #050508 glasses, idle/happy/sad layers)
 * - All 50 die-cut collectible stickers
 * - Progressive chain link SVG
 */

let _svgUidCounter = 0;

export function renderAlvaroSVG() {
  const uid = `alv_${++_svgUidCounter}`;
  return `
    <svg viewBox="0 0 200 210" class="aq-alvaro-svg" xmlns="http://www.w3.org/2000/svg" aria-label="Prof. Álvaro">
      <defs>
        <linearGradient id="${uid}_coat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#090d16"/>
        </linearGradient>
        <linearGradient id="${uid}_bang" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff6ba8"/>
          <stop offset="55%" stop-color="#ff2a85"/>
          <stop offset="100%" stop-color="#c2185b"/>
        </linearGradient>
        <linearGradient id="${uid}_lens" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
        </linearGradient>
      </defs>

      <circle cx="100" cy="95" r="72" fill="#00f5d4" fill-opacity="0.06"/>
      <circle cx="100" cy="95" r="56" stroke="#ff2a85" stroke-opacity="0.25" stroke-width="1" stroke-dasharray="4 4" fill="none"/>

      <!-- Cabelo Traseiro Preto Bagunçado -->
      <path d="M44 105 C35 72, 52 34, 100 30 C148 34, 165 72, 156 105 L162 115 L146 112 L54 112 L38 115 Z" fill="#0d0f17"/>

      <!-- Pescoço -->
      <path d="M84 148 L84 176 L116 176 L116 148 Z" fill="#f8e5dc"/>
      <path d="M84 148 Q100 162 116 148 L116 158 Q100 168 84 158 Z" fill="#e5c4b5"/>

      <!-- Jaleco / Jaqueta -->
      <path d="M32 210 C38 176, 62 166, 84 166 L100 186 L116 166 C138 166, 162 176, 168 210 Z" fill="url(#${uid}_coat)" stroke="#00f5d4" stroke-width="1.5"/>
      <path d="M74 166 L86 192 L100 184 L114 192 L126 166" fill="none" stroke="#ff2a85" stroke-width="2.5"/>
      <path d="M84 166 L100 186 L116 166 L112 210 L88 210 Z" fill="#0f172a"/>
      <line x1="100" y1="186" x2="100" y2="210" stroke="#00f5d4" stroke-width="2"/>

      <!-- Rosto Jovem (Pele Alva) -->
      <path d="M58 88 C58 56, 142 56, 142 88 C142 126, 125 154, 100 158 C75 154, 58 126, 58 88 Z" fill="#fff2eb"/>
      <path d="M62 112 C66 136, 82 153, 100 158 C118 153, 134 136, 138 112 C132 132, 117 148, 100 152 C83 148, 68 132, 62 112 Z" fill="#f2d5c7"/>
      <ellipse cx="74" cy="126" rx="7" ry="3.5" fill="#ff7aa8" fill-opacity="0.28"/>
      <ellipse cx="126" cy="126" rx="7" ry="3.5" fill="#ff7aa8" fill-opacity="0.28"/>

      <!-- Orelhas -->
      <path d="M58 104 C50 102, 50 122, 59 124" fill="#f8e5dc" stroke="#e2bba9" stroke-width="1"/>
      <path d="M142 104 C150 102, 150 122, 141 124" fill="#f8e5dc" stroke="#e2bba9" stroke-width="1"/>

      <!-- Sobrancelhas -->
      <g class="expr-brows-idle">
        <path d="M69 98 Q81 94 91 98" stroke="#181b26" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M109 98 Q119 94 131 98" stroke="#181b26" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>
      <g class="expr-brows-happy" style="display:none;">
        <path d="M69 94 Q81 87 91 93" stroke="#181b26" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M109 93 Q119 87 131 94" stroke="#181b26" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      </g>
      <g class="expr-brows-sad" style="display:none;">
        <path d="M69 94 Q80 99 91 101" stroke="#181b26" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M109 101 Q120 99 131 94" stroke="#181b26" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      </g>

      <!-- Olhos (Idle, Happy, Sad) -->
      <g class="npc-eyes expr-eyes-idle">
        <ellipse cx="81" cy="113" rx="9.5" ry="7.5" fill="#ffffff"/>
        <circle cx="81" cy="113" r="5.5" fill="#1b263b"/>
        <circle cx="81" cy="113" r="3" fill="#00f5d4"/>
        <circle cx="78.5" cy="110.5" r="2" fill="#ffffff"/>
        <path d="M70 109 Q81 103 92 109" stroke="#0d0f17" stroke-width="2.8" fill="none"/>

        <ellipse cx="119" cy="113" rx="9.5" ry="7.5" fill="#ffffff"/>
        <circle cx="119" cy="113" r="5.5" fill="#1b263b"/>
        <circle cx="119" cy="113" r="3" fill="#00f5d4"/>
        <circle cx="116.5" cy="110.5" r="2" fill="#ffffff"/>
        <path d="M108 109 Q119 103 130 109" stroke="#0d0f17" stroke-width="2.8" fill="none"/>
      </g>
      <g class="expr-eyes-happy" style="display:none;">
        <path d="M72 115 Q81 103 90 115" stroke="#0d0f17" stroke-width="3.4" stroke-linecap="round" fill="none"/>
        <path d="M110 115 Q119 103 128 115" stroke="#0d0f17" stroke-width="3.4" stroke-linecap="round" fill="none"/>
        <ellipse cx="72" cy="125" rx="8.5" ry="4.5" fill="#ff2a85" fill-opacity="0.45"/>
        <ellipse cx="128" cy="125" rx="8.5" ry="4.5" fill="#ff2a85" fill-opacity="0.45"/>
      </g>
      <g class="expr-eyes-sad" style="display:none;">
        <ellipse cx="81" cy="115" rx="9" ry="6" fill="#ffffff"/>
        <circle cx="81" cy="117" r="4.5" fill="#334155"/>
        <line x1="71" y1="111" x2="91" y2="113" stroke="#0d0f17" stroke-width="2.8"/>
        <ellipse cx="119" cy="115" rx="9" ry="6" fill="#ffffff"/>
        <circle cx="119" cy="117" r="4.5" fill="#334155"/>
        <line x1="109" y1="113" x2="129" y2="111" stroke="#0d0f17" stroke-width="2.8"/>
        <path class="sweat-drop-anim" d="M145 96 C145 96, 150 104, 150 108 C150 111, 147.5 113, 145 113 C142.5 113, 140 111, 140 108 C140 104, 145 96, 145 96 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="0.8"/>
      </g>

      <!-- Nariz -->
      <path d="M100 118 L98 128 L102 130" stroke="#d8b09e" stroke-width="1.8" stroke-linecap="round" fill="none"/>

      <!-- Boca -->
      <g class="npc-mouth expr-mouth-idle">
        <path d="M91 141 Q100 147 109 141" stroke="#c96a6a" stroke-width="2.4" stroke-linecap="round" fill="#ff8fa3" fill-opacity="0.4"/>
      </g>
      <g class="expr-mouth-happy" style="display:none;">
        <path d="M88 138 Q100 155 112 138 Z" fill="#ff4d79" stroke="#9f1239" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M92 145 Q100 151 108 145" fill="#ff9ebb"/>
      </g>
      <g class="expr-mouth-sad" style="display:none;">
        <path d="M90 146 Q100 137 110 146" stroke="#9f1239" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>

      <!-- Estrelinhas de alegria -->
      <g class="expr-sparkles-happy" style="display:none;">
        <polygon class="happy-sparkle" points="34,54 37,62 45,65 37,68 34,76 31,68 23,65 31,62" fill="#fcee09"/>
        <polygon class="happy-sparkle" style="animation-delay:0.25s" points="166,48 169,55 176,58 169,61 166,68 163,61 156,58 163,55" fill="#00f5d4"/>
        <circle class="happy-sparkle" style="animation-delay:0.4s" cx="44" cy="134" r="3.5" fill="#00ff88"/>
        <circle class="happy-sparkle" style="animation-delay:0.15s" cx="158" cy="132" r="3.5" fill="#ff2a85"/>
      </g>

      <!-- ÓCULOS DE ARMAÇÃO PRETA (#050508) -->
      <g>
        <rect x="64" y="101" width="32" height="22" rx="5" fill="url(#${uid}_lens)" stroke="#050508" stroke-width="3.2"/>
        <rect x="104" y="101" width="32" height="22" rx="5" fill="url(#${uid}_lens)" stroke="#050508" stroke-width="3.2"/>
        <rect x="64" y="101" width="32" height="22" rx="5" fill="none" stroke="#2d3345" stroke-width="0.8"/>
        <rect x="104" y="101" width="32" height="22" rx="5" fill="none" stroke="#2d3345" stroke-width="0.8"/>
        <path d="M96 110 Q100 107 104 110" stroke="#050508" stroke-width="3.2" fill="none"/>
        <line x1="58" y1="108" x2="64" y2="110" stroke="#050508" stroke-width="2.8"/>
        <line x1="136" y1="110" x2="142" y2="108" stroke="#050508" stroke-width="2.8"/>
        <line x1="71" y1="104" x2="77" y2="120" stroke="#ffffff" stroke-opacity="0.52" stroke-width="1.6"/>
        <line x1="111" y1="104" x2="117" y2="120" stroke="#ffffff" stroke-opacity="0.52" stroke-width="1.6"/>
      </g>

      <!-- Cabelo Curto Bagunçado Preto -->
      <path d="M47 95 C44 62, 62 32, 102 28 C142 32, 158 62, 153 95
               L145 78 L142 92 L134 72 L124 85 L112 64 L96 76 L82 62 L68 82 L58 72 L53 94 Z"
            fill="#0d0f17"/>
      <path d="M72 36 L64 22 L84 31 L96 18 L106 30 L124 20 L122 35 L138 29 L132 44"
            fill="#0d0f17"/>

      <!-- Franja Rosa Neon Vibrante -->
      <path d="M74 56 C82 72, 86 88, 82 99 C91 90, 96 78, 99 66
               C102 80, 105 93, 102 103 C112 92, 118 78, 121 62
               C125 75, 128 86, 126 95 C134 83, 134 66, 124 52
               C108 44, 88 45, 74 56 Z"
            fill="url(#${uid}_bang)"/>
      <path d="M88 64 Q98 62 108 66" stroke="#ff99cc" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75"/>
    </svg>
  `;
}

export function getStickerArtworkSVG(artKey) {
  switch (artKey) {
    case 'barata_einstein':
      return `
        <path d="M26 42 Q20 30 33 32 Q38 20 50 26 Q62 20 67 32 Q80 30 74 42" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
        <path d="M43 32 Q36 20 30 22" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M57 32 Q64 20 70 22" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="54" rx="16" ry="20" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <ellipse cx="50" cy="57" rx="11" ry="13" fill="#b45309"/>
        <circle cx="44" cy="44" r="5" fill="#fff"/><circle cx="45" cy="44" r="2.5" fill="#0f172a"/><circle cx="46" cy="43" r="1" fill="#fff"/>
        <circle cx="56" cy="44" r="5" fill="#fff"/><circle cx="55" cy="44" r="2.5" fill="#0f172a"/><circle cx="56" cy="43" r="1" fill="#fff"/>
        <path d="M40 52 Q50 48 60 52 Q55 56 50 53 Q45 56 40 52 Z" fill="#ffffff"/>
      `;
    case 'cerebro_turma':
      return `
        <path d="M68 54 Q80 48 76 38 Q72 35 69 40" stroke="#fda4af" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M30 52 C24 42, 32 28, 50 28 C68 28, 76 42, 70 52 C74 62, 62 70, 50 68 C38 70, 26 62, 30 52 Z" fill="#ff7aa8" stroke="#be185d" stroke-width="2"/>
        <path d="M50 29 L50 67 M34 40 Q42 43 46 38 M66 40 Q58 43 54 38" stroke="#be185d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <rect x="35" y="45" width="12" height="9" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
        <rect x="53" y="45" width="12" height="9" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
        <line x1="47" y1="49" x2="53" y2="49" stroke="#0f172a" stroke-width="2"/>
        <path d="M45 60 Q50 64 55 60" stroke="#881337" stroke-width="2" fill="none" stroke-linecap="round"/>
      `;
    case 'cdf_hamster':
      return `
        <circle cx="34" cy="30" r="7" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/>
        <circle cx="66" cy="30" r="7" fill="#fbbf24" stroke="#92400e" stroke-width="1.8"/>
        <ellipse cx="50" cy="44" rx="20" ry="17" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/>
        <circle cx="37" cy="47" r="4.5" fill="#fda4af" fill-opacity="0.75"/>
        <circle cx="63" cy="47" r="4.5" fill="#fda4af" fill-opacity="0.75"/>
        <circle cx="43" cy="41" r="3" fill="#0f172a"/><circle cx="44" cy="40" r="1" fill="#fff"/>
        <circle cx="57" cy="41" r="3" fill="#0f172a"/><circle cx="58" cy="40" r="1" fill="#fff"/>
        <polygon points="48,45 52,45 50,48" fill="#f43f5e"/>
        <rect x="28" y="56" width="44" height="8" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
        <rect x="30" y="64" width="40" height="8" rx="2" fill="#f43f5e" stroke="#9f1239" stroke-width="1.5"/>
        <text x="50" y="62" text-anchor="middle" fill="#fff" font-size="6" font-weight="bold">AUTÔMATOS</text>
      `;
    case 'favorito_dog':
      return `
        <ellipse cx="30" cy="44" rx="7" ry="14" transform="rotate(15 30 44)" fill="#d97706"/>
        <ellipse cx="70" cy="44" rx="7" ry="14" transform="rotate(-15 70 44)" fill="#d97706"/>
        <circle cx="50" cy="43" r="18" fill="#fcd34d" stroke="#b45309" stroke-width="1.8"/>
        <circle cx="43" cy="40" r="3" fill="#0f172a"/><circle cx="44" cy="39" r="1" fill="#fff"/>
        <circle cx="57" cy="40" r="3" fill="#0f172a"/><circle cx="58" cy="39" r="1" fill="#fff"/>
        <ellipse cx="50" cy="46" rx="4" ry="3" fill="#1e293b"/>
        <path d="M45 50 Q50 55 55 50" stroke="#1e293b" stroke-width="1.8" fill="none"/>
        <circle cx="50" cy="65" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
        <path d="M50 56 Q55 51 58 55" fill="#22c55e"/>
        <circle cx="47" cy="62" r="2" fill="#ffffff" fill-opacity="0.7"/>
      `;
    case 'papa_guaxinim':
      return `
        <polygon points="30,36 35,22 44,31" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/>
        <polygon points="70,36 65,22 56,31" fill="#64748b" stroke="#1e293b" stroke-width="1.5"/>
        <ellipse cx="50" cy="44" rx="20" ry="16" fill="#94a3b8" stroke="#1e293b" stroke-width="1.8"/>
        <ellipse cx="41" cy="43" rx="7" ry="5" fill="#1e293b"/>
        <ellipse cx="59" cy="43" rx="7" ry="5" fill="#1e293b"/>
        <circle cx="42" cy="43" r="2.5" fill="#00f5d4"/>
        <circle cx="58" cy="43" r="2.5" fill="#00f5d4"/>
        <circle cx="50" cy="49" r="3" fill="#0f172a"/>
        <polygon points="36,62 43,58 48,66 40,70" fill="#fcee09" stroke="#fff" stroke-width="1.2"/>
        <polygon points="52,65 60,59 65,67 56,72" fill="#ff2a85" stroke="#fff" stroke-width="1.2"/>
      `;
    case 'quietinho_gato':
      return `
        <circle cx="50" cy="47" r="22" fill="#1e293b" stroke="#00f5d4" stroke-width="1.8"/>
        <polygon points="33,34 36,21 45,30" fill="#090d16"/>
        <polygon points="67,34 64,21 55,30" fill="#090d16"/>
        <circle cx="50" cy="45" r="15" fill="#090d16"/>
        <ellipse cx="44" cy="44" rx="3.2" ry="4" fill="#00f5d4"/>
        <ellipse cx="56" cy="44" rx="3.2" ry="4" fill="#00f5d4"/>
        <circle cx="44" cy="43" r="1.2" fill="#fff"/>
        <circle cx="56" cy="43" r="1.2" fill="#fff"/>
        <rect x="40" y="61" width="20" height="11" rx="2" fill="#fcee09"/>
        <text x="50" y="69" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="900">10.0</text>
      `;
    case 'fundao_capivara':
      return `
        <circle cx="35" cy="30" r="5" fill="#78350f"/>
        <circle cx="65" cy="30" r="5" fill="#78350f"/>
        <rect x="31" y="30" width="38" height="32" rx="14" fill="#b45309" stroke="#78350f" stroke-width="2"/>
        <rect x="33" y="39" width="15" height="8" rx="1.5" fill="#050508" stroke="#00f5d4" stroke-width="1"/>
        <rect x="52" y="39" width="15" height="8" rx="1.5" fill="#050508" stroke="#00f5d4" stroke-width="1"/>
        <line x1="48" y1="42" x2="52" y2="42" stroke="#050508" stroke-width="2.5"/>
        <circle cx="46" cy="51" r="1.5" fill="#451a03"/>
        <circle cx="54" cy="51" r="1.5" fill="#451a03"/>
        <path d="M44 56 Q50 59 56 56" stroke="#451a03" stroke-width="1.8" fill="none"/>
      `;
    case 'caramelo_inf':
      return `
        <polygon points="31,38 35,22 44,32" fill="#b45309"/>
        <polygon points="69,38 65,22 56,32" fill="#b45309"/>
        <circle cx="50" cy="46" r="18" fill="#d97706" stroke="#78350f" stroke-width="1.8"/>
        <ellipse cx="50" cy="51" rx="9" ry="7" fill="#fef3c7"/>
        <circle cx="43" cy="41" r="3" fill="#0f172a"/><circle cx="44" cy="40" r="1" fill="#fff"/>
        <circle cx="57" cy="41" r="3" fill="#0f172a"/><circle cx="58" cy="40" r="1" fill="#fff"/>
        <ellipse cx="50" cy="49" rx="4" ry="3" fill="#0f172a"/>
        <path d="M46 54 Q50 58 54 54" stroke="#0f172a" stroke-width="1.8" fill="none"/>
        <rect x="38" y="64" width="24" height="7" rx="3" fill="#00f5d4"/>
      `;
    case 'pato_debug':
      return `
        <circle cx="50" cy="36" r="13" fill="#facc15" stroke="#ca8a04" stroke-width="1.8"/>
        <ellipse cx="50" cy="57" rx="18" ry="13" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/>
        <circle cx="45" cy="34" r="2.5" fill="#0f172a"/><circle cx="46" cy="33" r="1" fill="#fff"/>
        <circle cx="55" cy="34" r="2.5" fill="#0f172a"/><circle cx="56" cy="33" r="1" fill="#fff"/>
        <ellipse cx="50" cy="40" rx="7" ry="3.5" fill="#f97316"/>
      `;
    case 'cafe_inf':
      return `
        <path d="M66 42 Q76 42 76 51 Q76 60 66 60" stroke="#ffffff" stroke-width="4" fill="none"/>
        <rect x="30" y="38" width="36" height="30" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M40 24 Q37 29 40 33 M48 22 Q45 27 48 31 M56 24 Q53 29 56 33" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M48 56 C41 50, 41 44, 48 48 C55 44, 55 50, 48 56 Z" fill="#ff2a85"/>
      `;
    case 'pombo_lema':
      return `
        <ellipse cx="50" cy="52" rx="16" ry="18" fill="#cbd5e1" stroke="#475569" stroke-width="1.8"/>
        <circle cx="50" cy="34" r="11" fill="#e2e8f0" stroke="#475569" stroke-width="1.8"/>
        <circle cx="46" cy="32" r="2.5" fill="#0f172a"/>
        <circle cx="54" cy="32" r="2.5" fill="#0f172a"/>
        <polygon points="47,36 53,36 50,41" fill="#f97316"/>
        <path d="M36 48 Q50 54 64 48" stroke="#10b981" stroke-width="3" fill="none"/>
      `;
    case 'coruja_noite':
      return `
        <ellipse cx="50" cy="49" rx="19" ry="21" fill="#4f46e5" stroke="#1e1b4b" stroke-width="2"/>
        <circle cx="42" cy="42" r="8" fill="#fef08a" stroke="#1e1b4b" stroke-width="1.8"/>
        <circle cx="58" cy="42" r="8" fill="#fef08a" stroke="#1e1b4b" stroke-width="1.8"/>
        <circle cx="42" cy="42" r="4" fill="#0f172a"/><circle cx="43" cy="40" r="1.5" fill="#fff"/>
        <circle cx="58" cy="42" r="4" fill="#0f172a"/><circle cx="59" cy="40" r="1.5" fill="#fff"/>
        <polygon points="47,48 53,48 50,54" fill="#f59e0b"/>
      `;
    case 'sapo_pilha':
      return `
        <circle cx="38" cy="32" r="7" fill="#4ade80" stroke="#15803d" stroke-width="1.8"/>
        <circle cx="62" cy="32" r="7" fill="#4ade80" stroke="#15803d" stroke-width="1.8"/>
        <circle cx="38" cy="32" r="3" fill="#0f172a"/>
        <circle cx="62" cy="32" r="3" fill="#0f172a"/>
        <ellipse cx="50" cy="49" rx="21" ry="16" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
        <path d="M38 51 Q50 60 62 51" stroke="#14532d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="50" cy="67" rx="22" ry="5" fill="#10b981"/>
      `;
    case 'polvo_afn':
      return `
        <circle cx="50" cy="40" r="17" fill="#ec4899" stroke="#9d174d" stroke-width="1.8"/>
        <path d="M32 54 Q26 66 33 68 M41 56 Q39 68 44 69 M50 57 Q50 69 54 69 M59 56 Q61 68 65 68 M68 54 Q74 66 69 68" stroke="#ec4899" stroke-width="4.5" stroke-linecap="round" fill="none"/>
        <circle cx="44" cy="39" r="3" fill="#fff"/><circle cx="44" cy="39" r="1.5" fill="#0f172a"/>
        <circle cx="56" cy="39" r="3" fill="#fff"/><circle cx="56" cy="39" r="1.5" fill="#0f172a"/>
        <path d="M46 45 Q50 49 54 45" stroke="#fff" stroke-width="1.8" fill="none"/>
      `;
    case 'tartaruga_lrec':
      return `
        <path d="M30 55 A20 18 0 0 1 70 55 Z" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <circle cx="72" cy="51" r="7" fill="#6ee7b7" stroke="#065f46" stroke-width="1.5"/>
        <circle cx="74" cy="49" r="1.8" fill="#0f172a"/>
        <rect x="34" y="55" width="7" height="8" rx="3" fill="#6ee7b7"/>
        <rect x="57" y="55" width="7" height="8" rx="3" fill="#6ee7b7"/>
        <text x="50" y="48" text-anchor="middle" fill="#fff" font-size="8" font-weight="bold">HALT</text>
      `;
    case 'chibi_alvaro':
      return `
        <circle cx="50" cy="49" r="17" fill="#fff2eb"/>
        <path d="M32 45 C32 28, 68 28, 68 45 L62 38 L50 35 L38 38 Z" fill="#0d0f17"/>
        <path d="M40 34 Q46 44 44 48 Q51 42 53 35 Q57 44 56 48 Q61 41 59 34 Z" fill="#ff2a85"/>
        <rect x="36" y="45" width="11" height="8" rx="2" fill="none" stroke="#050508" stroke-width="2.2"/>
        <rect x="53" y="45" width="11" height="8" rx="2" fill="none" stroke="#050508" stroke-width="2.2"/>
        <line x1="47" y1="48" x2="53" y2="48" stroke="#050508" stroke-width="2"/>
        <circle cx="41.5" cy="49" r="2" fill="#00f5d4"/>
        <circle cx="58.5" cy="49" r="2" fill="#00f5d4"/>
        <path d="M46 58 Q50 63 54 58" stroke="#ff2a85" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
    case 'oculos_alvaro':
      return `
        <rect x="22" y="38" width="24" height="18" rx="4" fill="#0f172a" fill-opacity="0.7" stroke="#050508" stroke-width="3.5"/>
        <rect x="54" y="38" width="24" height="18" rx="4" fill="#0f172a" fill-opacity="0.7" stroke="#050508" stroke-width="3.5"/>
        <path d="M46 45 Q50 42 54 45" stroke="#050508" stroke-width="3.5" fill="none"/>
        <line x1="27" y1="41" x2="33" y2="53" stroke="#00f5d4" stroke-width="2"/>
        <line x1="59" y1="41" x2="65" y2="53" stroke="#ff2a85" stroke-width="2"/>
      `;
    case 'gato_schrodinger':
      return `
        <rect x="28" y="48" width="44" height="22" rx="3" fill="#7c3aed" stroke="#ddd6fe" stroke-width="1.8"/>
        <polygon points="36,36 39,24 46,32" fill="#f8fafc"/>
        <polygon points="64,36 61,24 54,32" fill="#f8fafc"/>
        <circle cx="50" cy="41" r="13" fill="#f8fafc"/>
        <text x="44" y="43" fill="#0f172a" font-size="8" font-weight="bold">?</text>
        <text x="54" y="43" fill="#ff2a85" font-size="8" font-weight="bold">!</text>
        <text x="50" y="62" text-anchor="middle" fill="#fcee09" font-size="8" font-weight="bold">HALT?</text>
      `;
    case 'dragao_chomsky':
      return `
        <polygon points="34,32 30,20 42,28" fill="#facc15"/>
        <polygon points="66,32 70,20 58,28" fill="#facc15"/>
        <ellipse cx="50" cy="47" rx="18" ry="19" fill="#e11d48" stroke="#881337" stroke-width="2"/>
        <circle cx="43" cy="42" r="3.5" fill="#fcee09"/><circle cx="43" cy="42" r="1.5" fill="#0f172a"/>
        <circle cx="57" cy="42" r="3.5" fill="#fcee09"/><circle cx="57" cy="42" r="1.5" fill="#0f172a"/>
        <path d="M40 55 Q50 61 60 55" stroke="#fcee09" stroke-width="2.2" fill="none"/>
        <polygon points="43,56 45,60 47,56" fill="#fff"/>
        <polygon points="53,56 55,60 57,56" fill="#fff"/>
      `;
    case 'coroa_turing':
      return `
        <polygon points="24,62 28,34 40,48 50,28 60,48 72,34 76,62" fill="#fcee09" stroke="#ca8a04" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="50" cy="49" r="4.5" fill="#ff2a85"/>
        <circle cx="35" cy="53" r="3" fill="#00f5d4"/>
        <circle cx="65" cy="53" r="3" fill="#00f5d4"/>
      `;
    default: {
      const label = artKey.split('_')[1]?.toUpperCase().slice(0, 5) || 'INF';
      return `
        <circle cx="50" cy="46" r="19" fill="#ffffff" fill-opacity="0.14" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.5"/>
        <polygon points="50,24 56,37 70,39 60,49 62,63 50,56 38,63 40,49 30,39 44,37" fill="#ffffff" fill-opacity="0.25"/>
        <text x="50" y="51" text-anchor="middle" fill="#ffffff" font-family="var(--font-mono)" font-weight="900" font-size="13" style="text-shadow:0 2px 4px rgba(0,0,0,0.8);">${label}</text>
      `;
    }
  }
}

export function renderStickerSVG(sticker, sizePx = 68) {
  const uid = `stk_${sticker.id}_${++_svgUidCounter}`;
  const isLegend = sticker.rarity === 'Lendário';
  const isEpic = sticker.rarity === 'Épico';
  const borderStroke = isLegend ? '#fcee09' : isEpic ? '#e879f9' : '#ffffff';

  return `
    <svg width="${sizePx}" height="${sizePx}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${sticker.c1}"/>
          <stop offset="100%" stop-color="${sticker.c2}"/>
        </linearGradient>
      </defs>
      <polygon points="50,4 88,18 96,56 76,92 24,92 4,56 12,18"
        fill="url(#${uid})" stroke="${borderStroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="50,11 82,23 89,55 72,85 28,85 11,55 18,23"
        fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="1.5" stroke-dasharray="3 2"/>
      ${getStickerArtworkSVG(sticker.art)}
      <path d="M22 18 L48 12 L28 84 L14 56 Z" fill="#ffffff" fill-opacity="0.14" pointer-events="none"/>
      <rect x="35" y="73" width="30" height="12" rx="4" fill="#05060c" fill-opacity="0.72"/>
      <text x="50" y="82" text-anchor="middle" fill="#ffffff"
        font-family="var(--font-mono)" font-weight="700" font-size="8.5">#${String(sticker.id).padStart(2, '0')}</text>
    </svg>
  `;
}

export function renderChainLinkSVG(index, color) {
  return `
    <svg width="46" height="26" viewBox="0 0 46 26" class="aq-chain-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="4" width="40" height="18" rx="9" fill="none" stroke="${color}" stroke-width="5.5" stroke-opacity="0.32"/>
      <rect x="3" y="4" width="40" height="18" rx="9" fill="none" stroke="#0f172a" stroke-width="5"/>
      <rect x="3" y="4" width="40" height="18" rx="9" fill="none" stroke="${color}" stroke-width="2.6"/>
      <path d="M11 6.5 H35" stroke="#ffffff" stroke-opacity="0.72" stroke-width="1.2" stroke-linecap="round"/>
      <text x="23" y="16.5" text-anchor="middle" fill="#ffffff" font-family="var(--font-mono)" font-size="8.5" font-weight="900">${index}</text>
    </svg>
  `;
}
