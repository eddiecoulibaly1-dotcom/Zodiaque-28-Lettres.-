import fs from "node:fs";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const config=JSON.parse(fs.readFileSync(new URL("capacitor.config.json",root),"utf8"));
assert.equal(config.appId,"com.zodiaque28.lettres");
assert.equal(config.appName,"Zodiaque & 28 Lettres");
assert.equal(config.webDir,"dist");
assert.equal(config.server.androidScheme,"https");
const build=fs.readFileSync(new URL("scripts/build-android-web.mjs",root),"utf8");
for(const resource of ["index.html","manifest.webmanifest","sw.js","app.js","astronomy.js","icons","referentiel","vendor"]){
  assert.ok(build.includes(resource),`Android bundle script must include ${resource}`);
}
const workflow=fs.readFileSync(new URL(".github/workflows/android-apk.yml",root),"utf8");
assert.ok(workflow.includes("npx cap add android"),"Workflow must generate native Android project");
assert.ok(workflow.includes("assembleDebug"),"Workflow must build installable debug APK");
assert.ok(workflow.includes("actions/upload-artifact@v4"),"Workflow must publish APK artifact");
assert.ok(workflow.includes("app-debug.apk"),"Workflow must upload the APK");
assert.ok(workflow.includes("workflow_dispatch"),"APK build must be manually triggerable");
assert.ok(!workflow.includes("secrets."),"Debug APK workflow must not require secrets");
console.log("OK — Capacitor config, offline Android bundle script and APK artifact workflow verified.");
