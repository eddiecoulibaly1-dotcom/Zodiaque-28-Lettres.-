import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const dist=path.join(root,"dist");
const files=[
  "index.html","icon.svg","styles.css","manifest.webmanifest","sw.js","i18n.js",
  "timezone.js","app.js","astronomy.js","profil.js","profil_natal_validation.js",
  "profil_astronomique.js","abjad_normalisation.js","profil_abjad.js","localisation.js",
  "localisation_i18n.js","localisation_lieux.js","profil_lunaire.js",
  "astronomie_diagnostics.js","theme_synthese.js","module_lunaire_unifie.js",
  "application_ui.js","profil_synthese.js","pwa.js"
];
const dirs=["icons","referentiel","vendor"];
fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(dist,{recursive:true});
for(const file of files){
  const source=path.join(root,file);
  if(!fs.existsSync(source)) throw new Error(`Android web bundle missing source: ${file}`);
  fs.copyFileSync(source,path.join(dist,file));
}
for(const dir of dirs){
  const source=path.join(root,dir);
  if(!fs.existsSync(source)) throw new Error(`Android web bundle missing directory: ${dir}`);
  fs.cpSync(source,path.join(dist,dir),{recursive:true});
}
const required=["index.html","manifest.webmanifest","sw.js","app.js","astronomy.js","icons/icon-192.png","icons/icon-512.png","referentiel/reference-manifest.json","vendor/astronomy/astronomy.browser.min.js"];
for(const rel of required){
  if(!fs.existsSync(path.join(dist,rel))) throw new Error(`Android bundle incomplete: ${rel}`);
}
console.log(`Android web bundle ready: ${required.length} critical resources verified in dist/`);
