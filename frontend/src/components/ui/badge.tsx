import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/** Pastilles d'état reprenant les couleurs de la maquette. */
const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium [&_svg]:size-3",
  {
    variants: {
      variant: {
        success: "border-[#abefc6] bg-[#ecfdf3] text-[#067647]",
        warning: "border-[#f9dbaf] bg-[#fff6ed] text-[#c4320a]",
        danger: "border-[#fecdca] bg-[#fef3f2] text-[#b42318]",
        info: "border-[#c7d7fe] bg-[#eef4ff] text-[#3538cd]",
        pending: "border-[#fde272] bg-[#fefbe8] text-[#a15c07]",
        neutral: "border-border bg-stone-100 text-stone-600",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
