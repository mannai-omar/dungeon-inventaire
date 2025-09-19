package tn.dungeon.inventaire.equipment;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.datacenter.Datacenter;
import tn.dungeon.inventaire.equipment.server.Server;
import tn.dungeon.inventaire.rack.Rack;
import tn.dungeon.inventaire.unit.RackUnit;
import tn.dungeon.inventaire.unit.UnitService;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EquipmentAssignmentServiceTest {

    @Mock
    EquipmentRepository equipmentRepository;
    @Mock
    UnitService unitService;
    @Mock
    AuditService auditService;

    @InjectMocks
    EquipmentAssignmentService service;

    RackUnit unit;
    Server server;

    @BeforeEach
    void setUp() {
        Datacenter dc = new Datacenter();
        dc.setId(2L);
        dc.setName("DataXion");
        Rack rack = new Rack();
        rack.setId(12L);
        rack.setReference("ARM-12");
        rack.setDatacenter(dc);
        unit = new RackUnit();
        unit.setId(23L);
        unit.setRack(rack);
        unit.setPosition(23);

        server = new Server();
        server.setId(41L);
        server.setReference("SRV-41");
    }

    @Test
    void assignRejectsAnOccupiedUnit() {
        Server other = new Server();
        other.setId(3L);
        other.setReference("SRV-03");
        when(equipmentRepository.findById(41L)).thenReturn(Optional.of(server));
        when(unitService.find(23L)).thenReturn(unit);
        when(equipmentRepository.findByUnitId(23L)).thenReturn(Optional.of(other));

        assertThatThrownBy(() -> service.assign(41L, 23L))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("SRV-03");
        assertThat(server.isAttached()).isFalse();
    }

    @Test
    void assignPlacesTheEquipmentInAFreeUnit() {
        when(equipmentRepository.findById(41L)).thenReturn(Optional.of(server));
        when(unitService.find(23L)).thenReturn(unit);
        when(equipmentRepository.findByUnitId(23L)).thenReturn(Optional.empty());

        var location = service.assign(41L, 23L);

        assertThat(server.getUnit()).isSameAs(unit);
        assertThat(server.getAssignedAt()).isNotNull();
        assertThat(location.label()).isEqualTo("ARM-12 · U023");
        assertThat(location.datacenterName()).isEqualTo("DataXion");
    }

    @Test
    void unassignRejectsAnUnassignedEquipment() {
        when(equipmentRepository.findById(41L)).thenReturn(Optional.of(server));

        assertThatThrownBy(() -> service.unassign(41L)).isInstanceOf(BusinessRuleException.class);
    }
}
