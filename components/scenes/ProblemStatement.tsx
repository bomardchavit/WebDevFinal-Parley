import { PullQuote } from '@/components/primitives/PullQuote';

export function ProblemStatement() {
  return (
    <section className="relative bg-ink text-paper py-32 px-6 overflow-hidden">
      {/* Shadowy backdrop with a soft spotlight on the column */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 50% 60% at 50% 40%, rgba(21, 27, 36, 1) 0%, rgba(13, 17, 23, 1) 60%, rgba(5, 7, 10, 1) 100%)',
        }}
      />
      {/* Edge vignette */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      {/* Top fade */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />
      {/* Bottom fade */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[680px]">
        <p className="font-sans text-[12px] tracking-[0.2em] uppercase text-muted mb-8">
          The Problem
        </p>

        <h2 className="font-serif text-[48px] leading-[1.1] tracking-tight mb-12">
          Good lawyers lose negotiations for reasons that have nothing to do with the law.
        </h2>

        <p className="font-serif text-[19px] leading-[1.7] text-paper/85 mb-6">
          In a settlement negotiation, opposing counsel has rehearsed every figure,
          stress-tested every precedent, and drilled every answer. You have a team, a
          brief, and a folder of discovery documents &mdash; but in the moment, when
          they claim &ldquo;documented safety violations at the facility,&rdquo; you
          have roughly three seconds to decide whether that&rsquo;s true, whether your
          files contradict it, and whether to push back now or let it stand.
        </p>

        <p className="font-serif text-[19px] leading-[1.7] text-paper/85 mb-6">
          Experienced litigators miss counter-arguments buried in their own discovery.
          They fail to catch overstated claims in real time. They rely on instinct to
          judge credibility. None of this is a failure of skill. It&rsquo;s a failure
          of working memory &mdash; the human mind was not built to cross-reference a
          six-hundred-page contract against a live sentence while also choosing the
          next word to say.
        </p>

        <p className="font-serif text-[19px] leading-[1.7] text-paper/85 mb-10">
          Parley is a co-counsel for that three seconds. It listens, it reads the
          room, it surfaces the document that matters, and it flags what the other
          side got wrong &mdash; while you&rsquo;re still talking. It does not replace
          judgment. It restores it.
        </p>

        <PullQuote>
          The hardest part of a negotiation isn&rsquo;t the preparation. It&rsquo;s
          the retrieval &mdash; under pressure, from a six-hundred-page file, while
          the other side is still talking.
        </PullQuote>

        <p className="font-sans text-[18px] text-muted mt-10">
          What follows is Parley, running against a real case.
        </p>
      </div>
    </section>
  );
}

export default ProblemStatement;
