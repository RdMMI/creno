/* =========================================================
   CRÉNO — Intégration PostHog (analytics produit)
   ---------------------------------------------------------
   La clé et le host se configurent dans js/analytics-config.js.
   Tant que la clé est vide, ce module ne charge rien et
   n'envoie aucune requête réseau.
   ========================================================= */

(function () {
  'use strict';

  // Fusionne la configuration fournie avec des valeurs par défaut sûres.
  const config = Object.assign(
    {
      posthogApiKey: '',
      posthogHost: 'https://eu.i.posthog.com',
      enabled: true,
      requireConsent: true,
      debug: false
    },
    window.CRENO_ANALYTICS || {}
  );

  // Expose la configuration effective pour les autres scripts.
  window.CRENO_ANALYTICS_CONFIG = config;

  // Clé de stockage local de la décision de consentement.
  const CONSENT_STORAGE_KEY = 'creno_analytics_consent';

  // Indique si PostHog est configuré et activé.
  function isConfigured() {
    return Boolean(config.enabled && config.posthogApiKey);
  }

  // Écrit un diagnostic dans la console uniquement en mode debug.
  function debugLog(message, data) {
    if (!config.debug) return;
    console.log('[CRÉNO analytics]', message, data || '');
  }

  // Lit la décision de consentement enregistrée dans le navigateur.
  function getConsent() {
    try {
      return window.localStorage.getItem(CONSENT_STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  // Enregistre la décision de consentement dans le navigateur.
  function setConsent(value) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
    } catch (error) {
      debugLog('Impossible d’enregistrer le consentement.', error);
    }
  }

  // Charge le script officiel PostHog de façon asynchrone.
  function loadPostHogSnippet() {
    if (window.posthog) return;

    !(function (t, e) {
      var o, n, p, r;
      e.__SV ||
        ((window.posthog = e),
        (e._i = []),
        (e.init = function (i, s, a) {
          function g(t, e) {
            var o = e.split('.');
            2 == o.length && ((t = t[o[0]]), (e = o[1]));
            t[e] = function () {
              t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
            };
          }

          (p = t.createElement('script')).type = 'text/javascript';
          p.async = true;
          p.crossOrigin = 'anonymous';
          p.src = s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
          (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);

          var u = e;
          void 0 !== a ? (u = e[a] = []) : (a = 'posthog');
          u.people = u.people || [];
          u.toString = function (t) {
            var e = 'posthog';
            'posthog' !== a && (e += '.' + a);
            t || (e += ' (stub)');
            return e;
          };
          u.people.toString = function () {
            return u.toString(1) + '.people (stub)';
          };
          o = (
            'capture identify alias people.set people.set_once set_config register register_once unregister ' +
            'opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags ' +
            'getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment ' +
            'getEarlyAccessFeatures getActiveMatchingSurveys getSurveys getNextSurveyStep onSessionId ' +
            'setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags ' +
            'resetGroupPropertiesForFlags captureException'
          ).split(' ');
          for (n = 0; n < o.length; n++) g(u, o[n]);

          e._i.push([i, s, a]);
        }),
        (e.__SV = 1));
    })(document, window);
  }

  // Envoie une page vue avec les informations de la page courante.
  function trackPageview() {
    if (!window.posthog) return;
    window.posthog.capture('$pageview', {
      $current_url: window.location.href,
      page_title: document.title,
      page_path: window.location.pathname
    });
  }

  // Envoie un événement personnalisé vers PostHog.
  window.crenoTrack = function (eventName, properties) {
    if (!isConfigured()) {
      debugLog('Événement ignoré (PostHog non configuré) :', eventName);
      return;
    }

    if (config.requireConsent && getConsent() !== 'granted') {
      debugLog('Événement ignoré (consentement absent) :', eventName);
      return;
    }

    if (!window.posthog || typeof window.posthog.capture !== 'function') {
      debugLog('Événement ignoré (SDK non chargé) :', eventName);
      return;
    }

    window.posthog.capture(eventName, properties || {});
  };

  // Affiche la bannière de consentement à la mesure d'audience.
  function showConsentBanner() {
    if (document.getElementById('crenoConsentBanner')) return;

    const banner = document.createElement('div');
    banner.id = 'crenoConsentBanner';
    banner.className = 'creno-consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Consentement à la mesure d’audience');
    banner.innerHTML =
      '<div class="creno-consent-inner">' +
        '<p class="creno-consent-text">' +
          'Nous utilisons PostHog pour comprendre comment le site est utilisé ' +
          '(pages vues, clics et parcours). Vous pouvez accepter ou refuser cette mesure d’audience.' +
        '</p>' +
        '<div class="creno-consent-actions">' +
          '<button type="button" class="creno-consent-refuse" id="crenoConsentRefuse">Refuser</button>' +
          '<button type="button" class="creno-consent-accept" id="crenoConsentAccept">Accepter</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    document.getElementById('crenoConsentAccept').addEventListener('click', grantConsent);
    document.getElementById('crenoConsentRefuse').addEventListener('click', denyConsent);
  }

  // Masque la bannière de consentement une fois la décision prise.
  function hideConsentBanner() {
    const banner = document.getElementById('crenoConsentBanner');
    if (banner) banner.remove();
  }

  // Accepte la mesure d'audience et charge PostHog.
  function grantConsent() {
    setConsent('granted');
    hideConsentBanner();
    initPostHog();
    initSectionTracking();
    debugLog('Consentement accordé.');
  }

  // Refuse la mesure d'audience et désactive PostHog si besoin.
  function denyConsent() {
    setConsent('denied');
    hideConsentBanner();
    if (window.posthog) {
      window.posthog.opt_out_capturing();
    }
    debugLog('Consentement refusé.');
  }

  // Initialise PostHog : le SDK n'est chargé qu'après acceptation.
  let posthogInitialized = false;

  function initPostHog() {
    if (!isConfigured()) {
      debugLog('PostHog non configuré : ajoutez une clé dans js/analytics-config.js.');
      return;
    }

    if (posthogInitialized) {
      if (window.posthog) {
        window.posthog.opt_in_capturing();
        trackPageview();
      }
      return;
    }

    posthogInitialized = true;
    loadPostHogSnippet();

    window.posthog.init(config.posthogApiKey, {
      api_host: config.posthogHost,
      capture_pageview: false,
      capture_pageleave: true,
      autocapture: true,
      respect_dnt: true,
      debug: config.debug,
      loaded: function () {
        trackPageview();
      }
    });

    debugLog('PostHog initialisé.', { host: config.posthogHost });
  }

  // Suit les clics sur les éléments portant des attributs data-ph-*.
  function initClickTracking() {
    document.addEventListener(
      'click',
      function (event) {
        if (!(event.target instanceof Element)) return;

        const element = event.target.closest('[data-ph-event]');
        if (!element) return;

        const eventName = element.getAttribute('data-ph-event');
        if (!eventName) return;

        const properties = {};
        Array.prototype.forEach.call(element.attributes, function (attribute) {
          if (attribute.name.indexOf('data-ph-') !== 0 || attribute.name === 'data-ph-event') return;
          const key = attribute.name.slice('data-ph-'.length).replace(/-/g, '_');
          properties[key] = attribute.value;
        });

        window.crenoTrack(eventName, properties);
      },
      true
    );
  }

  // Suit l'affichage des sections de la page une seule fois chacune.
  let sectionTrackingStarted = false;

  function initSectionTracking() {
    if (sectionTrackingStarted || !('IntersectionObserver' in window)) return;

    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    sectionTrackingStarted = true;

    const seen = new Set();
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          const id = entry.target.id;
          if (!id || seen.has(id)) return;

          seen.add(id);
          window.crenoTrack('section_viewed', { section: id });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // Expose quelques utilitaires de diagnostic.
  window.crenoAnalytics = {
    track: window.crenoTrack,
    resetConsent: function () {
      try {
        window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      } catch (error) {
        debugLog('Impossible de réinitialiser le consentement.', error);
      }
      window.location.reload();
    }
  };

  // Branche le suivi des clics immédiatement (le document existe déjà).
  initClickTracking();

  // Attend le chargement du DOM pour initialiser selon le consentement.
  document.addEventListener('DOMContentLoaded', function () {
    if (!isConfigured()) {
      debugLog('PostHog non configuré : ajoutez une clé dans js/analytics-config.js.');
      return;
    }

    const consent = getConsent();

    if (config.requireConsent && consent !== 'granted') {
      if (!consent) showConsentBanner();
      return;
    }

    initPostHog();
    initSectionTracking();
  });
})();
