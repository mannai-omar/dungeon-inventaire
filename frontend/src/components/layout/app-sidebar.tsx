"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";
import { NAVIGATION, type NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface Props {
  userName: string;
  logoutHref: string;
}

function isActive(pathname: string, link: NavLink) {
  return pathname === link.href || pathname.startsWith(`${link.href}/`) || !!link.match?.some((m) => pathname.startsWith(m));
}

export function AppSidebar({ userName, logoutHref }: Props) {
  const pathname = usePathname();

  return (
    <aside className="flex w-[236px] shrink-0 flex-col border-r bg-sidebar px-2.5 py-3.5">
      <Link href="/" className="flex items-center gap-2.5 px-2 pb-4">
        <Image src="/logo.png" alt="" width={34} height={28} className="h-7 w-[34px] object-contain" />
        <span>
          <b className="block text-sm">Dungeon</b>
          <span className="text-[11px] text-muted-foreground">Inventaire IT</span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col">
        {NAVIGATION.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 pb-1.5 pt-3 text-[11px] font-medium text-muted-foreground">{group.label}</div>
            {group.links.map((link) => {
              const Icon = link.icon;
              const groupActive = isActive(pathname, link) || !!link.children?.some((c) => isActive(pathname, c));
              return (
                <div key={link.href}>
                  <Link
                    href={link.children?.[0]?.href ?? link.href}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-stone-800 hover:bg-stone-100",
                      groupActive && "bg-sidebar-active font-semibold text-primary hover:bg-sidebar-active",
                    )}
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    {link.label}
                    {link.children && <ChevronDown className="ml-auto h-3.5 w-3.5" />}
                  </Link>
                  {link.children?.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className={cn(
                        "block rounded-md py-1.5 pl-9 pr-2.5 text-[12.5px] text-stone-600 hover:bg-stone-100",
                        isActive(pathname, child) && "bg-sidebar-active font-semibold text-primary",
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 border-t p-2.5">
        <UserAvatar name={userName} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[12.5px]">{userName}</b>
          <div className="text-[11px] text-muted-foreground">Administrateur</div>
        </div>
        {/* Lien classique (pas <Link>) : la déconnexion est gérée côté serveur. */}
        <a href={logoutHref} title="Se déconnecter" className="rounded-md p-1.5 text-stone-600 hover:bg-stone-100 hover:text-foreground">
          <LogOut className="h-4 w-4" />
        </a>
      </div>
    </aside>
  );
}
