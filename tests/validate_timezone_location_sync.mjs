import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const root=new URL("../",import.meta.url);
const localisation=fs.readFileSync(new URL("localisation.js",root),"utf8");
const places=fs.readFileSync(new URL("localisation_lieux.js",root),"utf8");
const profile=fs.readFileSync(new URL("profil_astronomique.js",root),"utf8");
const timezone=fs.readFileSync(new URL("timezone.js",root),"utf8");
const catalog=JSON.parse(fs.readFileSync(new URL("referentiel/lieux.json",root),"utf8"));
assert.ok(localisation.includes("parseCivil"),"La localisation doit résoudre l’heure civile avec le fuseau IANA.");
assert.ok(localisation.includes("offsetFor(instant,timezone)"),"Le décalage UTC doit être calculé sur l’instant civil résolu.");
assert.ok(!localisation.includes("offsetFor(d,zone)"),"Le décalage ne doit pas être calculé sur une date UTC fictive.");
assert.ok(profile.includes("window.Z28Location?.load?.()?.timezone"),"Le profil natal doit utiliser le fuseau IANA enregistré.");
assert.ok(timezone.includes("Heure civile inexistante")&&timezone.includes("Heure civile ambiguë"),"Les transitions DST doivent rester explicites.");
assert.ok(localisation.includes("parseCoordinates"),"Le transfert des coordonnées doit utiliser le parseur strict.");
assert.ok(localisation.includes("parseElevation"),"L’altitude doit être validée et facultative.");
assert.ok(localisation.includes('$("#z28Apply").onclick=applyToProfile'),"Le bouton Apply doit appeler le handler testable.");

