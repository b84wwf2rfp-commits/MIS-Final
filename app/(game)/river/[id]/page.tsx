import { notFound } from "next/navigation";
import { RIVERS, RIVER } from "@/lib/game";
import RiverScreen from "./river-screen";

export function generateStaticParams() {
  return RIVERS.map((r) => ({ id: r.id }));
}

export default async function RiverPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!RIVER[id]) notFound();
  return <RiverScreen id={id} />;
}
