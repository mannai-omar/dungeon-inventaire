import { StateBadge } from "@/components/common/status-badge";
import type { Rack } from "@/lib/types/inventory";

/** Carte flottante : identité de l'armoire et statistiques d'occupation. */
export function RackStatsCard({ rack, used }: { rack: Rack; used: number }) {
  const free = rack.capacityUnits - used;
  const rate = Math.round((used / rack.capacityUnits) * 100);
  const stats = [
    { label: "Total unités", value: rack.capacityUnits, color: "#3538cd" },
    { label: "Occupées", value: used, color: "#3b5bdb" },
    { label: "Libres", value: free, color: "#067647" },
    { label: "Taux", value: `${rate} %`, color: "#e8701a" },
  ];

  return (
    <div className="absolute bottom-5 left-5 w-[260px] rounded-[10px] bg-white/90 px-4 py-3.5">
      <div className="flex items-center justify-between">
        <b className="text-sm">{rack.reference}</b>
        <StateBadge state={rack.state} />
      </div>
      <div className="mb-2.5 mt-0.5 text-[11.5px] text-muted-foreground">
        {rack.datacenterName} · {rack.maxTemperature} °C max
      </div>
      <b className="text-[12.5px]">Statistiques</b>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-center">
        {stats.map((s) => (
          <div key={s.label}>
            <b className="text-xl" style={{ color: s.color }}>
              {s.value}
            </b>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
