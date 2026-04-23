'use client';

import { ChevronDown } from 'lucide-react';
import MockVideoCall from '@/components/MockVideoCall';
import SidePanel from '@/components/sidepanel/SidePanel';
import { useTimeline } from '@/lib/timeline';

export default function ColdOpen() {
  const { state } = useTimeline({
    url: '/cold-open-timeline.json',
    autoplay: true,
    loop: true,
  });

  return (
    <section className="relative min-h-screen bg-ink text-paper overflow-hidden">
      <div className="absolute top-6 left-8 z-10 pointer-events-none">
        <div className="font-serif text-[20px] leading-none text-paper">
          Parley
        </div>
        <div className="font-sans text-[12px] text-muted mt-1.5 max-w-[280px]">
          Your AI co-counsel for live negotiations.
        </div>
      </div>

      <div className="min-h-screen flex items-center justify-center gap-8 px-8 py-24">
        <div className="flex-1 max-w-[720px]">
          <MockVideoCall />
        </div>
        <div className="shrink-0">
          <SidePanel state={state} mode="scripted" />
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-muted pointer-events-none">
        <span className="text-[9px] tracking-[0.22em] uppercase">Scroll</span>
        <ChevronDown size={14} />
      </div>
    </section>
  );
}
