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
  let installedEventReceived = false;
  function isAppInstalled({displayModeStandalone=false,navigatorStandalone=false,installedEvent=false}={}){return Boolean(displayModeStandalone||navigatorStandalone||installedEvent);}
  function detectAppInstalled(){return isAppInstalled({displayModeStandalone:Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches),navigatorStandalone:navigator.standalone===true,installedEvent:installedEventReceived});}
  const MESSAGES = {
    fr: {title:"Installation Android et mode hors connexion",description:"Contrôle du service worker et des ressources essentielles réellement mises en cache.",checking:"Vérification du service worker et du cache local…",online:"En ligne",offline:"Hors ligne",install:"Installer l’application",installPrompt:"Installer sur cet appareil",check:"Vérifier le cache hors connexion",missingTitle:"Ressources manquantes",instructions:"Si Android ne propose pas l’installation automatique, ouvrez le menu ⋮ de Chrome puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».",unsupported:"Échec : ce navigateur ne prend pas en charge le service worker ou le cache PWA requis.",notRegistered:"Service worker non enregistré. Ouvrez le site en HTTPS, avec une connexion Internet, puis rechargez la page.",noCache:"Le cache local n’a pas encore été créé. Gardez la page ouverte en ligne, attendez quelques secondes puis relancez la vérification.",incomplete:"Cache incomplet : {present}/{total} ressources essentielles présentes (cache {cacheName}). Les éléments manquants sont listés ci-dessous.",reportWarning:"Rapport du service worker absent, invalide ou signale une mise à jour partielle.",uncertified:"Cache non certifié : le rapport du service worker est absent, périmé ou incohérent (cache {cacheName}). Les ressources essentielles répondent, mais la complétude du cache n’est pas confirmée.",verified:"Cache vérifié : {total}/{total} ressources essentielles présentes (cache {cacheName}). Pour confirmer le fonctionnement réel, activez le mode avion puis fermez et rouvrez l’application.",checkError:"Impossible de vérifier le cache local : {error}.",installAccepted:"Demande d’installation acceptée par le navigateur.",installDeclined:"Installation non confirmée. Vous pouvez la lancer depuis le menu de Chrome.",noPrompt:"Aucune invite d’installation automatique n’est disponible. Dans Chrome sur Android, ouvrez ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Cette possibilité dépend du navigateur et de ses critères d’installation.",installError:"La demande d’installation n’a pas pu être lancée : {error}.",installed:"Événement d’installation reçu par le navigateur.",installedLabel:"Déjà installée",installedInstructions:"L’application est installée. Lancez-la depuis l’écran d’accueil pour retrouver son mode hors connexion."},
    ar: {title:"تثبيت أندرويد والعمل دون اتصال",description:"التحقق من Service Worker والموارد الأساسية المحفوظة فعليًا في التخزين المؤقت.",checking:"جارٍ التحقق من Service Worker والتخزين المؤقت…",online:"متصل",offline:"غير متصل",install:"تثبيت التطبيق",installPrompt:"تثبيت على هذا الجهاز",check:"التحقق من العمل دون اتصال",missingTitle:"الموارد المفقودة",instructions:"إذا لم يعرض أندرويد التثبيت تلقائيًا، افتح قائمة Chrome ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",unsupported:"تعذّر التحقق: هذا المتصفح لا يدعم Service Worker أو التخزين المؤقت المطلوب للتطبيق.",notRegistered:"Service Worker غير مسجّل. افتح الموقع عبر HTTPS مع اتصال بالإنترنت ثم أعد تحميل الصفحة.",noCache:"لم يُنشأ التخزين المؤقت بعد. أبقِ الصفحة مفتوحة مع الاتصال، وانتظر قليلًا ثم أعد التحقق.",incomplete:"التخزين المؤقت غير مكتمل: {present}/{total} من الموارد الأساسية موجودة (النسخة {cacheName}). الموارد الناقصة أدناه.",reportWarning:"تقرير Service Worker مفقود أو غير صالح أو يشير إلى تحديث جزئي.",uncertified:"التخزين غير معتمد: تقرير Service Worker مفقود أو قديم أو غير متسق (النسخة {cacheName}). الموارد متاحة، لكن اكتمال التخزين لم يُثبت.",verified:"التخزين متحقق: {total}/{total} من الموارد الأساسية موجودة (النسخة {cacheName}). للتأكد عمليًا، فعّل وضع الطيران ثم أغلق التطبيق وأعد فتحه.",checkError:"تعذّر التحقق من التخزين المحلي: {error}.",installAccepted:"وافق المتصفح على طلب التثبيت.",installDeclined:"لم يتم تأكيد التثبيت. يمكنك استخدام قائمة Chrome لبدء التثبيت.",noPrompt:"لا تتوفر نافذة تثبيت تلقائية. في Chrome على أندرويد افتح ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». يعتمد ذلك على المتصفح وشروط التثبيت.",installError:"تعذّر بدء التثبيت: {error}.",installed:"تم استلام حدث التثبيت من المتصفح.",installedLabel:"مثبّت بالفعل",installedInstructions:"التطبيق مثبت. افتحه من الشاشة الرئيسية للاستفادة من العمل دون اتصال."},
    en: {title:"Android installation and offline mode",description:"Check the service worker and essential resources actually stored in the cache.",checking:"Checking the service worker and local cache…",online:"Online",offline:"Offline",install:"Install app",installPrompt:"Install on this device",check:"Check offline cache",missingTitle:"Missing resources",instructions:"If Android does not offer automatic installation, open Chrome’s ⋮ menu and choose “Install app” or “Add to Home screen”.",unsupported:"Unavailable: this browser does not support the required service worker or PWA cache.",notRegistered:"Service worker is not registered. Open the site over HTTPS while online, then reload.",noCache:"The local cache has not been created yet. Keep the page open online, wait a moment, then check again.",incomplete:"Cache incomplete: {present}/{total} essential resources present (cache {cacheName}). Missing items are listed below.",reportWarning:"The service-worker report is missing, invalid, or indicates a partial update.",uncertified:"Cache not certified: the service-worker report is missing, stale, or inconsistent (cache {cacheName}). Essential resources respond, but cache completeness is not confirmed.",verified:"Cache verified: {total}/{total} essential resources present (cache {cacheName}). To confirm real offline behavior, turn on airplane mode, then close and reopen the app.",checkError:"Unable to check the local cache: {error}.",installAccepted:"The browser accepted the installation request.",installDeclined:"Installation was not confirmed. You can start it from Chrome’s menu.",noPrompt:"No automatic installation prompt is available. In Chrome on Android, open ⋮ and choose “Install app” or “Add to Home screen”. Availability depends on browser support and install criteria.",installError:"Could not start the installation prompt: {error}.",installed:"The browser reported that the app was installed.",installedLabel:"Installed",installedInstructions:"The app is installed. Launch it from your home screen to use its offline mode."}
  };
  function getLanguage(){const lang=(document.documentElement?.lang||"fr").toLowerCase();return MESSAGES[lang]?lang:"fr";}
  function translate(key,values={}){const template=MESSAGES[getLanguage()][key]||MESSAGES.fr[key]||key;return template.replace(/\{(\w+)\}/g,(_,name)=>String(values[name]??""));}
  let statusState={key:"checking",values:{}};
  function setStatus(key,values={}){statusState={key,values};const el=$("#pwaReadinessStatus");if(el)el.textContent=translate(key,values);}
  function setRawStatus(text){statusState={raw:text};const el=$("#pwaReadinessStatus");if(el)el.textContent=text;}
  function refreshCardLabels(){
    if(!$("#pwaReadinessCard"))return;
    const installed=detectAppInstalled();const labels={pwaReadinessTitle:"title",pwaReadinessDescription:"description",pwaInstallButton:installed?"installedLabel":installPrompt?"installPrompt":"install",pwaCheckButton:"check",pwaMissingSummary:"missingTitle",pwaInstallInstructions:installed?"installedInstructions":"instructions"};
    for(const[id,key]of Object.entries(labels)){const el=document.getElementById(id);if(el)el.textContent=translate(key);}const installButton=$("#pwaInstallButton");if(installButton)installButton.disabled=installed;
    const badge=$("#pwaNetworkState");if(badge)badge.textContent=translate(navigator.onLine?"online":"offline");
    const status=$("#pwaReadinessStatus");if(status)status.textContent=statusState.raw??translate(statusState.key,statusState.values);
  }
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

  function diagnoseCache({missingRequired=[],report,cacheName,requiredTotal=missingRequired.length}={}){
    const reportedFailures=Array.isArray(report?.failed)?report.failed.filter(path=>typeof path==="string"):[];
    const missing=[...new Set([...missingRequired,...reportedFailures])];
    const reportComplete=isCacheReportComplete(report,cacheName,requiredTotal),verified=missing.length===0&&reportComplete;
    let message;
    if(missing.length){message=translate("incomplete",{present:Math.max(0,requiredTotal-missingRequired.length),total:requiredTotal,cacheName});if(!reportComplete)message+=" "+translate("reportWarning");}
    else if(!reportComplete)message=translate("uncertified",{cacheName});
    else message=translate("verified",{total:requiredTotal,cacheName});
    return{missing,reportComplete,verified,message};
  }

  window.Z28PwaDiagnostics = { compareCacheVersions, selectLatestCacheName, isCacheReportComplete, diagnoseCache, isAppInstalled, getLanguage, translate, messages: MESSAGES };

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
      <div class="detail-head"><div><h3 id="pwaReadinessTitle"></h3><p class="muted" id="pwaReadinessDescription"></p></div><span class="tag" id="pwaNetworkState"></span></div>
      <div class="toolbar"><button type="button" class="primary" id="pwaInstallButton"></button><button type="button" class="secondary" id="pwaCheckButton"></button></div>
      <p id="pwaReadinessStatus" class="small muted" role="status" aria-live="polite"></p>
      <details id="pwaMissingDetails" hidden><summary id="pwaMissingSummary"></summary><ul id="pwaMissingList"></ul></details>
      <p class="small muted" id="pwaInstallInstructions"></p>
    `;
    app.append(card);
    $("#pwaInstallButton").addEventListener("click",install);
    $("#pwaCheckButton").addEventListener("click",checkOffline);
    const languageSelect=$("#languageSelect");
    if(languageSelect)languageSelect.addEventListener("change",()=>{refreshCardLabels();checkOffline();});
    refreshCardLabels();renderNetwork();checkOffline();
  }

  function renderNetwork(){const badge=$("#pwaNetworkState");if(badge)badge.textContent=translate(navigator.onLine?"online":"offline");}

  async function checkOffline() {
    const status = $("#pwaReadinessStatus");
    if (!status) return;
    renderNetwork();
    if (!("serviceWorker" in navigator) || !("caches" in window)) {
      setStatus("unsupported");
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration(new URL("./", document.baseURI).href);
      if (!registration) {
        setStatus("notRegistered");
        return;
      }
      const cacheNames = (await caches.keys()).filter(name => /^zodiaque-28-lettres-\d+(?:\.\d+)*$/.test(name));
      const cacheName = selectLatestCacheName(cacheNames);
      if (!cacheName) {
        setStatus("noCache");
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
      if (!diagnostic.reportComplete) detailEntries.push(translate("reportWarning"));
      const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      if (list) list.innerHTML = detailEntries.map(path => `<li><code>${escapeHtml(path)}</code></li>`).join("");
      if (details) details.hidden = diagnostic.verified;
      setRawStatus(diagnostic.message);
    } catch (error) {
      setStatus("checkError",{error:error?.message||"unknown error"});
    }
  }

  async function install(){
    if(detectAppInstalled()){setStatus("installed");return;}
    if(installPrompt){
      try{await installPrompt.prompt();const choice=await installPrompt.userChoice;setStatus(choice?.outcome==="accepted"?"installAccepted":"installDeclined");}
      catch(error){setStatus("installError",{error:error?.message||"unknown error"});}
      finally{installPrompt=null;refreshCardLabels();}
      return;
    }
    setStatus("noPrompt");
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    refreshCardLabels();
  });
  window.addEventListener("appinstalled", () => {
    installedEventReceived = true;
    installPrompt = null;
    setStatus("installed");
    refreshCardLabels();
  });
  window.addEventListener("online", renderNetwork);
  window.addEventListener("offline", renderNetwork);

  function mount() { addCard(); }
  document.addEventListener("DOMContentLoaded", mount, { once: true });
  if (document.readyState !== "loading") mount();
  if ("MutationObserver" in window) new MutationObserver(mount).observe(document.documentElement, {childList: true, subtree: true});
})();
