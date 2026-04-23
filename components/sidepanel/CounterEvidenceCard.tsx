import type { EvidenceCardData } from './types';

type Props = { data: EvidenceCardData };

const SCORE_COLOR: Record<EvidenceCardData['score'], string> = {
  0: 'bg-muted',
  1: 'bg-muted',
  2: 'bg-context',
  3: 'bg-disputed',
};

export default function CounterEvidenceCard({ data }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${SCORE_COLOR[data.score]}`}
          aria-hidden
        />
        <span className="font-sans font-semibold text-[13px] text-paper truncate">
          {data.documentName}
        </span>
        <span className="font-mono text-[11px] text-muted ml-auto shrink-0">
          {data.pageRef}
        </span>
      </div>
      <p className="font-serif italic text-[13px] leading-snug text-paper/90">
        {data.snippet}
      </p>
    </div>
  );
}
