package tn.dungeon.inventaire.equipment;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    Optional<Equipment> findByUnitId(Long unitId);

    @EntityGraph(attributePaths = "unit")
    List<Equipment> findByUnitIdIn(Collection<Long> unitIds);

    boolean existsByReferenceIgnoreCase(String reference);

    boolean existsByReferenceIgnoreCaseAndIdNot(String reference, Long id);

    /** Détache tous les équipements installés dans les unités d'une armoire. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Equipment e set e.unit = null, e.assignedAt = null " +
            "where e.unit.id in (select u.id from RackUnit u where u.rack.id = :rackId)")
    int detachAllFromRack(@Param("rackId") Long rackId);
}
