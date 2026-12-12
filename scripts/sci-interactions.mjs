import { chromium, expect } from "@playwright/test";
import { mkdirSync,writeFileSync } from "node:fs";
import { join } from "node:path";

const dir=process.argv[2]??"../pilot/interaction";
const origin=process.env.AUDIT_BASE || "http://127.0.0.1:4321/yflin_web";
const browser=await chromium.launch({channel:"chromium"});
mkdirSync(dir,{recursive:true});
const runs=[];
try{
  for(const width of [1440,390]){
    const mobile=width===390;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
    const result={width,checks:[],errors:[],warnings:[],performance:[]};
    runs.push(result);
    page.on("console",m=>{
      if(m.type()==="error")result.errors.push(m.text());
      if(m.type()==="warning")result.warnings.push(m.text());
    });
    page.on("pageerror",e=>result.errors.push(String(e.stack)));
    await page.addInitScript(()=>{
      const ctx=CanvasRenderingContext2D.prototype, clear=ctx.clearRect;
      ctx.clearRect=function(...args){
        const root=this.canvas.closest("[data-sci]");
        if(root)root.dataset.draws=String(Number(root.dataset.draws||0)+1);
        return clear.apply(this,args);
      };
    });
    page.setDefaultTimeout(7500);
    const go=()=>page.goto(origin+"/publications/",{waitUntil:"domcontentloaded"});
    await go();
    const all=page.locator("[data-sci]");
    const pass=x=>{console.log(width,x);result.checks.push(x)};
    await expect(all).toHaveCount(3);
    await expect(page.locator("[data-sci][data-mounted]")).toHaveCount(0);
    await expect(page.locator(".publication-record")).toHaveCount(49);
    pass("Lazy before entry · 49 publications");
    const toggle=page.locator("[data-preview-toggle]");
    const targets=[];
    for(const root of await all.all()){
      const scene=await root.getAttribute("data-scene");
      const read=async()=>Number(await root.getAttribute("data-t"));
      const enter=()=>root.evaluate(e=>e.scrollIntoView({block:"start",behavior:"instant"}));
      const play=root.locator(".sci-play");
      const seek=root.locator(".sci-scrub");
      await enter();await expect(root).toHaveAttribute("data-mounted","");
      await expect(play).toHaveAttribute("aria-label","Pause");
      await expect.poll(read).toBeGreaterThan(.103);
      await play.click();
      let t=await read();await page.waitForTimeout(150);
      expect(await read()).toBe(t);
      for(let i=0;i<3;i++){
        const c=root.locator("[data-act]").nth(i);
        await c.click();await expect(c).toHaveAttribute("aria-current","step");
        expect(await read()).toBe([.1,.5,.86][i]);
      }
      await seek.scrollIntoViewIfNeeded();
      const box=await seek.boundingBox();
      const point=t=>({x:box.x+7.5+(box.width-15)*t,y:box.y+box.height/2});
      const from=point(.86),to=point(.73);
      if(mobile){
        const cdp=await page.context().newCDPSession(page);
        await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[from]});
        for(let k=1;k<=8;k++)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[point(.86-.13*k/8)]});
        await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        await cdp.detach();
      }else{
        await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:9});await page.mouse.up();
      }
      expect(Math.abs(await read()-.73)).toBeLessThan(.025);
      await seek.press("ArrowRight");
      const after=await read();
      for(const param of await root.locator("[data-param]").all()){
        const v=await root.locator("[data-reading]").textContent();
        await param.press("End");
        await expect(root.locator("[data-reading]")).not.toHaveText(v);
        expect(await read()).toBe(after);
      }
      await root.locator("[data-reset-scene]").click();
      await expect(root).toHaveAttribute("data-t","0.1000");
      await enter();
      await play.click();
      await expect(play).toHaveAttribute("aria-label","Pause");
      await toggle.click();
      await expect(play).toHaveAttribute("aria-label","Play");
      await expect(toggle).toHaveText("Resume previews");
      t=await read();await page.waitForTimeout(200);expect(await read()).toBe(t);
      await toggle.click();await expect.poll(read).toBeGreaterThan(t);
      await enter();
      const perf=await root.evaluate(el=>new Promise(resolve=>{
        const draws=Number(el.dataset.draws),stamps=[];
        function step(now){
          stamps.push(now);
          if(now-stamps[0]<2100)return requestAnimationFrame(step);
          const dt=stamps.slice(1).map((x,i)=>x-stamps[i]).sort((x,y)=>x-y);
          const secs=(now-stamps[0])/1000;
          resolve({fps:+(dt.length/secs).toFixed(1),p95ms:+dt[Math.floor(dt.length*.95)].toFixed(2),
             paints:Number(el.dataset.draws)-draws,seconds:+secs.toFixed(2)});
        }
        requestAnimationFrame(step);
      }));
      result.performance.push({scene,...perf});
      expect(perf.paints).toBeGreaterThan(10);
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      await expect(play).toHaveAttribute("aria-label","Play");
      await page.waitForTimeout(150);
      const calls=await root.getAttribute("data-draws");
      t=await read();await page.waitForTimeout(450);
      expect(await read()).toBe(t);expect(await root.getAttribute("data-draws")).toBe(calls);
      await enter();await expect.poll(read).toBeGreaterThan(t);
      await page.emulateMedia({reducedMotion:"reduce"});
      await expect(root).toHaveAttribute("data-t","0.9500");
      await expect(play).toHaveAttribute("aria-label","Play");
      await seek.fill("0.4");await expect(root).toHaveAttribute("data-t","0.4000");
      await page.waitForTimeout(200);expect(await read()).toBe(.4);
      await root.locator(".sci-notes summary").click();
      await expect(root.locator(".sci-notes p")).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
      await root.locator(".sci-notes summary").click();
      targets.push(await root.locator(".sci-cite a").getAttribute("href"));
      await page.emulateMedia({reducedMotion:"no-preference"});
      pass(scene+" · chapters, play, pause, drag, keys, both parameters, global pause, visibility, reduced motion");
    }
    await page.emulateMedia({reducedMotion:"reduce"});
    for(const path of targets){
      await page.goto(new URL(path,origin).href,{waitUntil:"domcontentloaded"});
      await expect(page.locator("[data-sci]")).toHaveCount(1);
      const stage=page.locator("[data-sci]");
      await stage.scrollIntoViewIfNeeded();await expect(stage).toHaveAttribute("data-t","0.9500");
      await expect(stage.locator(".sci-board canvas")).toHaveCount(2);
      await expect(stage.locator('a[href$=".mp4"]')).toHaveCount(1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    }
    pass("All three paper pages · reduced motion on entry");
    await go();await expect(page.locator("[data-film-card] video")).toHaveCount(1);
    await expect(page.locator("[data-sci] video")).toHaveCount(0);
    await expect(page.locator("[data-sci] a[data-video-tile]")).toHaveCount(3);
    expect(result.errors).toEqual([]);expect(result.warnings.filter(x=>/WebGL|GPU stall/.test(x))).toEqual([]);
    await page.close();
  }
  const off=await browser.newPage({javaScriptEnabled:false});
  await off.goto(origin+"/publications/");
  await expect(off.locator("[data-sci] .sci-poster img")).toHaveCount(3);
  await expect(off.locator('[data-sci] a[href$=".mp4"]')).toHaveCount(3);
  await off.close();
  console.log("Passed · static fallback");
}finally{await browser.close();writeFileSync(join(dir,"interactions.json"),JSON.stringify(runs,null,2))}
