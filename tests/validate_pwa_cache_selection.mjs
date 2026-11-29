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

const current = cache("1.5.33");
const validReport = { version: current, total: 42, cached: 42, failed: [] };
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(validReport, current), true);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(null, current), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, version: cache("1.5.32") }, current), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, cached: 41 }, current), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, failed: ["./styles.css"] }, current), false);

const completeDiagnostic = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: validReport, cacheName: current, requiredTotal: 40 });
assert.equal(completeDiagnostic.verified, true);
assert.match(completeDiagnostic.message, /Cache vérifié/);
const partialReport = { version: current, total: 42, cached: 40, failed: ["./styles.css", "./icons/icon-512.png"] };
const partialDiagnostic = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: ["./styles.css"], report: partialReport, cacheName: current, requiredTotal: 40 });
assert.equal(partialDiagnostic.verified, false);
assert.equal(partialDiagnostic.missing.length, 2);
assert.ok(partialDiagnostic.missing.includes("./icons/icon-512.png"));
assert.match(partialDiagnostic.message, /Cache incomplet/);
const absentReport = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: null, cacheName: current, requiredTotal: 40 });
assert.equal(absentReport.verified, false);
assert.match(absentReport.message, /Cache non certifié/);
const staleReport = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: { ...validReport, version: cache("1.5.32") }, cacheName: current, requiredTotal: 40 });
assert.equal(staleReport.verified, false);
assert.match(staleReport.message, /périmé|incohérent/);
console.log("OK — sélection numérique des caches et diagnostic strict (rapport absent, périmé, partiel ou complet).");
