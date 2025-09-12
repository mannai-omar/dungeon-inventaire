package tn.dungeon.inventaire.security;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class CurrentAdminServiceTest {

    @ParameterizedTest
    @CsvSource({
            "google-oauth2|1094, Google",
            "github|5521, GitHub",
            "auth0|abc, Auth0",
            "dev|mannai.omar, Dev",
    })
    void providerIsDeducedFromTheSubjectPrefix(String subject, String provider) {
        assertThat(CurrentAdminService.providerOf(subject)).isEqualTo(provider);
    }
}
