/** Connexions sociales activées dans le tenant Auth0 (identifiants de connexion Auth0). */
export const SOCIAL_CONNECTIONS = {
  google: "google-oauth2",
  github: "github",
} as const;

export const LOGIN_PATH = "/login";
/** Point de déconnexion unique : ferme la session applicative puis la session du fournisseur. */
export const LOGOUT_PATH = "/logout";
export const HOME_PATH = "/";
