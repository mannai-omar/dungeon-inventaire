"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  /** Action destructrice (rouge) ou simple avertissement (orange). */
  danger?: boolean;
  onConfirm: () => Promise<unknown> | unknown;
}

/** Fenêtre de confirmation avant une suppression ou un détachement. */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, danger = true, onConfirm }: Props) {
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              danger ? "bg-[#fef3f2] text-[#d92d20]" : "bg-brand-soft text-brand",
            )}
          >
            <TriangleAlert className="h-5 w-5" />
          </div>
          <div>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>{description}</div>
            </AlertDialogDescription>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <AlertDialogCancel disabled={pending}>Annuler</AlertDialogCancel>
          <Button variant={danger ? "destructive" : "default"} onClick={confirm} disabled={pending}>
            {confirmLabel}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
