#!/usr/bin/env node
/* =========================================================
   CRÉNO — Génération de js/analytics-config.js
   ---------------------------------------------------------
   Lit ".env" (ou les variables d'environnement) puis écrit le
   fichier de configuration PostHog utilisé par le navigateur.

   Usage :
     node scripts/generate-analytics-config.mjs
     npm run build
   ========================================================= */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Racine du projet (le dossier qui contient .env et index.html).
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(projectRoot, '.env');
const outputPath = resolve(projectRoot, 'js/analytics-config.js');

// Lit un fichier .env simple (clé=valeur, commentaires avec #).
function readEnvFile(path) {
  if (!existsSync(path)) return {};

  const values = {};
  for (const rawLine of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const separator = line.indexOf('=');
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();

    // Retire les guillemets englobants s'ils sont présents.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  }

  return values;
}

// Priorité aux variables d'environnement, puis au fichier .env.
const fileEnv = readEnvFile(envPath);
const get = (name, fallback) => {
  const value = process.env[name] ?? fileEnv[name];
  return value === undefined ? fallback : value;
};

const apiKey = get('POSTHOG_API_KEY', '').trim();
const host = get('POSTHOG_HOST', 'https://eu.i.posthog.com').trim();
const enabled = get('POSTHOG_ENABLED', 'true').trim() !== 'false';
const requireConsent = get('POSTHOG_REQUIRE_CONSENT', 'true').trim() !== 'false';
const debug = get('POSTHOG_DEBUG', 'false').trim() === 'true';

// Refuse explicitement les clés personnelles, qui sont secrètes.
if (apiKey.startsWith('phx_')) {
  console.error(
    'Erreur : POSTHOG_API_KEY ressemble à une clé personnelle (phx_).\n' +
      'Utilisez la Project API Key (phc_) du projet PostHog.'
  );
  process.exit(1);
}

if (apiKey && !apiKey.startsWith('phc_')) {
  console.warn('Attention : POSTHOG_API_KEY ne commence pas par "phc_".');
}

// Contenu du fichier de configuration généré.
const output = `/* =========================================================
   CRÉNO — Configuration PostHog
   ---------------------------------------------------------
   FICHIER GÉNÉRÉ AUTOMATIQUEMENT — NE PAS MODIFIER À LA MAIN.
   Source : .env ou variables d'environnement.
   Commande : node scripts/generate-analytics-config.mjs
   ========================================================= */

window.CRENO_ANALYTICS = {
  // Clé API publique du projet PostHog (commence par "phc_").
  posthogApiKey: ${JSON.stringify(apiKey)},

  // Région du projet PostHog.
  posthogHost: ${JSON.stringify(host)},

  // Active ou désactive l'envoi d'événements.
  enabled: ${enabled},

  // Demande le consentement du visiteur avant tout envoi (RGPD).
  requireConsent: ${requireConsent},

  // Affiche les diagnostics PostHog dans la console du navigateur.
  debug: ${debug}
};
`;

writeFileSync(outputPath, output, 'utf8');

if (apiKey) {
  console.log(`js/analytics-config.js généré (host : ${host}).`);
} else {
  console.warn('js/analytics-config.js généré sans clé : analytics désactivé.');
}
