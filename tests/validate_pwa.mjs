import fs from "node:fs";
const index=fs.readFileSync("index.html","utf8"),app=fs.readFileSync("app.js","utf8"),pwa=fs.readFileSync("pwa.js","utf8"),manifest=JSON.parse(fs.readFileSync("manifest.webmanifest","utf8")),sw=fs.readFileSync("sw.js","utf8"),pkg=JSON.parse(fs.readFileSync("package.json","utf8")),version=fs.readFileSync("VERSION","utf8").trim(),finalManifest=JSON.parse(fs.readFileSync("FINAL_MANIFEST.json","utf8")),readme=fs.readFileSync("README.md","utf8");
if(!app.includes('navigator.serviceWorker.register("./sw.js")'))throw new Error("app.js doit enregistrer le service worker local.");
if(index.includes("navigator.serviceWorker.register"))throw new Error("index.html ne doit pas enregistrer une seconde fois le service worker.");
if(!index.includes('href="manifest.webmanifest"'))throw new Error("index.html doit déclarer le manifeste PWA.");
if(!index.includes('<link rel="apple-touch-icon" href="./icons/icon-192.png">'))throw new Error("L’icône Apple Home Screen doit être déclarée.");
if(!sw.includes('"./icons/icon-192.png"'))throw new Error("L’icône Apple touch doit rester précachée hors connexion.");
if(manifest.start_url!=="./"||manifest.scope!=="./"||manifest.id!=="./")throw new Error("L'identité et le périmètre PWA doivent être stables.");
if(manifest.lang!=="fr"||manifest.dir!=="ltr")throw new Error("Les métadonnées linguistiques PWA doivent être explicites.");
for(const [field,label] of [["name","name"],["short_name","short_name"],["description","description"]])if(typeof manifest[field]!=="string"||!manifest[field].trim())throw new Error(`Le manifeste doit définir ${label} non vide.`);
if(manifest.display!=="standalone")throw new Error("Le manifeste doit demander le mode standalone pour l'application installée.");
const color=/^#[0-9a-fA-F]{6}$/;
if(!color.test(manifest.theme_color)||!color.test(manifest.background_color))throw new Error("theme_color et background_color doivent être des couleurs hexadécimales explicites.");
const themeMeta=index.match(/<meta name="theme-color" content="([^"]+)">/);
if(!themeMeta||themeMeta[1]!==manifest.theme_color)throw new Error("La couleur theme-color HTML doit correspondre au manifeste.");
if(!manifest.start_url.startsWith("./")||!manifest.scope.startsWith("./")||!manifest.id.startsWith("./"))throw new Error("Les URL PWA doivent rester relatives au déploiement.");
if(!Array.isArray(manifest.icons)||new Set(manifest.icons.map(icon=>icon.src)).size!==manifest.icons.length)throw new Error("Les icônes du manifeste doivent être présentes et sans doublons.");
for(const icon of manifest.icons)if(typeof icon.src!=="string"||icon.src.startsWith("/")||/^[a-z][a-z0-9+.-]*:/i.test(icon.src)||!fs.existsSync(icon.src.replace(/^\.\//,"")))throw new Error("Icône manifest absente ou chemin non relatif : "+icon.src);
const png192=manifest.icons?.find(i=>i.src==="icons/icon-192.png"),png512=manifest.icons?.find(i=>i.src==="icons/icon-512.png");
if(!png192||png192.sizes!=="192x192"||png192.type!=="image/png"||png192.purpose!=="any"||!png512||png512.sizes!=="512x512"||png512.type!=="image/png"||!png512.purpose.split(" ").includes("maskable")||!png512.purpose.split(" ").includes("any"))throw new Error("Les icônes PNG Android 192 et 512 any/maskable doivent être déclarées.");
for(const [path,size] of [["icons/icon-192.png",192],["icons/icon-512.png",512]]){const b=fs.readFileSync(path);if(!b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||b.readUInt32BE(16)!==size||b.readUInt32BE(20)!==size)throw new Error(`Icône PNG invalide ou taille incorrecte: ${path}`);}
if(!manifest.icons?.some(i=>i.src==="icons/icon-192.svg"&&i.sizes==="192x192")||!manifest.icons?.some(i=>i.src==="icons/icon-512.svg"&&i.sizes==="512x512"))throw new Error("Les SVG de repli doivent rester déclarés.");
if(pkg.version!==version||finalManifest.version!==pkg.version)throw new Error("Les versions package, VERSION et FINAL_MANIFEST doivent être synchronisées.");
if(!index.includes(`Application ${pkg.version}`)||!readme.includes(`Version ${pkg.version}`))throw new Error("Version du pied de page/README désynchronisée.");
if(!sw.includes(`zodiaque-28-lettres-${pkg.version}`))throw new Error("Le cache SW doit correspondre à la version du package.");
if(!index.includes('src="./pwa.js"')||!sw.includes('"./pwa.js"'))throw new Error("Le diagnostic PWA doit être intégré et précaché.");
if(!sw.includes('"./vendor/astronomy/astronomy.browser.min.js"')||!sw.includes('"./referentiel/reference-manifest.json"'))throw new Error("Le runtime astronomique et le manifest référentiel doivent être précachés.");
if(!sw.includes('event.request.mode === "navigate"')||!sw.includes('new URL("./index.html", self.registration.scope)'))throw new Error("Le fallback de navigation hors connexion est absent.");
if(!sw.includes("await cache.add(path)")||!sw.includes("Ressource non mise en cache")||!sw.includes("__z28_cache_report__.json"))throw new Error("Le cache doit enregistrer un rapport de ressources.");
if(!sw.includes("new Request(reportUrl)")||!sw.includes("currentCache.match(new Request(reportUrl))"))throw new Error("Le rapport Cache API doit être manipulé avec Request.");
if(!sw.includes("if (failed.length)")||!sw.includes("Mise à jour partielle")||!sw.includes("await self.skipWaiting()"))throw new Error("Le cache partiel doit rester en attente.");
if(!sw.includes("report.version === CACHE")||!sw.includes("report.total === ASSETS.length")||!sw.includes("report.cached === ASSETS.length")||!sw.includes("Array.isArray(report.failed)")||!sw.includes("report.failed.length === 0")||!sw.includes("caches.delete(key)"))throw new Error("Le cache précédent ne peut être supprimé qu'après validation stricte du rapport d'activation.");
if(!pwa.includes('new URL("./", document.baseURI).href')||!pwa.includes('"./pwa.js"'))throw new Error("Le diagnostic PWA doit utiliser les URL du site et vérifier son script.");
if(!pwa.includes("Ressources manquantes")||!pwa.includes("Cache incomplet")||!pwa.includes("Cache non certifié"))throw new Error("Le diagnostic doit signaler les ressources manquantes, les caches incomplets et les rapports non certifiés.");
if(!pwa.includes("isCacheReportComplete")||!pwa.includes("Cache non certifié")||!pwa.includes("diagnoseCache"))throw new Error("Le diagnostic hors connexion doit refuser un rapport absent, périmé ou incohérent.");
const parse=(source,marker)=>{const start=source.indexOf(marker);if(start<0)throw new Error("Liste de cache absente: "+marker);const tail=source.slice(start),body=tail.slice(tail.indexOf("[")+1,tail.indexOf("]"));return [...body.matchAll(/"([^"]+)"/g)].map(m=>m[1]);};
const cached=parse(sw,"const ASSETS"),checked=parse(pwa,"const REQUIRED");
if(new Set(cached).size!==cached.length||new Set(checked).size!==checked.length)throw new Error("Les listes de ressources PWA ne doivent pas contenir de doublons.");
if(cached.length!==checked.length||cached.some(path=>!checked.includes(path))||checked.some(path=>!cached.includes(path)))throw new Error("Le service worker et le diagnostic doivent couvrir exactement la même liste de ressources.");
for(const path of ["./icons/icon-192.png","./icons/icon-512.png"])if(!cached.includes(path)||!checked.includes(path))throw new Error("PNG absent du cache/diagnostic: "+path);
const missing=cached.filter(path=>path!=="./"&&path!=="./vendor/astronomy/astronomy.browser.min.js").filter(path=>!fs.existsSync(path.replace(/^\.\//,"")));
if(missing.length)throw new Error("Fichiers cache manquants: "+missing.join(", "));
if(!fs.existsSync("vendor/astronomy/astronomy.browser.min.js"))throw new Error("Le runtime astronomique doit être préparé avant validation.");

// Static HTML resource references must be covered by the offline precache.
const siteOrigin = "https://z28.test";
const siteBase = new URL("/deployment-base/", siteOrigin);
const precacheSet = new Set(cached);
function localResourcePath(reference, baseFile = "") {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(reference)) return null;
  const base = baseFile ? new URL(baseFile, siteBase) : siteBase;
  const resolved = new URL(reference, base);
  if (resolved.origin !== siteOrigin) return null;
  if (!resolved.pathname.startsWith(siteBase.pathname)) throw new Error("PWA resource path escapes the deployment base: " + reference);
  const pathname = resolved.pathname.slice(siteBase.pathname.length);
  return pathname ? "./" + pathname + resolved.search : "./";
}
const resourceTags = [...index.matchAll(/<(script|link)\b([^>]*)>/gi)];
const getAttr = (attrs, name) => {
  const match = [...attrs.matchAll(/([a-zA-Z][a-zA-Z0-9-]*)\s*=\s*("([^"]*)"|'([^']*)')/gi)]
    .find(item => item[1].toLowerCase() === name.toLowerCase());
  return match ? (match[3] ?? match[4]) : null;
};
const htmlResources = new Set();
const scriptPaths = [];
const cssPaths = [];
for (const [, tagName, attrs] of resourceTags) {
  const attribute = tagName.toLowerCase() === "script" ? "src" : "href";
  const value = getAttr(attrs, attribute);
  if (!value) continue;
  const local = localResourcePath(value);
  if (!local) continue;
  htmlResources.add(local);
  if (tagName.toLowerCase() === "script" && /\.m?js(?:\?|$)/i.test(local)) scriptPaths.push(local);
  if (tagName.toLowerCase() === "link" && /\bstylesheet\b/i.test(getAttr(attrs, "rel") || "") && /\.css(?:\?|$)/i.test(local)) cssPaths.push(local);
}
for (const path of htmlResources) if (!precacheSet.has(path)) throw new Error("HTML resource is not precached for offline use: " + path);
const scannedScripts = new Set();
function scanScript(path) {
  if (scannedScripts.has(path)) return;
  scannedScripts.add(path);
  const sourcePath = path.replace(/^\.\//, "").split(/[?#]/, 1)[0];
  if (!fs.existsSync(sourcePath)) throw new Error("Local script reference missing: " + path);
  const source = fs.readFileSync(sourcePath, "utf8");
  const references = [
    ...[...source.matchAll(/\bimport\s+(?:[^'"]*?\s+from\s*)?["']([^"']+)["']/g)].map(match => match[1]),
    ...[...source.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)].map(match => match[1])
  ];
  for (const reference of references) {
    const local = localResourcePath(reference, path);
    if (!local) continue;
    if (!precacheSet.has(local)) throw new Error("JavaScript module import is not precached: " + path + " -> " + local);
    scanScript(local);
  }
}
for (const path of scriptPaths) scanScript(path);
const scannedStyles = new Set();
function scanStyles(path) {
  if (scannedStyles.has(path)) return;
  scannedStyles.add(path);
  const sourcePath = path.replace(/^\.\//, "").split(/[?#]/, 1)[0];
  if (!fs.existsSync(sourcePath)) throw new Error("Local stylesheet reference missing: " + path);
  const source = fs.readFileSync(sourcePath, "utf8");
  const references = [
    ...[...source.matchAll(/@import\s+(?:url\()?["']?([^)"'\s;]+)["']?\)?\s*;?/gi)].map(match => match[1]),
    ...[...source.matchAll(/url\(\s*["']?([^)"'\s]+)["']?\s*\)/gi)].map(match => match[1])
  ];
  for (const reference of references) {
    const local = localResourcePath(reference, path);
    if (!local) continue;
    if (!precacheSet.has(local)) throw new Error("CSS resource is not precached: " + path + " -> " + local);
    if (/\.css(?:\?|$)/i.test(local)) scanStyles(local);
  }
}
for (const path of cssPaths) scanStyles(path);
console.log(`OK — PWA ${pkg.version}, manifest et graphe de dépendances statiques précachés, icônes PNG, Cache API conforme et cache précédent préservé lors d'une mise à jour partielle.`);
