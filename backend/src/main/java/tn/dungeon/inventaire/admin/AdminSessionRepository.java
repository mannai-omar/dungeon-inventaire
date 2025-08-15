package tn.dungeon.inventaire.admin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AdminSessionRepository extends JpaRepository<AdminSession, UUID> {

    @Query("select s from AdminSession s where s.admin.id = :adminId and s.active = true and s.expiresAt > :now order by s.lastSeenAt desc")
    List<AdminSession> findActiveByAdmin(@Param("adminId") Long adminId, @Param("now") Instant now);

    Optional<AdminSession> findByIdAndAdminId(UUID id, Long adminId);

    @Query("select count(s) > 0 from AdminSession s where s.id = :id and s.active = true and s.expiresAt > :now")
    boolean isActive(@Param("id") UUID id, @Param("now") Instant now);

    /** Met à jour la dernière activité au plus une fois par intervalle (évite une écriture par requête). */
    @Transactional
    @Modifying
    @Query("update AdminSession s set s.lastSeenAt = :now where s.id = :id and s.lastSeenAt < :threshold")
    int touch(@Param("id") UUID id, @Param("now") Instant now, @Param("threshold") Instant threshold);
}
