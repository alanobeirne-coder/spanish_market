/* All pictures are drawn here as inline SVG, so there are no image files to upload. */
(function () {
  const A = {};
  const g = (t, inner) => `<g transform="${t}">${inner}</g>`;

  /* ---------- 100x100 item icons ---------- */
  const ICON = {
    tomato: () => `<ellipse cx="50" cy="90" rx="30" ry="6" fill="#0002"/><circle cx="50" cy="56" r="33" fill="#d8382c"/><ellipse cx="38" cy="42" rx="10" ry="6" fill="#fff4" transform="rotate(-30 38 42)"/><path d="M50 24l-9 8 9-3 9 3z M50 22l-4-9 4 5 4-5z" fill="#3b8a3a"/>`,
    onion: () => `<ellipse cx="50" cy="90" rx="28" ry="6" fill="#0002"/><path d="M50 14c4 14 8 16 14 24 14 18 8 48-14 48S22 56 36 38c6-8 10-10 14-24z" fill="#c98ab5"/><path d="M50 22c-8 20-16 36-6 62M50 22c8 20 16 36 6 62M50 22c0 22 0 44 0 62" stroke="#fff6" stroke-width="2.5" fill="none"/><path d="M50 14c-2-6 0-10 3-12" stroke="#9a7b4a" stroke-width="4" fill="none"/>`,
    carrot: () => `<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><path d="M30 34c4-8 22-8 28 0L52 90c-2 4-6 4-8 0z" fill="#f08a24" transform="rotate(18 50 60)"/><path d="M40 52l8 2M46 66l8 2M42 78l6 1" stroke="#c96a12" stroke-width="2.5" transform="rotate(18 50 60)"/><path d="M48 32c-10-14-18-14-18-24 10 2 16 12 18 24zM52 32c2-12 8-20 18-22-2 10-10 14-18 22zM50 32c-2-10-2-18 2-26 4 8 2 16-2 26z" fill="#3b8a3a" transform="rotate(10 50 32)"/>`,
    potato: () => `<ellipse cx="50" cy="90" rx="34" ry="6" fill="#0002"/><path d="M14 58c0-22 20-36 40-34 20 2 34 16 32 34-2 18-20 28-40 28S14 74 14 58z" fill="#c9a064"/><circle cx="36" cy="48" r="2.5" fill="#8a6a36"/><circle cx="58" cy="40" r="2.5" fill="#8a6a36"/><circle cx="66" cy="62" r="2.5" fill="#8a6a36"/><circle cx="42" cy="68" r="2.5" fill="#8a6a36"/><ellipse cx="36" cy="40" rx="10" ry="5" fill="#fff4" transform="rotate(-20 36 40)"/>`,
    lime: () => `<ellipse cx="50" cy="90" rx="30" ry="6" fill="#0002"/><circle cx="38" cy="56" r="28" fill="#6fb53a"/><ellipse cx="28" cy="44" rx="8" ry="5" fill="#fff5" transform="rotate(-30 28 44)"/><circle cx="68" cy="62" r="24" fill="#8cc63f"/><circle cx="68" cy="62" r="18" fill="#d6ec8e"/><path d="M68 44v36M50 62h36M55 49l26 26M81 49L55 75" stroke="#8cc63f" stroke-width="2"/>`,
    avocado: () => `<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><path d="M50 8c14 0 16 22 26 40 10 20-2 42-26 42S14 68 24 48C34 30 36 8 50 8z" fill="#2f5d2a"/><path d="M50 16c10 0 12 20 20 36 8 16-2 32-20 32S22 68 30 52c8-16 10-36 20-36z" fill="#b9d26a"/><circle cx="50" cy="62" r="13" fill="#7a4a24"/><ellipse cx="46" cy="58" rx="4" ry="3" fill="#fff4"/>`,
    chicken: () => `<ellipse cx="50" cy="92" rx="30" ry="5" fill="#0002"/><path d="M22 70L12 82a7 7 0 1 0 10 10l10-10z" fill="#f3ead6"/><path d="M24 76c-12-22 0-52 26-58 26-6 40 14 30 34-10 22-34 36-56 24z" fill="#d9964a"/><path d="M36 30c10-6 22-6 30 4" stroke="#fff6" stroke-width="4" fill="none"/>`,
    beef: () => `<ellipse cx="50" cy="90" rx="36" ry="6" fill="#0002"/><path d="M12 52c2-22 26-34 50-30 24 4 30 24 24 40-6 18-30 24-52 20S10 70 12 52z" fill="#b8323a"/><path d="M26 44c14 4 22 0 34 2M30 62c12-6 20 2 32-2M44 32c-4 10-2 14-6 22" stroke="#f6d8d2" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    fish: () => `<ellipse cx="50" cy="90" rx="34" ry="5" fill="#0002"/><path d="M12 52c14-22 42-26 58-8l18-12v40L70 60C54 80 26 76 12 52z" fill="#7fa6c4"/><path d="M30 40c6 6 8 22 0 28" stroke="#fff7" stroke-width="3" fill="none"/><circle cx="28" cy="50" r="4" fill="#12202c"/><path d="M40 36c10-6 20-4 26 4" stroke="#fff5" stroke-width="3" fill="none"/>`,
    shrimp: () => `<ellipse cx="50" cy="90" rx="30" ry="5" fill="#0002"/><path d="M72 20c-30-10-58 6-56 34 2 20 18 28 34 24 6-2 8-8 2-8-14 0-24-8-22-22 2-14 18-22 36-14z" fill="#f08a5a"/><path d="M30 38l8 6M26 52l10 2M34 64l8-2M48 28l2 10M62 24l-2 8" stroke="#c4552a" stroke-width="3" stroke-linecap="round"/><path d="M72 20l18-10M72 20l14 6" stroke="#f08a5a" stroke-width="3"/><circle cx="68" cy="28" r="3" fill="#2a1a14"/>`,
    chop: () => `<ellipse cx="50" cy="90" rx="30" ry="5" fill="#0002"/><path d="M16 52c0-20 20-34 42-32 22 2 30 20 24 36-6 18-28 26-48 20-12-4-18-12-18-24z" fill="#e69a8c"/><path d="M24 50c10-14 28-16 40-8" stroke="#fff6" stroke-width="3.5" fill="none"/><path d="M58 66l22 6" stroke="#f3ead6" stroke-width="8" stroke-linecap="round"/><circle cx="82" cy="73" r="6" fill="#f3ead6"/>`,
    taco_pastor: () => taco("#c8573a", "#f2c230", "#3b8a3a"),
    taco_fish:   () => taco("#e9e4d6", "#8a4a8f", "#3b8a3a"),
    taco_shrimp: () => taco("#f08a5a", "#f2c230", "#3b8a3a"),
    ceviche: () => `<ellipse cx="50" cy="90" rx="34" ry="5" fill="#0002"/><ellipse cx="50" cy="66" rx="38" ry="14" fill="#d8b060"/><ellipse cx="50" cy="62" rx="32" ry="11" fill="#e8cc86"/><g><circle cx="34" cy="52" r="8" fill="#f3efe4"/><circle cx="50" cy="46" r="9" fill="#e7f0d0"/><circle cx="66" cy="52" r="8" fill="#f3efe4"/><circle cx="42" cy="58" r="6" fill="#d8382c"/><circle cx="58" cy="58" r="6" fill="#8cc63f"/><circle cx="50" cy="38" r="5" fill="#3b8a3a"/><circle cx="28" cy="60" r="4" fill="#8a4a8f"/></g>`,
    coffee: () => `<ellipse cx="46" cy="90" rx="32" ry="5" fill="#0002"/><path d="M18 42h56v22c0 14-10 24-28 24S18 78 18 64z" fill="#f6f1e3"/><path d="M74 48h8c8 0 8 16 0 16h-8" stroke="#f6f1e3" stroke-width="6" fill="none"/><ellipse cx="46" cy="42" rx="28" ry="7" fill="#6b3f22"/><path d="M34 30c-6-6 6-10 0-18M48 30c-6-6 6-10 0-18M62 30c-6-6 6-10 0-18" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    lemonade: () => `<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><path d="M26 26h48l-6 62H32z" fill="#f2e45a" opacity=".92"/><path d="M26 26h48l-1.5 14h-45z" fill="#fff6"/><path d="M62 4l-10 40" stroke="#d8382c" stroke-width="4"/><circle cx="76" cy="30" r="14" fill="#f9e255"/><circle cx="76" cy="30" r="10" fill="#fff3a0"/><path d="M76 20v20M66 30h20" stroke="#f2c230" stroke-width="2"/><path d="M34 40l3 40" stroke="#fff8" stroke-width="3"/>`,
    water: () => `<ellipse cx="50" cy="92" rx="22" ry="5" fill="#0002"/><path d="M40 8h20v12l8 10v56c0 3-3 5-6 5H38c-3 0-6-2-6-5V30l8-10z" fill="#bfe3f4" opacity=".95"/><rect x="40" y="6" width="20" height="8" rx="2" fill="#2b7bbf"/><path d="M32 52c10 5 26-5 36 0v34c0 3-3 5-6 5H38c-3 0-6-2-6-5z" fill="#6fb6e0"/><path d="M38 34l2 44" stroke="#fff9" stroke-width="3"/>`,
    oj: () => `<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><path d="M26 26h48l-6 62H32z" fill="#f59a23" opacity=".95"/><path d="M26 26h48l-1.5 14h-45z" fill="#fff6"/><circle cx="74" cy="30" r="15" fill="#f08a24"/><circle cx="74" cy="30" r="11" fill="#fdbb54"/><path d="M74 19v22M63 30h22M66 22l16 16M82 22L66 38" stroke="#f08a24" stroke-width="1.8"/><path d="M34 40l3 40" stroke="#fff8" stroke-width="3"/>`,
    mango: () => `<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><path d="M26 26h48l-6 62H32z" fill="#f7b32b" opacity=".95"/><path d="M26 26h48l-1.5 14h-45z" fill="#fff6"/><path d="M78 14c14 2 18 22 8 32-8 8-22 4-22-8 0-14 6-26 14-24z" fill="#e8742a"/><path d="M78 14c14 2 18 22 8 32" fill="#f5a623"/><path d="M76 10c0-6 6-6 8-2" stroke="#3b8a3a" stroke-width="3" fill="none"/><path d="M34 40l3 40" stroke="#fff8" stroke-width="3"/>`,
  };
  function taco(meat, top, green) {
    return `<ellipse cx="50" cy="88" rx="38" ry="5" fill="#0002"/><circle cx="34" cy="50" r="9" fill="${meat}"/><circle cx="50" cy="44" r="10" fill="${meat}"/><circle cx="66" cy="50" r="9" fill="${meat}"/><circle cx="42" cy="40" r="5" fill="${top}"/><circle cx="58" cy="38" r="5" fill="${top}"/><circle cx="50" cy="52" r="4" fill="${top}"/><path d="M40 36l-2-6M52 32l1-7M62 38l4-5" stroke="${green}" stroke-width="3" stroke-linecap="round"/><path d="M10 56c0 26 18 32 40 32s40-6 40-32z" fill="#e9c46a"/><path d="M10 56c8 8 24 10 40 10s32-2 40-10" stroke="#d9a94a" stroke-width="3" fill="none"/>`;
  }
  A.icon = (name, cls) => `<svg viewBox="0 0 100 100" class="${cls || 'ico'}" aria-hidden="true" focusable="false">${(ICON[name] || ICON.potato)()}</svg>`;
  A.iconG = (name, t) => g(t, ICON[name]());

  /* ---------- colour helpers ---------- */
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const mix = (a, b, t) => '#' + hx(a).map((x, i) => Math.round(x + (hx(b)[i] - x) * t).toString(16).padStart(2, '0')).join('');

  /* ---------- the vendors: a 240 x 300 drawing of head, neck, shoulders ---------- */
  const LOOK = {
    lupe: { skin: '#c98f66', hair: '#7e746c', lip: '#b9605a', iris: '#5a3a22', brow: '#756b64', browW: 3, delay: 0.6 },
    chuy: { skin: '#b27549', hair: '#2b2523', lip: '#9a5a4a', iris: '#3a2616', brow: '#241d1b', browW: 6.5, delay: 2.1 },
    rosa: { skin: '#d9a275', hair: '#2a1c18', lip: '#b32a3a', iris: '#4a2e1a', brow: '#2a1c18', browW: 3.8, delay: 3.4 },
  };
  A.bust = function (v) {
    const id = v.id, L = LOOK[id], sk = L.skin, skD = mix(sk, '#3a1a10', .38), skL = mix(sk, '#ffffff', .22), hair = L.hair;
    const eye = 'M-14 0Q-7-9 0-9Q7-9 14 0Q7 7 0 7Q-7 7-14 0Z';
    const defs = `<defs>
      <radialGradient id="fg-${id}" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="${skL}"/><stop offset=".7" stop-color="${sk}"/><stop offset="1" stop-color="${mix(sk, '#3a1a10', .18)}"/></radialGradient>
      <linearGradient id="ng-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skD}"/><stop offset=".45" stop-color="${mix(sk, '#3a1a10', .12)}"/><stop offset="1" stop-color="${sk}"/></linearGradient>
      <radialGradient id="fs-${id}" cx=".5" cy=".45" r=".6"><stop offset=".62" stop-color="#3a1a10" stop-opacity="0"/><stop offset="1" stop-color="#3a1a10" stop-opacity=".28"/></radialGradient>
      <clipPath id="ec-${id}"><path d="${eye}"/></clipPath></defs>`;
    const HEAD = 'M120 28C158 28 176 58 175 96C174 132 154 166 120 172C86 166 66 132 65 96C64 58 82 28 120 28Z';
    const SH = 'M4 300C6 240 40 212 94 200C106 210 134 210 146 200C200 212 234 240 236 300Z';
    let hairBack = '', hairFront = '', body = '', extra = '', ears = '';
    if (id === 'lupe') {
      hairBack = `<circle cx="120" cy="14" r="24" fill="${hair}"/><path d="M104 8q16-8 32 0M102 18q18-8 36 0" stroke="#bdb6b0" stroke-width="2" fill="none"/><ellipse cx="120" cy="84" rx="62" ry="64" fill="${hair}"/>`;
      hairFront = `<path d="M65 100C58 44 88 22 120 22C152 22 182 44 175 100C172 76 162 54 140 46C132 64 124 66 120 64C116 66 108 64 100 46C78 54 68 76 65 100Z" fill="${hair}"/>
        <path d="M84 50Q100 40 116 58M156 50Q140 40 124 58M72 70Q80 52 96 46M168 70Q160 52 144 46" stroke="#cfc8c2" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`;
      body = `<path d="${SH}" fill="#4a7c59"/><path d="M4 300C6 240 40 212 94 200L110 300Z" fill="#000" opacity=".1"/>
        <path d="M96 200L144 200L125 268L115 268Z" fill="#f3ead6"/><path d="M96 200L113 268M144 200L127 268" stroke="#356043" stroke-width="3" fill="none"/>
        <circle cx="120" cy="238" r="2.4" fill="#c9bfa6"/><circle cx="120" cy="254" r="2.4" fill="#c9bfa6"/>`;
      extra = `<path d="M102 199Q120 215 138 199L120 226Z" fill="url(#ng-${id})"/>
        <path d="M98 204Q120 238 142 204" stroke="#f7f2e6" stroke-width="3.6" fill="none" stroke-dasharray="0.1 7" stroke-linecap="round"/>`;
    } else if (id === 'chuy') {
      hairFront = `<path d="M64 100C58 46 86 24 120 24C154 24 182 46 176 100C172 78 167 64 156 58C140 50 100 50 84 58C73 64 68 78 64 100Z" fill="${hair}"/>
        <path d="M64 100C61 82 63 70 70 62L78 66C72 74 69 86 68 100ZM176 100C179 82 177 70 170 62L162 66C168 74 171 86 172 100Z" fill="#a9a9ae"/>
        <path d="M92 54Q120 44 148 54" stroke="#4a403c" stroke-width="2" fill="none" opacity=".7"/>`;
      body = `<path d="${SH}" fill="#eceef2"/><path d="M4 300C6 240 40 212 94 200L106 300Z" fill="#000" opacity=".08"/><path d="M236 300C234 240 200 212 146 200L134 300Z" fill="#000" opacity=".06"/>`;
      extra = `<path d="M96 198L144 198L120 242Z" fill="url(#ng-${id})"/>
        <path d="M86 198L102 200L121 244L90 236Z" fill="#fff" stroke="#c4c8ce" stroke-width="1.5"/><path d="M154 198L138 200L119 244L150 236Z" fill="#fff" stroke="#c4c8ce" stroke-width="1.5"/>
        <path d="M88 300L96 254Q120 262 144 254L152 300Z" fill="#b3262f"/><path d="M96 254Q120 262 144 254" stroke="#8a1c24" stroke-width="2" fill="none"/>`;
    } else {
      hairBack = `<path d="M60 66C40 120 46 204 58 262L182 262C194 204 200 120 180 66Z" fill="${hair}"/>`;
      hairFront = `<path d="M65 100C57 42 88 22 124 24C160 26 183 52 175 100C171 76 163 58 146 50C118 72 92 66 78 82C71 88 67 94 65 100Z" fill="${hair}"/>
        <path d="M96 40Q124 30 150 48M84 58Q104 46 128 50" stroke="#5a463e" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>`;
      let braid = ''; for (let i = 0; i < 7; i++) braid += `<ellipse cx="${82 - i * 1.6}" cy="${166 + i * 17}" rx="12" ry="10" fill="${i % 2 ? '#34231e' : hair}" transform="rotate(${i % 2 ? 14 : -14} ${82 - i * 1.6} ${166 + i * 17})"/>`;
      body = `<path d="${SH}" fill="#f6f1e6"/>` + `<path d="M4 300C6 240 40 212 94 200L106 300Z" fill="#000" opacity=".07"/>
        <path d="M52 300L72 264Q120 252 168 264L188 300Z" fill="#e2a02b"/><path d="M84 260L100 206M156 260L140 206" stroke="#e2a02b" stroke-width="8" stroke-linecap="round"/>` + braid + `<ellipse cx="66" cy="262" rx="9" ry="5" fill="#b3262f"/>`;
      extra = `<path d="M94 199Q120 246 146 199Z" fill="url(#ng-${id})"/>
        <path d="M90 200Q120 254 150 200" stroke="#d8382c" stroke-width="6" fill="none"/>
        <path d="M90 200Q120 254 150 200" stroke="#f2c230" stroke-width="6" fill="none" stroke-dasharray="2 8"/>
        <path d="M95 198Q120 246 145 198" stroke="#2b7bbf" stroke-width="2" fill="none" stroke-dasharray="5 4"/>
        <circle cx="120" cy="236" r="4" fill="#2b7bbf"/><circle cx="104" cy="226" r="3" fill="#f2c230"/><circle cx="136" cy="226" r="3" fill="#f2c230"/>`;
      ears = `<circle cx="64" cy="124" r="4.5" fill="#e2a02b"/><circle cx="176" cy="124" r="4.5" fill="#e2a02b"/><circle cx="64" cy="133" r="3" fill="#b3262f"/><circle cx="176" cy="133" r="3" fill="#b3262f"/>`;
    }
    const lash = id === 'chuy' ? '' : (x => `<path d="M${x * 14} 0l${x * 5}-4" stroke="#1a110e" stroke-width="1.8" stroke-linecap="round"/>`);
    const eyeG = (cx, side) => `<g transform="translate(${cx} 98)">
      <path d="${eye}" fill="#f8f5ef"/>
      <g clip-path="url(#ec-${id})"><circle cx="0" cy="-1" r="6.4" fill="${L.iris}"/><circle cx="0" cy="-1" r="6.4" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.2"/><circle cx="0" cy="-1" r="3.1" fill="#120b08"/><circle cx="2.2" cy="-3.2" r="1.6" fill="#fff"/><path d="M-14 -3Q0 -16 14 -3L14 -12L-14 -12Z" fill="#000" opacity=".12"/></g>
      <path d="M-15 0.5Q-7-11 0-10.5Q7-10.5 15-1" stroke="#1a110e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M-11 3.5Q0 10 11 3.5" stroke="${skD}" stroke-width="1.2" fill="none" opacity=".7"/>
      ${lash ? lash(side) : ''}
      <path class="lid" d="${eye}" fill="${sk}" style="animation-delay:${L.delay}s"/></g>`;
    const brow = (d) => `<path d="${d}" stroke="${L.brow}" stroke-width="${L.browW}" fill="none" stroke-linecap="round"/>`;
    const browL = id === 'chuy' ? 'M78 84Q94 76 112 81' : 'M80 83Q96 72 112 79', browR = id === 'chuy' ? 'M128 81Q146 76 162 84' : 'M128 79Q144 72 160 83';
    const stubble = id === 'chuy' ? `<path d="M70 116C76 152 96 172 120 174C144 172 164 152 170 116C160 142 140 160 120 160C100 160 80 142 70 116Z" fill="#2b2523" opacity=".2"/>` : '';
    const must = id === 'chuy' ? `<path d="M94 151Q106 141 120 147Q134 141 146 151Q136 158 120 153Q104 158 94 151Z" fill="#2b2523"/><path d="M100 150q6-4 12-1M128 149q6-3 12 1" stroke="#5a504c" stroke-width="1" fill="none"/>` : '';
    const wr = id === 'lupe' ? `<path d="M80 74Q120 68 160 74M84 80Q120 75 156 80" stroke="${skD}" stroke-width="1" fill="none" opacity=".35"/><path d="M80 110q-6 4-6 12M160 110q6 4 6 12M92 128q-6 14 2 24M148 128q6 14-2 24" stroke="${skD}" stroke-width="1.4" fill="none" opacity=".4"/>` : '';
    const glasses = id === 'lupe' ? `<g fill="#fff" fill-opacity=".1" stroke="#5a3a22" stroke-width="2.4"><circle cx="96" cy="99" r="19"/><circle cx="144" cy="99" r="19"/></g><path d="M115 97q5-4 10 0M77 96L66 98M163 96L174 98" stroke="#5a3a22" stroke-width="2.4" fill="none"/><path d="M84 90q6-6 14-5" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>` : '';
    const lipC = L.lip, lipD = mix(lipC, '#000', .3);
    const mouth = `<g class="mouth">
      <g class="m-closed"><path d="M98 152Q108 146 120 149Q132 146 142 152Q132 155 120 156Q108 155 98 152Z" fill="${lipC}"/><path d="M101 154Q120 171 139 154Q120 158 101 154Z" fill="${mix(lipC, '#ffffff', .12)}"/><path d="M97 152Q120 160 143 152" stroke="${lipD}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
      <g class="m-open"><path d="M99 153Q120 149 141 153Q137 173 120 174Q103 173 99 153Z" fill="#5a1c1f"/><path d="M104 153.5Q120 150.5 136 153.5L135 160Q120 157.5 105 160Z" fill="#f7f3ea"/><ellipse cx="120" cy="167" rx="9" ry="4.6" fill="#c4585e"/>
        <path d="M98 152Q108 146 120 149Q132 146 142 152" stroke="${lipC}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 155Q120 180 140 155" stroke="${lipC}" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`;
    return `${defs}${hairBack}
      <g class="torso">${body}${extra}</g>
      <path d="M98 148L98 204Q120 216 142 204L142 148Z" fill="url(#ng-${id})"/>
      <g class="head">
        <ellipse cx="66" cy="106" rx="9" ry="15" fill="${sk}"/><ellipse cx="67" cy="107" rx="4" ry="9" fill="${skD}" opacity=".55"/>
        <ellipse cx="174" cy="106" rx="9" ry="15" fill="${sk}"/><ellipse cx="173" cy="107" rx="4" ry="9" fill="${skD}" opacity=".55"/>${ears}
        <path d="${HEAD}" fill="url(#fg-${id})"/><path d="${HEAD}" fill="url(#fs-${id})"/>
        ${stubble}
        <ellipse cx="84" cy="130" rx="14" ry="9" fill="#e07a6a" opacity="${id === 'chuy' ? .1 : .2}"/><ellipse cx="156" cy="130" rx="14" ry="9" fill="#e07a6a" opacity="${id === 'chuy' ? .1 : .2}"/>
        <ellipse cx="96" cy="92" rx="22" ry="10" fill="${skD}" opacity=".12"/><ellipse cx="144" cy="92" rx="22" ry="10" fill="${skD}" opacity=".12"/>
        ${wr}
        ${eyeG(96, -1)}${eyeG(144, 1)}${brow(browL)}${brow(browR)}
        <path d="M117 98Q113 118 108 128" stroke="${skD}" stroke-width="2.6" fill="none" opacity=".4" stroke-linecap="round"/><ellipse cx="122" cy="112" rx="2.6" ry="11" fill="#fff" opacity=".13"/>
        <ellipse cx="120" cy="128" rx="11" ry="8" fill="${skL}" opacity=".35"/>
        <path d="M107 125Q102 133 111 136M133 125Q138 133 129 136" stroke="${skD}" stroke-width="1.8" fill="none" opacity=".7" stroke-linecap="round"/>
        <ellipse cx="113" cy="133" rx="3.6" ry="2.2" fill="#3a1a10" opacity=".6"/><ellipse cx="127" cy="133" rx="3.6" ry="2.2" fill="#3a1a10" opacity=".6"/>
        <ellipse cx="120" cy="141" rx="10" ry="2.6" fill="${skD}" opacity=".32"/>
        <ellipse cx="120" cy="170" rx="14" ry="3.4" fill="${skD}" opacity=".3"/>
        ${mouth}${must}
        ${hairFront}${glasses}
      </g>`;
  };

  /* ---------- bins (the stock sits in bins with a price sign) ---------- */
  const BIN = { tomates: 'crate', cebollas: 'crate', zanahorias: 'crate', papas: 'crate', limones: 'crate', aguacates: 'crate',
    pollo: 'tray', res: 'tray', chuletas: 'tray', pescado: 'ice', camarones: 'ice',
    pastor: 'plate', tpescado: 'plate', tcamaron: 'plate', ceviche: 'plate', cafe: 'pot', limonada: 'jar', agua: 'jar', jnaranja: 'jar', jmango: 'jar' };
  const JAR = { limonada: '#f2e45a', agua: '#9fd3ee', jnaranja: '#f59a23', jmango: '#f7b32b' };
  const bare = s => s.replace(/<ellipse cx="\d+" cy="\d+" rx="\d+" ry="\d+" fill="#0002"\/>/, '');
  const put = (art, x, y, sc, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || 0} ${50 * sc} ${50 * sc}) scale(${sc})">${bare(ICON[art]())}</g>`;
  const wood = '#b98a52', woodD = '#8a5a2c';
  function binInner(id, art) {
    const k = BIN[id];
    if (k === 'crate') return `<ellipse cx="80" cy="124" rx="74" ry="5" fill="#0003"/><rect x="8" y="50" width="144" height="12" fill="${woodD}"/>
      ${put(art, 6, 4, .56, -8)}${put(art, 38, 0, .56, 6)}${put(art, 70, 3, .56, -5)}${put(art, 100, 5, .56, 9)}${put(art, 22, 16, .58, 4)}${put(art, 54, 14, .58, -7)}${put(art, 86, 16, .58, 5)}
      <rect x="4" y="58" width="152" height="64" rx="3" fill="${wood}"/><path d="M4 76H156M4 94H156M4 111H156" stroke="${woodD}" stroke-width="2.5"/><rect x="4" y="58" width="12" height="64" fill="${woodD}" opacity=".55"/><rect x="144" y="58" width="12" height="64" fill="${woodD}" opacity=".55"/>
      <circle cx="10" cy="68" r="1.8" fill="#4a3018"/><circle cx="10" cy="104" r="1.8" fill="#4a3018"/><circle cx="150" cy="68" r="1.8" fill="#4a3018"/><circle cx="150" cy="104" r="1.8" fill="#4a3018"/><rect x="4" y="58" width="152" height="5" fill="#fff" opacity=".16"/>`;
    if (k === 'tray' || k === 'ice') {
      const ice = k === 'ice' ? `<g fill="#eaf6fc" stroke="#b9d9ea" stroke-width="1"><ellipse cx="22" cy="60" rx="14" ry="8"/><ellipse cx="50" cy="56" rx="14" ry="9"/><ellipse cx="80" cy="58" rx="14" ry="8"/><ellipse cx="110" cy="56" rx="14" ry="9"/><ellipse cx="136" cy="60" rx="14" ry="8"/></g>` : '';
      const front = k === 'ice' ? `<g fill="#f4fbff" stroke="#b9d9ea" stroke-width="1"><rect x="14" y="58" width="14" height="12" rx="3" transform="rotate(-10 21 64)"/><rect x="62" y="60" width="13" height="11" rx="3" transform="rotate(8 68 65)"/><rect x="118" y="58" width="14" height="12" rx="3" transform="rotate(-6 125 64)"/></g>` : '';
      return `<ellipse cx="80" cy="124" rx="74" ry="5" fill="#0003"/><rect x="10" y="54" width="140" height="12" fill="#c9d0d6"/>${ice}
        ${put(art, 4, 10, .66, -6)}${put(art, 48, 6, .66, 4)}${put(art, 92, 10, .66, -3)}
        ${front}<path d="M8 64H152L144 120Q143 124 138 124H22Q17 124 16 120Z" fill="url(#steel)"/><rect x="4" y="60" width="152" height="9" rx="4" fill="#eef1f4" stroke="#8f98a0" stroke-width="1.5"/>
        <path d="M24 78L30 116M130 78L136 116" stroke="#fff" stroke-width="3" opacity=".5"/><rect x="60" y="80" width="40" height="3" rx="1.5" fill="#8f98a0" opacity=".5"/>`;
    }
    if (k === 'plate') return `<ellipse cx="80" cy="120" rx="72" ry="6" fill="#0003"/><rect x="14" y="100" width="132" height="16" rx="3" fill="${wood}"/><path d="M14 108H146" stroke="${woodD}" stroke-width="2"/>
      <ellipse cx="80" cy="96" rx="68" ry="17" fill="#a94e2a"/><ellipse cx="80" cy="92" rx="62" ry="14" fill="#d98150"/><ellipse cx="80" cy="91" rx="46" ry="9" fill="#e9a273" opacity=".6"/>
      ${id === 'ceviche' ? put(art, 18, 24, .68, -4) + put(art, 76, 28, .68, 5) : put(art, 12, 26, .62, -4) + put(art, 50, 20, .62, 3) + put(art, 88, 26, .62, -3)}
      <path d="M18 96q62 22 124 0" stroke="#a94e2a" stroke-width="3" fill="none"/>`;
    if (k === 'jar') { const c = JAR[id]; return `<ellipse cx="80" cy="124" rx="52" ry="5" fill="#0003"/>
      <path d="M44 34Q28 44 28 74L32 112Q34 122 46 122H114Q126 122 128 112L132 74Q132 44 116 34Z" fill="#dff1f8" fill-opacity=".55" stroke="#8aa9b8" stroke-width="2"/>
      <path d="M31 62Q55 54 80 62T129 62L132 74L128 112Q126 122 114 122H46Q34 122 32 112L28 74Z" fill="${c}" opacity=".92"/>
      <ellipse cx="68" cy="68" rx="9" ry="9" fill="#fff6a0" opacity=".9"/><ellipse cx="94" cy="72" rx="8" ry="8" fill="#fff6a0" opacity=".8"/><path d="M68 59V77M59 68H77" stroke="#e9d54a" stroke-width="1.2"/>
      <path d="M38 50L40 110" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>
      <rect x="40" y="26" width="80" height="10" rx="4" fill="#d6a15a" stroke="#8a5a2c" stroke-width="1.5"/><ellipse cx="80" cy="22" rx="9" ry="6" fill="#8a5a2c"/>
      <path d="M126 96h14v6h-14z" fill="#aab2ba"/><rect x="136" y="98" width="6" height="12" rx="2" fill="#aab2ba"/>`; }
    // coffee pot
    return `<ellipse cx="80" cy="124" rx="52" ry="5" fill="#0003"/>
      <path d="M44 48Q36 80 40 108Q42 120 56 120H104Q118 120 120 108Q124 80 116 48Z" fill="#2b4a7a"/><path d="M44 48H116L114 62H46Z" fill="#fff" opacity=".9"/><path d="M44 50H116" stroke="#1d355a" stroke-width="3"/>
      <g fill="#fff" opacity=".75"><circle cx="58" cy="84" r="1.8"/><circle cx="76" cy="94" r="1.8"/><circle cx="96" cy="82" r="1.8"/><circle cx="104" cy="104" r="1.8"/><circle cx="64" cy="108" r="1.8"/><circle cx="86" cy="72" r="1.8"/></g>
      <path d="M52 52Q80 30 108 52Z" fill="#1d355a"/><circle cx="80" cy="34" r="6" fill="#1d355a"/><path d="M116 62Q142 62 136 92Q134 102 120 98" stroke="#1d355a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44 62Q26 60 24 52" stroke="#1d355a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M70 26c-6-6 6-10 0-18M86 26c-6-6 6-10 0-18" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M50 66L52 112" stroke="#fff" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>`;
  }
  const STEEL = `<defs><linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeb6bd"/><stop offset=".35" stop-color="#eef1f4"/><stop offset=".7" stop-color="#c3cad1"/><stop offset="1" stop-color="#9aa3ab"/></linearGradient></defs>`;
  A.bin = (it, cls) => `<svg viewBox="0 0 160 130" class="${cls || 'binico'}" aria-hidden="true" focusable="false">${STEEL}${binInner(it.id, it.art)}</svg>`;
  A.binG = (it, t) => `<g transform="${t}">${binInner(it.id, it.art)}</g>`;

  /* ---------- the market panorama (first-person view), 1000 x 500 ---------- */
  const STALLS = { lupe: { x: 170, goods: ["tomates", "limones", "aguacates", "zanahorias"] }, chuy: { x: 500, goods: ["pescado", "pollo", "camarones", "res"] }, rosa: { x: 830, goods: ["pastor", "cafe", "limonada", "jnaranja"] } };
  A.STALLX = STALLS;
  function awning(x, y, w, cols) {
    const n = 8, sw = w / n; let s = "";
    for (let i = 0; i < n; i++) s += `<path d="M${x + i * sw} ${y}h${sw}v44a${sw / 2} ${sw / 2} 0 0 1-${sw} 0z" fill="${cols[i % 2]}"/>`;
    return `<path d="M${x - 14} ${y + 6}L${x + 14} ${y - 30}H${x + w - 14}L${x + w + 14} ${y + 6}z" fill="${cols[0]}"/>` + s;
  }
  A.market = function (VEND) {
    const ITEMS = (window.MARKET_DATA || {}).items || {};
    let s = `${STEEL}<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec8ee"/><stop offset="1" stop-color="#fbe7b8"/></linearGradient>
      <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ad86"/><stop offset="1" stop-color="#9b7f5c"/></linearGradient>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
      <rect width="1000" height="500" fill="url(#sky)"/>`;
    const bc = ["#e6a07a", "#f2d27a", "#9fc3a4", "#d98a8a", "#a9bddb", "#f0b778"];
    for (let i = 0; i < 7; i++) {
      const x = i * 150 - 30, h = 130 + (i % 3) * 22, y = 300 - h;
      s += `<rect x="${x}" y="${y}" width="146" height="${h}" fill="${bc[i % 6]}"/><rect x="${x}" y="${y}" width="146" height="10" fill="#0002"/>`;
      for (let j = 0; j < 2; j++) s += `<rect x="${x + 22 + j * 64}" y="${y + 26}" width="32" height="46" rx="16" fill="#3a5a78"/><rect x="${x + 22 + j * 64}" y="${y + 70}" width="32" height="5" fill="#0003"/>`;
    }
    s += `<path d="M0 300h1000v10H0z" fill="#0003"/>`;
    s += `<g opacity=".9"><rect x="440" y="120" width="120" height="120" fill="#f1e6cf"/><path d="M450 120a50 50 0 0 1 100 0z" fill="#c9604a"/><rect x="496" y="58" width="8" height="28" fill="#7a5a3a"/><rect x="488" y="66" width="24" height="7" fill="#7a5a3a"/><rect x="480" y="160" width="40" height="80" rx="20" fill="#5a3a28"/></g>`;
    s += `<rect y="296" width="1000" height="204" fill="url(#gnd)"/>`;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 22; c++) {
      const y = 300 + r * r * 3.4 + r * 6, w = 40 + r * 8, x = c * w - (r % 2) * w / 2;
      s += `<rect x="${x}" y="${y}" width="${w - 3}" height="${8 + r * 2.5}" rx="3" fill="#fff" opacity="${0.05 + (c * 7 + r * 3) % 5 * 0.025}"/>`;
    }
    const flags = ["#d8382c", "#f2c230", "#3b8a3a", "#2b7bbf", "#e8756a", "#8a4a8f"];
    s += `<path d="M0 26Q250 80 500 30T1000 26" stroke="#5a4636" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 20; i++) { const x = 25 + i * 48; s += `<path d="M${x} ${42 + Math.sin(i * 0.9) * 8}l22 6-12 30z" fill="${flags[i % 6]}" opacity=".95" transform="translate(0 ${Math.abs(Math.sin(i / 3.2)) * 10})"/>`; }
    for (const id of ["lupe", "chuy", "rosa"]) {
      const v = VEND[id], st = STALLS[id], x = st.x - 140;
      s += `<g class="stall" id="stall-${id}" tabindex="0" role="button" aria-label="Go to ${v.stall}, with ${v.name}" data-v="${id}">
        <rect x="${x - 10}" y="140" width="300" height="230" fill="transparent"/>
        <rect x="${x + 6}" y="190" width="8" height="168" fill="#6b4a2c"/><rect x="${x + 266}" y="190" width="8" height="168" fill="#6b4a2c"/>
        <rect x="${x + 20}" y="200" width="240" height="120" fill="#0003"/>
        <g transform="translate(${st.x - 69.6} 196) scale(.58)">${A.bust(Object.assign({ id }, v))}</g>
        ${awning(x, 150, 280, v.awning)}
        <rect x="${x + 40}" y="112" width="200" height="30" rx="5" fill="#fbf4e0" stroke="#6b4a2c" stroke-width="3"/>
        <text x="${st.x}" y="133" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="15" fill="#3a2a1c">${v.sign}</text>
        <rect x="${x + 4}" y="318" width="272" height="50" rx="4" fill="#9a6a3a"/><rect x="${x + 4}" y="318" width="272" height="8" fill="#c4915a"/>
        ${st.goods.map((n, i) => ITEMS[n] ? A.binG(ITEMS[n], `translate(${x + 8 + i * 67} 274) scale(.41)`) + `<g transform="translate(${x + 14 + i * 67} 331)"><rect width="50" height="22" rx="3" fill="#2f3b34" stroke="#d8c8a0" stroke-width="1.5"/><text x="25" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#fff">$${ITEMS[n].price}</text></g>` : '').join("")}
        <g class="stalltag"><rect x="${st.x - 62}" y="376" width="124" height="28" rx="14" fill="#9d1c2e"/><text x="${st.x}" y="395" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#fff">${v.name}</text></g>
      </g>`;
    }
    s += `<g aria-hidden="true">
      <path d="M-20 520l40-70c4-8 12-12 20-12h210c8 0 16 4 20 12l50 70z" fill="#b5834a"/><path d="M0 470h300M20 490h280M-10 452h330" stroke="#8a5a2c" stroke-width="3"/><path d="M20 438c40 10 80 10 120 10s80 0 120-10" stroke="#8a5a2c" stroke-width="5" fill="none"/>
      <path d="M40 440c-2-60 60-80 118-80s122 20 118 80" stroke="#8a5a2c" stroke-width="9" fill="none"/>
      <g transform="translate(850 430) rotate(-8)"><rect x="0" y="0" width="150" height="120" rx="6" fill="#fffdf4" stroke="#c9c2a8" stroke-width="2"/><path d="M16 26h100M16 46h80M16 66h110M16 86h70" stroke="#9aa" stroke-width="4" stroke-linecap="round"/><circle cx="130" cy="30" r="6" fill="#9d1c2e"/></g>
      <path d="M840 510c-6-30 10-56 40-62l20 20-14 42z" fill="#d29a6e"/>
    </g><rect width="1000" height="500" fill="url(#vig)" pointer-events="none"/>`;
    return `<svg id="marketsvg" viewBox="0 0 1000 500" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="A busy market with three stalls">${s}</svg>`;
  };

  /* ---------- the close-up of one stall, 1000 x 420 ---------- */
  A.stall = function (v) {
    const bg = { lupe: ["#e9f1d8", "#cfe3b0"], chuy: ["#f6e2dc", "#e9c4ba"], rosa: ["#fbeccb", "#f3d391"] }[v.id];
    let s = `<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>
      <rect width="1000" height="420" fill="url(#sbg)"/>`;
    if (v.id === "lupe") for (let i = 0; i < 5; i++) s += `<g transform="translate(${60 + i * 200} 140)"><rect width="150" height="130" rx="6" fill="#b88a52"/><rect y="40" width="150" height="8" fill="#8a5a2c"/><rect y="88" width="150" height="8" fill="#8a5a2c"/>${A.iconG(["tomato", "carrot", "lime", "onion", "potato"][i], "translate(30 -10) scale(.9)")}</g>`;
    if (v.id === "chuy") { s += `<rect x="0" y="130" width="1000" height="180" fill="#fff" opacity=".35"/>`; for (let i = 0; i < 9; i++) s += `<g transform="translate(${50 + i * 108} 120)"><path d="M0 0v28" stroke="#777" stroke-width="3"/>${A.iconG(["chicken", "chop", "beef"][i % 3], "translate(-26 24) scale(.52)")}</g>`; s += `<rect x="0" y="118" width="1000" height="8" fill="#888"/>`; }
    if (v.id === "rosa") { s += `<rect x="40" y="150" width="190" height="120" rx="8" fill="#3a3a3f"/><ellipse cx="135" cy="150" rx="95" ry="14" fill="#55555c"/><path d="M70 140c0-12 14-12 14-26M110 140c0-12 14-12 14-26M150 140c0-12 14-12 14-26" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < 3; i++) s += `<g transform="translate(${760 + i * 70} 160)"><rect width="56" height="104" rx="10" fill="#fff" opacity=".7"/><rect y="40" width="56" height="64" rx="10" fill="${["#f2e45a", "#f59a23", "#f7b32b"][i]}"/></g>`; }
    s += awning(40, 18, 920, v.awning).replace(/44a/g, "52a");
    s += `<g transform="translate(34 30)"><rect width="220" height="40" rx="6" fill="#fbf4e0" stroke="#6b4a2c" stroke-width="3"/><text x="110" y="27" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="19" fill="#3a2a1c">${v.sign}</text></g>`;
    s += `<g id="vendorfig" transform="translate(374 92) scale(1.05)">${A.bust(v)}</g>`;
    s += `<rect y="372" width="1000" height="48" fill="#8a5a2c"/><rect y="366" width="1000" height="12" fill="#c4915a"/>`;
    return `<svg id="stallsvg" viewBox="0 0 1000 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${v.name} behind the counter of the ${v.stall} stall">${s}</svg>`;
  };
  window.MarketArt = A;
})();
