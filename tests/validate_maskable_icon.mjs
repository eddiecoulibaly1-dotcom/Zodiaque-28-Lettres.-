import fs from "node:fs";
import assert from "node:assert/strict";

const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
const png = fs.readFileSync("icons/icon-512.png");
const svg = fs.readFileSync("icons/icon-512.svg", "utf8");
const SAFE_MIN = 512 * 0.1;
const SAFE_MAX = 512 * 0.9;

// Maskable icons reserve the central 80% square for essential artwork.
// The full-bleed background is intentionally exempt.
const maskable = manifest.icons.find(icon => icon.src === "icons/icon-512.png");
assert.ok(maskable, "A 512px PNG maskable icon must be declared.");
assert.equal(maskable.sizes, "512x512");
assert.equal(maskable.type, "image/png");
assert.ok(maskable.purpose.split(/\\s+/).includes("maskable"), "512px PNG must declare maskable purpose.");
assert.ok(maskable.purpose.split(/\\s+/).includes("any"), "512px PNG must also serve ordinary icon use.");

assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "Maskable icon must be a PNG.");
assert.equal(png.readUInt32BE(16), 512, "Maskable PNG width must be 512.");
assert.equal(png.readUInt32BE(20), 512, "Maskable PNG height must be 512.");

function attributes(source) {
  return Object.fromEntries([...source.matchAll(/([\\w-]+)=\"([^\"]*)\"/g)].map(match => [match[1], match[2]]));
}
const circles = [...svg.matchAll(/<circle\\b([^>]*)\\/>/g)].map(match => attributes(match[1]));
assert.ok(circles.length >= 2, "The SVG should contain the zodiac circles.");
for (const circle of circles) {
  const cx = Number(circle.cx), cy = Number(circle.cy), radius = Number(circle.r), stroke = Number(circle["stroke-width"] || 0);
  const extent = radius + stroke / 2;
  assert.ok(cx - extent >= SAFE_MIN && cx + extent <= SAFE_MAX && cy - extent >= SAFE_MIN && cy + extent <= SAFE_MAX,
    `Circle artwork exceeds maskable safe zone: ${JSON.stringify(circle)}`);
}

// The crosshair artwork must stay within the central 80% safe square.
const cross = svg.match(/<path\\b([^>]*)\\/>/);
assert.ok(cross, "Crosshair artwork must be present.");
const crossAttrs = attributes(cross[1]);
assert.equal(crossAttrs.d, "M256 72v368M72 256h368");
for (const coordinate of [72, 256, 440]) assert.ok(coordinate >= SAFE_MIN && coordinate <= SAFE_MAX,
  `Crosshair coordinate ${coordinate} exceeds maskable safe zone.`);

// Conservative text bounds for the centered two-character glyph: 1.6 em width,
// 1 em above baseline and 0.35 em below. This leaves padding in the safe square.
const text = svg.match(/<text\\b([^>]*)>([^<]+)<\\/text>/);
assert.ok(text, "The Arabic numeral glyph must be present.");
const textAttrs = attributes(text[1]), fontSize = Number(textAttrs["font-size"]), centerX = Number(textAttrs.x), baseline = Number(textAttrs.y);
assert.equal(text[2], "٢٨");
assert.equal(textAttrs["text-anchor"], "middle");
const textHalfWidth = fontSize * 0.8;
assert.ok(centerX - textHalfWidth >= SAFE_MIN && centerX + textHalfWidth <= SAFE_MAX, "Glyph width must fit the maskable safe zone.");
assert.ok(baseline - fontSize >= SAFE_MIN && baseline + fontSize * 0.35 <= SAFE_MAX, "Glyph height must fit the maskable safe zone.");

console.log("OK — 512px maskable icon declared, PNG dimensions valid, and essential SVG artwork fits the central 80% safe zone.");
