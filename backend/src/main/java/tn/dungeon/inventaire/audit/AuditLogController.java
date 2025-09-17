package tn.dungeon.inventaire.audit;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditFacetsResponse;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditLogFilter;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditLogResponse;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditSummaryResponse;
import tn.dungeon.inventaire.common.web.PageResponse;

import java.time.LocalDate;

@Tag(name = "Audit", description = "Journal des actions des administrateurs")
@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditService auditService;

    @Operation(summary = "Lister les logs (paginé, filtrable)")
    @GetMapping
    public PageResponse<AuditLogResponse> search(
            @RequestParam(required = false) String actor,
            @RequestParam(required = false) AuditAction action,
            @RequestParam(required = false) AuditModule module,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String q,
            @ParameterObject @PageableDefault(size = 10, sort = "occurredAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return auditService.search(new AuditLogFilter(actor, action, module, from, to, q), pageable);
    }

    @Operation(summary = "Statistiques du jour")
    @GetMapping("/summary")
    public AuditSummaryResponse summary() {
        return auditService.summary();
    }

    @Operation(summary = "Valeurs disponibles pour les filtres (utilisateurs, modules)")
    @GetMapping("/facets")
    public AuditFacetsResponse facets() {
        return auditService.facets();
    }
}
