import fs from "node:fs";
const ui = fs.readFileSync("pwa.js", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const index = fs.readFileSync("index.html", "utf8");
for (const token of ["beforeinstallprompt", "appinstalled", "checkOffline", "serviceWorker.getRegistration", "mode hors connexion"]) {
  if (!ui.includes(token)) throw new Error(`Le diagnostic PWA ne couvre pas : ${token}`);
}
if (!index.includes('src="./pwa.js"')) throw new Error("pwa.js n'est pas intégré à index.html.");
if (!sw.includes("./pwa.js")) throw new Error("pwa.js n'est pas pré-caché.");
if (!sw.includes('event.request.mode === "navigate"')) throw new Error("Le repli de navigation hors connexion est absent.");
const app=fs.readFileSync("app.js","utf8"),i18n=fs.readFileSync("i18n.js","utf8");
for(const token of ["function setMobileMenuExpanded(expanded,restoreFocus=false)","menu.setAttribute(\"aria-expanded\",String(state))","menu.setAttribute(\"aria-label\",menuLabel(state))","event.key===\"Escape\"","document.addEventListener(\"pointerdown\"","setMobileMenuExpanded(false);"])if(!app.includes(token))throw new Error("Navigation mobile/accessibilité non synchronisée : "+token);
for(const label of ["Ouvrir le menu","Fermer le menu","فتح القائمة","إغلاق القائمة","Open menu","Close menu"])if(!app.includes(label))throw new Error("Libellé accessible menu absent : "+label);
if(!i18n.includes('lang==="ar"?"rtl":"ltr"'))throw new Error("Le support RTL doit rester validé.");
for (const locale of ["fr", "ar", "en"]) {
  if (!ui.includes(locale + ": {") || !ui.includes("instructions:")) throw new Error("Le diagnostic PWA doit avoir des traductions FR/AR/EN complètes.");
}
if (!ui.includes('languageSelect.addEventListener("change"') || !ui.includes("refreshCardLabels")) throw new Error("Le panneau PWA doit actualiser ses libellés lors du changement de langue.");
for (const id of ["pwaReadinessTitle", "pwaReadinessDescription", "pwaInstallButton", "pwaCheckButton", "pwaMissingSummary", "pwaInstallInstructions"]) if (!ui.includes(id)) throw new Error("Panneau PWA localisable : élément absent " + id);
for (const token of ["matchMedia?.(\"(display-mode: standalone)\")", "navigator.standalone===true", "installedLabel", "installedInstructions", "installButton.disabled=installed", "installedEventReceived = true"]) if (!ui.includes(token)) throw new Error("État installé PWA absent : "+token);
console.log("OK — diagnostic PWA FR/AR/EN, détection installed/standalone et menu mobile accessible validés.");
