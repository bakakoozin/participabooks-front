# Participabooks front

## Authentification Zitadel

Configurer ces variables dans `.env` :

```dotenv
VITE_ZITADEL_ISSUER=https://<votre-instance-zitadel>
VITE_ZITADEL_CLIENT_ID=<client-id-public>
VITE_ZITADEL_ORG_ID=<organisation-id>
VITE_ZITADEL_PROJECT_ID=<project-id>
VITE_ZITADEL_REDIRECT_URI=http://localhost:5173/auth/callback
VITE_ZITADEL_ACCOUNT_URL=https://<votre-instance-zitadel>/ui/console/users/me
```

Le client demande `openid profile email offline_access`, utilise OAuth Authorization Code avec PKCE, puis ajoute le jeton Zitadel aux appels API avec `Authorization: Bearer <access_token>`. L’inscription résout le défi de preuve de travail avant l’envoi ; une réponse `202` lance la vérification d’adresse par Zitadel.

## Développement

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
