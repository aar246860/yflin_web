import {chromium,expect} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
const out=process.argv[2]||"../delivery/cinema";
mkdirSync(out,{recursive:true});
const origin=process.env.AUDIT_BASE||"http://127.0.0.1:4321/yflin_web";
const b=await chromium.launch({channel:"chromium"}),records=[],errors=[];
try{
for(const width of [1440,390]){
 const mobile=width===390;
 const page=await b.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
 page.on("console",msg=>{if(msg.type()==="error"||msg.type()==="warning"&&/WebGL|GPU stall/.test(msg.text()))errors.push(msg.text())});
 page.on("pageerror",e=>errors.push(e.message));
 const q=s=>page.locator(s),shot=async name=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);await page.screenshot({path:out+"/"+width+"-"+name+".jpg",quality:92})};
 const scroll=el=>el.evaluate(e=>e.scrollIntoView({behavior:"instant",block:"center"}));
 const on=v=>expect.poll(()=>v.evaluate(e=>!e.paused&&e.currentTime>0&&e.readyState>=2)).toBe(true);
 const paused=v=>expect.poll(()=>v.evaluate(e=>e.paused)).toBe(true);
 await page.goto(origin+"/");
 await page.evaluate(()=>document.fonts.ready);
 const hero=q(".specimen__intro"),buttons=q("[data-film-toggle]");
 await on(hero);await page.waitForTimeout(820);await shot("film");
 await buttons.first().click();await paused(hero);await buttons.first().click();await on(hero);
 await q(".specimen__pulse").click();await expect(q(".specimen[data-ready]")).toBeVisible();
 await paused(hero);await q(".film-back").click();await on(hero);
 const row=q(".mineral-cards"),cards=q("[data-film]");
 await expect(cards).toHaveCount(5);await scroll(row);
 await paused(hero);
 for(const [i,card] of (await cards.all()).entries()){
  await scroll(card);await card.click();
  const v=card.locator("video");await on(v);
  expect(await cards.locator("video").evaluateAll(v=>v.filter(e=>!e.paused).length)).toBe(1);
  if(i===0||i===4){await page.waitForTimeout(570);await shot("plate"+i)}
 }
 await scroll(row);await buttons.nth(1).click();
 expect(await cards.locator("video").evaluateAll(v=>v.every(e=>e.paused))).toBe(true);
 await buttons.nth(1).click();
 await scroll(q("[data-exchange]"));await expect(q("[data-exchange][data-ready]")).toBeVisible();
 await buttons.last().click();await expect(q("[data-exchange][data-ready]")).toHaveCount(0);
 await buttons.last().click();
 await page.emulateMedia({reducedMotion:"reduce"});
 await scroll(hero);
 await paused(hero);await expect(q(".specimen__still")).toBeVisible();
 await expect(hero).not.toHaveAttribute("src",/.+/);await shot("poster");
 await page.emulateMedia({reducedMotion:"no-preference"});
 await on(hero);
 await page.goto(origin+"/publications/");
 const toggle=q("[data-globe-pause]");
 await scroll(toggle);await toggle.click();await expect(toggle).toHaveText("Resume globe");
 await expect(q("[data-preview-toggle]")).toHaveText("Resume previews");
 await toggle.click();await expect(q("[data-preview-toggle]")).toHaveText("Pause previews");
 await page.goto(origin+"/publications/2024-05-21/#study-2024-05-21");
 const study=q("[data-sci]");await scroll(study);
 await expect(study).toHaveAttribute("data-playing","true");
 await q(".sci-links [data-video-tile]").click();await expect(q(".cinema-dialog")).toBeVisible();await expect(q(".cinema-dialog track")).toHaveCount(1);
 await page.keyboard.press("Escape");
 await scroll(study);await expect(study).toHaveAttribute("data-playing","true");
 const fps=await page.evaluate(()=>new Promise(resolve=>{
   const stamps=[];function sample(now){stamps.push(now);
     if(now-stamps[0]<2100)return requestAnimationFrame(sample);
     resolve((stamps.length-1)*1000/(now-stamps[0]));
   }requestAnimationFrame(sample)
 }));
 await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:"instant"}));
 await expect(study).toHaveAttribute("data-playing","false");const t=await study.getAttribute("data-t");
 await page.waitForTimeout(230);expect(await study.getAttribute("data-t")).toBe(t);
 records.push({width,fps,hero:true,cards:5,globe:true,reduced:true,offscreen:true});
 console.log(width,records.at(-1));await page.close();
}
expect(errors).toEqual([]);
}finally{await b.close();writeFileSync(out+"/checks.json",JSON.stringify({records,errors},null,2))}
