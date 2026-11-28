import fs from "node:fs";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),"utf8"));
const rows=read("referentiel/correspondances_traditionnelles.json").traditional_table_rows;
const letters=read("referentiel/lettres.json").letters;
assert.equal(rows.length,28,"La table traditionnelle doit contenir 28 lignes.");
const byLetter=new Map(letters.map(l=>[l.letter,l]));
const seen=new Set();
for(const row of rows){
 assert.ok(row.letter && !seen.has(row.letter),`Lettre manquante/dupliquée: ${row.letter}`);
 seen.add(row.letter);
 const base=byLetter.get(row.letter);
 assert.ok(base,`Lettre inconnue du référentiel: ${row.letter}`);
 assert.equal(row.abjad,base.abjad_maghribi,`Valeur Abjad discordante pour ${row.letter}`);
 assert.equal(row.element,base.element,`Élément discordant pour ${row.letter}`);
 for(const field of ["mansion","mansion_ar","sector","classic_planet","classic_day","solar_lunar_status","configured_sign","configured_planet"])
  assert.ok(typeof row[field]==="string" && row[field].trim(),`Champ ${field} absent pour ${row.letter}`);
 assert.ok(["Solaire linguistique","Lunaire linguistique"].includes(row.solar_lunar_status),`Statut linguistique invalide pour ${row.letter}`);
}
assert.equal(seen.size,28);
const app=fs.readFileSync(new URL("app.js",root),"utf8");
const css=fs.readFileSync(new URL("styles.css",root),"utf8");
assert.match(app,/<div class="table-wrap" role="region" tabindex="0" aria-label="[^"]*défilement horizontal[^"]*">/,"Le tableau doit exposer une région accessible, focusable et annoncée pour le défilement horizontal.");
assert.match(css,/\.table-wrap\{[^}]*overflow:auto/,"Le tableau doit conserver son défilement horizontal.");
assert.match(css,/\.table-wrap:focus-visible\{[^}]*outline:/,"La zone de défilement doit avoir un indicateur de focus visible.");
console.log("OK — table 1.5.30: 28 lignes cohérentes, scroll mobile et accessibilité clavier vérifiés.");
