/**
 * Dimensions de l'armoire en mètres (19", 42U : ~60 × 80 × 210 cm).
 * Une unité mesure 44,45 mm ; la hauteur utile est répartie sur 42 positions.
 */
export const RACK = {
  width: 0.6,
  depth: 0.8,
  height: 2.1,
  base: 0.08,
  units: 42,
} as const;

export const UNIT_HEIGHT = (RACK.height - 2 * RACK.base) / RACK.units;

/** Altitude du centre de l'unité à la position donnée (1 = bas de l'armoire). */
export const unitCenterY = (position: number) => RACK.base + (position - 0.5) * UNIT_HEIGHT;

/** Couleurs de la légende (maquette et rapport). */
export const UNIT_COLORS = {
  occupied: "#3b5bdb",
  occupiedHover: "#5b78ee",
  free: "#c5c8d2",
  preview: "#f5c518",
  selected: "#e8701a",
} as const;
