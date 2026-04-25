import Atmosphere from '@/components/Atmosphere';
import CursorFollow from '@/components/CursorFollow';
import Intro from '@/components/Intro';
import MobileBanner from '@/components/MobileBanner';
import ScrollProgress from '@/components/ScrollProgress';
import SectionRail from '@/components/SectionRail';
import Reveal from '@/components/Reveal';
import HeroIntro from '@/components/scenes/HeroIntro';
import ColdOpen from '@/components/scenes/ColdOpen';
import Aftermath from '@/components/scenes/Aftermath';
import { Teardown } from '@/components/scenes/Teardown';
import { ProblemStatement } from '@/components/scenes/ProblemStatement';
import Sandboxes from '@/components/scenes/Sandboxes';
import ArchitectureExplorer from '@/components/scenes/ArchitectureExplorer';
import Ethics from '@/components/scenes/Ethics';
import Roadmap from '@/components/scenes/Roadmap';
import Footer from '@/components/scenes/Footer';

export default function Home() {
  return (
    <>
      <Intro />
      <Atmosphere />
      <CursorFollow />
      <ScrollProgress />
      <SectionRail />
      <MobileBanner />
      <main className="relative z-10">
        <HeroIntro />
        <ColdOpen />
        <Aftermath />
        <Reveal>
          <Teardown />
        </Reveal>
        <Reveal>
          <ProblemStatement />
        </Reveal>
        <Reveal>
          <Sandboxes />
        </Reveal>
        <Reveal>
          <ArchitectureExplorer />
        </Reveal>
        <Reveal>
          <Ethics />
        </Reveal>
        <Reveal>
          <Roadmap />
        </Reveal>
        <Reveal>
          <Footer />
        </Reveal>
      </main>
    </>
  );
}
