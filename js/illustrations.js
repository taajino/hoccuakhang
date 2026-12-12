/* ============================================================
   Colorful Storybook Vector Illustrations Library (SVG)
   Tranh minh họa vector nhiều màu sắc rực rỡ, nét tròn thân thiện
   cho mọi thẻ học tập của bé Khang (sắc nét trên mọi màn hình)
   ============================================================ */

(function () {
  function wrap(bg1, bg2, body) {
    return `<svg class="art-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="g_${bg1.slice(1)}_${bg2.slice(1)}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="26" fill="url(#g_${bg1.slice(1)}_${bg2.slice(1)})"/>
      <circle cx="96" cy="24" r="14" fill="#ffffff" fill-opacity="0.35"/>
      <circle cx="22" cy="98" r="10" fill="#ffffff" fill-opacity="0.28"/>
      ${body}
    </svg>`;
  }

  const SVGS = {
    // ---- ĐỒ ĂN & UỐNG ----
    milk: wrap('#B3E5FC', '#E1F5FE', `
      <path d="M38 42 L60 22 L82 42 Z" fill="#29B6F6" stroke="#0277BD" stroke-width="3" stroke-linejoin="round"/>
      <rect x="38" y="42" width="44" height="58" rx="8" fill="#FFFFFF" stroke="#0277BD" stroke-width="3"/>
      <rect x="38" y="58" width="44" height="22" fill="#4FC3F7"/>
      <circle cx="60" cy="69" r="9" fill="#FFFFFF"/>
      <circle cx="57" cy="68" r="1.8" fill="#0277BD"/><circle cx="63" cy="68" r="1.8" fill="#0277BD"/>
      <path d="M56 73 Q60 76 64 73" stroke="#0277BD" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="48" y="20" width="24" height="7" rx="3" fill="#FFCA28" stroke="#F57F17" stroke-width="2"/>
    `),
    water: wrap('#B2EBF2', '#E0F7FA', `
      <path d="M36 32 L84 32 L76 96 Q75 102 68 102 L52 102 Q45 102 44 96 Z" fill="#E1F5FE" stroke="#0288D1" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 54 Q52 48 60 54 T80 54 L76 95 Q75 99 68 99 L52 99 Q45 99 44 95 Z" fill="#29B6F6"/>
      <circle cx="52" cy="74" r="4" fill="#FFFFFF" fill-opacity="0.7"/>
      <circle cx="67" cy="66" r="3" fill="#FFFFFF" fill-opacity="0.7"/>
      <path d="M74 18 L66 56" stroke="#FF7043" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 18 L86 22" stroke="#FF7043" stroke-width="5" stroke-linecap="round"/>
    `),
    rice: wrap('#FFE0B2', '#FFF8E1', `
      <ellipse cx="60" cy="56" rx="36" ry="22" fill="#FFFFFF" stroke="#E0D5C5" stroke-width="2.5"/>
      <circle cx="48" cy="48" r="4" fill="#FFF9C4"/><circle cx="62" cy="45" r="4" fill="#FFF9C4"/><circle cx="72" cy="51" r="4" fill="#FFF9C4"/>
      <path d="M22 58 L98 58 Q96 96 60 98 Q24 96 22 58 Z" fill="#FF7043" stroke="#D84315" stroke-width="3"/>
      <rect x="44" y="96" width="32" height="8" rx="4" fill="#D84315"/>
      <path d="M30 72 Q60 80 90 72" stroke="#FFE082" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M68 20 L86 48" stroke="#8D6E63" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M78 18 L92 48" stroke="#8D6E63" stroke-width="4.5" stroke-linecap="round"/>
    `),
    banana: wrap('#FFF59D', '#FFFDE7', `
      <path d="M30 84 Q42 98 70 86 Q94 74 92 34 Q82 40 78 52 Q72 72 48 76 Q36 78 30 84 Z" fill="#FDD835" stroke="#F57F17" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 82 Q66 78 82 54" stroke="#FFF59D" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="86" y="26" width="8" height="12" rx="3" transform="rotate(12 90 32)" fill="#795548"/>
      <circle cx="30" cy="84" r="3.5" fill="#795548"/>
    `),
    apple: wrap('#FFCDD2', '#FFEBEE', `
      <path d="M60 36 C44 26 24 40 26 64 C28 88 46 102 60 96 C74 102 92 88 94 64 C96 40 76 26 60 36 Z" fill="#EF5350" stroke="#C62828" stroke-width="3.5"/>
      <ellipse cx="44" cy="56" rx="7" ry="12" transform="rotate(-15 44 56)" fill="#FF8A80" fill-opacity="0.7"/>
      <path d="M60 36 Q62 20 68 18" stroke="#6D4C41" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M63 26 Q82 18 84 32 Q72 38 63 26 Z" fill="#66BB6A" stroke="#2E7D32" stroke-width="2.5"/>
    `),
    orange: wrap('#FFE0B2', '#FFF3E0', `
      <circle cx="60" cy="64" r="34" fill="#FFA726" stroke="#EF6C00" stroke-width="3.5"/>
      <circle cx="48" cy="54" r="3" fill="#FFE0B2"/><circle cx="72" cy="70" r="2.5" fill="#FB8C00"/>
      <circle cx="46" cy="74" r="2.5" fill="#FB8C00"/><circle cx="70" cy="54" r="3" fill="#FFE0B2"/>
      <path d="M60 30 Q62 18 66 16" stroke="#5D4037" stroke-width="4" stroke-linecap="round"/>
      <path d="M62 24 Q82 18 84 32 Q70 38 62 24 Z" fill="#4CAF50" stroke="#2E7D32" stroke-width="2.5"/>
    `),
    egg: wrap('#FFF59D', '#FFF9C4', `
      <ellipse cx="60" cy="64" rx="34" ry="30" fill="#FFFFFF" stroke="#D7CCC8" stroke-width="3"/>
      <circle cx="60" cy="66" r="16" fill="#FFB300" stroke="#FB8C00" stroke-width="2.5"/>
      <circle cx="55" cy="60" r="4" fill="#FFE082"/>
    `),
    bread: wrap('#D7CCC8', '#EFEBE9', `
      <path d="M24 52 C24 30 96 30 96 52 L92 92 Q91 98 84 98 L36 98 Q29 98 28 92 Z" fill="#FFB74D" stroke="#BF360C" stroke-width="3.5"/>
      <path d="M32 54 C32 38 88 38 88 54 L85 90 L35 90 Z" fill="#FFE0B2"/>
      <path d="M44 50 L54 62 M64 48 L74 60" stroke="#E65100" stroke-width="3" stroke-linecap="round"/>
    `),
    cookie: wrap('#FFE0B2', '#FBE9E7', `
      <circle cx="60" cy="62" r="36" fill="#D4955A" stroke="#8D5524" stroke-width="3.5"/>
      <circle cx="46" cy="50" r="5" fill="#4E342E"/><circle cx="72" cy="52" r="4.5" fill="#4E342E"/>
      <circle cx="56" cy="68" r="5.5" fill="#4E342E"/><circle cx="74" cy="74" r="4.5" fill="#4E342E"/>
      <circle cx="42" cy="72" r="4" fill="#4E342E"/>
    `),

    // ---- PHƯƠNG TIỆN ----
    car: wrap('#FFCDD2', '#FFEBEE', `
      <path d="M24 64 L36 40 Q40 34 50 34 L72 34 Q82 34 86 42 L96 64 Z" fill="#EF5350" stroke="#B71C1C" stroke-width="3"/>
      <rect x="16" y="60" width="88" height="26" rx="12" fill="#F44336" stroke="#B71C1C" stroke-width="3"/>
      <path d="M40 42 L58 42 L58 58 L32 58 Z" fill="#B3E5FC"/>
      <path d="M64 42 L78 42 L86 58 L64 58 Z" fill="#B3E5FC"/>
      <circle cx="36" cy="86" r="13" fill="#37474F" stroke="#263238" stroke-width="3"/><circle cx="36" cy="86" r="5" fill="#CFD8DC"/>
      <circle cx="84" cy="86" r="13" fill="#37474F" stroke="#263238" stroke-width="3"/><circle cx="84" cy="86" r="5" fill="#CFD8DC"/>
      <circle cx="98" cy="70" r="4" fill="#FFEE58"/>
    `),
    bus: wrap('#FFF59D', '#FFF8E1', `
      <rect x="16" y="34" width="88" height="52" rx="12" fill="#FFCA28" stroke="#E65100" stroke-width="3"/>
      <rect x="24" y="42" width="18" height="18" rx="4" fill="#81D4FA" stroke="#0288D1" stroke-width="2"/>
      <rect x="48" y="42" width="18" height="18" rx="4" fill="#81D4FA" stroke="#0288D1" stroke-width="2"/>
      <rect x="72" y="42" width="24" height="18" rx="4" fill="#81D4FA" stroke="#0288D1" stroke-width="2"/>
      <rect x="16" y="66" width="88" height="8" fill="#29B6F6"/>
      <circle cx="36" cy="88" r="11" fill="#37474F"/><circle cx="36" cy="88" r="4.5" fill="#ECEFF1"/>
      <circle cx="84" cy="88" r="11" fill="#37474F"/><circle cx="84" cy="88" r="4.5" fill="#ECEFF1"/>
    `),
    plane: wrap('#BBDEFB', '#E3F2FD', `
      <path d="M18 64 L54 54 L66 22 L78 24 L70 54 L98 48 Q108 48 106 56 Q104 62 96 64 L70 68 L78 96 L66 98 L54 70 L28 74 L20 84 L14 82 L18 64 Z" fill="#42A5F5" stroke="#1565C0" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="82" cy="57" r="4" fill="#FFF9C4"/>
      <circle cx="70" cy="59" r="3.5" fill="#FFF9C4"/>
    `),
    train: wrap('#FFCCBC', '#FBE9E7', `
      <rect x="24" y="44" width="66" height="40" rx="8" fill="#FF7043" stroke="#BF360C" stroke-width="3"/>
      <rect x="28" y="28" width="28" height="22" rx="5" fill="#42A5F5" stroke="#1565C0" stroke-width="3"/>
      <rect x="66" y="24" width="14" height="22" rx="4" fill="#546E7A"/>
      <circle cx="73" cy="18" r="6" fill="#FFFFFF" fill-opacity="0.85"/>
      <circle cx="84" cy="14" r="5" fill="#FFFFFF" fill-opacity="0.7"/>
      <circle cx="38" cy="86" r="11" fill="#37474F"/><circle cx="38" cy="86" r="4" fill="#FFD54F"/>
      <circle cx="74" cy="86" r="11" fill="#37474F"/><circle cx="74" cy="86" r="4" fill="#FFD54F"/>
      <polygon points="90,64 104,84 90,84" fill="#FFCA28" stroke="#E65100" stroke-width="2.5"/>
    `),
    bike: wrap('#C8E6C9', '#E8F5E9', `
      <circle cx="34" cy="78" r="18" fill="none" stroke="#37474F" stroke-width="5"/>
      <circle cx="86" cy="78" r="18" fill="none" stroke="#37474F" stroke-width="5"/>
      <path d="M34 78 L54 50 L78 50 L86 78 M54 50 L60 78 L34 78 M74 38 L82 38" stroke="#43A047" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="46" y1="46" x2="60" y2="46" stroke="#EF5350" stroke-width="5" stroke-linecap="round"/>
      <circle cx="34" cy="78" r="4" fill="#FFCA28"/><circle cx="86" cy="78" r="4" fill="#FFCA28"/>
    `),
    scooter: wrap('#B2DFDB', '#E0F2F1', `
      <circle cx="32" cy="84" r="13" fill="#37474F"/><circle cx="32" cy="84" r="5" fill="#CFD8DC"/>
      <circle cx="88" cy="84" r="13" fill="#37474F"/><circle cx="88" cy="84" r="5" fill="#CFD8DC"/>
      <path d="M24 72 Q26 56 54 56 L66 74 L84 74 L76 42 L86 38" stroke="#00897B" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="30" y="50" width="26" height="9" rx="4" fill="#5D4037"/>
      <circle cx="84" cy="48" r="5" fill="#FFEE58"/>
    `),

    // ---- CON VẬT ----
    dog: wrap('#FFE0B2', '#FFF3E0', `
      <ellipse cx="32" cy="54" rx="12" ry="22" transform="rotate(18 32 54)" fill="#8D6E63"/>
      <ellipse cx="88" cy="54" rx="12" ry="22" transform="rotate(-18 88 54)" fill="#8D6E63"/>
      <circle cx="60" cy="60" r="30" fill="#FFCA80" stroke="#8D6E63" stroke-width="3"/>
      <ellipse cx="60" cy="70" rx="15" ry="11" fill="#FFF3E0"/>
      <circle cx="48" cy="54" r="4" fill="#3E2723"/><circle cx="72" cy="54" r="4" fill="#3E2723"/>
      <ellipse cx="60" cy="66" rx="6" ry="4.5" fill="#3E2723"/>
      <path d="M54 74 Q60 80 66 74" stroke="#3E2723" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M57 76 Q60 86 63 76" fill="#FF7043"/>
    `),
    cat: wrap('#F8BBD0', '#FCE4EC', `
      <polygon points="32,54 34,24 54,40" fill="#FFB74D" stroke="#E65100" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="88,54 86,24 66,40" fill="#FFB74D" stroke="#E65100" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="60" cy="64" r="30" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <circle cx="48" cy="60" r="4" fill="#3E2723"/><circle cx="72" cy="60" r="4" fill="#3E2723"/>
      <polygon points="56,68 64,68 60,73" fill="#EC407A"/>
      <path d="M24 66 L40 68 M24 74 L40 72 M96 66 L80 68 M96 74 L80 72" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/>
    `),
    duck: wrap('#FFF9C4', '#FFFDE7', `
      <ellipse cx="56" cy="78" rx="30" ry="20" fill="#FFEE58" stroke="#F9A825" stroke-width="3"/>
      <circle cx="72" cy="48" r="18" fill="#FFEE58" stroke="#F9A825" stroke-width="3"/>
      <ellipse cx="92" cy="52" rx="11" ry="6" fill="#FF7043" stroke="#D84315" stroke-width="2.5"/>
      <circle cx="76" cy="44" r="3.5" fill="#263238"/>
      <path d="M40 76 Q54 88 70 76" stroke="#FBC02D" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
    chicken: wrap('#FFE082', '#FFF8E1', `
      <path d="M52 24 C54 16 62 16 64 24 C68 18 74 22 72 30 L50 30 Z" fill="#E53935"/>
      <circle cx="60" cy="62" r="30" fill="#FFFFFF" stroke="#FFB300" stroke-width="3"/>
      <polygon points="60,58 76,64 60,70" fill="#FFA726" stroke="#E65100" stroke-width="2"/>
      <circle cx="50" cy="54" r="4" fill="#263238"/>
      <path d="M60 70 Q64 80 58 82 Q52 80 56 70" fill="#E53935"/>
    `),
    fish: wrap('#B3E5FC', '#E1F5FE', `
      <polygon points="84,60 106,38 106,82" fill="#FF7043" stroke="#D84315" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="56" cy="60" rx="34" ry="24" fill="#29B6F6" stroke="#0277BD" stroke-width="3"/>
      <path d="M50 38 Q62 60 50 82 M66 40 Q76 60 66 80" stroke="#FFEE58" stroke-width="5" fill="none"/>
      <circle cx="38" cy="54" r="4.5" fill="#FFFFFF"/><circle cx="37" cy="54" r="2.2" fill="#263238"/>
      <circle cx="18" cy="36" r="4" fill="#FFFFFF" fill-opacity="0.7"/>
      <circle cx="24" cy="24" r="3" fill="#FFFFFF" fill-opacity="0.6"/>
    `),
    elephant: wrap('#C5CAE9', '#E8EAF6', `
      <ellipse cx="28" cy="58" rx="18" ry="26" fill="#90CAF9" stroke="#5C6BC0" stroke-width="3"/>
      <ellipse cx="92" cy="58" rx="18" ry="26" fill="#90CAF9" stroke="#5C6BC0" stroke-width="3"/>
      <circle cx="60" cy="56" r="26" fill="#9FA8DA" stroke="#5C6BC0" stroke-width="3"/>
      <path d="M60 64 Q60 94 74 96 Q82 96 80 86" stroke="#9FA8DA" stroke-width="12" fill="none" stroke-linecap="round"/>
      <circle cx="49" cy="52" r="3.5" fill="#263238"/><circle cx="71" cy="52" r="3.5" fill="#263238"/>
    `),
    rabbit: wrap('#E1BEE7', '#F3E5F5', `
      <ellipse cx="46" cy="34" rx="9" ry="24" fill="#FFFFFF" stroke="#AB47BC" stroke-width="3"/>
      <ellipse cx="46" cy="34" rx="4.5" ry="16" fill="#F8BBD0"/>
      <ellipse cx="74" cy="34" rx="9" ry="24" fill="#FFFFFF" stroke="#AB47BC" stroke-width="3"/>
      <ellipse cx="74" cy="34" rx="4.5" ry="16" fill="#F8BBD0"/>
      <circle cx="60" cy="70" r="26" fill="#FFFFFF" stroke="#AB47BC" stroke-width="3"/>
      <circle cx="50" cy="66" r="3.5" fill="#37474F"/><circle cx="70" cy="66" r="3.5" fill="#37474F"/>
      <circle cx="60" cy="74" r="4" fill="#F06292"/>
      <circle cx="42" cy="74" r="4.5" fill="#F8BBD0" fill-opacity="0.7"/><circle cx="78" cy="74" r="4.5" fill="#F8BBD0" fill-opacity="0.7"/>
    `),

    // ---- ĐỒ DÙNG & TỰ PHỤC VỤ ----
    spoon: wrap('#C5CAE9', '#E8EAF6', `
      <ellipse cx="44" cy="40" rx="18" ry="24" transform="rotate(-35 44 40)" fill="#B0BEC5" stroke="#546E7A" stroke-width="3"/>
      <line x1="56" y1="54" x2="94" y2="94" stroke="#FF7043" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="40" cy="36" rx="6" ry="9" transform="rotate(-35 40 36)" fill="#ECEFF1"/>
    `),
    bowl: wrap('#FFE0B2', '#FFF3E0', `
      <path d="M20 52 L100 52 Q96 92 60 94 Q24 92 20 52 Z" fill="#26A69A" stroke="#00695C" stroke-width="3.5"/>
      <ellipse cx="60" cy="52" rx="40" ry="11" fill="#80CBC4" stroke="#00695C" stroke-width="3"/>
      <path d="M32 68 Q60 76 88 68" stroke="#FFE082" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),
    toothbrush: wrap('#B2EBF2', '#E0F7FA', `
      <line x1="26" y1="92" x2="88" y2="30" stroke="#26C6DA" stroke-width="12" stroke-linecap="round"/>
      <rect x="64" y="20" width="24" height="14" rx="5" transform="rotate(-45 76 27)" fill="#FFFFFF" stroke="#00838F" stroke-width="2.5"/>
      <path d="M68 18 Q76 10 86 16" stroke="#FF80AB" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="32" cy="34" r="6" fill="#FFFFFF" fill-opacity="0.8"/>
      <circle cx="44" cy="24" r="4" fill="#FFFFFF" fill-opacity="0.7"/>
    `),
    soap: wrap('#B2EBF2', '#E0F7FA', `
      <rect x="26" y="44" width="68" height="44" rx="20" fill="#F48FB1" stroke="#C2185B" stroke-width="3"/>
      <rect x="38" y="54" width="44" height="24" rx="11" fill="#F8BBD0"/>
      <circle cx="30" cy="30" r="9" fill="#FFFFFF" fill-opacity="0.85" stroke="#4FC3F7" stroke-width="2"/>
      <circle cx="88" cy="34" r="7" fill="#FFFFFF" fill-opacity="0.85" stroke="#4FC3F7" stroke-width="2"/>
      <circle cx="96" cy="52" r="5" fill="#FFFFFF" fill-opacity="0.8" stroke="#4FC3F7" stroke-width="2"/>
    `),
    towel: wrap('#F8BBD0', '#FCE4EC', `
      <rect x="28" y="24" width="64" height="72" rx="10" fill="#4FC3F7" stroke="#0288D1" stroke-width="3"/>
      <rect x="28" y="70" width="64" height="12" fill="#FFF59D"/>
      <line x1="36" y1="96" x2="36" y2="104" stroke="#0288D1" stroke-width="3" stroke-linecap="round"/>
      <line x1="52" y1="96" x2="52" y2="104" stroke="#0288D1" stroke-width="3" stroke-linecap="round"/>
      <line x1="68" y1="96" x2="68" y2="104" stroke="#0288D1" stroke-width="3" stroke-linecap="round"/>
      <line x1="84" y1="96" x2="84" y2="104" stroke="#0288D1" stroke-width="3" stroke-linecap="round"/>
    `),
    chair: wrap('#D7CCC8', '#EFEBE9', `
      <rect x="34" y="22" width="52" height="34" rx="8" fill="#FFB74D" stroke="#8D6E63" stroke-width="3"/>
      <rect x="30" y="56" width="60" height="12" rx="5" fill="#FFA726" stroke="#8D6E63" stroke-width="3"/>
      <line x1="38" y1="68" x2="38" y2="100" stroke="#8D6E63" stroke-width="6" stroke-linecap="round"/>
      <line x1="82" y1="68" x2="82" y2="100" stroke="#8D6E63" stroke-width="6" stroke-linecap="round"/>
      <line x1="38" y1="84" x2="82" y2="84" stroke="#8D6E63" stroke-width="4"/>
    `),
    bed: wrap('#D1C4E9', '#EDE7F6', `
      <rect x="18" y="60" width="84" height="24" rx="6" fill="#7E57C2" stroke="#4527A0" stroke-width="3"/>
      <rect x="24" y="48" width="24" height="14" rx="6" fill="#FFF59D" stroke="#FBC02D" stroke-width="2.5"/>
      <path d="M46 52 L96 52 Q100 52 100 64 L46 64 Z" fill="#4FC3F7"/>
      <rect x="18" y="34" width="10" height="62" rx="4" fill="#5D4037"/>
      <rect x="92" y="52" width="10" height="44" rx="4" fill="#5D4037"/>
    `),
    book: wrap('#C8E6C9', '#E8F5E9', `
      <path d="M18 34 Q40 26 60 36 L60 92 Q40 82 18 90 Z" fill="#FFFDE7" stroke="#2E7D32" stroke-width="3" stroke-linejoin="round"/>
      <path d="M102 34 Q80 26 60 36 L60 92 Q80 82 102 90 Z" fill="#FFFDE7" stroke="#2E7D32" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="38" cy="56" r="9" fill="#FFCA28"/>
      <path d="M70 50 L92 50 M70 62 L92 62 M70 74 L86 74" stroke="#43A047" stroke-width="4" stroke-linecap="round"/>
    `),
    backpack: wrap('#FFCDD2', '#FFEBEE', `
      <path d="M46 30 Q60 16 74 30" stroke="#C62828" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="28" y="30" width="64" height="68" rx="20" fill="#EF5350" stroke="#B71C1C" stroke-width="3"/>
      <rect x="38" y="58" width="44" height="28" rx="10" fill="#FFCA28" stroke="#E65100" stroke-width="2.5"/>
      <line x1="44" y1="68" x2="76" y2="68" stroke="#E65100" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="46" r="6" fill="#FFFFFF"/>
    `),

    // ---- ĐÔI TAY KHỎE & ĐỒ CHƠI ----
    clay: wrap('#E1BEE7', '#F3E5F5', `
      <circle cx="42" cy="70" r="20" fill="#FF7043" stroke="#D84315" stroke-width="3"/>
      <circle cx="76" cy="72" r="19" fill="#42A5F5" stroke="#1565C0" stroke-width="3"/>
      <circle cx="60" cy="46" r="20" fill="#66BB6A" stroke="#2E7D32" stroke-width="3"/>
      <circle cx="58" cy="78" r="12" fill="#FFEE58" stroke="#F57F17" stroke-width="2.5"/>
    `),
    blocks: wrap('#FFE0B2', '#FFF3E0', `
      <rect x="20" y="64" width="38" height="32" rx="6" fill="#EF5350" stroke="#B71C1C" stroke-width="3"/>
      <rect x="62" y="64" width="38" height="32" rx="6" fill="#42A5F5" stroke="#1565C0" stroke-width="3"/>
      <rect x="40" y="32" width="40" height="32" rx="6" fill="#FFCA28" stroke="#E65100" stroke-width="3"/>
      <rect x="48" y="24" width="10" height="8" rx="2" fill="#FFCA28" stroke="#E65100" stroke-width="2"/>
      <rect x="64" y="24" width="10" height="8" rx="2" fill="#FFCA28" stroke="#E65100" stroke-width="2"/>
    `),
    ball: wrap('#C8E6C9', '#E8F5E9', `
      <circle cx="60" cy="60" r="36" fill="#FF7043" stroke="#D84315" stroke-width="3.5"/>
      <path d="M32 38 Q60 60 32 82 M88 38 Q60 60 88 82" stroke="#FFF59D" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="10" fill="#FFEE58"/>
    `),
    paper_tray: wrap('#B2DFDB', '#E0F2F1', `
      <path d="M18 68 L102 68 L94 96 L26 96 Z" fill="#26A69A" stroke="#00695C" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="32,68 42,34 62,40 54,68" fill="#FF8A65" stroke="#D84315" stroke-width="2.5"/>
      <polygon points="58,68 68,28 90,38 80,68" fill="#FFEE58" stroke="#F57F17" stroke-width="2.5"/>
      <polygon points="48,68 58,46 74,52 68,68" fill="#4FC3F7" stroke="#0277BD" stroke-width="2.5"/>
    `),
    clothespin: wrap('#BBDEFB', '#E3F2FD', `
      <rect x="30" y="34" width="60" height="16" rx="6" transform="rotate(-22 60 42)" fill="#FFB74D" stroke="#BF360C" stroke-width="3"/>
      <rect x="30" y="68" width="60" height="16" rx="6" transform="rotate(22 60 76)" fill="#FFA726" stroke="#BF360C" stroke-width="3"/>
      <circle cx="60" cy="60" r="10" fill="#90A4AE" stroke="#37474F" stroke-width="3"/>
    `),
    sponge: wrap('#FFF59D', '#FFFDE7', `
      <rect x="22" y="38" width="76" height="46" rx="14" fill="#FFEE58" stroke="#F57F17" stroke-width="3.5"/>
      <circle cx="40" cy="54" r="5" fill="#FBC02D"/><circle cx="60" cy="66" r="6" fill="#FBC02D"/>
      <circle cx="80" cy="52" r="4.5" fill="#FBC02D"/><circle cx="46" cy="72" r="4" fill="#FBC02D"/>
      <path d="M36 96 Q40 86 44 96 M60 100 Q64 90 68 100 M80 96 Q84 86 88 96" fill="#29B6F6"/>
    `),
    bottle_cap: wrap('#F8BBD0', '#FCE4EC', `
      <rect x="36" y="42" width="48" height="58" rx="14" fill="#4FC3F7" stroke="#0277BD" stroke-width="3"/>
      <rect x="42" y="22" width="36" height="18" rx="6" fill="#FF7043" stroke="#BF360C" stroke-width="3"/>
      <path d="M28 24 Q60 10 92 24" stroke="#EC407A" stroke-width="4" fill="none" stroke-linecap="round"/>
      <polygon points="94,25 84,18 86,30" fill="#EC407A"/>
    `),
    tongs: wrap('#C8E6C9', '#E8F5E9', `
      <path d="M28 28 L88 64 M28 92 L88 56" stroke="#43A047" stroke-width="9" stroke-linecap="round"/>
      <circle cx="34" cy="60" r="14" fill="#FF80AB" stroke="#C2185B" stroke-width="3"/>
    `),
    box: wrap('#FFE0B2', '#FBE9E7', `
      <rect x="24" y="44" width="72" height="52" rx="10" fill="#FFB74D" stroke="#BF360C" stroke-width="3"/>
      <rect x="20" y="34" width="80" height="16" rx="6" fill="#FF7043" stroke="#BF360C" stroke-width="3"/>
      <rect x="54" y="34" width="12" height="62" fill="#FFEE58"/>
      <path d="M60 34 Q44 16 40 28 Q38 34 60 34 Q82 34 80 28 Q76 16 60 34" fill="#FFEE58" stroke="#F57F17" stroke-width="2.5"/>
    `),
    crayon: wrap('#F8BBD0', '#FCE4EC', `
      <polygon points="24,96 34,70 50,86" fill="#FF7043" stroke="#BF360C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="38" y="34" width="24" height="54" rx="4" transform="rotate(45 50 61)" fill="#EF5350" stroke="#B71C1C" stroke-width="3"/>
      <line x1="56" y1="48" x2="72" y2="64" stroke="#FFEE58" stroke-width="6"/>
    `),
    park: wrap('#C8E6C9', '#E8F5E9', `
      <rect x="52" y="64" width="16" height="34" rx="4" fill="#8D6E63"/>
      <circle cx="60" cy="46" r="26" fill="#66BB6A" stroke="#2E7D32" stroke-width="3"/>
      <circle cx="40" cy="54" r="16" fill="#4CAF50"/><circle cx="80" cy="54" r="16" fill="#4CAF50"/>
      <circle cx="94" cy="24" r="10" fill="#FFEE58"/>
      <rect x="16" y="92" width="88" height="10" rx="5" fill="#81C784"/>
    `),

    // ---- QUẦN ÁO & CƠ THỂ ----
    shirt: wrap('#B3E5FC', '#E1F5FE', `
      <path d="M36 28 L48 28 Q60 38 72 28 L84 28 L104 46 L92 60 L84 54 L84 96 L36 96 L36 54 L28 60 L16 46 Z" fill="#42A5F5" stroke="#1565C0" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="60" cy="64" r="10" fill="#FFEE58"/>
    `),
    pants: wrap('#C5CAE9', '#E8EAF6', `
      <path d="M32 24 L88 24 L92 98 L66 98 L60 58 L54 98 L28 98 Z" fill="#5C6BC0" stroke="#283593" stroke-width="3" stroke-linejoin="round"/>
      <rect x="32" y="24" width="56" height="10" fill="#FFCA28"/>
    `),
    shoes: wrap('#FFCDD2', '#FFEBEE', `
      <path d="M22 76 L26 48 L48 48 L60 62 L92 68 Q100 70 98 84 L24 84 Z" fill="#EF5350" stroke="#B71C1C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="22" y="80" width="78" height="10" rx="5" fill="#FFFFFF" stroke="#B71C1C" stroke-width="2.5"/>
      <line x1="48" y1="56" x2="58" y2="56" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <line x1="54" y1="63" x2="64" y2="63" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    `),
    hat: wrap('#FFE0B2', '#FFF3E0', `
      <path d="M24 72 C24 38 88 38 88 72 Z" fill="#FFA726" stroke="#E65100" stroke-width="3"/>
      <path d="M20 72 L104 72 Q108 82 92 82 L24 82 Z" fill="#42A5F5" stroke="#1565C0" stroke-width="3"/>
      <circle cx="56" cy="40" r="5" fill="#42A5F5"/>
    `),
    socks: wrap('#F8BBD0', '#FCE4EC', `
      <path d="M44 24 L72 24 L72 64 L88 76 Q94 84 84 94 Q72 100 60 92 L44 76 Z" fill="#EC407A" stroke="#AD1457" stroke-width="3" stroke-linejoin="round"/>
      <rect x="44" y="24" width="28" height="12" fill="#FFEE58"/>
    `),
    eyes: wrap('#BBDEFB', '#E3F2FD', `
      <ellipse cx="40" cy="60" rx="18" ry="22" fill="#FFFFFF" stroke="#1976D2" stroke-width="3"/>
      <ellipse cx="80" cy="60" rx="18" ry="22" fill="#FFFFFF" stroke="#1976D2" stroke-width="3"/>
      <circle cx="42" cy="60" r="9" fill="#263238"/><circle cx="39" cy="56" r="3" fill="#FFFFFF"/>
      <circle cx="82" cy="60" r="9" fill="#263238"/><circle cx="79" cy="56" r="3" fill="#FFFFFF"/>
    `),
    ear: wrap('#FFE0B2', '#FFF3E0', `
      <path d="M46 32 C78 24 90 56 76 76 C68 88 54 96 46 86 C40 78 54 74 56 62 C58 50 42 46 46 32 Z" fill="#FFCC80" stroke="#E65100" stroke-width="3.5"/>
    `),
    mouth: wrap('#F8BBD0', '#FCE4EC', `
      <path d="M24 54 Q60 98 96 54 Q60 66 24 54 Z" fill="#EF5350" stroke="#B71C1C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 58 Q60 66 84 58 L80 68 Q60 72 40 68 Z" fill="#FFFFFF"/>
    `),
    hand: wrap('#FFF59D', '#FFF8E1', `
      <path d="M34 62 L34 34 Q34 28 40 28 Q46 28 46 34 L46 52 L48 24 Q48 18 54 18 Q60 18 60 24 L60 50 L62 24 Q62 18 68 18 Q74 18 74 24 L74 52 L76 34 Q76 28 82 28 Q88 28 88 34 L88 68 Q88 94 60 96 Q34 94 34 72 L24 58 Q20 52 26 48 Q30 46 34 52 Z" fill="#FFCC80" stroke="#E65100" stroke-width="3" stroke-linejoin="round"/>
    `),
    foot: wrap('#C8E6C9', '#E8F5E9', `
      <ellipse cx="62" cy="70" rx="22" ry="26" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <circle cx="42" cy="36" r="8" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <circle cx="56" cy="32" r="6" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <circle cx="68" cy="34" r="5.5" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <circle cx="79" cy="40" r="5" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
    `),

    // ---- CẢM XÚC & GIA ĐÌNH ----
    emo_happy: wrap('#FFF59D', '#FFFDE7', `
      <circle cx="60" cy="60" r="36" fill="#FFCA28" stroke="#F57F17" stroke-width="3.5"/>
      <circle cx="46" cy="52" r="4.5" fill="#3E2723"/><circle cx="74" cy="52" r="4.5" fill="#3E2723"/>
      <circle cx="38" cy="64" r="6" fill="#FF8A80" fill-opacity="0.7"/><circle cx="82" cy="64" r="6" fill="#FF8A80" fill-opacity="0.7"/>
      <path d="M44 68 Q60 84 76 68" stroke="#3E2723" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),
    emo_sad: wrap('#BBDEFB', '#E3F2FD', `
      <circle cx="60" cy="60" r="36" fill="#90CAF9" stroke="#1565C0" stroke-width="3.5"/>
      <circle cx="46" cy="52" r="4.5" fill="#263238"/><circle cx="74" cy="52" r="4.5" fill="#263238"/>
      <path d="M46 78 Q60 66 74 78" stroke="#263238" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M78 60 Q84 70 78 76 Q72 70 78 60 Z" fill="#29B6F6"/>
    `),
    emo_angry: wrap('#FFCDD2', '#FFEBEE', `
      <circle cx="60" cy="60" r="36" fill="#FF8A65" stroke="#BF360C" stroke-width="3.5"/>
      <line x1="38" y1="44" x2="54" y2="50" stroke="#3E2723" stroke-width="4" stroke-linecap="round"/>
      <line x1="82" y1="44" x2="66" y2="50" stroke="#3E2723" stroke-width="4" stroke-linecap="round"/>
      <circle cx="46" cy="56" r="4" fill="#3E2723"/><circle cx="74" cy="56" r="4" fill="#3E2723"/>
      <path d="M46 78 Q60 68 74 78" stroke="#3E2723" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),
    emo_hard: wrap('#FFE0B2', '#FFF3E0', `
      <circle cx="60" cy="60" r="36" fill="#FFB74D" stroke="#E65100" stroke-width="3.5"/>
      <path d="M38 48 L52 54 L38 60 M82 48 L68 54 L82 60" stroke="#3E2723" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46 76 Q60 70 74 76" stroke="#3E2723" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),
    emo_tired: wrap('#D1C4E9', '#EDE7F6', `
      <circle cx="60" cy="60" r="36" fill="#B39DDB" stroke="#512DA8" stroke-width="3.5"/>
      <path d="M38 54 Q46 60 54 54 M66 54 Q74 60 82 54" stroke="#263238" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="74" rx="7" ry="9" fill="#512DA8"/>
    `),
    emo_scared: wrap('#B2DFDB', '#E0F2F1', `
      <circle cx="60" cy="60" r="36" fill="#80CBC4" stroke="#00695C" stroke-width="3.5"/>
      <circle cx="46" cy="52" r="5" fill="#263238"/><circle cx="74" cy="52" r="5" fill="#263238"/>
      <ellipse cx="60" cy="74" rx="10" ry="7" fill="#263238"/>
    `),
    balloon: wrap('#D1C4E9', '#E1F5FE', `
      <ellipse cx="60" cy="50" rx="26" ry="30" fill="#7E57C2" stroke="#4527A0" stroke-width="3"/>
      <ellipse cx="50" cy="40" rx="6" ry="10" transform="rotate(-20 50 40)" fill="#D1C4E9" fill-opacity="0.7"/>
      <path d="M60 80 Q54 92 64 102" stroke="#4527A0" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
    star: wrap('#FFF59D', '#FFFDE7', `
      <polygon points="60,18 72,44 100,48 80,68 85,96 60,82 35,96 40,68 20,48 48,44" fill="#FFCA28" stroke="#F57F17" stroke-width="3.5" stroke-linejoin="round"/>
    `),
    heart: wrap('#F8BBD0', '#FCE4EC', `
      <path d="M60 96 C26 74 20 52 28 36 C36 22 52 24 60 38 C68 24 84 22 92 36 C100 52 94 74 60 96 Z" fill="#EC407A" stroke="#AD1457" stroke-width="3.5"/>
    `),
    hug: wrap('#F8BBD0', '#FFF3E0', `
      <circle cx="44" cy="46" r="16" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <circle cx="76" cy="52" r="14" fill="#FFE0B2" stroke="#E65100" stroke-width="2.5"/>
      <path d="M24 94 Q44 64 60 76 Q76 64 96 94 Z" fill="#EC407A"/>
      <path d="M60 34 C54 26 46 28 48 34 C50 38 60 44 60 44 C60 44 70 38 72 34 C74 28 66 26 60 34 Z" fill="#EF5350"/>
    `),
    boy: wrap('#BBDEFB', '#E3F2FD', `
      <circle cx="60" cy="58" r="28" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <path d="M32 52 C34 26 86 26 88 52 Q72 38 60 42 Q46 38 32 52 Z" fill="#3E2723"/>
      <circle cx="50" cy="58" r="3.8" fill="#263238"/><circle cx="70" cy="58" r="3.8" fill="#263238"/>
      <path d="M50 70 Q60 78 70 70" stroke="#BF360C" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M36 96 Q60 82 84 96 Z" fill="#42A5F5"/>
    `),
    mom: wrap('#F8BBD0', '#FCE4EC', `
      <circle cx="60" cy="56" r="30" fill="#4E342E"/>
      <circle cx="60" cy="58" r="25" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <path d="M36 52 Q60 32 84 52" fill="#4E342E"/>
      <circle cx="51" cy="58" r="3.5" fill="#263238"/><circle cx="69" cy="58" r="3.5" fill="#263238"/>
      <path d="M52 69 Q60 76 68 69" stroke="#C2185B" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M34 98 Q60 80 86 98 Z" fill="#EC407A"/>
    `),
    dad: wrap('#C5CAE9', '#E8EAF6', `
      <circle cx="60" cy="58" r="26" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <path d="M34 50 C36 28 84 28 86 50 Q60 40 34 50 Z" fill="#37474F"/>
      <circle cx="50" cy="58" r="3.5" fill="#263238"/><circle cx="70" cy="58" r="3.5" fill="#263238"/>
      <path d="M50 70 Q60 77 70 70" stroke="#5D4037" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M32 98 Q60 80 88 98 Z" fill="#3F51B5"/>
    `),
    grandma: wrap('#E1BEE7', '#F3E5F5', `
      <circle cx="60" cy="28" r="12" fill="#CFD8DC" stroke="#78909C" stroke-width="2.5"/>
      <circle cx="60" cy="58" r="25" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <path d="M36 52 Q60 30 84 52" fill="#CFD8DC"/>
      <circle cx="50" cy="58" r="5" fill="none" stroke="#546E7A" stroke-width="2.2"/>
      <circle cx="70" cy="58" r="5" fill="none" stroke="#546E7A" stroke-width="2.2"/>
      <line x1="55" y1="58" x2="65" y2="58" stroke="#546E7A" stroke-width="2.2"/>
      <path d="M52 70 Q60 76 68 70" stroke="#8E24AA" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M34 98 Q60 80 86 98 Z" fill="#AB47BC"/>
    `),
    eat: wrap('#FFE0B2', '#FFF3E0', `
      <circle cx="60" cy="62" r="32" fill="#FFFFFF" stroke="#FF7043" stroke-width="4"/>
      <circle cx="60" cy="62" r="22" fill="#FFF8E1"/>
      <circle cx="52" cy="58" r="8" fill="#FFCA28"/><circle cx="68" cy="64" r="7" fill="#66BB6A"/><circle cx="54" cy="70" r="6" fill="#EF5350"/>
    `),
    drink: wrap('#B3E5FC', '#E1F5FE', `
      <path d="M40 36 L80 36 L74 96 L46 96 Z" fill="#FF7043" stroke="#BF360C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="36" y="30" width="48" height="10" rx="5" fill="#FFEE58" stroke="#F57F17" stroke-width="2.5"/>
      <path d="M64 16 L60 32" stroke="#29B6F6" stroke-width="5" stroke-linecap="round"/>
      <path d="M64 16 L76 18" stroke="#29B6F6" stroke-width="5" stroke-linecap="round"/>
    `),
    toys: wrap('#E1BEE7', '#F3E5F5', `
      <circle cx="60" cy="56" r="24" fill="#FFB74D" stroke="#8D6E63" stroke-width="3"/>
      <circle cx="40" cy="36" r="10" fill="#FFB74D" stroke="#8D6E63" stroke-width="3"/>
      <circle cx="80" cy="36" r="10" fill="#FFB74D" stroke="#8D6E63" stroke-width="3"/>
      <ellipse cx="60" cy="64" rx="11" ry="8" fill="#FFF3E0"/>
      <circle cx="52" cy="52" r="3.5" fill="#3E2723"/><circle cx="68" cy="52" r="3.5" fill="#3E2723"/>
      <circle cx="60" cy="62" r="3.5" fill="#3E2723"/>
      <path d="M36 96 Q60 76 84 96 Z" fill="#AB47BC"/>
    `),
    sofa: wrap('#D1C4E9', '#EDE7F6', `
      <rect x="24" y="42" width="72" height="30" rx="12" fill="#7E57C2" stroke="#4527A0" stroke-width="3"/>
      <rect x="16" y="58" width="88" height="28" rx="10" fill="#9575CD" stroke="#4527A0" stroke-width="3"/>
      <rect x="26" y="86" width="8" height="10" rx="3" fill="#5D4037"/>
      <rect x="86" y="86" width="8" height="10" rx="3" fill="#5D4037"/>
    `),
    toilet: wrap('#B3E5FC', '#E1F5FE', `
      <rect x="34" y="22" width="24" height="36" rx="6" fill="#FFFFFF" stroke="#0288D1" stroke-width="3"/>
      <path d="M34 58 L88 58 Q86 86 60 88 L40 88 Z" fill="#FFFFFF" stroke="#0288D1" stroke-width="3" stroke-linejoin="round"/>
      <rect x="42" y="88" width="32" height="12" rx="4" fill="#81D4FA"/>
    `),

    // ---- VẬN ĐỘNG 30 PHÚT ----
    move_warmup: wrap('#FFF59D', '#FFE0B2', `
      <circle cx="60" cy="34" r="14" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <path d="M60 48 L60 76 M60 56 L28 36 M60 56 L92 36 M60 76 L42 100 M60 76 L78 100" stroke="#FF7043" stroke-width="8" stroke-linecap="round" fill="none"/>
      <circle cx="24" cy="24" r="6" fill="#FFCA28"/><circle cx="96" cy="24" r="6" fill="#42A5F5"/>
    `),
    move_bear: wrap('#D7CCC8', '#FFF3E0', `
      <ellipse cx="62" cy="64" rx="28" ry="18" fill="#8D6E63" stroke="#4E342E" stroke-width="3"/>
      <circle cx="34" cy="54" r="15" fill="#A1887F" stroke="#4E342E" stroke-width="3"/>
      <circle cx="26" cy="40" r="6" fill="#8D6E63" stroke="#4E342E" stroke-width="2.5"/>
      <circle cx="42" cy="40" r="6" fill="#8D6E63" stroke="#4E342E" stroke-width="2.5"/>
      <line x1="44" y1="78" x2="38" y2="98" stroke="#5D4037" stroke-width="9" stroke-linecap="round"/>
      <line x1="78" y1="78" x2="84" y2="98" stroke="#5D4037" stroke-width="9" stroke-linecap="round"/>
      <circle cx="30" cy="52" r="2.8" fill="#263238"/>
    `),
    move_jump: wrap('#B2EBF2', '#E8F5E9', `
      <rect x="20" y="76" width="34" height="22" rx="10" fill="#FF8A65" stroke="#D84315" stroke-width="3"/>
      <rect x="66" y="76" width="34" height="22" rx="10" fill="#4FC3F7" stroke="#0277BD" stroke-width="3"/>
      <path d="M36 66 Q60 22 84 66" stroke="#2E7D32" stroke-width="5" stroke-dasharray="7 6" fill="none" stroke-linecap="round"/>
      <polygon points="88,68 78,60 88,56" fill="#2E7D32"/>
      <circle cx="60" cy="34" r="10" fill="#FFCA28" stroke="#F57F17" stroke-width="2.5"/>
    `),
    move_balance: wrap('#C8E6C9', '#E0F7FA', `
      <rect x="16" y="80" width="88" height="14" rx="7" fill="#FFCA28" stroke="#E65100" stroke-width="3"/>
      <circle cx="60" cy="30" r="11" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <path d="M60 42 L60 66 M30 50 L90 50 M60 66 L52 80 M60 66 L70 80" stroke="#26A69A" stroke-width="7" stroke-linecap="round" fill="none"/>
    `),
    move_tunnel: wrap('#D1C4E9', '#E3F2FD', `
      <path d="M22 92 L22 50 C22 24 98 24 98 50 L98 92" fill="#7E57C2" stroke="#4527A0" stroke-width="3.5"/>
      <path d="M36 92 L36 56 C36 38 84 38 84 56 L84 92 Z" fill="#FFF8E1"/>
      <circle cx="60" cy="74" r="12" fill="#FF7043"/>
    `),
    move_tug: wrap('#FFCDD2', '#FFF3E0', `
      <path d="M18 60 Q40 48 60 60 T102 60" stroke="#EF5350" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="60" r="10" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <circle cx="90" cy="60" r="10" fill="#FFCC80" stroke="#E65100" stroke-width="3"/>
      <polygon points="60,34 68,48 52,48" fill="#FFCA28"/>
    `),
    move_bowling: wrap('#BBDEFB', '#FCE4EC', `
      <rect x="64" y="34" width="14" height="46" rx="7" fill="#FFFFFF" stroke="#1565C0" stroke-width="3"/>
      <rect x="84" y="38" width="14" height="42" rx="7" fill="#FFFFFF" stroke="#E91E63" stroke-width="3"/>
      <rect x="64" y="46" width="14" height="6" fill="#EF5350"/><rect x="84" y="50" width="14" height="6" fill="#42A5F5"/>
      <circle cx="36" cy="72" r="20" fill="#FF7043" stroke="#BF360C" stroke-width="3"/>
      <circle cx="32" cy="66" r="3" fill="#FFF8E1"/><circle cx="40" cy="66" r="3" fill="#FFF8E1"/>
    `),
    move_traffic: wrap('#E8F5E9', '#FFF8E1', `
      <rect x="40" y="16" width="40" height="88" rx="14" fill="#37474F" stroke="#263238" stroke-width="3"/>
      <circle cx="60" cy="36" r="10" fill="#EF5350"/>
      <circle cx="60" cy="60" r="10" fill="#FFCA28"/>
      <circle cx="60" cy="84" r="10" fill="#66BB6A"/>
    `),
    move_relax: wrap('#E1BEE7', '#E1F5FE', `
      <ellipse cx="60" cy="66" rx="40" ry="24" fill="#7E57C2" stroke="#4527A0" stroke-width="3"/>
      <ellipse cx="60" cy="64" rx="30" ry="16" fill="#B39DDB"/>
      <circle cx="44" cy="48" r="14" fill="#FFCC80" stroke="#E65100" stroke-width="2.5"/>
      <path d="M38 48 Q42 52 46 48 M48 48 Q51 52 54 48" stroke="#3E2723" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="32" r="7" fill="#FFF59D"/><circle cx="76" cy="24" r="4.5" fill="#FFF59D"/>
    `),
  };

  function renderArt(item, fallbackEmoji) {
    if (item && item.imageData) {
      return `<img class="art-photo" src="${item.imageData}" alt="" />`;
    }
    if (item && item.image) {
      return `<img class="art-photo" src="${item.image}" alt="" />`;
    }
    if (item && item.art && SVGS[item.art]) {
      return SVGS[item.art];
    }
    const bg = (item && item.color) || '#FFF8E1';
    const ico = (item && item.icon) || fallbackEmoji || '⭐';
    return `<div class="art-fallback" style="background:${bg}">${ico}</div>`;
  }

  window.AppArt = {
    renderArt,
    hasSvg: (name) => !!SVGS[name],
  };
})();
