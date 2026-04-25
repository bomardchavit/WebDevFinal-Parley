import type { ReactNode } from 'react';

type Props = {
  title: string;
  subtitle: string;
  footerLine: string;
  children: ReactNode;
};

export default function SandboxFrame({ title, subtitle, footerLine, children }: Props) {
  return (
    <div
      className="relative rounded-xl p-6 flex flex-col gap-5 backdrop-blur-md bg-ink/40 border border-paper/10 shadow-2xl shadow-black/40"
      style={{
        boxShadow:
          'inset 0 1px 0 0 rgba(244, 239, 230, 0.06), 0 24px 48px -16px rgba(0, 0, 0, 0.55)',
      }}
    >
      {/* Top inner highlight — gives the surface a subtle "lifted" edge */}
      <header className="flex flex-col gap-1">
        <h3 className="font-serif text-[22px] text-paper leading-tight tracking-tight">
          {title}
        </h3>
        <p className="font-sans text-[14px] text-paper/65 leading-snug">{subtitle}</p>
      </header>

      <div className="flex flex-col gap-4">{children}</div>

      <footer className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted pt-3 border-t border-paper/8">
        {footerLine}
      </footer>
    </div>
  );
}
