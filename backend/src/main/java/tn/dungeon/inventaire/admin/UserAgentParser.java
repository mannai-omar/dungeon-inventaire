package tn.dungeon.inventaire.admin;

/** Produit un libellé lisible « Navigateur · Système » à partir de l'en-tête User-Agent. */
final class UserAgentParser {

    private UserAgentParser() {
    }

    static String describe(String ua) {
        if (ua == null || ua.isBlank()) return "Appareil inconnu";
        return browser(ua) + " · " + os(ua);
    }

    private static String browser(String ua) {
        if (ua.contains("Edg/")) return "Edge";
        if (ua.contains("OPR/") || ua.contains("Opera")) return "Opera";
        if (ua.contains("Firefox/")) return "Firefox";
        if (ua.contains("Chrome/")) return "Chrome";
        if (ua.contains("Safari/")) return "Safari";
        return "Navigateur";
    }

    private static String os(String ua) {
        if (ua.contains("Windows NT 10")) return "Windows";
        if (ua.contains("Windows")) return "Windows";
        if (ua.contains("Android")) return "Android";
        if (ua.contains("iPhone") || ua.contains("iPad")) return "iOS";
        if (ua.contains("Mac OS X")) return "macOS";
        if (ua.contains("Ubuntu")) return "Ubuntu";
        if (ua.contains("Linux")) return "Linux";
        return "Système inconnu";
    }
}
