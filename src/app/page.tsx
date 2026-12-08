import { RecPicker } from "@/components/RecPicker";
import { recreations } from "@/data/recreations";

export default function Home() {
  return <RecPicker recreations={recreations} />;
}
