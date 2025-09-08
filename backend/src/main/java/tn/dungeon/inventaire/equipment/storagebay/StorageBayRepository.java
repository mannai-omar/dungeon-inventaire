package tn.dungeon.inventaire.equipment.storagebay;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface StorageBayRepository extends JpaRepository<StorageBay, Long> {

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select b from StorageBay b order by b.reference")
    List<StorageBay> findAllWithLocation();

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select b from StorageBay b where b.id = :id")
    Optional<StorageBay> findWithLocation(Long id);

    /** Verrou pessimiste : sérialise les ajouts de disques sur une même baie (contrôle de capacité). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from StorageBay b where b.id = :id")
    Optional<StorageBay> findByIdForUpdate(Long id);
}
