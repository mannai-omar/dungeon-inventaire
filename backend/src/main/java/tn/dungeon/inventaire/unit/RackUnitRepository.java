package tn.dungeon.inventaire.unit;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public interface RackUnitRepository extends JpaRepository<RackUnit, Long> {

    List<RackUnit> findByRackIdOrderByPositionDesc(Long rackId);

    @EntityGraph(attributePaths = {"rack", "rack.datacenter"})
    @Query("select u from RackUnit u where u.id = :id")
    Optional<RackUnit> findWithLocation(@Param("id") Long id);

    boolean existsByRackIdAndPosition(Long rackId, int position);

    boolean existsByRackIdAndPositionAndIdNot(Long rackId, int position, Long id);

    long countByRackId(Long rackId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from RackUnit u where u.rack.id = :rackId")
    void deleteAllByRackId(@Param("rackId") Long rackId);

    @Query("select u.rack.id as key, count(u) as total from RackUnit u group by u.rack.id")
    List<CountByKey> countGroupedByRack();

    default Map<Long, Long> countByRack() {
        return countGroupedByRack().stream().collect(Collectors.toMap(CountByKey::getKey, CountByKey::getTotal));
    }

    interface CountByKey {
        Long getKey();

        long getTotal();
    }
}
