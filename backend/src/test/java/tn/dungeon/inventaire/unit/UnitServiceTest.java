package tn.dungeon.inventaire.unit;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.equipment.server.Server;
import tn.dungeon.inventaire.rack.Rack;
import tn.dungeon.inventaire.rack.RackService;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitRequest;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UnitServiceTest {

    @Mock
    RackUnitRepository repository;
    @Mock
    RackService rackService;
    @Mock
    EquipmentRepository equipmentRepository;
    @Mock
    AuditService auditService;

    @InjectMocks
    UnitService service;

    Rack rack;

    @BeforeEach
    void setUp() {
        rack = new Rack();
        rack.setId(12L);
        rack.setReference("ARM-12");
    }

    @Test
    void createRejectsAnOccupiedPosition() {
        when(rackService.find(12L)).thenReturn(rack);
        when(repository.existsByRackIdAndPosition(12L, 26)).thenReturn(true);

        assertThatThrownBy(() -> service.create(12L, new UnitRequest(26, "Serveur web", LocalDate.now())))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("26")
                .extracting("field").isEqualTo("position");
        verify(repository, never()).save(any());
    }

    @Test
    void createRejectsAPositionOutsideTheRack() {
        when(rackService.find(12L)).thenReturn(rack);

        assertThatThrownBy(() -> service.create(12L, new UnitRequest(43, "Serveur web", LocalDate.now())))
                .isInstanceOf(BusinessRuleException.class)
                .extracting("field").isEqualTo("position");
    }

    @Test
    void createStoresAFreePosition() {
        when(rackService.find(12L)).thenReturn(rack);
        when(repository.existsByRackIdAndPosition(12L, 26)).thenReturn(false);

        var response = service.create(12L, new UnitRequest(26, "  Serveur web ", LocalDate.of(2025, 9, 1)));

        assertThat(response.reference()).isEqualTo("U026");
        assertThat(response.description()).isEqualTo("Serveur web");
        verify(repository).save(any(RackUnit.class));
    }

    @Test
    void deleteDetachesTheInstalledEquipment() {
        RackUnit unit = new RackUnit();
        unit.setId(5L);
        unit.setRack(rack);
        unit.setPosition(3);
        Server server = new Server();
        server.assignTo(unit);
        when(repository.findWithLocation(5L)).thenReturn(Optional.of(unit));
        when(equipmentRepository.findByUnitId(5L)).thenReturn(Optional.of(server));

        service.delete(5L);

        assertThat(server.isAttached()).isFalse();
        verify(repository).delete(unit);
    }
}
