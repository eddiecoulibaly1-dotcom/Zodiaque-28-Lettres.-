/* Diagnostic PWA : installation Android et contrôle exhaustif du cache hors connexion. */
(() => {
  const REQUIRED = [
    "./", "./index.html", "./styles.css", "./app.js", "./astronomy.js",
    "./profil.js", "./profil_natal_validation.js", "./profil_astronomique.js", "./abjad_normalisation.js", "./profil_abjad.js", "./profil_lunaire.js",
    "./localisation.js", "./localisation_i18n.js", "./localisation_lieux.js", "./timezone.js",
    "./i18n.js", "./theme_synthese.js", "./astronomie_diagnostics.js", "./module_lunaire_unifie.js",
    "./application_ui.js", "./profil_synthese.js", "./manifest.webmanifest", "./icon.svg", "./pwa.js",
    "./icons/icon-192.svg", "./icons/icon-512.svg", "./icons/icon-192.png", "./icons/icon-512.png",
    "./vendor/astronomy/astronomy.browser.min.js",
    "./referentiel/lettres.json", "./referentiel/zodiaque.json", "./referentiel/planetes.json",
    "./referentiel/correspondances.json", "./referentiel/correspondances_traditionnelles.json",
    "./referentiel/elements.json", "./referentiel/modalites.json", "./referentiel/phases_lunaires.json",
    "./referentiel/jours_lunaires.json", "./referentiel/lieux.json", "./referentiel/sources.json",
    "./referentiel/reference-manifest.json"
  ];
  let installPrompt = null;
  function parseCacheVersion(name) {
    const match = /^zodiaque-28-lettres-(\d+(?:\.\d+)*)$/.exec(name);
    return match ? match[1].split(".").map(Number) : null;
  }

  function compareCacheVersions(a, b) {
    const av = parseCacheVersion(a), bv = parseCacheVersion(b);
    if (!av || !bv) return a.localeCompare(b);
    for (let i = 0; i < Math.max(av.length, bv.length); i++) {
      const difference = (av[i] || 0) - (bv[i] || 0);
      if (difference) return difference;
    }
    return a.localeCompare(b);
  }

  function selectLatestCacheName(names) {
    return [...names].filter(name => parseCacheVersion(name)).sort(compareCacheVersions).at(-1) || null;
  }


  function isCacheReportComplete(report, cacheName, expectedTotal) {
    return Boolean(report && typeof report === "object" &&
      report.version === cacheName &&
      Number.isInteger(expectedTotal) && expectedTotal > 0 &&
      Number.isInteger(report.total) && report.total === expectedTotal &&
      Number.isInteger(report.cached) && report.cached === expectedTotal &&
      Array.isArray(report.failed) && report.failed.length === 0);
  }

  function diagnoseCache({ missingRequired = [], report, cacheName, requiredTotal = missingRequired.length } = {}) {
    const reportedFailures = Array.isArray(report?.failed)
      ? report.failed.filter(path => typeof path === "string")
      : [];
    const missing = [...new Set([...missingRequired, ...reportedFailures])];
    const reportComplete = isCacheReportComplete(report, cacheName, requiredTotal);
    const verified = missing.length === 0 && reportComplete;
    let message;
    if (missing.length) {
      message = `Cache incomplet : ${Math.max(0, requiredTotal - missingRequired.length)}/${requiredTotal} ressources essentielles présentes (cache ${cacheName}). Les éléments manquants sont listés ci-dessous.`;
      if (!reportComplete) message += " Le rapport du service worker est absent, invalide ou signale une mise à jour partielle.";
    } else if (!reportComplete) {
      message = `Cache non certifié : le rapport du service worker est absent, périmé ou incohérent (cache ${cacheName}). Les ressources essentielles répondent, mais la complétude du cache n'est pas confirmée.`;
    } else {
      message = `Cache vérifié : ${requiredTotal}/${requiredTotal} ressources essentielles présentes (cache ${cacheName}). Pour confirmer le fonctionnement réel, activez le mode avion puis fermez et rouvrez l’application.`;
    }
    return { missing, reportComplete, verified, message };
  }

  window.Z28PwaDiagnostics = { compareCacheVersions, selectLatestCacheName, isCacheReportComplete, diagnoseCache };

  const $ = selector => document.querySelector(selector);
  const localUrl = path => new URL(path, document.baseURI).href;

  function addCard() {
    const app = $("#app");
    if (!app || $("#pwaReadinessCard")) return;
    const heading = app.querySelector("h2");
    if (!heading || !/Zodiaque\s*&\s*28\s*Lettres/i.test(heading.textContent || "")) return;
    const card = document.createElement("section");
    card.id = "pwaReadinessCard";
    card.className = "card";
    card.setAttribute("aria-labelledby", "pwaReadinessTitle");
    card.style.marginTop = "14px";
    card.innerHTML = `
      <div class="detail-head"><div>
        <h3 id="pwaReadinessTitle">Installation Android et mode hors connexion</h3>
        <p class="muted">Contrôle du service worker et des ressources essentielles réellement mises en cache.</p>
      </div><span class="tag" id="pwaNetworkState">Vérification…</span></div>
      <div class="toolbar">
        <button type="button" class="primary" id="pwaInstallButton">Installer l’application</button>
        <button type="button" class="secondary" id="pwaCheckButton">Vérifier le cache hors connexion</button>
      </div>
      <p id="pwaReadinessStatus" class="small muted" role="status" aria-live="polite">Vérification du service worker et du cache local…</p>
      <details id="pwaMissingDetails" hidden><summary>Ressources manquantes</summary><ul id="pwaMissingList"></ul></details>
      <p class="small muted">Si Android ne propose pas l’installation automatique, ouvrez le menu ⋮ de Chrome puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>
    `;
    app.append(card);
    $("#pwaInstallButton").addEventListener("click", install);
    $("#pwaCheckButton").addEventListener("click", checkOffline);
    renderNetwork();
    checkOffline();
  }

  function renderNetwork() {
    const badge = $("#pwaNetworkState");
    if (badge) badge.textContent = navigator.onLine ? "En ligne" : "Hors ligne";
  }

  async function checkOffline() {
    const status = $("#pwaReadinessStatus");
    if (!status) return;
    renderNetwork();
    if (!("serviceWorker" in navigator) || !("caches" in window)) {
      status.textContent = "Échec : ce navigateur ne prend pas en charge le service worker ou le cache PWA requis.";
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration(new URL("./", document.baseURI).href);
      if (!registration) {
        status.textContent = "Service worker non enregistré. Ouvrez le site en HTTPS, avec une connexion Internet, puis rechargez la page.";
        return;
      }
      const cacheNames = (await caches.keys()).filter(name => /^zodiaque-28-lettres-\d+(?:\.\d+)*$/.test(name));
      const cacheName = selectLatestCacheName(cacheNames);
      if (!cacheName) {
        status.textContent = "Le cache local n’a pas encore été créé. Gardez la page ouverte en ligne, attendez quelques secondes puis relancez la vérification.";
        return;
      }
      const cache = await caches.open(cacheName);
      const results = await Promise.all(REQUIRED.map(async path => ({
        path,
        ok: Boolean(await cache.match(localUrl(path)))
      })));
      const missingRequired = results.filter(item => !item.ok).map(item => item.path);

      let report = null;
      const reportResponse = await cache.match(localUrl("./__z28_cache_report__.json"));
      if (reportResponse) {
        try { report = await reportResponse.json(); } catch {}
      }
      const diagnostic = diagnoseCache({ missingRequired, report, cacheName, requiredTotal: results.length });
      const details = $("#pwaMissingDetails");
      const list = $("#pwaMissingList");
      const detailEntries = [...diagnostic.missing];
      if (!diagnostic.reportComplete) detailEntries.push("Rapport du cache absent, périmé ou incohérent : complétude non certifiée.");
      const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      if (list) list.innerHTML = detailEntries.map(path => `<li><code>${escapeHtml(path)}</code></li>`).join("");
      if (details) details.hidden = diagnostic.verified;
      status.textContent = diagnostic.message;
    } catch (error) {
      status.textContent = "Impossible de vérifier le cache local : " + (error?.message || "erreur inconnue") + ".";
    }
  }

  async function install() {
    const status = $("#pwaReadinessStatus");
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (status) status.textContent = choice?.outcome === "accepted"
        ? "Demande d’installation acceptée par le navigateur."
        : "Installation non confirmée. Vous pouvez la lancer depuis le menu de Chrome.";
      return;
    }
    if (status) status.textContent = "Aucune invite d’installation automatique n’est disponible. Dans Chrome sur Android, ouvrez ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Cette possibilité dépend du navigateur et de ses critères d’installation.";
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    const button = $("#pwaInstallButton");
    if (button) button.textContent = "Installer sur cet appareil";
  });
  window.addEventListener("appinstalled", () => {
    const status = $("#pwaReadinessStatus");
    if (status) status.textContent = "Événement d’installation reçu par le navigateur.";
  });
  window.addEventListener("online", renderNetwork);
  window.addEventListener("offline", renderNetwork);

  function mount() { addCard(); }
  document.addEventListener("DOMContentLoaded", mount, { once: true });
  if (document.readyState !== "loading") mount();
  if ("MutationObserver" in window) new MutationObserver(mount).observe(document.documentElement, {childList: true, subtree: true});
})();
