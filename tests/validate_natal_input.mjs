import assert from "node:assert/strict";
import fs from "node:fs";

await import("../profil_natal_validation.js");
const api=globalThis.Z28NatalInput;
assert.ok(api,"Le helper de validation du profil natal doit être exposé.");

assert.throws(()=>api.parseCoordinate("", "Latitude", -90, 90),/Latitude obligatoire/);
assert.throws(()=>api.parseCoordinate("   ", "Longitude", -180, 180),/Longitude obligatoire/);
assert.equal(api.parseCoordinate("0","Latitude",-90,90),0,"Le zéro doit rester valide lorsqu'il est explicitement saisi.");
assert.equal(api.parseCoordinate("0","Longitude",-180,180),0,"0° longitude explicitement saisi est valide.");
assert.equal(api.parseCoordinate("-90","Latitude",-90,90),-90);
assert.equal(api.parseCoordinate("90","Latitude",-90,90),90);
assert.equal(api.parseCoordinate("-180","Longitude",-180,180),-180);
assert.equal(api.parseCoordinate("180","Longitude",-180,180),180);
for(const invalid of ["abc","NaN","Infinity","91","-91"])assert.throws(()=>api.parseCoordinate(invalid,"Latitude",-90,90));
for(const invalid of ["abc","NaN","Infinity","181","-181"])assert.throws(()=>api.parseCoordinate(invalid,"Longitude",-180,180));
assert.deepEqual(api.parseCoordinates("5.3364","-4.0267"),{lat:5.3364,lon:-4.0267});
assert.throws(()=>api.parseCoordinates("","-4.0267"),/Latitude obligatoire/);
assert.throws(()=>api.parseCoordinates("5.3364",""),/Longitude obligatoire/);

assert.equal(api.parseUtcOffset("0"),0);
assert.equal(api.parseUtcOffset("-300"),-300);
assert.equal(api.parseUtcOffset("840"),840);
assert.throws(()=>api.parseUtcOffset(""),/obligatoire/);
for(const invalid of ["1.5","NaN","Infinity","841","-841"])assert.throws(()=>api.parseUtcOffset(invalid));

assert.equal(api.validateLocalDateTime("2024-02-29T23:59"),"2024-02-29T23:59");
assert.throws(()=>api.validateLocalDateTime("2023-02-29T12:00"),/Date/);
assert.throws(()=>api.validateLocalDateTime("2024-04-31T12:00"),/Date/);
assert.throws(()=>api.validateLocalDateTime("2024-01-01T24:00"),/Date/);
assert.throws(()=>api.validateLocalDateTime(""),/obligatoires/);

const root=new URL("../",import.meta.url);
const profile=fs.readFileSync(new URL("profil_astronomique.js",root),"utf8");
const index=fs.readFileSync(new URL("index.html",root),"utf8");
const sw=fs.readFileSync(new URL("sw.js",root),"utf8");
const pwa=fs.readFileSync(new URL("pwa.js",root),"utf8");
assert.ok(profile.includes("Z28NatalInput.parseCoordinates"),"Profil: validation coordonnées intégrée.");
assert.ok(profile.includes("locationConfirmed:true"),"Profil: confirmation de lieu enregistrée.");
assert.ok(profile.includes("s.locationConfirmed===true"),"Profil ancien: calcul automatique bloqué.");
assert.ok(profile.includes("legacyProfileNeedsConfirmation"),"Les profils anciens exigent une confirmation.");
assert.ok(profile.includes('id="pConfirmLegacy"'),"Une case de confirmation explicite est affichée pour les profils anciens.");
assert.ok(profile.includes("confirmez explicitement le lieu et les coordonnées"),"Calcul/enregistrement ancien profil doit exiger confirmation.");
assert.ok(profile.includes("Le moteur de fuseau IANA n'est pas chargé"),"Le profil ne doit pas ignorer le moteur IANA absent.");
assert.ok(index.includes('src="./profil_natal_validation.js"'),"Helper chargé dans l'application.");
assert.ok(sw.includes('"./profil_natal_validation.js"'),"Helper pré-caché pour l'offline.");
assert.ok(pwa.includes('"./profil_natal_validation.js"'),"Helper contrôlé par le diagnostic PWA.");
console.log("OK — saisie natale stricte, coordonnées 0 explicites, date/UTC validés et garde anti-calcul ancien profil.");
