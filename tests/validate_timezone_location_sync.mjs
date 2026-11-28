import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const root=new URL("../",import.meta.url);
const localisation=fs.readFileSync(new URL("localisation.js",root),"utf8");
const profile=fs.readFileSync(new URL("profil_astronomique.js",root),"utf8");
const timezone=fs.readFileSync(new URL("timezone.js",root),"utf8");
assert.ok(localisation.includes("parseCivil"),"La localisation doit résoudre l’heure civile avec le fuseau IANA.");
assert.ok(localisation.includes("offsetFor(instant,timezone)"),"Le décalage UTC doit être calculé sur l’instant civil résolu.");
assert.ok(!localisation.includes("offsetFor(d,zone)"),"Le décalage ne doit pas être calculé sur une date UTC fictive.");
assert.ok(profile.includes("window.Z28Location?.load?.()?.timezone"),"Le profil natal doit utiliser le fuseau IANA enregistré.");
assert.ok(timezone.includes("Heure civile inexistante")&&timezone.includes("Heure civile ambiguë"),"Les transitions DST doivent rester explicites.");
assert.ok(localisation.includes("parseCoordinates"),"Le transfert des coordonnées doit utiliser le parseur strict.");
assert.ok(localisation.includes("parseElevation"),"L’altitude doit être validée et facultative.");
assert.ok(localisation.includes('parseCoordinates($("#z28Lat").value,$("#z28Lon").value)'),"Apply doit passer les valeurs brutes au parseur strict.");

const validation=fs.readFileSync(new URL("profil_natal_validation.js",root),"utf8");
function makeRuntime(shared){
  const context={document:{documentElement:{lang:"fr"},querySelector(){return null;},addEventListener(){}},localStorage:{getItem(){return null;},setItem(){}},MutationObserver:class{observe(){}},addEventListener(){},setTimeout(){},Intl,Date,Number,String,JSON,Error};
  context.window=context;
  if(shared)vm.runInNewContext(validation,context,{filename:"profil_natal_validation.js"});
  vm.runInNewContext(localisation,context,{filename:"localisation.js"});
  return context.Z28Location;
}
for(const shared of [true,false]){
  const location=makeRuntime(shared);
  assert.throws(()=>location.parseCoordinates("","0"),/Latitude obligatoire/i,"Latitude vide ne doit pas devenir 0°.");
  assert.throws(()=>location.parseCoordinates("0",""),/Longitude obligatoire/i,"Longitude vide ne doit pas devenir 0°.");
  assert.throws(()=>location.parseCoordinates("  ","  "),/obligatoire/i,"Les champs blancs sont invalides.");
  assert.throws(()=>location.parseCoordinates("91","0"),/Latitude invalide/i);
  assert.throws(()=>location.parseCoordinates("0","181"),/Longitude invalide/i);
  assert.deepEqual(JSON.parse(JSON.stringify(location.parseCoordinates("0","0"))),{lat:0,lon:0},"Les zéros explicitement saisis restent valides.");
  assert.deepEqual(JSON.parse(JSON.stringify(location.parseCoordinates("-90","180"))),{lat:-90,lon:180},"Les limites géographiques restent inclusives.");
  assert.equal(location.parseElevation(""),0,"Altitude vide facultative : 0 m.");
  assert.equal(location.parseElevation("123.5"),123.5);
  assert.throws(()=>location.parseElevation("-1"),/Altitude invalide/i);
  assert.throws(()=>location.parseElevation("abc"),/Altitude invalide/i);
}
console.log("OK — IANA et validation runtime des coordonnées/altitude: champs vides refusés, zéros explicites acceptés.");