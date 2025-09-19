package tn.dungeon.inventaire.datacenter;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterRequest;
import tn.dungeon.inventaire.rack.RackRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DatacenterServiceTest {

    @Mock
    DatacenterRepository repository;
    @Mock
    RackRepository rackRepository;
    @Mock
    AuditService auditService;

    @InjectMocks
    DatacenterService service;

    @Test
    void createRejectsADuplicateName() {
        when(repository.existsByNameIgnoreCase("TT")).thenReturn(true);
        var request = new DatacenterRequest("TT", "Charguia, Tunis", null, 1200, null, null, 36.84, 10.21, null);

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(BusinessRuleException.class)
                .extracting("field").isEqualTo("name");
        verify(repository, never()).save(any());
    }

    @Test
    void deleteIsRefusedWhileRacksRemain() {
        Datacenter dc = new Datacenter();
        dc.setId(1L);
        dc.setName("TT");
        when(repository.findById(1L)).thenReturn(Optional.of(dc));
        when(rackRepository.countByDatacenterId(1L)).thenReturn(3L);

        assertThatThrownBy(() -> service.delete(1L))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("3 armoire(s)");
        verify(repository, never()).delete(any());
    }
}
