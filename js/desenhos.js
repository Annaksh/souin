/* Desenhos de cada destino, feitos em SVG (formas simples, sem arquivos de imagem). */

const TRACO = 'stroke="#3B2F4A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

const DESENHOS = {
  inicio: `
    <svg viewBox="0 0 200 140" aria-hidden="true">
      <ellipse cx="100" cy="128" rx="80" ry="8" fill="#E3DCF3"/>
      <path d="M40 120 Q70 60 100 75 T160 40" fill="none" stroke="#C9B8EA" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 18"/>
      <rect x="20" y="88" width="34" height="32" rx="4" fill="#BFE6D3" ${TRACO}/>
      <path d="M16 90 L37 72 L58 90" fill="#FFD6BA" ${TRACO}/>
      <rect x="142" y="30" width="44" height="90" rx="6" fill="#C7DDF7" ${TRACO}/>
      <path d="M164 46 v16 M156 54 h16" ${TRACO}/>
      <rect x="157" y="96" width="14" height="24" rx="3" fill="#FFF" ${TRACO}/>
      <circle cx="96" cy="72" r="9" fill="#F4A7AE" ${TRACO}/>
    </svg>`,

  casa: `
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="110" rx="62" ry="7" fill="#A9D9C2"/>
      <rect x="40" y="52" width="80" height="56" rx="6" fill="#FFFDF8" ${TRACO}/>
      <path d="M30 58 L80 18 L130 58" fill="#FFD6BA" ${TRACO}/>
      <rect x="70" y="76" width="20" height="32" rx="4" fill="#C9B8EA" ${TRACO}/>
      <rect x="50" y="64" width="14" height="14" rx="3" fill="#C7DDF7" ${TRACO}/>
      <rect x="96" y="64" width="14" height="14" rx="3" fill="#C7DDF7" ${TRACO}/>
      <path d="M104 30 q6 -10 0 -18" fill="none" stroke="#3B2F4A" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

  ubs: `
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="110" rx="66" ry="7" fill="#A8C8EC"/>
      <rect x="22" y="40" width="116" height="68" rx="6" fill="#FFFDF8" ${TRACO}/>
      <rect x="16" y="30" width="128" height="14" rx="5" fill="#BFE6D3" ${TRACO}/>
      <rect x="66" y="50" width="28" height="22" rx="4" fill="#F4A7AE" ${TRACO}/>
      <path d="M80 54 v14 M73 61 h14" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>
      <rect x="68" y="82" width="24" height="26" rx="3" fill="#C9B8EA" ${TRACO}/>
      <rect x="32" y="56" width="20" height="16" rx="3" fill="#C7DDF7" ${TRACO}/>
      <rect x="108" y="56" width="20" height="16" rx="3" fill="#C7DDF7" ${TRACO}/>
    </svg>`,

  upa: `
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="110" rx="66" ry="7" fill="#F5C2A0"/>
      <rect x="30" y="24" width="100" height="84" rx="6" fill="#FFFDF8" ${TRACO}/>
      <rect x="30" y="24" width="100" height="22" rx="6" fill="#FFD6BA" ${TRACO}/>
      <text x="80" y="41" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="#3B2F4A">24h</text>
      <rect x="66" y="56" width="28" height="22" rx="4" fill="#F4A7AE" ${TRACO}/>
      <path d="M80 60 v14 M73 67 h14" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>
      <rect x="62" y="84" width="36" height="24" rx="3" fill="#C9B8EA" ${TRACO}/>
      <path d="M80 84 v24" ${TRACO}/>
    </svg>`,

  emergencia: `
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="110" rx="66" ry="7" fill="#EE9AA3"/>
      <path d="M22 96 V58 a8 8 0 0 1 8 -8 H96 l20 22 h14 a8 8 0 0 1 8 8 V96 Z" fill="#FFFDF8" ${TRACO}/>
      <path d="M96 50 l18 22 H96 Z" fill="#C7DDF7" ${TRACO}/>
      <rect x="44" y="60" width="26" height="22" rx="4" fill="#F4A7AE" ${TRACO}/>
      <path d="M57 64 v14 M50 71 h14" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>
      <rect x="40" y="38" width="16" height="12" rx="4" fill="#F4A7AE" ${TRACO}/>
      <circle cx="46" cy="98" r="11" fill="#C9B8EA" ${TRACO}/>
      <circle cx="116" cy="98" r="11" fill="#C9B8EA" ${TRACO}/>
    </svg>`,

  mente: `
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <ellipse cx="80" cy="110" rx="56" ry="7" fill="#D9CCF0"/>
      <path d="M80 100 C30 70 30 30 58 28 C70 27 78 36 80 44 C82 36 90 27 102 28 C130 30 130 70 80 100 Z" fill="#F4A7AE" ${TRACO}/>
      <path d="M62 56 q6 6 12 0 M86 56 q6 6 12 0" fill="none" ${TRACO}/>
      <path d="M72 70 q8 7 16 0" fill="none" ${TRACO}/>
      <circle cx="58" cy="66" r="5" fill="#FFD6BA"/>
      <circle cx="102" cy="66" r="5" fill="#FFD6BA"/>
    </svg>`,
};
