import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

/** Pastille ronde aux initiales de l'utilisateur. */
export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground",
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
