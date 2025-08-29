import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

export interface Stat {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  /** Couleur du chiffre (hexadécimal de la maquette). */
  color?: string;
}

/** Rangée d'indicateurs affichée en haut des pages de liste. */
export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <div className="my-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <Card key={label} className="px-[18px] py-4">
          <p className="flex items-center justify-between text-[12.5px] text-stone-600">
            {label}
            <Icon className="h-4 w-4" />
          </p>
          <b className="mt-2 block text-[26px]" style={{ color }}>
            {value}
          </b>
        </Card>
      ))}
    </div>
  );
}
