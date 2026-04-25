import { PullQuote } from '@/components/primitives/PullQuote';
import Eyebrow from '@/components/Eyebrow';

export function ProblemStatement() {
  return (
    <section id="problem" className="relative text-paper py-32 px-6 overflow-hidden">

      <div className="relative z-10 mx-auto max-w-[680px]">
        <div className="mb-8">
          <Eyebrow>The problem</Eyebrow>
        </div>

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
