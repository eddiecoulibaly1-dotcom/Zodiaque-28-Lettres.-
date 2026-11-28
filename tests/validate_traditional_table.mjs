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
console.log("OK — table traditionnelle 1.5.29: 28 lettres uniques, Abjad/éléments cohérents et 9 colonnes complètes.");
