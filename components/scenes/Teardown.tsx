'use client';

import ExpandableCard from '@/components/primitives/ExpandableCard';
import SidePanel from '@/components/sidepanel/SidePanel';
import { demoState } from '@/lib/mock-state';

export function Teardown() {
  return (
    <section className="relative min-h-screen text-paper px-8 py-24" id="teardown">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[640px] mb-14">
          <h2 className="font-serif text-[48px] leading-tight text-paper">
            What just happened.
          </h2>
          <p className="font-sans text-[16px] text-muted leading-snug mt-3">
            Inside the first ten seconds, Parley ran five distinct pipelines.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-12">
          {/* Left: annotation stack */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            <AnnotatedCard
              title="Live transcript with speaker diarization"
              preview="Every utterance is tagged to a speaker in real time — the court reporter feed, automated."
            >
              <p>
                A streaming ASR with speaker diarization converts the audio stream
                into speaker-labeled transcript lines as they are spoken. In the
                shipping product this is Deepgram or a comparable provider; in this
                showcase, lines come from a scripted JSON timeline.
              </p>
              <p>
                Diarization matters in legal negotiations specifically: six months
                later, when the meeting is contested, you need to know <em>who</em>
                {' '}said what, not just what was said.
              </p>
            </AnnotatedCard>

            <AnnotatedCard
              title="Claim detection"
              preview="Every verifiable assertion gets flagged within a second of being spoken."
            >
              <p>
                A lightweight Claude pass extracts structured claims — facts, figures,
                citations, named events — from each transcript segment as it streams.
                It distinguishes claims from opinions, predictions, and hedged
                language (&ldquo;I think,&rdquo; &ldquo;probably&rdquo;) so the panel
                isn&rsquo;t cluttered with noise.
              </p>
              <p>
                Concrete example from the cold open:{' '}
                <em>&ldquo;documented safety violations at the Meridian warehouse&rdquo;</em>
                {' '}was flagged because it asserts a specific, verifiable fact.
              </p>
            </AnnotatedCard>

            <AnnotatedCard
              title="Counter-evidence retrieval"
              preview="Every claim is cross-referenced against the case file in under two seconds."
            >
              <p>
                Each flagged claim fans out to a hybrid search over the pre-indexed
                case documents: dense embeddings (OpenAI{' '}
                <code className="font-mono text-[13px]">text-embedding-3-small</code>)
                fused with classic keyword match via reciprocal rank fusion.
              </p>
              <p>
                The top snippets are scored on a 0&ndash;3 scale — supports (2),
                neutral (1), contradicts (3) — so a glance tells you whether your
                opponent is on firm ground. The OSHA card on the right is the score-3
                contradiction for the safety-violations claim.
              </p>
            </AnnotatedCard>

            <AnnotatedCard
              title="Fact-check verdict synthesis"
              preview="Four verdict states: Verified, Disputed, Unverifiable, Needs Context — nothing is left ambiguous."
            >
              <p>
                The verdict engine combines retrieval against the case file with a
                public-source fact-check (CourtListener for citations, web for named
                events), then synthesizes a single verdict with a short rationale and
                a link you can open.
              </p>
              <p>
                <em>Unverifiable</em> and <em>Needs context</em> are first-class
                states. Parley will say &ldquo;I don&rsquo;t know&rdquo; before it
                will make something up — hallucination risk in a legal setting is
                treated as a product requirement, not an afterthought.
              </p>
            </AnnotatedCard>

            <AnnotatedCard
              title="Bluff meter (soft signal)"
              preview="A visual layer over paralinguistic cues — never evidence, always context."
            >
              <p>
                The bluff meter aggregates baseline deviation, gaze patterns, and
                microexpressions into a single 0&ndash;100 readout with a dominant-signal
                label. In the shipping product this would run on-device via MediaPipe;
                in this showcase the values come from the scripted timeline.
              </p>
              <p>
                It is <strong>not</strong> a lie detector. Treat it as a prompt to
                listen harder. The persistent &ldquo;soft signal — not evidence&rdquo;
                caption is there for a reason.
              </p>
            </AnnotatedCard>
          </div>

          {/* Right: frozen side panel */}
          <div className="shrink-0 relative">
            <span className="absolute -top-6 right-1 text-[10px] tracking-[0.22em] uppercase text-muted">
              Frozen
            </span>
            <div className="opacity-85">
              <SidePanel state={demoState} mode="scripted" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Card + decorative connector line extending rightward from the card's vertical
// midpoint into the gutter between the left stack and the frozen side panel.
// Line lives inside the same relative wrapper as the card so framer-motion's
// layout animation keeps it anchored as the card expands.
function AnnotatedCard({
  title,
  preview,
  children,
}: {
  title: string;
  preview: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <ExpandableCard title={title} preview={preview}>
        {children}
      </ExpandableCard>
      <div
        aria-hidden
        className="hidden lg:block absolute top-1/2 -translate-y-1/2 right-0 translate-x-full w-10 border-t border-dashed border-muted/30 pointer-events-none"
      />
    </div>
  );
}
