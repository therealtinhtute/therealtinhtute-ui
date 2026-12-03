import { Playground } from '@/showroom/playground';
import { getShowroomCatalog } from '@/lib/agent-catalog';

export default function Home() {
  return <Playground catalog={getShowroomCatalog()} />;
}
