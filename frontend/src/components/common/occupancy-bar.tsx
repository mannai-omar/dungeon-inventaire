/** Barre de progression d'occupation (unités, disques, santé). */
export function OccupancyBar({ value, max, color = "#e8701a" }: { value: number; max: number; color?: string }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2" role="meter" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-[7px] w-[100px] shrink-0 overflow-hidden rounded-full bg-stone-100">
        <div className="h-full rounded-full" style={{ width: `${percent}%`, background: color }} />
      </div>
      <span className="text-muted-foreground">{percent}%</span>
    </div>
  );
}
