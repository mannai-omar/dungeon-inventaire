package tn.dungeon.inventaire.common.domain;

/** Référence lisible d'une unité de rack : position 3 → « U003 ». */
public final class UnitReference {

    private UnitReference() {
    }

    public static String of(int position) {
        return "U%03d".formatted(position);
    }
}
