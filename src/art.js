// Drawn placeholders, shown in any photo slot that has no file in src/assets/photos/.

const shapes = {
  dress: (c) => `
    <path d="M38 24c2 8 22 8 24 0l5 3-4 22 21 62H16l21-62-4-22z" fill="${c}"/>
    <path d="M37 49h26" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`,
  top: (c) => `
    <path d="M24 30c10 7 42 7 52 0l14 18-12 9-4-6v47H26V51l-4 6-12-9z" fill="${c}"/>
    <path d="M26 92h48" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-dasharray="5 4"/>`,
  shirt: (c) => `
    <defs><clipPath id="sh"><path d="M36 24l14 8 14-8 24 12-8 20-8-4v50H28V52l-8 4-8-20z"/></clipPath></defs>
    <g clip-path="url(#sh)">
      <rect width="100" height="120" fill="${c}"/>
      <path d="M22 0v120M34 0v120M46 0v120M58 0v120M70 0v120M82 0v120" stroke="#fff" stroke-opacity=".7" stroke-width="5"/>
      <path d="M28 0v120M52 0v120M76 0v120" stroke="#4cc9c0" stroke-width="3"/>
    </g>
    <path d="M36 24l14 10 14-10" fill="none" stroke="#fff" stroke-width="2"/>`,
  jacket: (c) => `
    <path d="M36 24l14 8 14-8 24 12-6 60-10-2v8H28v-8l-10 2-6-60z" fill="${c}"/>
    <path d="M50 32v70M36 24l14 20 14-20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
    <rect x="32" y="58" width="12" height="10" rx="1.500" fill="#fff" fill-opacity=".3"/>
    <rect x="56" y="58" width="12" height="10" rx="1.500" fill="#fff" fill-opacity=".3"/>`,
  pants: (c) => `
    <path d="M30 22h40l8 90H56l-6-62-6 62H22z" fill="${c}"/>
    <path d="M30 30h40" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`,
  skirt: (c) => `
    <path d="M34 34h32l18 70H16z" fill="${c}"/>
    <rect x="33" y="28" width="34" height="8" rx="2" fill="${c}"/>
    <path d="M42 38l-8 64M50 38v66M58 38l8 64" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`,
};

export function garment(type, color) {
  return `
    <svg class="art" viewBox="0 0 100 120" role="img" aria-label="${type} illustration">
      <path d="M50 8c4 0 5 5 1 7l-1 3M50 18 26 30M50 18l24 12" fill="none" stroke="#b9b4c7" stroke-width="2" stroke-linecap="round"/>
      ${(shapes[type] || shapes.top)(color)}
    </svg>`;
}

const tones = {
  lilac: ['#b79cf5', '#ffd166', '#f43f7f'],
  peach: ['#ff9f7a', '#ffd166', '#f43f7f'],
  pink: ['#ff8fb1', '#b79cf5', '#ffd166'],
  blue: ['#7fb5f0', '#ff8fb1', '#ffd166'],
  yellow: ['#f5b92e', '#ff8fb1', '#b79cf5'],
  rose: ['#f43f7f', '#b79cf5', '#ffd166'],
};

const bag = (x, y, w, h, fill, tilt = 0) => `
  <g transform="translate(${x} ${y}) rotate(${tilt})">
    <path d="M${w * 0.28} 0v-${h * 0.2}a${w * 0.22} ${w * 0.22} 0 0 1 ${w * 0.44} 0V0" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>
    <rect width="${w}" height="${h}" rx="8" fill="${fill}"/>
    <rect width="${w}" height="${h * 0.22}" rx="8" fill="#fff" fill-opacity=".22"/>
  </g>`;

// Shopping-bag composition used where a model photo will go.
export function figure(tone = 'lilac', large = false) {
  const [a, b, c] = tones[tone] || tones.lilac;
  return `
    <svg class="art art-figure${large ? ' large' : ''}" viewBox="0 0 200 200" role="img" aria-label="Shopping bags illustration">
      <circle cx="100" cy="104" r="86" fill="#fff" fill-opacity=".45"/>
      ${bag(28, 78, 62, 86, b, -9)}
      ${bag(112, 70, 60, 96, c, 8)}
      ${bag(62, 58, 76, 118, a)}
      <circle cx="100" cy="112" r="15" fill="#fff" fill-opacity=".9"/>
      <path d="M94 112l4.500 4.500 8-9" fill="none" stroke="${a}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
}
