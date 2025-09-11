package tn.dungeon.inventaire.equipment.network;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface NetworkEquipmentRepository extends JpaRepository<NetworkEquipment, Long> {

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select n from NetworkEquipment n order by n.reference")
    List<NetworkEquipment> findAllWithLocation();

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select n from NetworkEquipment n where n.id = :id")
    Optional<NetworkEquipment> findWithLocation(Long id);
}
