"use client";

import { Pencil, Trash2 } from "lucide-react";

const iconButton = "inline-flex rounded-md p-1.5 text-stone-600 hover:bg-stone-100 hover:text-foreground";

/** Boutons d'action de fin de ligne : actions spécifiques, puis modifier et supprimer. */
export function RowActions({ onEdit, onDelete, children }: { onEdit: () => void; onDelete: () => void; children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      {children}
      <button type="button" title="Modifier" className={iconButton} onClick={onEdit}>
        <Pencil className="h-[15px] w-[15px]" />
      </button>
      <button type="button" title="Supprimer" className={`${iconButton} hover:bg-[#fef3f2] hover:text-[#b42318]`} onClick={onDelete}>
        <Trash2 className="h-[15px] w-[15px]" />
      </button>
    </span>
  );
}
