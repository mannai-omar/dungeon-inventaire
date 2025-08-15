import type { LucideIcon } from "lucide-react";

/** En-tête de page : icône, titre et actions à droite. */
export function PageHeader({ icon: Icon, title, children }: { icon?: LucideIcon; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="flex items-center gap-2.5 text-[22px] font-bold">
        {Icon && <Icon className="h-[22px] w-[22px]" />}
        {title}
      </h1>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
}

/** Conteneur standard du contenu d'une page. */
export function PageContainer({ children }: { children: React.ReactNode }) {
  return <div className="px-[26px] py-[22px]">{children}</div>;
}
