"use client";

import Link from "next/link";
import { useState } from "react";
import { PanelLeft, Zap } from "lucide-react";

import { UserAvatar } from "@/components/common/user-avatar";
import { AppSidebar } from "./app-sidebar";
import { BreadcrumbProvider, Breadcrumbs } from "./breadcrumbs";

interface Props {
  userName: string;
  logoutHref: string;
  children: React.ReactNode;
}

/** Mise en page de l'application : barre latérale repliable, barre supérieure et contenu. */
export function AppShell({ userName, logoutHref, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BreadcrumbProvider>
      <div className="flex h-screen overflow-hidden">
        {sidebarOpen && <AppSidebar userName={userName} logoutHref={logoutHref} />}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[52px] shrink-0 items-center gap-3 border-b px-5 text-stone-600">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="rounded-md p-1 hover:bg-stone-100"
              aria-label={sidebarOpen ? "Masquer le menu" : "Afficher le menu"}
            >
              <PanelLeft className="h-[18px] w-[18px]" />
            </button>
            <span className="text-stone-300">|</span>
            <Breadcrumbs />
            <div className="ml-auto flex items-center gap-3">
              <Zap className="h-[18px] w-[18px]" aria-hidden />
              <Link href="/profile" aria-label="Profil">
                <UserAvatar name={userName} className="h-7 w-7" />
              </Link>
            </div>
          </header>
          <main className="relative flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </BreadcrumbProvider>
  );
}
