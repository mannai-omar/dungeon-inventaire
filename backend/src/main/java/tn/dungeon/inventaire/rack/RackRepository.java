package tn.dungeon.inventaire.rack;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public interface RackRepository extends JpaRepository<Rack, Long> {

    @EntityGraph(attributePaths = "datacenter")
    @Query("select r from Rack r order by r.reference")
    List<Rack> findAllWithDatacenter();

    @EntityGraph(attributePaths = "datacenter")
    @Query("select r from Rack r where r.id = :id")
    Optional<Rack> findWithDatacenter(Long id);

    long countByDatacenterId(Long datacenterId);

    boolean existsByReferenceIgnoreCase(String reference);

    boolean existsByReferenceIgnoreCaseAndIdNot(String reference, Long id);

    @Query("select r.datacenter.id as key, count(r) as total from Rack r group by r.datacenter.id")
    List<CountByKey> countGroupedByDatacenter();

    default Map<Long, Long> countByDatacenter() {
        return countGroupedByDatacenter().stream().collect(Collectors.toMap(CountByKey::getKey, CountByKey::getTotal));
    }

    interface CountByKey {
        Long getKey();

        long getTotal();
    }
}