const validation=fs.readFileSync(new URL("profil_natal_validation.js",root),"utf8");
function makeRuntime(shared){
  class Element{
    constructor(id){this.id=id;this._value="";this.textContent="";this.innerHTML="";this.listeners={};this.attributes={};this.dataset={};this.hidden=false;}
    get value(){return this._value;}
    set value(v){this._value=String(v??"");}
    closest(){return null;}
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
    dispatchEvent(event){event.target=this;for(const fn of this.listeners[event.type]||[])fn.call(this,event);return true;}
    querySelector(){return null;}
    querySelectorAll(){return [];}
    insertBefore(){return null;}
    appendChild(){return null;}
    prepend(child){if(child.id)this.idMap?.set("#"+child.id,child);}
    setAttribute(name,value){this.attributes[name]=value;}
    remove(){}
  }
  const elements=new Map();
  const get=s=>{if(!elements.has(s))elements.set(s,new Element(s));return elements.get(s);};
  const rootElement=get("#app");
  ["#pBirth","#pLat","#pLon","#pElev","#pOffset","#pStatus","#z28City","#z28Country","#z28Timezone","#z28Lat","#z28Lon","#z28Elev","#z28PlaceSearch","#z28PlaceResults","#z28LocationStatus","#z28UtcOffset","#z28Apply","#z28DetectTZ","#z28Geo"].forEach(get);
  rootElement.querySelector=s=>get(s);
  rootElement.prepend=child=>elements.set("#"+child.id,child);
  const panel=new Element("#z28LocationPanel");
  panel.querySelector=s=>s===".toolbar"?get("#locationToolbar"):null;
  const document={documentElement:{lang:"fr"},querySelector:s=>elements.get(s)||null,createElement:tag=>new Element(tag),addEventListener(){},readyState:"loading"};
  const storage=new Map();let writes=0;
  const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{storage.set(k,v);writes++;}};
  const context={document,localStorage,MutationObserver:class{observe(){}},addEventListener(){},setTimeout(){},Intl,Date,Number,String,JSON,Error,console,Event:class{constructor(type,options={}){this.type=type;this.bubbles=Boolean(options.bubbles);}}};
  context.window=context;
  context.fetch=async()=>({ok:true,json:async()=>catalog});
  if(shared)vm.runInNewContext(validation,context,{filename:"profil_natal_validation.js"});
  vm.runInNewContext(timezone,context,{filename:"timezone.js"});
  vm.runInNewContext(localisation,context,{filename:"localisation.js"});
  vm.runInNewContext(places,context,{filename:"localisation_lieux.js"});
  context.Z28Location.render();
  return{context,elements,get,storage,localStorage,get writes(){return writes;},panel};
}
async function verifyApplyFlow(shared){
  const r=makeRuntime(shared),{context,get,storage}=r;
  get("#pBirth").value="2026-01-15T12:00";
  await context.Z28LocationPlaces.load();
  const abidjan=context.Z28LocationPlaces.search("Abidjan")[0];
  assert.equal(abidjan.id,"ci-abidjan");
  context.Z28LocationPlaces.select(abidjan.id);
  assert.equal(get("#z28City").value,"Abidjan");
  assert.equal(get("#z28Country").value,"Côte d’Ivoire");
  assert.equal(get("#z28Timezone").value,"Africa/Abidjan");
  assert.equal(get("#z28Lat").value,String(abidjan.latitude));
  assert.equal(get("#z28Lon").value,String(abidjan.longitude));
  assert.equal(get("#z28Elev").value,String(abidjan.elevation_m));
  assert.equal(get("#pOffset").value,"0","Le fuseau Abidjan doit être synchronisé.");
  const click=()=>get("#z28Apply").onclick();
  assert.equal(typeof get("#z28Apply").onclick,"function","Le bouton Apply doit avoir son handler runtime.");
  const saved=click();
  assert.ok(saved,"Le transfert catalogue → profil doit réussir.");
  assert.equal(get("#pLat").value,String(abidjan.latitude));
  assert.equal(get("#pLon").value,String(abidjan.longitude));
  assert.equal(get("#pElev").value,String(abidjan.elevation_m));
  assert.equal(get("#pOffset").value,"0");
  assert.equal(get("#z28LocationStatus").textContent,"Localisation enregistrée sur cet appareil.");
  const stored=JSON.parse(storage.get("z28_location_v1"));
  assert.deepEqual({city:stored.city,country:stored.country,timezone:stored.timezone,lat:stored.lat,lon:stored.lon,elev:stored.elev,offset:stored.offset},{city:"Abidjan",country:"Côte d’Ivoire",timezone:"Africa/Abidjan",lat:abidjan.latitude,lon:abidjan.longitude,elev:abidjan.elevation_m,offset:0});

  get("#pLat").value="91";get("#pLon").value="88";
  get("#z28Lat").value="";get("#z28Lon").value="0";
  const writesBefore=r.writes;
  assert.equal(click(),null,"Latitude vide doit être refusée sans exception hors UI.");
  assert.match(get("#z28LocationStatus").textContent,/Latitude obligatoire/i);
  assert.equal(get("#pLat").value,"91","Un échec ne doit pas modifier le profil.");
  assert.equal(r.writes,writesBefore,"Un échec ne doit pas sauvegarder.");
  get("#z28Lat").value="0";get("#z28Lon").value=" ";
  assert.equal(context.Z28Location.applyToProfile(),null);
  assert.match(get("#z28LocationStatus").textContent,/Longitude obligatoire/i);
  get("#z28Lat").value="  ";get("#z28Lon").value="  ";
  assert.equal(context.Z28Location.applyToProfile(),null);
  assert.match(get("#z28LocationStatus").textContent,/obligatoire/i);

  get("#z28Lat").value="5";get("#z28Lon").value="-4";get("#z28Elev").value="-1";
  assert.equal(context.Z28Location.applyToProfile(),null);
  assert.match(get("#z28LocationStatus").textContent,/Altitude invalide/i);
  get("#z28Elev").value="0";get("#z28Timezone").value="Invalid/Zone";
  assert.equal(context.Z28Location.applyToProfile(),null);
  assert.match(get("#z28LocationStatus").textContent,/Fuseau horaire invalide/i);

  get("#z28Timezone").value="America/New_York";get("#pBirth").value="2026-03-08T02:30";
  assert.equal(context.Z28Location.applyToProfile(),null,"Heure DST inexistante doit être refusée.");
  assert.match(get("#z28LocationStatus").textContent,/Heure civile inexistante/i);
  get("#pBirth").value="2026-11-01T01:30";
  assert.equal(context.Z28Location.applyToProfile(),null,"Heure DST ambiguë doit être refusée.");
  assert.match(get("#z28LocationStatus").textContent,/Heure civile ambiguë/i);

  context.Z28LocationPlaces.select("fr-paris");
  get("#pBirth").value="2026-01-15T12:00";
  const parisWinter=context.Z28Location.applyToProfile();
  assert.ok(parisWinter);
  assert.equal(parisWinter.offset,60,"Paris en hiver doit appliquer UTC+01:00.");
  get("#pBirth").value="2026-07-15T12:00";
  const parisSummer=context.Z28Location.applyToProfile();
  assert.ok(parisSummer);
  assert.equal(parisSummer.offset,120,"Paris en été doit appliquer UTC+02:00.");

  get("#z28Timezone").value="UTC";get("#z28Lat").value="0";get("#z28Lon").value="0";get("#z28Elev").value="";
  get("#pBirth").value="2026-01-15T12:00";
  const zero=context.Z28Location.applyToProfile();
  assert.ok(zero,"Zéros explicitement saisis doivent rester valides.");
  assert.equal(get("#pLat").value,"0");assert.equal(get("#pLon").value,"0");assert.equal(get("#pElev").value,"0");
}
for(const shared of [true,false]){
  const location=makeRuntime(shared).context.Z28Location;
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
  await verifyApplyFlow(shared);
}
console.log("OK — runtime catalogue → Apply → profil/sauvegarde, validation et erreurs visibles, coordonnées/altitude, fuseaux IANA et DST (helper partagé et fallback).");
