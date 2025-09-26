package tn.dungeon.inventaire.audit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long>, JpaSpecificationExecutor<AuditLog> {

    @Query("select a.action as action, count(a) as total from AuditLog a where a.occurredAt >= :from group by a.action")
    List<ActionCount> countByActionSince(@Param("from") Instant from);

    @Query("select distinct a.actorName from AuditLog a order by a.actorName")
    List<String> findDistinctActors();

    @Query("select distinct a.module from AuditLog a order by a.module")
    List<AuditModule> findDistinctModules();

    interface ActionCount {
        AuditAction getAction();

        long getTotal();
    }
}
