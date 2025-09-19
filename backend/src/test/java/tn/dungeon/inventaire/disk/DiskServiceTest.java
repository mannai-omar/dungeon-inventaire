package tn.dungeon.inventaire.disk;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.equipment.storagebay.StorageBay;
import tn.dungeon.inventaire.equipment.storagebay.StorageBayRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DiskServiceTest {

    @Mock
    DiskRepository repository;
    @Mock
    StorageBayRepository bayRepository;
    @Mock
    AuditService auditService;

    @InjectMocks
    DiskService service;

    StorageBay bay;
    Disk disk;

    @BeforeEach
    void setUp() {
        bay = new StorageBay();
        bay.setId(1L);
        bay.setReference("BAIE-44");
        bay.setMaxDisks(2);

        disk = new Disk();
        disk.setId(22L);
        disk.setReference("DSK-022");
        disk.setState(OperationalState.EN_SERVICE);
    }

    @Test
    void attachRejectsAFullBay() {
        when(repository.findWithBay(22L)).thenReturn(Optional.of(disk));
        when(bayRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(bay));
        when(repository.countByStorageBayId(1L)).thenReturn(2L);

        assertThatThrownBy(() -> service.attach(22L, 1L))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("pleine")
                .extracting("field").isEqualTo("storageBayId");
        assertThat(disk.getStorageBay()).isNull();
    }

    @Test
    void attachUsesAFreeSlot() {
        when(repository.findWithBay(22L)).thenReturn(Optional.of(disk));
        when(bayRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(bay));
        when(repository.countByStorageBayId(1L)).thenReturn(1L);

        var response = service.attach(22L, 1L);

        assertThat(disk.getStorageBay()).isSameAs(bay);
        assertThat(response.storageBayReference()).isEqualTo("BAIE-44");
    }

    @Test
    void detachRejectsADiskWithoutBay() {
        when(repository.findWithBay(22L)).thenReturn(Optional.of(disk));

        assertThatThrownBy(() -> service.detach(22L)).isInstanceOf(BusinessRuleException.class);
    }
}
