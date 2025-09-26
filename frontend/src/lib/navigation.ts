import { Box, Database, FileText, Server, User, type LucideIcon } from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Préfixes d'URL qui activent aussi ce lien (pages de détail). */
  match?: string[];
  children?: NavLink[];
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

/** Navigation latérale. Libellés de fil d'Ariane dérivés des mêmes entrées. */
export const NAVIGATION: NavGroup[] = [
  {
    label: "Plateforme",
    links: [
      { href: "/datacenters", label: "Centres de données", icon: Database },
      { href: "/racks", label: "Armoires", icon: Server },
      {
        href: "/equipments",
        label: "Équipements",
        icon: Box,
        children: [
          { href: "/equipments/servers", label: "Serveurs" },
          { href: "/equipments/storage-bays", label: "Baies de stockage" },
          { href: "/equipments/disks", label: "Disques" },
          { href: "/equipments/network", label: "Autres" },
        ],
      },
    ],
  },
  {
    label: "Sécurité",
    links: [
      { href: "/audit", label: "Audit & logs", icon: FileText },
      { href: "/profile", label: "Profil", icon: User },
    ],
  },
];

/** Libellé de la section correspondant au chemin courant (premier niveau du fil d'Ariane). */
export function sectionLabel(pathname: string): string | undefined {
  for (const group of NAVIGATION) {
    for (const link of group.links) {
      for (const child of link.children ?? []) {
        if (pathname.startsWith(child.href)) return `${link.label} › ${child.label}`;
      }
      if (pathname.startsWith(link.href) || link.match?.some((m) => pathname.startsWith(m))) return link.label;
    }
  }
  return undefined;
}
