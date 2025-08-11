package tn.dungeon.inventaire.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tn.dungeon.inventaire.admin.AdminSessionRepository;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/**
 * Lorsque le frontend transmet l'identifiant de session applicative
 * (en-tête {@code X-Session-Id}), vérifie qu'elle n'a pas été révoquée ou n'a pas expiré.
 * Une session révoquée depuis la page Profil est ainsi refusée immédiatement.
 */
@Component
@RequiredArgsConstructor
public class SessionValidationFilter extends OncePerRequestFilter {

    public static final String SESSION_HEADER = "X-Session-Id";
    private static final Duration TOUCH_INTERVAL = Duration.ofMinutes(5);

    private final AdminSessionRepository sessionRepository;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader(SESSION_HEADER);
        boolean authenticated = SecurityContextHolder.getContext().getAuthentication() != null;
        if (header != null && authenticated) {
            UUID id;
            try {
                id = UUID.fromString(header);
            } catch (IllegalArgumentException e) {
                reject(response);
                return;
            }
            Instant now = Instant.now();
            if (!sessionRepository.isActive(id, now)) {
                reject(response);
                return;
            }
            sessionRepository.touch(id, now, now.minus(TOUCH_INTERVAL));
        }
        chain.doFilter(request, response);
    }

    private static void reject(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.getWriter().write("""
                {"type":"about:blank","title":"Session expirée","status":401,"detail":"La session a été révoquée ou a expiré. Veuillez vous reconnecter."}""");
    }
}
