import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = fs.readFileSync("sw.js", "utf8");
const scope = "https://example.test/z28/";
const current = "zodiaque-28-lettres-1.5.20";
const normalize = request => {
  const value = typeof request === "string" ? request : request instanceof URL ? request.href : request.url;
  return new URL(value, scope).href;
};
class TestCache {
  constructor(name, failures) { this.name = name; this.entries = new Map(); this.failures = failures; }
  async add(path) {
    if (this.failures.has(path)) throw new Error("simulated network failure");
    this.entries.set(normalize(path), new Response(`cached:${path}`));
  }
  async put(request, response) { this.entries.set(normalize(request), response); }
  async match(request) { return this.entries.get(normalize(request)) || null; }
}
async function boot(failurePaths) {
  const handlers = {}, stores = new Map(), failures = new Set(failurePaths);
  const oldCache = new TestCache("old", new Set());
  oldCache.entries.set(new URL("./index.html", scope).href, new Response("old cached shell"));
  stores.set("zodiaque-28-lettres-1.5.19", oldCache);
  let skipWaitingCalls = 0, claimCalls = 0;
  const caches = {
    async open(name) { if (!stores.has(name)) stores.set(name, new TestCache(name, failures)); return stores.get(name); },
    async match(request) { for (const cache of stores.values()) { const found = await cache.match(request); if (found) return found; } return null; },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); }
  };
  const self = {
    location: { origin: "https://example.test" }, registration: { scope },
    clients: { claim: async () => { claimCalls++; } },
    skipWaiting: async () => { skipWaitingCalls++; },
    addEventListener(type, listener) { handlers[type] = listener; }
  };
  vm.runInNewContext(source, { self, caches, URL, Response, Promise, console, fetch: async () => { throw new Error("network disabled in test"); } }, { filename: "sw.js" });
  let installPromise;
  handlers.install({ waitUntil(promise) { installPromise = promise; } });
  await installPromise;
  const currentCache = stores.get(current);
  const reportResponse = await currentCache.match(new URL("./__z28_cache_report__.json", scope).href);
  assert.ok(reportResponse, "Le rapport d'installation doit exister.");
  const report = await reportResponse.json();
  let activationPromise;
  handlers.activate({ waitUntil(promise) { activationPromise = promise; } });
  await activationPromise;
  return { handlers, stores, currentCache, report, skipWaitingCalls, claimCalls };
}
async function fetchResponse(handlers, request) {
  let responsePromise;
  handlers.fetch({ request, respondWith(promise) { responsePromise = promise; } });
  assert.ok(responsePromise, "Les requêtes GET doivent être interceptées.");
  return responsePromise;
}

const partial = await boot(["./styles.css"]);
assert.ok(partial.report.failed.includes("./styles.css"), "Le rapport doit signaler l'échec simulé.");
assert.equal(partial.report.cached, partial.report.total - 1);
assert.equal(partial.skipWaitingCalls, 0, "Un cache partiel ne doit pas déclencher skipWaiting.");
assert.ok(partial.stores.has("zodiaque-28-lettres-1.5.19"), "Le cache précédent doit rester disponible après activation partielle.");
const cachedScript = await fetchResponse(partial.handlers, { method: "GET", mode: "cors", url: new URL("./app.js", scope).href });
assert.match(await cachedScript.text(), /cached:\.\/app\.js/, "Une ressource cachée doit être servie cache-first.");
const offlineNavigation = await fetchResponse(partial.handlers, { method: "GET", mode: "navigate", url: new URL("./route-inconnue", scope).href });
assert.equal(offlineNavigation.status, 200, "Une navigation hors ligne doit restituer le shell.");
assert.match(await offlineNavigation.text(), /old cached shell/);
const missingAsset = await fetchResponse(partial.handlers, { method: "GET", mode: "cors", url: new URL("./styles.css", scope).href });
assert.equal(missingAsset.status, 503, "Une ressource manquante hors ligne doit renvoyer 503.");
assert.match(await missingAsset.text(), /Hors connexion/);
let postIntercepted = false;
partial.handlers.fetch({ request: { method: "POST", mode: "cors", url: new URL("./", scope).href }, respondWith() { postIntercepted = true; } });
assert.equal(postIntercepted, false, "Les requêtes non-GET ne doivent pas être interceptées.");

const complete = await boot([]);
assert.equal(complete.report.failed.length, 0, "Le cache complet ne doit signaler aucun échec.");
assert.equal(complete.skipWaitingCalls, 1, "Un cache complet doit activer immédiatement la nouvelle version.");
assert.ok(!complete.stores.has("zodiaque-28-lettres-1.5.19"), "Un cache complet doit pouvoir supprimer l'ancien cache après activation.");
console.log("OK — runtime service worker : cache complet/partiel, attente sûre, conservation/rotation, cache-first, navigation hors ligne et 503.");
