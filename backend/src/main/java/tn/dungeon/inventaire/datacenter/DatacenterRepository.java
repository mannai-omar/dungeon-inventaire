package tn.dungeon.inventaire.datacenter;

import org.springframework.data.jpa.repository.JpaRepository;

public interface DatacenterRepository extends JpaRepository<Datacenter, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
