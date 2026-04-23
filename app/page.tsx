import ColdOpen from '@/components/scenes/ColdOpen';
import { Teardown } from '@/components/scenes/Teardown';
import { ProblemStatement } from '@/components/scenes/ProblemStatement';

export default function Home() {
  return (
    <>
      <ColdOpen />
      <Teardown />
      <ProblemStatement />
    </>
  );
}
