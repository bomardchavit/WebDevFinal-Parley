import ColdOpen from '@/components/scenes/ColdOpen';
import { Teardown } from '@/components/scenes/Teardown';
import { ProblemStatement } from '@/components/scenes/ProblemStatement';
import Sandboxes from '@/components/scenes/Sandboxes';
import ArchitectureExplorer from '@/components/scenes/ArchitectureExplorer';

export default function Home() {
  return (
    <>
      <ColdOpen />
      <Teardown />
      <ProblemStatement />
      <Sandboxes />
      <ArchitectureExplorer />
    </>
  );
}
