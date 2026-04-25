'use client';

import type { ReactNode, TextareaHTMLAttributes, InputHTMLAttributes } from 'react';
import LoadingDots from '@/components/primitives/LoadingDots';

const FIELD_BASE =
  'w-full bg-ink/60 border border-hairline rounded-md px-3 py-2.5 font-sans text-[14px] text-paper placeholder:text-muted/70 focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/40 transition-colors disabled:opacity-60 disabled:cursor-not-allowed';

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
      className={`font-mono text-[11px] ${over ? 'text-disputed' : 'text-muted'}`}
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
      className="font-sans text-[12px] text-paper/70 underline underline-offset-2 decoration-hairline hover:decoration-accent hover:text-paper transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-sm"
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
      className={`font-sans text-[13px] uppercase tracking-[0.14em] px-4 py-2.5 rounded-md transition-colors inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
        isDisabled
          ? 'bg-transparent border border-hairline text-muted cursor-not-allowed'
          : 'bg-accent text-paper hover:bg-accent/90 border border-accent'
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
      className="border border-disputed/50 bg-disputed/5 rounded-md px-4 py-3 flex items-center justify-between gap-3"
    >
      <p className="font-sans text-[13px] text-paper/90">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="font-sans text-[12px] uppercase tracking-[0.12em] text-paper/80 underline underline-offset-2 decoration-hairline hover:decoration-accent hover:text-paper rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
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
      className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted"
    >
      {children}
    </label>
  );
}
