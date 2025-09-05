package tn.dungeon.inventaire.equipment.server;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ServerRepository extends JpaRepository<Server, Long> {

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select s from Server s order by s.reference")
    List<Server> findAllWithLocation();

    @EntityGraph(attributePaths = {"unit", "unit.rack", "unit.rack.datacenter"})
    @Query("select s from Server s where s.id = :id")
    Optional<Server> findWithLocation(Long id);

    boolean existsByIpAddress(String ipAddress);

    boolean existsByIpAddressAndIdNot(String ipAddress, Long id);
}
