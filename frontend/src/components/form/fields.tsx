"use client";

import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** Champs de formulaire réutilisables (grille à deux colonnes : `half` = une colonne). */
interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  half?: boolean;
  className?: string;
}

const itemClass = (half?: boolean, className?: string) => cn(half ? "col-span-2 sm:col-span-1" : "col-span-2", className);
const labelText = (label: string, required?: boolean) => `${label}${required ? " *" : ""}`;

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  half,
  className,
  type = "text",
  placeholder,
  readOnly,
}: BaseProps<T> & { type?: "text" | "number" | "date" | "email"; placeholder?: string; readOnly?: boolean }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={itemClass(half, className)}>
          <FormLabel>{labelText(label, required)}</FormLabel>
          <FormControl>
            <Input type={type} placeholder={placeholder} readOnly={readOnly} {...field} value={(field.value as string | number | undefined) ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function TextareaField<T extends FieldValues>({ control, name, label, required, half, className }: BaseProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={itemClass(half, className)}>
          <FormLabel>{labelText(label, required)}</FormLabel>
          <FormControl>
            <Textarea rows={3} {...field} value={(field.value as string | undefined) ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export interface Option {
  value: string;
  label: string;
}

/** Liste déroulante. Les valeurs sont des chaînes ; la conversion se fait à la soumission. */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  half,
  className,
  options,
  placeholder = "Choisir…",
  onValueChange,
  disabled,
}: BaseProps<T> & { options: Option[]; placeholder?: string; onValueChange?: (value: string) => void; disabled?: boolean }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={itemClass(half, className)}>
          <FormLabel>{labelText(label, required)}</FormLabel>
          <Select
            value={(field.value as string | undefined) ?? ""}
            onValueChange={(v) => {
              field.onChange(v);
              onValueChange?.(v);
            }}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger onBlur={field.onBlur}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Titre de section dans une grille de formulaire. */
export function FormSection({ children }: { children: React.ReactNode }) {
  return <b className="col-span-2 mt-2 block">{children}</b>;
}
