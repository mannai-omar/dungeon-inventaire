package tn.dungeon.inventaire.admin;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class UserAgentParserTest {

    @Test
    void describesChromeOnWindows() {
        String ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0 Safari/537.36";
        assertThat(UserAgentParser.describe(ua)).isEqualTo("Chrome · Windows");
    }

    @Test
    void describesFirefoxOnUbuntu() {
        String ua = "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:142.0) Gecko/20100101 Firefox/142.0";
        assertThat(UserAgentParser.describe(ua)).isEqualTo("Firefox · Ubuntu");
    }

    @Test
    void handlesAMissingHeader() {
        assertThat(UserAgentParser.describe(null)).isEqualTo("Appareil inconnu");
    }
}
