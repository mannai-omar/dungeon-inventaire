package tn.dungeon.inventaire.unit.dto;

import tn.dungeon.inventaire.unit.RackUnit;

import java.time.LocalDate;

public final class UnitDtos {

    private UnitDtos() {
    }

    public record UnitResponse(Long id, Long rackId, int position, String reference, String description,
                               LocalDate installedOn) {
        public static UnitResponse from(RackUnit u) {
            return new UnitResponse(u.getId(), u.getRack().getId(), u.getPosition(), u.getReference(),
                    u.getDescription(), u.getInstalledOn());
        }
    }
}
