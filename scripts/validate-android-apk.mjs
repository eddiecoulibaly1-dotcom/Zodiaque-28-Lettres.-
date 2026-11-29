import fs from "node:fs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const apkPath = process.argv[2] ?? "android/app/build/outputs/apk/debug/app-debug.apk";
assert.ok(fs.existsSync(apkPath), `APK not found: ${apkPath}`);
assert.ok(fs.statSync(apkPath).size > 0, "APK must not be empty");

function unzip(args, { encoding = null } = {}) {
  const result = spawnSync("unzip", args, { encoding, maxBuffer: 16 * 1024 * 1024 });
  assert.equal(result.status, 0, `unzip ${args.join(" ")} failed: ${result.stderr?.toString?.() ?? result.stderr ?? ""}`);
  return result.stdout;
}

// Validate the archive before inspecting it; corrupt/truncated APKs must not be uploaded.
unzip(["-tq", apkPath], { encoding: "utf8" });
const entries = unzip(["-Z1", apkPath], { encoding: "utf8" })
  .split(/\r?\n/).filter(Boolean);
assert.equal(new Set(entries).size, entries.length, "APK must not contain duplicate ZIP entry names");
const entrySet = new Set(entries);
const requiredNative = ["AndroidManifest.xml", "classes.dex", "assets/capacitor.config.json"];
for (const entry of requiredNative) assert.ok(entrySet.has(entry), `APK missing native entry: ${entry}`);

function readEntry(entry) {
  assert.ok(entrySet.has(entry), `APK missing entry: ${entry}`);
  const data = unzip(["-p", apkPath, entry]);
  assert.ok(data.length > 0, `APK entry is empty: ${entry}`);
  return data;
}
function readText(entry) { return readEntry(entry).toString("utf8"); }
function readJson(entry) {
  try { return JSON.parse(readText(entry)); }
  catch (error) { throw new Error(`APK entry is not valid JSON: ${entry}`, { cause: error }); }
}

const config = readJson("assets/capacitor.config.json");
assert.equal(config.appId, "com.zodiaque28.lettres", "APK package configuration must match the application ID");
assert.equal(config.appName, "Zodiaque & 28 Lettres");
assert.equal(config.server?.androidScheme, "https");

const base = "assets/public/";
const html = readText(`${base}index.html`);
const serviceWorker = readText(`${base}sw.js`);
const manifest = readJson(`${base}manifest.webmanifest`);
const referenceManifest = readJson(`${base}referentiel/reference-manifest.json`);
assert.equal(manifest.display, "standalone", "Bundled PWA manifest must request standalone display");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, "PWA manifest must contain icons");
assert.ok(referenceManifest && typeof referenceManifest === "object", "Reference manifest must be an object");
assert.match(html, /vendor\/astronomy\/astronomy\.browser\.min\.js/, "App shell must reference bundled local astronomy runtime");

const cacheMatch = serviceWorker.match(/const\s+ASSETS\s*=\s*\[([\s\S]*?)\]\s*;/);
assert.ok(cacheMatch, "Bundled service worker must expose its static precache inventory");
const precachePaths = [...cacheMatch[1].matchAll(/"([^"\n]+)"/g)].map(match => match[1]);
assert.ok(precachePaths.length > 0, "Service worker precache inventory must not be empty");
assert.equal(new Set(precachePaths).size, precachePaths.length, "Service worker precache inventory must not contain duplicates");

for (const path of precachePaths) {
  const normalized = path.replace(/^\.\//, "");
  const entry = `${base}${normalized || "index.html"}`;
  assert.ok(entrySet.has(entry), `APK does not contain service-worker precache resource: ${path}`);
  readEntry(entry);
}

const pngDimensions = (entry, expectedSize) => {
  const png = readEntry(entry);
  assert.ok(png.length >= 24, `${entry} must contain a PNG header and IHDR`);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${entry} must be PNG`);
  assert.equal(png.readUInt32BE(16), expectedSize, `${entry} width mismatch`);
  assert.equal(png.readUInt32BE(20), expectedSize, `${entry} height mismatch`);
};
pngDimensions(`${base}icons/icon-192.png`, 192);
pngDimensions(`${base}icons/icon-512.png`, 512);

const referenceFiles = entries.filter(entry => entry.startsWith(`${base}referentiel/`) && entry.endsWith(".json"));
assert.ok(referenceFiles.length >= 10, "APK must contain the reference JSON catalogue");
for (const entry of referenceFiles) readJson(entry);

console.log(`OK — APK archive integrity, native wrapper, Capacitor app ID, PWA manifest, ${precachePaths.length} offline resources, ${referenceFiles.length} reference JSON files, and 192/512 PNG icons validated (${fs.statSync(apkPath).size} bytes).`);
