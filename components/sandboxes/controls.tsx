'use client';

import type { ReactNode, TextareaHTMLAttributes, InputHTMLAttributes } from 'react';
import LoadingDots from '@/components/primitives/LoadingDots';

// Glass field — semi-transparent ink, warm light border, subtle inner glow.
// Lets the atmosphere bleed through; on focus the border switches to accent
// with a soft accent ring.
const FIELD_BASE =
  'w-full rounded-md px-3.5 py-2.5 font-sans text-[14px] text-paper placeholder:text-muted/60 bg-black/30 border border-paper/12 focus:outline-none focus:border-accent/70 focus:ring-1 focus:ring-accent/35 focus:bg-black/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[inset_0_1px_0_0_rgba(244,239,230,0.04)]';

export function SandboxTextarea({
  className = '',
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${FIELD_BASE} resize-y min-h-[96px] ${className}`} {...rest} />;
}

export function SandboxInput({
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${FIELD_BASE} ${className}`} {...rest} />;
}

export function CharCount({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span
      className={`font-mono text-[11px] tabular-nums ${over ? 'text-disputed' : 'text-muted'}`}
      aria-live="polite"
    >
      {value.length} / {max}
    </span>
  );
}

export function SampleLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-sans text-[12px] text-paper/70 underline underline-offset-2 decoration-paper/20 hover:decoration-accent hover:text-paper transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink rounded-sm"
    >
      {children}
    </button>
  );
}

export function SubmitButton({
  loading,
  disabled,
  children,
  onClick,
}: {
  loading: boolean;
  disabled: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={`font-sans text-[12px] uppercase tracking-[0.18em] px-5 py-2.5 rounded-md transition-all inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
        isDisabled
          ? 'bg-paper/[0.03] border border-paper/10 text-muted cursor-not-allowed'
          : 'bg-accent/90 text-paper border border-accent hover:bg-accent hover:shadow-lg hover:shadow-accent/30 hover:-translate-y-[1px]'
      }`}
      aria-busy={loading}
    >
      {loading ? (
        <>
          <LoadingDots />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-md px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-sm bg-disputed/10 border border-disputed/40 shadow-[inset_0_1px_0_0_rgba(244,239,230,0.04)]"
    >
      <p className="font-sans text-[13px] text-paper/90">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="font-sans text-[11px] uppercase tracking-[0.16em] text-paper/85 underline underline-offset-2 decoration-paper/30 hover:decoration-accent hover:text-paper rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink shrink-0"
      >
        Try again
      </button>
    </div>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
    >
      {children}
    </label>
  );
}
