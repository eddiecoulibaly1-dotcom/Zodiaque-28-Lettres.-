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

const current = cache("1.5.34");
const validReport = { version: current, total: 41, cached: 41, failed: [] };
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(validReport, current, 41), true);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(validReport, current, 40), false, "Report total must match the inspected asset inventory");
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(validReport, current), false, "An expected inventory size is required");
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete(null, current, 41), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, version: cache("1.5.33") }, current, 41), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, cached: 40 }, current, 41), false);
assert.equal(window.Z28PwaDiagnostics.isCacheReportComplete({ ...validReport, failed: ["./styles.css"] }, current, 41), false);

const completeDiagnostic = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: validReport, cacheName: current, requiredTotal: 41 });
assert.equal(completeDiagnostic.verified, true);
assert.match(completeDiagnostic.message, /Cache vérifié/);
const partialReport = { version: current, total: 41, cached: 39, failed: ["./styles.css", "./icons/icon-512.png"] };
const partialDiagnostic = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: ["./styles.css", "./icons/icon-512.png"], report: partialReport, cacheName: current, requiredTotal: 41 });
assert.equal(partialDiagnostic.verified, false);
assert.equal(partialDiagnostic.missing.length, 2);
assert.ok(partialDiagnostic.missing.includes("./icons/icon-512.png"));
assert.match(partialDiagnostic.message, /Cache incomplet/);
const absentReport = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: null, cacheName: current, requiredTotal: 41 });
assert.equal(absentReport.verified, false);
assert.match(absentReport.message, /Cache non certifié/);
const staleReport = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: { ...validReport, version: cache("1.5.33") }, cacheName: current, requiredTotal: 41 });
assert.equal(staleReport.verified, false);
assert.match(staleReport.message, /périmé|incohérent/);
const mismatchedTotal = window.Z28PwaDiagnostics.diagnoseCache({ missingRequired: [], report: { ...validReport, total: 40, cached: 40 }, cacheName: current, requiredTotal: 41 });
assert.equal(mismatchedTotal.verified, false);
assert.match(mismatchedTotal.message, /Cache non certifié/);
console.log("OK — sélection numérique des caches et diagnostic strict (rapport absent, périmé, partiel, complet et total incohérent).");
