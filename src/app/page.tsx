import { PrepChecklist } from "@/components/PrepChecklist";
import { recreation } from "@/data/recreation";

export default function Home() {
  return <PrepChecklist recreation={recreation} />;
}
