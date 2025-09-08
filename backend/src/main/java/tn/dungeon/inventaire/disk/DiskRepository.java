package tn.dungeon.inventaire.disk;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public interface DiskRepository extends JpaRepository<Disk, Long> {

    @EntityGraph(attributePaths = "storageBay")
    @Query("select d from Disk d order by d.reference")
    List<Disk> findAllWithBay();

    @EntityGraph(attributePaths = "storageBay")
    @Query("select d from Disk d where d.id = :id")
    Optional<Disk> findWithBay(@Param("id") Long id);

    boolean existsByReferenceIgnoreCase(String reference);

    boolean existsByReferenceIgnoreCaseAndIdNot(String reference, Long id);

    long countByStorageBayId(Long bayId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Disk d set d.storageBay = null where d.storageBay.id = :bayId")
    int detachAllFromBay(@Param("bayId") Long bayId);

    @Query("select d.storageBay.id as key, count(d) as total from Disk d where d.storageBay is not null group by d.storageBay.id")
    List<CountByKey> countGroupedByBay();

    default Map<Long, Long> countByBay() {
        return countGroupedByBay().stream().collect(Collectors.toMap(CountByKey::getKey, CountByKey::getTotal));
    }

    interface CountByKey {
        Long getKey();

        long getTotal();
    }
}
