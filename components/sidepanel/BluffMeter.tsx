import type { BluffSample } from './types';

type Props = { sample: BluffSample | null };

const SIGNAL_LABEL: Record<BluffSample['dominantSignal'], string> = {
  baseline_deviation: 'Baseline deviation detected',
  gaze_shiftiness: 'Gaze shiftiness detected',
  microexpression: 'Microexpression detected',
  neutral: 'Baseline',
};

export default function BluffMeter({ sample }: Props) {
  const score = sample?.score ?? 0;
  const signal = sample?.dominantSignal ?? 'neutral';
  const clamped = Math.max(0, Math.min(100, score));

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] tracking-[0.22em] uppercase text-muted">
          Bluff meter
        </span>
        <span className="font-mono text-[18px] tabular-nums text-paper">
          {clamped}
        </span>
      </div>

      <div className="relative h-[6px] rounded-full bg-hairline overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-paper rounded-full transition-[width] duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[12px] text-paper truncate">
          {SIGNAL_LABEL[signal]}
        </span>
        <span className="text-[9px] tracking-[0.22em] uppercase text-muted shrink-0">
          Soft signal — not evidence
        </span>
      </div>
    </div>
  );
}
