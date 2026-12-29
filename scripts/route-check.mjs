import assert from "node:assert/strict";
// Routenprofile im Browser: andere Zufahrt (Fuß/Rad), Hinweise und Rechnen ohne Netz.
export async function checkRoutes(page,url) {
  const wait = (selector,opt)=>page.waitForSelector(selector,{timeout:8000,...opt});
  const strong = ()=>page.textContent("#road-report strong");
  const tour = ids=>page.evaluate(ids=>{P().tour=ids;gehe("tour");RENDER.tour();},ids);
  const net = on=>page.context().setOffline(!on);
  try {
    await page.goto(url);await wait("#v-start.on");
    // Erster Aufruf ohne Netz: verständliche Meldung, danach „Erneut versuchen“ ohne Neuladen.
    await net(false);
    await tour(["jason-haus","kl-chips"]);
    await wait("#road-retry");
    await net(true);
    await page.click("#road-retry");await wait("#road-report strong");
    // Standard bleibt unverändert, erst der Schalter wählt eine andere Zufahrt.
    await page.selectOption('[data-road="mode"]',"walk");await wait("#road-report .road-error");
    assert.equal(await page.isChecked('[data-road="alternativeAccess"]'),false);
    await page.check('[data-road="alternativeAccess"]');await wait("#road-report [data-alternative]");
    assert.match(await page.textContent("#road-report [data-alternative]"),/\b35 m/);
    assert.match(await strong(),/1[,.]69 km/);
    // Ohne Netz: anderes Profil und andere Route rechnen im geladenen Worker weiter.
    await net(false);
    await page.selectOption('[data-road="mode"]',"cycle");await wait("#road-report [data-alternative]");
    await tour(["jason-haus","paynspray-laperle"]);
    await page.selectOption('[data-road="mode"]',"fast");await wait("#road-report strong");
    assert.match(await strong(),/8[,.]47 km/);
    await net(true);
    // Mehr als zwei Stopps: kein Schalter, nur der Hinweis.
    await page.evaluate(()=>{S.einst.routing.mode="walk";});
    await tour(["jason-haus","kl-chips","paynspray-laperle"]);
    await wait("#road-report .road-error");
    assert.equal(await page.locator('[data-road="alternativeAccess"]').count(),0);
    // Karte: Hinweis in der Routenübersicht und gestrichelter Zuweg.
    await tour(["jason-haus","kl-chips"]);await wait("#road-report [data-alternative]");
    await page.click("[data-draw]");await wait("#road-overlay [data-alternative]",{state:"attached"});
    assert.ok(await page.locator('#karte path[stroke-dasharray="4 5"]').count()>=1);
    await page.click("#end-route");
    await page.evaluate(()=>detail("kl-chips"));
    await wait("#blatt .reach");
    assert.equal(await page.locator("#blatt .reach li").count(),3);
    await page.click('[data-a="zu"]');
  } finally {
    await net(true);
    await page.evaluate(()=>{localStorage.removeItem("leonida-helper-v3");localStorage.removeItem("leonida-verlauf");});
  }
}
