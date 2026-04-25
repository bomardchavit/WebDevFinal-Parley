import ScrollProgress from '@/components/ScrollProgress';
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
      <ScrollProgress />
      <HeroIntro />
      <ColdOpen />
      <Aftermath />
      <Teardown />
      <ProblemStatement />
      <Sandboxes />
      <ArchitectureExplorer />
      <Ethics />
      <Roadmap />
      <Footer />
    </>
  );
}
