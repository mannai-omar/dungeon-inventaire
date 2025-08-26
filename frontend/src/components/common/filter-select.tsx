"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL = "__all__";

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Libellé de l'option « tous » (valeur vide). */
  allLabel: string;
  options: { value: string; label: string }[];
  className?: string;
}

/** Liste déroulante de filtre ; la valeur vide signifie « pas de filtre ». */
export function FilterSelect({ value, onChange, allLabel, options, className }: Props) {
  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
      <SelectTrigger className={cn("w-auto min-w-[170px]", className)} aria-label={allLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
