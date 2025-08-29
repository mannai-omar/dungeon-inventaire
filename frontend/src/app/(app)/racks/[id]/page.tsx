import type { Metadata } from "next";

import { RackViewer } from "@/features/rack-3d/rack-viewer";
import { apiGet } from "@/lib/api/server";
import type { Rack, RackUnit } from "@/lib/types/inventory";

export const metadata: Metadata = { title: "Armoire" };

export default async function RackPage({ params }: { params: { id: string } }) {
  const id = encodeURIComponent(params.id);
  const [rack, units] = await Promise.all([apiGet<Rack>(`/api/racks/${id}`), apiGet<RackUnit[]>(`/api/racks/${id}/units`)]);
  return <RackViewer rack={rack} units={units} />;
}
