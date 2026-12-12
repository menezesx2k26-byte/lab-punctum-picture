import assert from "node:assert/strict";
import { mkdir,writeFile } from "node:fs/promises";
import { join } from "node:path";

/** Compare the ZIP's actual geometric sequence on both sides of its breakpoint. */
export async function verifyShutterRoll(page,{origin,outputDir}) {
  assert.match(origin,/^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
  await mkdir(outputDir,{recursive:true});
  const report={widths:[],sequences:[],static:[],clicks:[],scope:"local Punctum only; reference ZIP captured separately"};
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  if(await page.getByRole("button",{name:"Ativar movimento",exact:true}).count()) await page.getByRole("button",{name:"Ativar movimento",exact:true}).click();
  const roll=page.locator(".punctum-roll");
  const seek=async screens=>{
    await roll.locator(".roll-track").evaluate((el,s)=>scrollTo({top:scrollY+el.getBoundingClientRect().top+el.querySelector(".roll-stage").clientHeight*s,behavior:"instant"}),screens);
    await page.waitForFunction(s=>Math.abs(Number(document.querySelector(".punctum-roll").dataset.screens)-s)<.02,screens);
  };
  for(const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
    await page.waitForFunction(()=>document.querySelector(".punctum-roll")?.dataset.phase==="table");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const title=await roll.locator("h1").boundingBox(), card=roll.locator(".roll-card .roll-button");
    assert.ok(title && title.x>=-1 && title.x+title.width<=width+1,`headline in frame @${width}`);
    assert.ok(await card.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),`CTA accessible @${width}`);
    const prints=await roll.locator(".roll-drop").evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,rotation:getComputedStyle(node).transform};}));
    if(prints.length){assert.ok(Math.abs(prints[0].x-width*.125)<3 && Math.abs(prints[0].y-900*.22)<3,`table photo centered at ZIP coordinates @${width}`);}
    report.widths.push(width);
  }
  for(const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    const states=[];
    const count=await roll.locator(".roll-words").count();
    const end=5.4+count;
    for(const [name,s] of [["table",0],["dive",1.2],["full",2.599],["phone",3.8],["collection",3.6+Math.min(1,count-1)+.35],["paper",end],["rewind",1.2]]) {
      await seek(s); await page.waitForTimeout(350);
      const state=await roll.evaluate(el=>({phase:el.dataset.phase,screens:Number(el.dataset.screens),target:el.querySelector("[data-roll=target]").getBoundingClientRect().width,
        bleed:el.querySelector("[data-roll=bleed]").getBoundingClientRect().toJSON(),shot:el.querySelector("[data-roll=shot]").getBoundingClientRect().toJSON(),
        phoneOpacity:Number(getComputedStyle(el.querySelector("[data-roll=phone]")).opacity),farTransform:el.querySelector("[data-roll=far]").style.transform,
        fold:Number(el.style.getPropertyValue("--roll-fold")),paperTop:el.querySelector(".roll-night").getBoundingClientRect().top}));
      states.push({name,...state});
      await page.screenshot({path:join(outputDir,`punctum-${width}-${name}.png`)});
    }
    assert.ok(states[0].target<width*.25,"opening target is a small print on the table");
    assert.ok(states[1].target>states[0].target*3,"the entire table dives into the print");
    assert.ok(states[2].bleed.width>=width*.98 && states[2].bleed.height>=890,"photograph fills the frame before folding");
    assert.ok(states[3].fold>.99 && states[3].phoneOpacity>.99,"photograph folds into the centered phone");
    assert.ok(states[5].paperTop<=2,"torn paper rises over the preceding stage");
    assert.equal(states[1].farTransform,states[6].farTransform,"native scroll reverses the same camera path");
    await seek(end);
    assert.ok(await roll.locator(".roll-phone").evaluate(el=>el.inert),"phone is removed from keyboard traversal when paper covers it");
    assert.ok(await roll.locator(".roll-picker").evaluate(el=>el.inert),"picker is removed from keyboard traversal when paper covers it");
    report.sequences.push({width,states});
    await seek(3.8);
    const phoneLink=roll.locator(".roll-phone-open");
    assert.ok(await phoneLink.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),"phone link is not covered by the photographic overlay");
    if(count>1){await page.getByRole("button",{name:"Próximo ensaio",exact:true}).click();await page.waitForFunction(()=>Number(document.querySelector(".punctum-roll").dataset.screens)>4.5);
      const previous=page.getByRole("button",{name:"Ensaio anterior",exact:true});
      assert.ok(await previous.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),`previous arrow not covered @${width}`);
      await previous.click();await page.waitForFunction(()=>Number(document.querySelector(".punctum-roll").dataset.screens)<4.5);
    }
    await page.getByRole("button",{name:"Reduzir movimento",exact:true}).click();
    await page.waitForFunction(()=>document.querySelector(".punctum-roll").dataset.static==="true");
    assert.equal(await roll.locator(".roll-stage").evaluate(el=>getComputedStyle(el).position),"relative");
    assert.ok(await roll.locator(".roll-collection-list a").count()>0);
    await page.getByRole("button",{name:"Ativar movimento",exact:true}).click();
  }
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
  await page.locator(".roll-mobile-menu summary").click();
  assert.ok(await page.locator(".roll-mobile-menu a[href='/portfolio']").isVisible());
  await page.locator(".roll-mobile-menu summary").click();
  await page.setViewportSize({width:390,height:667});
  await seek(3.6+Math.min(1,await roll.locator(".roll-words").count()-1)+.35);
  await page.waitForTimeout(750);
  assert.ok(await roll.evaluate(el=>{
    const word=el.querySelector(".roll-words.roll-is .roll-word-right").getBoundingClientRect();
    const picker=el.querySelector(".roll-picker").getBoundingClientRect();
    return word.bottom<=picker.top;
  }),"short portrait window keeps collection title above the picker");
  report.static.push("390x667 portrait fits the phone, title and picker without overlap");
  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>document.querySelector(".punctum-roll").dataset.static==="true");
  assert.equal(await roll.locator(".roll-stage").evaluate(el=>getComputedStyle(el).position),"relative");
  report.static.push("low landscape uses complete native layout");
  await page.setViewportSize({width:390,height:900});
  await roll.locator("h1 span").first().evaluate(el=>el.textContent="Um título administrado muito longo para continuar legível em uma tela pequena sem cortar palavras ou esconder ações");
  await page.setViewportSize({width:391,height:900});
  await page.waitForFunction(()=>document.querySelector(".punctum-roll").dataset.longTitle==="true");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await roll.locator("h1").evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=24));
  report.static.push("long managed title wraps instead of shrinking below readable size");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload({waitUntil:"networkidle"});
  await page.waitForFunction(()=>document.querySelector(".punctum-roll").dataset.motion==="reduced");
  assert.equal(await roll.locator(".roll-stage").evaluate(el=>getComputedStyle(el).position),"relative");
  report.static.push("system preference disables the pinned camera");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(origin+"/",{waitUntil:"networkidle"});
  await writeFile(join(outputDir,"shutter-roll.json"),JSON.stringify(report,null,2));
  return report;
}
