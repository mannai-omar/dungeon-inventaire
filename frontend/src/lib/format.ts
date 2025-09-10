/** Initiales d'un nom complet : « Mannai Omar » → « MO ». */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Date au format français jj/mm/aaaa (accepte ISO « 2025-08-01 » ou Date). */
export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const d = typeof value === "string" ? parseIsoDate(value) : value;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Date et heure jj/mm/aaaa hh:mm:ss (fuseau du navigateur ou du serveur). */
export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** « 2025-08-01 » → Date locale (sans décalage de fuseau). Les dates-heures ISO sont passées à Date. */
function parseIsoDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y!, m! - 1, d!);
  }
  return new Date(value);
}

/** Durée relative courte en français : « il y a 2 jours ». */
export function formatRelative(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const diff = Math.round((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "à l'instant";
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (diff < 3600) return rtf.format(-Math.floor(diff / 60), "minute");
  if (diff < 86400) return rtf.format(-Math.floor(diff / 3600), "hour");
  return rtf.format(-Math.floor(diff / 86400), "day");
}

/** Référence lisible d'une unité : position 3 → « U003 » (identique au backend). */
export function unitReference(position: number): string {
  return `U${String(position).padStart(3, "0")}`;
}

/** Libellé d'emplacement court : « ARM-12 · U003 ». */
export function locationLabel(location: { rackReference: string; unitReference: string }): string {
  return `${location.rackReference} · ${location.unitReference}`;
}

/** Capacité disque : 1920 Go → « 1,92 To », 500 Go → « 500 Go ». */
export function formatCapacity(gb: number): string {
  return gb >= 1000 ? `${(gb / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} To` : `${gb} Go`;
}

/** Débit : 7000 → « 7 000 Mo/s ». */
export function formatSpeed(mbps: number): string {
  return `${mbps.toLocaleString("fr-FR")} Mo/s`;
}
