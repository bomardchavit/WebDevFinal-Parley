import type { ReactNode } from 'react';

type PullQuoteProps = {
  children: ReactNode;
  attribution?: string;
};

export function PullQuote({ children, attribution }: PullQuoteProps) {
  return (
    <figure className="border-l-4 border-accent pl-8 my-10">
      <blockquote className="font-serif italic text-[26px] leading-[1.35] text-paper">
        {children}
      </blockquote>
      {attribution ? (
        <figcaption className="font-sans text-[14px] text-muted mt-3">
          &mdash; {attribution}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default PullQuote;
