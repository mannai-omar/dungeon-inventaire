"use client";

import type { LucideIcon } from "lucide-react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/utils";

interface Props<TIn extends FieldValues, TOut extends FieldValues> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  submitLabel: string;
  form: UseFormReturn<TIn, unknown, TOut>;
  onSubmit: (values: TOut) => Promise<void> | void;
  className?: string;
  /** Contenu affiché sous la grille (aperçu, spécifications…). */
  footerNote?: React.ReactNode;
  children: React.ReactNode;
}

/** Fenêtre modale contenant un formulaire en grille à deux colonnes. */
export function FormDialog<TIn extends FieldValues, TOut extends FieldValues>({
  open,
  onOpenChange,
  title,
  description,
  icon: Icon,
  submitLabel,
  form,
  onSubmit,
  className,
  footerNote,
  children,
}: Props<TIn, TOut>) {
  const submitting = form.formState.isSubmitting;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-w-[560px]", className)}>
        <DialogHeader>
          <DialogTitle>
            {Icon && <Icon />}
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-3">{children}</div>
            {footerNote}
            <DialogFooter className="mt-5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Enregistrement…" : submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
