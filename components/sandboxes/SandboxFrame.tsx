import type { ReactNode } from 'react';

type Props = {
  title: string;
  subtitle: string;
  footerLine: string;
  children: ReactNode;
};

export default function SandboxFrame({ title, subtitle, footerLine, children }: Props) {
  return (
    <div className="bg-card border border-hairline rounded-md p-6 flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h3 className="font-sans text-[18px] font-semibold text-paper leading-tight">
          {title}
        </h3>
        <p className="font-sans text-[14px] text-paper/70 leading-snug">{subtitle}</p>
      </header>

      <div className="flex flex-col gap-4">{children}</div>

      <footer className="font-mono text-[11px] text-muted pt-1 border-t border-hairline">
        {footerLine}
      </footer>
    </div>
  );
}
