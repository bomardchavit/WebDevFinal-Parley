import Eyebrow from '@/components/Eyebrow';

const ITEMS: Array<{ version: string; title: string; body: string }> = [
  {
    version: 'v1.1',
    title: 'Multi-party calls',
    body: 'The cold open shows a two-person negotiation. Real depositions and mediations have three to seven participants. Parley v1.1 extends speaker diarization to N speakers, color-codes the transcript per speaker, and lets the attorney scope retrieval and fact-checking to a specific speaker’s claims.',
  },
  {
    version: 'v1.2',
    title: 'Westlaw and Lexis integration',
    body: 'CourtListener is comprehensive for opinions but thin on secondary sources, treatises, and regulatory materials. v1.2 adds direct integration with the two major commercial legal databases for the firms that already pay for them. Anonymous fallback to CourtListener stays for solo practitioners.',
  },
  {
    version: 'v1.3',
    title: 'On-device models for privileged matters',
    body: 'Some matters cannot leave the device. Attorney-client privileged communications, work product, and matters under protective order all require Parley to run without sending audio or text to a remote model. v1.3 ships a local Llama or Mistral for the claim-detection and rerank steps, with a clear UI indicator showing when the air-gapped mode is active.',
  },
  {
    version: 'v2.0',
    title: 'Live audio pipeline',
    body: 'The biggest gap between this showcase and the real product. v2.0 wires Deepgram (or local Whisper for privileged matters) into the capture stage so the transcript actually streams live. The architecture is designed for this — the synthesis layer already accepts a streaming event source — but the engineering work is non-trivial and gated on the multi-party diarization above.',
  },
  {
    version: 'v2.1',
    title: 'Settlement modeling',
    body: 'The cold open ends with the opposing side’s $4.2M demand. The next thing the attorney does is decide what to counter with. v2.1 adds a small Bayesian model of likely settlement ranges based on the case’s discovery posture, the judge’s history, and the comparable settlements retrieved from the case file. Output is always a range, never a single number, and always with the assumptions visible.',
  },
];

export default function Roadmap() {
  return (
    <section className="relative text-paper py-24 px-6" id="roadmap">
      <div className="mx-auto max-w-[880px]">
        <div className="mb-6">
          <Eyebrow>What&rsquo;s next</Eyebrow>
        </div>
        <h2 className="font-serif text-[48px] leading-[1.1] tracking-tight mb-4">
          What would have helped the Meridian team in that call.
        </h2>
        <p className="font-sans text-[17px] leading-[1.55] text-paper/75 max-w-[600px] mb-12">
          Honest list of what v2 of the actual product would add. Each item below is
          something the cold open quietly needed but didn&rsquo;t have.
        </p>

        <ol className="relative flex flex-col gap-8">
          {/* Vertical connecting line, behind the items */}
          <span
            aria-hidden
            className="absolute left-[80px] top-2 bottom-2 w-px bg-paper/15"
          />

          {ITEMS.map((item) => (
            <li key={item.version} className="relative flex items-start gap-6">
              <div className="w-[80px] shrink-0 pt-1">
                {/* Version chip — strong paper contrast that doesn't blend
                    into the atmosphere's red glow, with a small accent block
                    for the brand pulse */}
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper bg-paper/[0.06] border border-paper/20 rounded px-2 py-0.5">
                  <span
                    aria-hidden
                    className="block w-1.5 h-1.5 rounded-sm bg-accent"
                    style={{ boxShadow: '0 0 6px rgba(139, 0, 0, 0.7)' }}
                  />
                  {item.version}
                </span>
              </div>

              {/* Dot sitting on the vertical line — accent fill with a
                  paper-colored ring so it pops against any backdrop */}
              <span
                aria-hidden
                className="absolute left-[76px] top-[12px] w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-paper/30"
                style={{ boxShadow: '0 0 12px rgba(139, 0, 0, 0.8)' }}
              />

              <div className="flex-1 pl-4">
                <h3 className="font-serif text-[20px] text-paper leading-snug mb-2">
                  {item.title}
                </h3>
                <p className="font-sans text-[15px] leading-[1.6] text-paper/70">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="font-sans text-[14px] text-muted mt-12">
          None of this is on a date. Each item ships when it ships, and only after the
          prior one stops surprising us.
        </p>
      </div>
    </section>
  );
}
