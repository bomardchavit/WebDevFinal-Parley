'use client';

import ExpandableCard from '@/components/primitives/ExpandableCard';
import Eyebrow from '@/components/Eyebrow';

export default function Ethics() {
  return (
    <section className="relative text-paper py-24 px-6" id="ethics">
      <div className="mx-auto max-w-[880px]">
        <div className="mb-6">
          <Eyebrow>Ethics and limits</Eyebrow>
        </div>
        <h2 className="font-serif text-[48px] leading-[1.1] tracking-tight mb-4">
          Things this product cannot do, will not do, and should not be trusted to do alone.
        </h2>
        <p className="font-sans text-[17px] leading-[1.55] text-paper/75 max-w-[640px] mb-12">
          A real legal-AI tool surfaces real legal risk. The questions below are not edge
          cases. They are first-day questions every team building in this space has to
          answer — including ours.
        </p>

        <div className="flex flex-col gap-4">
          <ExpandableCard
            title="Recording consent is a felony question, not a setting."
            preview="In thirteen states, recording opposing counsel without their knowledge is a class-D felony — even if the call is on your machine."
          >
            <p>
              Federal law and 37 states are &ldquo;one-party consent&rdquo; jurisdictions —
              the person recording can do so without notifying the other side. The remaining
              13 states (including California, Florida, Pennsylvania, Massachusetts,
              Illinois, and Washington) require all-party consent. A negotiation between
              counsel in different states is governed by the strictest applicable law. The
              penalty is not a fine; in California it is up to one year in state prison plus
              civil damages of $5,000 per violation.
            </p>
            <p>
              What this means for Parley as a product: the capture pipeline must be gated
              behind explicit, recorded consent from every participant before it begins. The
              product cannot ship a &ldquo;discreet mode,&rdquo; a &ldquo;minimize the
              consent banner&rdquo; toggle, or any pattern that would make recording without
              consent easier. Parley would refuse to record if it cannot verify that consent
              was obtained.
            </p>
            <p>
              What this means for this showcase: nothing on this site captures audio, video,
              or any signal from the visitor. The cold open and branching negotiation are
              scripted. The three live sandboxes only see text the visitor explicitly types
              and submits.
            </p>
          </ExpandableCard>

          <ExpandableCard
            title="The bluff meter is a soft signal. It is not evidence."
            preview="Even in production, a bluff probability is a prompt to listen harder — never a basis for a tactical decision, and never admissible."
          >
            <p>
              The bluff meter shown in the cold open visualizes paralinguistic signals:
              deviation from the speaker&rsquo;s vocal baseline, gaze patterns inferred from
              camera input, and microexpression detection. These are all signals studied in
              the literature on deception detection. They are also weak signals individually,
              and they are weakly correlated with deception even when combined.
            </p>
            <p>
              The peer-reviewed research on automated deception detection puts accuracy
              ceilings in the range of 60&ndash;75% in controlled lab settings &mdash;
              meaningfully above chance, but nowhere near the bar required for any
              consequential decision. In a live high-stakes negotiation, a bluff readout
              exists for one purpose: to suggest the listening attorney pay closer attention
              to a particular passage. That is the entire utility.
            </p>
            <p>
              Parley&rsquo;s UI commits to two design rules around this. First, the meter
              never displays a binary &ldquo;bluffing / not bluffing&rdquo; classification —
              only a continuous probability with a &ldquo;soft signal — not evidence&rdquo;
              caption visible at all times. Second, no other module is allowed to consume
              the bluff score as input. Retrieval, fact-checking, and verdict synthesis run
              independently of it. Nothing downstream is biased by what the meter says.
            </p>
          </ExpandableCard>

          <ExpandableCard
            title="Hallucination is not solved. The product is built around that fact."
            preview="Every fact-check verdict can be Verified, Disputed, Needs Context, or Unverifiable. The product would rather say 'I don't know' than guess."
          >
            <p>
              Every LLM produces confident-sounding output regardless of whether it has
              grounds for confidence. In a legal context this is not a UX inconvenience — it
              is a malpractice risk. A hallucinated case citation that an attorney repeats
              in a brief can cost a license. Two attorneys in 2023 were sanctioned for
              filing briefs containing six hallucinated cases generated by ChatGPT.
            </p>
            <p>
              Parley&rsquo;s verdict taxonomy is the architectural response. The four
              verdict states are Verified (the claim matches a primary source we retrieved),
              Disputed (the claim contradicts a primary source we retrieved), Needs Context
              (the source exists but does not directly speak to the claim), and Unverifiable
              (no source was retrievable in the time available). The model is instructed at
              the prompt level: when uncertain, return Needs Context. Never guess.
            </p>
            <p>
              This is also why the Citation Checker sandbox above always returns the
              CourtListener URL with its verdict. The verdict is the model&rsquo;s
              synthesis; the URL is the primary source. The attorney is expected to click
              through and verify before relying on the result.
            </p>
          </ExpandableCard>

          <ExpandableCard
            title="ABA Model Rule 1.1 makes the lawyer responsible — not the tool."
            preview="Competence in legal practice now formally includes the duty to understand the technology you use. Parley is a tool that requires a competent operator."
          >
            <p>
              ABA Model Rule 1.1 Comment 8, adopted in 2012 and now incorporated into the
              rules of 40+ state bars, requires lawyers to keep abreast of &ldquo;the
              benefits and risks associated with relevant technology.&rdquo; This is the
              doctrinal anchor for treating AI tooling like any other instrument of
              practice: the operator is responsible for the output, full stop.
            </p>
            <p>
              For Parley specifically, this means the product cannot be marketed to
              non-attorneys for legal use, cannot be deployed in a &ldquo;fully
              automated&rdquo; or &ldquo;agentic&rdquo; mode for any consequential matter,
              and must surface its uncertainty to the operator continuously rather than
              presenting outputs as conclusions. The four-verdict taxonomy and the
              soft-signal framing of the bluff meter are not just user-experience choices;
              they are compliance choices.
            </p>
            <p>
              In practice this also means the product would refuse certain workflows. It
              would not auto-respond to opposing counsel. It would not draft and send
              messages without review. It would not generate deposition questions without
              the attorney&rsquo;s framing. The role is co-counsel, not counsel.
            </p>
          </ExpandableCard>
        </div>

        <hr className="border-paper/15 mt-12 mb-6" />
        <p className="font-sans text-[14px] text-muted">
          The principles above are not aspirational. Each one is a constraint on what this
          product is allowed to do.
        </p>
      </div>
    </section>
  );
}
