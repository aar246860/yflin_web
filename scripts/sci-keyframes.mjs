// node scripts/sci-keyframes.mjs ../pilot/round-1
import {chromium,expect} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const dir=process.argv[2]??"../pilot/frames";
const site=process.env.AUDIT_BASE??"http://127.0.0.1:4321/yflin_web";
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:"chromium"});
const logs=[], errors=[];
try {
 for (const width of [1440,390]) {
  const mobile=width===390;
  const page=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
  page.setDefaultTimeout(9000);
  page.on("console",e=>{if(["warning","error"].includes(e.type()))errors.push(e.text().slice(0,250))});
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(site+"/publications/",{waitUntil:"domcontentloaded"});
  await page.evaluate(()=>document.fonts.ready);
  const stages=page.locator("[data-sci]");
  await expect(stages).toHaveCount(3);
  for(const el of await stages.all()){
    const key=await el.getAttribute("data-scene");
    await el.evaluate(e=>e.scrollIntoView({behavior:"instant",block:"start"}));
    await expect(el).toHaveAttribute("data-mounted","");
    await page.waitForTimeout(200);
    const range=el.locator(".sci-scrub");
    for(const t of [.10,.40,.70,.95]){
      await range.fill(String(t));
      await range.dispatchEvent("input");
      await range.blur();
      await expect(el).toHaveAttribute("data-t",t.toFixed(4));
      await page.waitForTimeout(85);
      await el.evaluate(e=>e.scrollIntoView({behavior:"instant",block:"start"}));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const stats=await el.evaluate(root=>{
        const boards=[...root.querySelectorAll(".sci-board")];
        const collisions=[],leaks=[];
        for(const board of boards){
          const box=board.getBoundingClientRect();
          const labels=[...board.querySelectorAll("svg text")].filter(e=>getComputedStyle(e.parentElement).opacity!=="0"&&getComputedStyle(e).opacity!=="0");
          for(const [i,l] of labels.entries()){
            const a=l.getBoundingClientRect();
            if(a.left<box.left-4||a.right>box.right+4||a.bottom>box.bottom+4)leaks.push(l.textContent);
            for(const r of labels.slice(i+1)){
              const b=r.getBoundingClientRect();
              if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)collisions.push([l.textContent,r.textContent]);
            }
          }
        }
        return {reading:root.querySelector("[data-reading]").textContent, notes:[...root.querySelectorAll("[data-pane-note]")].map(x=>x.textContent),
          rect:root.getBoundingClientRect().toJSON(),scroll:scrollY,height:root.offsetHeight,overflow:document.documentElement.scrollWidth-innerWidth,
          dpi:boards.map(b=>b.querySelector("canvas").width/b.getBoundingClientRect().width),collisions,leaks,
          inner:Math.max(...[...root.querySelectorAll("header,nav,button,.sci-links,.sci-controls")].map(e=>e.scrollWidth-e.clientWidth))};
      });
      const name=key+"-"+width+"-"+String(Math.round(t*100))+".png";
      logs.push({name,key,width,t,...stats});
      const clip={x:stats.rect.x,y:stats.scroll+stats.rect.y,width:stats.rect.width,height:stats.rect.height};
      await page.screenshot({fullPage:true,clip,path:join(dir,name),scale:"device"});
      expect(stats.dpi.every(v=>Math.abs(v-(mobile?2:1))<.02)).toBe(true);
      expect([stats.inner,stats.overflow,stats.leaks.length,stats.collisions.length]).toEqual([0,0,0,0]);
      console.log(name,stats.reading,stats.height,stats.overflow,stats.inner,JSON.stringify([stats.leaks,stats.collisions]));
    }
  }
  await page.close();
 }
 expect(errors).toEqual([]);
} finally {
 writeFileSync(join(dir,"frames.json"),JSON.stringify({logs,errors},null,2));await browser.close();
}
