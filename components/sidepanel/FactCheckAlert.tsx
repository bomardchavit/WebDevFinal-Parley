import type { VerdictData } from './types';

type Props = { data: VerdictData };

const STATUS_BORDER: Record<VerdictData['status'], string> = {
  VERIFIED: 'border-verified',
  DISPUTED: 'border-disputed',
  UNVERIFIABLE: 'border-unverified',
  NEEDS_CONTEXT: 'border-context',
};

const STATUS_LABEL: Record<VerdictData['status'], string> = {
  VERIFIED: 'Verified',
  DISPUTED: 'Disputed',
  UNVERIFIABLE: 'Unverifiable',
  NEEDS_CONTEXT: 'Needs context',
};

export default function FactCheckAlert({ data }: Props) {
  return (
    <div className={`border-l-2 ${STATUS_BORDER[data.status]} pl-3 flex flex-col gap-1`}>
      <span className="text-[10px] tracking-[0.22em] uppercase text-muted">
        {STATUS_LABEL[data.status]}
      </span>
      <p className="font-sans text-[13px] text-paper leading-snug">
        {data.claimText}
      </p>
      <p className="font-sans text-[12px] text-muted leading-snug">
        {data.rationale}
      </p>
      {data.sourceUrl && (
        <a
          href={data.sourceUrl}
          className="font-sans text-[11px] text-accent underline underline-offset-2 decoration-1 decoration-accent rounded-sm mt-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          target="_blank"
          rel="noopener noreferrer"
        >
          {data.sourceTitle ?? 'Source'}
        </a>
      )}
    </div>
  );
}
