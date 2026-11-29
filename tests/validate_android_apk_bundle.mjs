import fs from "node:fs";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const dist=new URL("../dist/",import.meta.url);
const required=[
  "index.html","manifest.webmanifest","sw.js","app.js","astronomy.js","styles.css",
  "i18n.js","timezone.js","profil_natal_validation.js","profil_astronomique.js",
  "abjad_normalisation.js","profil_abjad.js","localisation.js","localisation_i18n.js",
  "localisation_lieux.js","profil_lunaire.js","astronomie_diagnostics.js",
  "theme_synthese.js","module_lunaire_unifie.js","application_ui.js","profil_synthese.js",
  "pwa.js","icons/icon-192.png","icons/icon-512.png","referentiel/reference-manifest.json",
  "vendor/astronomy/astronomy.browser.min.js"
];
try{
  for(const rel of required)assert.ok(fs.existsSync(new URL(rel,dist)),`Android bundle missing ${rel}`);
  const html=fs.readFileSync(new URL("index.html",dist),"utf8");
  assert.ok(html.includes('src="./vendor/astronomy/astronomy.browser.min.js"'),"Bundled HTML must reference local astronomy runtime");
  assert.ok(html.includes('href="./icons/icon-192.png"')||html.includes('href="./icons/icon-192.png"'),"Bundled app should use local icon");
  const app=fs.readFileSync(new URL("app.js",dist),"utf8");
  assert.ok(app.includes("astronomy.js"),"App entry must retain astronomy adapter import");
  console.log(`OK — Android bundle contains ${required.length} critical resources and local astronomy runtime.`);
}finally{
  fs.rmSync(new URL("../dist/",import.meta.url),{recursive:true,force:true});
}
