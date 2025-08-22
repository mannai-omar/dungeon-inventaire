package tn.dungeon.inventaire.unit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.common.domain.AuditableEntity;
import tn.dungeon.inventaire.common.domain.UnitReference;
import tn.dungeon.inventaire.rack.Rack;

import java.time.LocalDate;

/**
 * Unité (U) d'une armoire. Une position (1 à 42) est unique dans une armoire ;
 * une unité accueille au plus un équipement.
 */
@Entity
@Table(name = "rack_units", uniqueConstraints = @UniqueConstraint(columnNames = {"rack_id", "position"}))
@Getter
@Setter
@NoArgsConstructor
public class RackUnit extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rack_id")
    private Rack rack;

    @Column(nullable = false)
    private int position;

    @Column(nullable = false)
    private String description;

    @Column(name = "installed_on", nullable = false)
    private LocalDate installedOn;

    public String getReference() {
        return UnitReference.of(position);
    }
}
