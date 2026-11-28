import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = fs.readFileSync("pwa.js", "utf8");
const window = { addEventListener() {} };
const document = { baseURI: "https://example.test/app/", readyState: "loading", querySelector() { return null; }, addEventListener() {} };
class MutationObserver { observe() {} }
vm.runInNewContext(source, { window, document, navigator: { onLine: true }, MutationObserver, URL });
const { compareCacheVersions, selectLatestCacheName } = window.Z28PwaDiagnostics;
const cache = version => `zodiaque-28-lettres-${version}`;
assert.ok(compareCacheVersions(cache("1.5.9"), cache("1.5.21")) < 0, "1.5.21 must sort newer than 1.5.9 numerically");
assert.ok(compareCacheVersions(cache("1.5.23"), cache("1.5.21")) > 0);
assert.ok(compareCacheVersions(cache("1.10.0"), cache("1.9.99")) > 0, "minor versions must compare numerically");
assert.equal(selectLatestCacheName([cache("1.5.9"), cache("1.5.21"), cache("1.5.23"), cache("1.10.0"), cache("2.0.0")]), cache("2.0.0"));
assert.equal(selectLatestCacheName([cache("1.5.9"), cache("1.5.23"), cache("1.5.21")]), cache("1.5.23"));
assert.equal(selectLatestCacheName(["invalid-cache", "zodiaque-28-lettres-dev", cache("1.5.23")]), cache("1.5.23"));
assert.equal(selectLatestCacheName([]), null);
console.log("OK — sélection des caches PWA par version numérique, pas par ordre lexical.");
