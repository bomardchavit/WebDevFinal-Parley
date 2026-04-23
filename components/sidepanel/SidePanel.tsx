import type { SidePanelState } from './types';
import BluffMeter from './BluffMeter';
import Transcript from './Transcript';
import CounterEvidenceCard from './CounterEvidenceCard';
import FactCheckAlert from './FactCheckAlert';

type SidePanelProps = {
  state: SidePanelState;
  mode: 'scripted' | 'live';
  onCardClick?: (id: string) => void;
};

export default function SidePanel({ state, mode }: SidePanelProps) {
  const modeLabel = mode === 'scripted' ? 'Scripted demo' : 'Live API';

  return (
    <aside className="w-[380px] bg-card border border-hairline rounded-2xl p-4 flex flex-col text-paper shadow-xl shadow-black/30">
      <div className="h-[88px] shrink-0">
        <BluffMeter sample={state.currentBluff} />
      </div>

      <div className="h-px bg-hairline my-3 shrink-0" />

      <div className="flex-1 min-h-[180px] flex flex-col">
        <Transcript lines={state.transcript} />
      </div>

      {state.evidence.length > 0 && (
        <>
          <div className="h-px bg-hairline my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            {state.evidence.map((e) => (
              <CounterEvidenceCard key={e.id} data={e} />
            ))}
          </div>
        </>
      )}

      {state.verdicts.length > 0 && (
        <>
          <div className="h-px bg-hairline my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            {state.verdicts.map((v) => (
              <FactCheckAlert key={v.id} data={v} />
            ))}
          </div>
        </>
      )}

      <div className="h-px bg-hairline mt-3 mb-2 shrink-0" />
      <div className="text-[10px] tracking-[0.22em] uppercase text-muted text-center">
        {modeLabel}
      </div>
    </aside>
  );
}
