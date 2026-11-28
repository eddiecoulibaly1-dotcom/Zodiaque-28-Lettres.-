import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const root=new URL("../",import.meta.url);
const src=fs.readFileSync(new URL("localisation.js",root),"utf8");
const index=fs.readFileSync(new URL("index.html",root),"utf8");
const hasScript=(name)=>index.includes(`src="./${name}"`)||index.includes(`src="${name}"`)||index.includes(`src='./${name}'`)||index.includes(`src='${name}'`);

assert.ok(src.includes("navigator.geolocation.getCurrentPosition"),"La géolocalisation doit être déclenchée explicitement par le navigateur.");
assert.ok(src.includes("Intl.DateTimeFormat"),"Le calcul du décalage UTC doit utiliser le moteur de fuseau du navigateur.");
assert.ok(src.includes("timeZone:zone"),"Le fuseau IANA doit être pris en compte.");
assert.ok(src.includes("localStorage"),"Les préférences de localisation doivent être conservées localement.");
assert.ok(src.includes("Aucun lieu n'est déduit automatiquement"),"Aucun lieu ne doit être déduit automatiquement.");
assert.ok(hasScript("localisation.js"),"Le module de localisation doit être chargé par l'application.");
assert.ok(hasScript("localisation_i18n.js"),"La synchronisation multilingue du module de localisation doit être chargée.");

console.log("OK — localisation consentie, fuseau IANA et UTC dynamique validés.");

// Runtime check: UTC offsets are rendered as exact hours/minutes, not rounded decimal hours.
const runtimeWindow={addEventListener(){},Z28I18n:{get(){return "fr";}}};
const runtimeDocument={querySelector(){return null;},documentElement:{lang:"fr"},addEventListener(){}};
const runtimeLocalStorage={getItem(){return null;},setItem(){}};
class TestMutationObserver{constructor(callback){this.callback=callback;}observe(){}}
vm.runInNewContext(src,{window:runtimeWindow,document:runtimeDocument,localStorage:runtimeLocalStorage,Intl,Date,MutationObserver:TestMutationObserver},{filename:"localisation.js"});
const format=runtimeWindow.Z28Location.formatUtcOffset;
assert.equal(format(0),"UTC+00:00");
assert.equal(format(60),"UTC+01:00");
assert.equal(format(345),"UTC+05:45","Quarter-hour offsets must not be rounded to decimal hours.");
assert.equal(format(-330),"UTC-05:30","Half-hour negative offsets must remain exact.");
assert.equal(format(840),"UTC+14:00");
assert.equal(format(-840),"UTC-14:00");
assert.equal(format(841),"UTC—","Out-of-range offsets must not be formatted as valid.");
assert.equal(format(5.5),"UTC—","Fractional minute offsets are not valid.");
console.log("OK — UTC offsets displayed exactly as HH:MM, including +05:45 and -05:30.");
