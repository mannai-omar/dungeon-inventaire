package tn.dungeon.inventaire.common.exception;

import lombok.Getter;

/**
 * Violation d'une règle métier (doublon, position occupée, baie pleine…) → HTTP 409.
 * Le champ concerné, s'il est renseigné, permet au frontend d'afficher l'erreur
 * directement sous le bon champ du formulaire.
 */
@Getter
public class BusinessRuleException extends RuntimeException {

    private final String field;

    public BusinessRuleException(String message) {
        this(null, message);
    }

    public BusinessRuleException(String field, String message) {
        super(message);
        this.field = field;
    }
}
