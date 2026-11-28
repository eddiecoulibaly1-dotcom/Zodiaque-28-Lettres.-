import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = fs.readFileSync("sw.js", "utf8");
const scope = "https://example.test/z28/";
const handlers = {};
const stores = new Map();
const failures = new Set(["./styles.css"]);
const normalize = request => {
  const value = typeof request === "string" ? request : request instanceof URL ? request.href : request.url;
  return new URL(value, scope).href;
};

class TestCache {
  constructor(name) { this.name = name; this.entries = new Map(); }
  async add(path) {
    if (failures.has(path)) throw new Error("simulated network failure");
    this.entries.set(normalize(path), new Response(`cached:${path}`));
  }
  async put(request, response) { this.entries.set(normalize(request), response); }
  async match(request) { return this.entries.get(normalize(request)) || null; }
}
const current = "zodiaque-28-lettres-1.5.19";
stores.set("zodiaque-28-lettres-1.5.18", new TestCache("old"));
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new TestCache(name));
    return stores.get(name);
  },
  async match(request) {
    for (const cache of stores.values()) {
      const response = await cache.match(request);
      if (response) return response;
    }
    return null;
  },
  async keys() { return [...stores.keys()]; },
  async delete(name) { return stores.delete(name); }
};
const self = {
  location: { origin: "https://example.test" },
  registration: { scope },
  clients: { claim: async () => {} },
  skipWaiting: async () => {},
  addEventListener(type, listener) { handlers[type] = listener; }
};
const sandbox = {
  self, caches, URL, Response, Promise, console,
  fetch: async () => { throw new Error("network disabled in smoke test"); }
};
vm.runInNewContext(source, sandbox, { filename: "sw.js" });

let installPromise;
handlers.install({ waitUntil(promise) { installPromise = promise; } });
await installPromise;
assert.ok(stores.has(current), "Le cache versionné doit être créé à l'installation.");
const reportResponse = await stores.get(current).match(new URL("./__z28_cache_report__.json", scope).href);
assert.ok(reportResponse, "Le rapport de cache doit être enregistré.");
const report = await reportResponse.json();
assert.ok(report.failed.includes("./styles.css"), "Le rapport doit détailler l'échec simulé.");
assert.equal(report.cached, report.total - 1, "Le cache doit compter les ressources présentes.");

let activationPromise;
handlers.activate({ waitUntil(promise) { activationPromise = promise; } });
await activationPromise;
assert.ok(!stores.has("zodiaque-28-lettres-1.5.18"), "L'ancien cache versionné doit être supprimé.");

async function requestResponse(request) {
  let responsePromise;
  handlers.fetch({ request, respondWith(promise) { responsePromise = promise; } });
  assert.ok(responsePromise, "Les requêtes GET doivent être interceptées.");
  return responsePromise;
}
const cachedScript = await requestResponse({ method: "GET", mode: "cors", url: new URL("./app.js", scope).href });
assert.match(await cachedScript.text(), /cached:\.\/app\.js/, "Une ressource cachée doit être servie cache-first.");

const offlineNavigation = await requestResponse({ method: "GET", mode: "navigate", url: new URL("./route-inconnue", scope).href });
assert.equal(offlineNavigation.status, 200, "Une navigation hors ligne doit restituer le shell.");
assert.match(await offlineNavigation.text(), /cached:\.\/index\.html/);

const unavailable = await requestResponse({ method: "GET", mode: "cors", url: new URL("./not-cached.js", scope).href });
assert.equal(unavailable.status, 503, "Une ressource absente hors ligne doit recevoir un 503 explicite.");
assert.match(await unavailable.text(), /Hors connexion/);

let postIntercepted = false;
handlers.fetch({ request: { method: "POST", mode: "cors", url: new URL("./", scope).href }, respondWith() { postIntercepted = true; } });
assert.equal(postIntercepted, false, "Le service worker ne doit pas intercepter les requêtes non-GET.");
console.log("OK — service worker testé en runtime : cache versionné, rapport de cache, nettoyage, cache-first, fallback navigation et réponse 503 hors ligne.");
