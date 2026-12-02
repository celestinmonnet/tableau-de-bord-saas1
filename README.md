# Tableau de bord SAAS 1

Page HTML déployée sur Netlify. Toutes les saisies (tâches, idées, timers, offres…) sont enregistrées dans **Netlify Blobs** et partagées entre les fondateurs.

## Accès

Un code commun (`DASHBOARD_CODE`) protège la lecture et l’écriture.

## Développement local

```bash
npm install
npx netlify dev
```

Définir `DASHBOARD_CODE` dans l’UI Netlify (Site settings → Environment variables) ou dans `.env`.
