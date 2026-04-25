// Mirror of the color tokens in tailwind.config.ts. Use these constants ONLY
// when a CSS class isn't possible (SVG fill/stroke attributes, JS-driven
// styles, framer-motion animate values). Anywhere a Tailwind class works,
// prefer the class.
//
// If you change a value here, mirror it in tailwind.config.ts and vice versa.
// (Source-of-truth lives in tailwind.config.ts — these are reflections.)

export const TOKENS = {
  ink: '#0D1117',
  paper: '#F4EFE6',
  accent: '#8B0000',
  muted: '#6B6B6B',
  verified: '#2E7D32',
  disputed: '#C62828',
  unverified: '#B58900',
  context: '#5B6FB9',
  card: '#151B24',
  hairline: '#2A3240',
} as const;

export type TokenName = keyof typeof TOKENS;
