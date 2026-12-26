// With a running Astro preview: node scripts/verify-instruments.mjs ../craft/final
import {chromium, expect} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const browser = await chromium.launch({channel:"chromium"});
const dir=process.argv[2] ?? "../craft/instruments";
const base=process.env.AUDIT_BASE || "http://127.0.0.1:4321/yflin_web";
mkdirSync(dir,{recursive:true});
const results=[];
try {
 for(const width of [1440,390]) {
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,permissions:["clipboard-read","clipboard-write"]});
  const p=await ctx.newPage(), q=s=>p.locator(s);
  p.setDefaultTimeout(10000);
  const run={width,checks:[],errors:[],warnings:[]};
  results.push(run);
  const pass=name=>run.checks.push(name);
  const shot=async name=>p.screenshot({path:join(dir,width+"-"+name+".png")});
  p.on("console",m=>{if(m.type()==="error")run.errors.push(m.text());if(m.type()==="warning")run.warnings.push(m.text())});
  p.on("pageerror",err=>run.errors.push(err.message));
  await p.addInitScript(()=>{
    window.glAudit={calls:0,deleted:0};
    const gl=WebGL2RenderingContext.prototype;
    for (const name of ["drawArraysInstanced","drawElements","drawArrays","deleteProgram"]){
      const native=gl[name];
      gl[name]=function(...args){window.glAudit[name==="deleteProgram"?"deleted":"calls"]++;return native.apply(this,args)};
    }
  });
  const nav=async path=>{
    if(width===390) await q(".menu-switch").click();
    await q('#site-links a[href$="/yflin_web/'+path+'"]').click();
    await p.waitForURL(base+"/"+path);
    await q("#masthead[data-ready]").waitFor();
    await p.waitForTimeout(390);
    await expect(q("#masthead")).not.toHaveAttribute("data-open","");
  };
  await p.goto(base+"/",{waitUntil:"domcontentloaded"});
  if(width===390) {
    await q(".menu-switch").click();await expect(q("#site-links a")).toHaveCount(10);
    await expect(q("#site-links")).toBeVisible();
    await p.waitForTimeout(400);
    await shot("navigation");await p.keyboard.press("Escape");
    await expect(q(".menu-switch")).toBeFocused();
    pass("mobile menu and Escape focus");
  }
  const pulse=q(".specimen__pulse");
  await pulse.click();
  await q(".specimen[data-ready]").waitFor();
  await pulse.click();
  await p.waitForTimeout(460);
  await shot("aquifer");
  pass("WebGL pumping pulse");
  await q("[data-exchange]").scrollIntoViewIfNeeded();
  await q("[data-exchange][data-ready]").waitFor();
  await p.waitForTimeout(1800);
  await shot("campus");
  pass("campus WebGL");
  await nav("projects/");
  await q(".group-project .paper-print").first().click();
  await q(".publication-feature").waitFor();
  await p.goBack();await q(".group-project-list").waitFor();
  pass("project to paper and Back");
  await nav("publications/");
  const sphere=q("#research-wall .sphere");
  await sphere.scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>document.querySelector(".mounts")?.getContext("webgl2")?.getParameter(WebGL2RenderingContext.CURRENT_PROGRAM));
  run.gpu=await p.evaluate(()=>{const g=document.querySelector(".mounts").getContext("webgl2");const ext=g.getExtension("WEBGL_debug_renderer_info");return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)});
  const initial=await q("#research-wall").getAttribute("data-selected");
  const start=await p.evaluate(()=>window.glAudit.calls);
  const frames = await p.evaluate(async()=>{
    const sphere=document.querySelector("#research-wall .sphere");
    let t0,previous,dt=[],step=0;
    return new Promise(resolve=>requestAnimationFrame(function draw(t) {
      t0??=t;
      if(t-t0>200 && previous!==undefined) dt.push(t-previous);
      previous=t;
      if(t-t0>=step*500) {
        sphere.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));
        step++;
      }
      if(t-t0<3100)return requestAnimationFrame(draw);
      dt.sort((a,b)=>a-b);
      resolve({n:dt.length,fps:+(dt.length*1000/dt.reduce((a,b)=>a+b,0)).toFixed(1),p95ms:+dt[Math.floor(.95*dt.length)].toFixed(1)});
    }));
  });
  run.frames=frames;console.log(width,frames);
  expect(await p.evaluate(()=>window.glAudit.calls)).toBeGreaterThan(start);
  expect(await q("#research-wall").getAttribute("data-selected")).not.toBe(initial);
  await p.waitForTimeout(650);await shot("globe");pass("globe rendered and changed seats");
  await q(".expand").click();await expect(q("dialog.reader")).toBeVisible();
  for(const im of await q(".reader img").all()) expect(await im.evaluate(async img=>{await img.decode();return [img.naturalWidth>0,getComputedStyle(img).filter,getComputedStyle(img).opacity]})).toEqual([true,"none","1"]);
  await shot("reader");await p.keyboard.press("Escape");pass("unfiltered full figures and Escape");
  await q("#research-wall .view").click();await expect(q(".sheet")).not.toHaveClass(/raised/);
  await q("#research-wall .view").click();await expect(q(".sheet")).toHaveClass(/raised/);
  pass("flat and relief");
  if(width===390)await q(".choose select").selectOption("figures");
  else await q('[data-topic="figures"]').click();
  await q("#research-wall [data-video-tile]").click();
  await p.waitForFunction(()=>{let v=document.querySelector("dialog[open] video");return v&&!v.paused&&v.currentTime>.12});
  await p.waitForFunction(()=>document.querySelector("dialog[open] video").currentTime>1.6);
  await shot("film");await q(".cinema-dialog [data-close]").click();pass("film playback and close");
  const first=q(".publication-record").first();
  await first.locator("bibtex-citation button").click();
  await expect(first.locator("bibtex-citation button")).toHaveText("Copied");
  // Native Windows clipboard text uses CRLF. Preserve every citation field.
  expect((await p.evaluate(()=>navigator.clipboard.readText())).replaceAll("\r\n","\n")).toBe(await first.locator("pre").textContent());
  pass("clipboard matches citation");
  await p.waitForTimeout(160);
  const sleep=await p.evaluate(()=>window.glAudit.calls);
  await p.waitForTimeout(470);expect(await p.evaluate(()=>window.glAudit.calls)).toBe(sleep);
  pass("no offscreen WebGL draws");
  const discarded=await p.evaluate(()=>window.glAudit.deleted);
  await nav("xiaolin/");
  expect(await p.evaluate(()=>window.glAudit.deleted)).toBeGreaterThan(discarded);
  pass("GPU program released on route change");
  const cards=q("[data-character]:visible");
  await expect(cards).toHaveCount(32);
  await q(".roster-tools [value=new]").click();await expect(cards).toHaveCount(5);
  await q(".roster-tools [value=resident]").click();await expect(cards).toHaveCount(27);
  await q(".roster-tools [value=all]").click();
  await q(".roster-tools input").fill("Xiaolin");expect(await cards.count()).toBeGreaterThan(0);
  await shot("roster");await q(".roster-tools input").fill("xzz0109");await expect(cards).toHaveCount(0);
  await q(".roster-tools input").clear();await expect(cards).toHaveCount(32);
  pass("roster modes, search, empty and reset");
  await q('.xiaolin-room-actions a[href*="game-room"]').click();
  await q("[data-game-start]").click();await expect(q("[data-game-time]")).not.toHaveText("20.0");
  await shot("signal");await nav("publications/");
  await p.emulateMedia({reducedMotion:"reduce"});
  await expect(q(".sheet")).not.toHaveClass(/raised/);
  pass("practice game and dynamic reduced motion");
  await q('.site-footer a[href$="/tools/"]').click();
  await q("[data-tool-filter]").nth(1).click();
  expect(await q("[data-tool-card]:visible").count()).toBeLessThan(await q("[data-tool-card]").count());
  await nav("projects/");await q('.site-footer a[href$="/tools/"]').click();
  await q("[data-tool-filter]").nth(1).click();await expect(q("[data-tool-filter]").nth(1)).toHaveAttribute("aria-pressed","true");
  pass("tools filter on revisit");
  await q('.site-footer a[href$="/search/"]').click();
  await q("#pf-query").fill("aquifer");await q("#pf-results a").first().waitFor();
  await q("#pf-results a").first().click();
  await p.waitForURL(u=>!u.pathname.endsWith("/search/"));pass("Pagefind search to result");
  await p.goto(base+"/decision-lab/");const score=await q("[data-result=score]").textContent();
  await q("[data-input=memory]").fill("0");
  await q("[data-input=mismatch]").selectOption("low");
  await q("[data-input=boundary]").selectOption("fast");
  await expect(q("[data-result=score]")).not.toHaveText(score);pass("decision lab recalculation");
  await p.goto(base+"/concepts/lagging-theory/");
  await q("[data-preset]").last().click();await expect(q("[data-preset]").last()).toHaveAttribute("aria-pressed","true");
  await p.goto(base+"/concepts/transformation-uncertainty/");
  await q("[data-story-action=next]").click();await expect(q("[data-story-step]").nth(1)).toHaveAttribute("aria-current","step");
  pass("lag curves and transformation story");
  expect(run.errors).toEqual([]);
  expect(run.warnings.filter(w=>/webgl|GL_INVALID|GPU stall/i.test(w))).toEqual([]);
  await ctx.close();
 }
} finally {writeFileSync(join(dir,"instruments.json"),JSON.stringify(results,null,2));await browser.close()}
