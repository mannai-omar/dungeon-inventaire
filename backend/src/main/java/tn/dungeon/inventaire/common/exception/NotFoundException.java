package tn.dungeon.inventaire.common.exception;

/** Ressource introuvable → HTTP 404. */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String resource, Object id) {
        super("%s introuvable (id=%s)".formatted(resource, id));
    }
}
