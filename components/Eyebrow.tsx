import type { ReactNode } from 'react';

type EyebrowProps = {
  children: ReactNode;
  caption?: string;
  align?: 'left' | 'center';
  size?: 'sm' | 'md';
  className?: string;
};

// Editorial section label that replaces the generic "tiny mono uppercase muted"
// AI-startup eyebrow cliché. Visual elements:
//   - 2px accent-red vertical bar with a subtle glow
//   - Serif italic in title case at 14–16px, paper at high contrast
//   - Optional mono caption beneath in muted (smaller, secondary)
//
// Use anywhere a section needs a label above its h2/h3, or where a small
// editorial flourish introduces a content block.
export default function Eyebrow({
  children,
  caption,
  align = 'left',
  size = 'md',
  className = '',
}: EyebrowProps) {
  const titleSize = size === 'sm' ? 'text-[14px]' : 'text-[16px]';
  const justify = align === 'center' ? 'items-center text-center' : 'items-start';

  return (
    <div
      className={`relative inline-flex flex-col gap-1 ${justify} ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="block w-[3px] h-[18px] rounded-sm bg-accent shrink-0"
          style={{ boxShadow: '0 0 12px rgba(139, 0, 0, 0.5)' }}
        />
        <span
          className={`font-serif italic ${titleSize} leading-none text-paper`}
        >
          {children}
        </span>
      </div>
      {caption && (
        <span
          className={`font-mono text-[11px] tracking-[0.14em] text-muted/90 ${
            align === 'center' ? '' : 'pl-[15px]'
          }`}
        >
          {caption}
        </span>
      )}
    </div>
  );
}

// Small accompanying technical label for code-style strings (API endpoints,
// stack notes). Kept mono but legibility-tuned: bigger and brighter than the
// old muted 10px pattern.
export function TechCaption({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`font-mono text-[12px] tracking-[0.04em] text-paper/55 ${className}`}
    >
      {children}
    </span>
  );
}
