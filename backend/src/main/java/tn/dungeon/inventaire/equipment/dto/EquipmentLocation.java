package tn.dungeon.inventaire.equipment.dto;

import tn.dungeon.inventaire.unit.RackUnit;

/** Emplacement physique d'un équipement : datacenter › armoire › unité. */
public record EquipmentLocation(Long datacenterId, String datacenterName, Long rackId, String rackReference,
                                Long unitId, int unitPosition, String unitReference) {

    public static EquipmentLocation of(RackUnit u) {
        if (u == null) return null;
        var rack = u.getRack();
        var dc = rack.getDatacenter();
        return new EquipmentLocation(dc.getId(), dc.getName(), rack.getId(), rack.getReference(),
                u.getId(), u.getPosition(), u.getReference());
    }

    public String label() {
        return rackReference + " · " + unitReference;
    }
}
