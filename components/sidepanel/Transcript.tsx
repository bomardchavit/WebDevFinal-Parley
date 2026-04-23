import type { TranscriptLine } from './types';

type Props = { lines: TranscriptLine[] };

export default function Transcript({ lines }: Props) {
  return (
    <div className="font-mono text-[13px] leading-[1.5] overflow-y-auto flex-1 flex flex-col gap-3 pr-1">
      {lines.map((line) => {
        const isUser = line.speaker === 'user';
        return (
          <div key={line.id} className={isUser ? 'opacity-70' : ''}>
            <span className="text-[10px] tracking-[0.22em] uppercase text-muted mr-2">
              {isUser ? 'You' : 'Opposing'}
            </span>
            <span className={line.interim ? 'italic text-muted' : 'text-paper'}>
              {line.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
