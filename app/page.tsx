import SidePanel from '@/components/sidepanel/SidePanel';
import { demoState } from '@/lib/mock-state';

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-paper flex items-center justify-center gap-8 p-8">
      <div className="w-[640px] h-[480px] bg-card border border-hairline rounded-2xl flex items-center justify-center text-muted font-sans text-[13px] tracking-[0.02em]">
        mock video call — built in M2
      </div>
      <SidePanel state={demoState} mode="scripted" />
    </main>
  );
}
