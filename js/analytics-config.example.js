/* =========================================================
   CRÉNO — Exemple de configuration PostHog
   ---------------------------------------------------------
   Le fichier réel "js/analytics-config.js" est généré à partir
   de ".env" ou des variables d'environnement par :
     node scripts/generate-analytics-config.mjs
   Il est ignoré par Git et ne doit pas être commité.
   ========================================================= */

window.CRENO_ANALYTICS = {
  // Clé API publique du projet PostHog (commence par "phc_").
  posthogApiKey: '',

  // Région du projet PostHog.
  posthogHost: 'https://eu.i.posthog.com',

  // Active ou désactive l'envoi d'événements.
  enabled: true,

  // Demande le consentement du visiteur avant tout envoi (RGPD).
  requireConsent: true,

  // Affiche les diagnostics PostHog dans la console du navigateur.
  debug: false
};
