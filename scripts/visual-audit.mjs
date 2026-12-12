// Run after npm run build and npm run preview. Keep screenshots outside dist.
import { chromium } from "@playwright/test";
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const root = process.argv[2] || "../craft/r1";
const base = process.env.AUDIT_BASE || "http://127.0.0.1:4321/yflin_web";
const include = process.argv.slice(3).map(Number);
mkdirSync(root, { recursive: true });
const files = readdirSync("dist",{recursive:true}).filter(x=>x.endsWith(".html"));
const routes = files.map(file=>"/"+file.replaceAll("\\","/").replace(/index\.html$/,"")).sort();
const html = url=>readFileSync(join("dist",url,url.endsWith("/")?"index.html":""),"utf8");
const jobs = [], redirects = [], checks = [], external = new Set(), internal = new Map(), broken = [];
for (const [i,url] of routes.entries()) {
  if (include.length && !include.includes(i)) continue;
  const page = html(url);
  const redirect = page.match(/http-equiv="refresh".*?url=([^"]+)/i)?.[1];
  if (redirect || url.startsWith("/google")) redirects.push({i,url,redirect});
  else for (const w of [1440,390]) jobs.push({i,url,w});
}
// Use full Chromium with the system GPU, including in headless mode.
const browser = await chromium.launch({channel:"chromium"});
const context = await browser.newContext({reducedMotion:"no-preference"});
const loadArt = async page=>page.evaluate(async()=>{
  await document.fonts.ready;
  await Promise.all([...document.images].filter(img=>img.currentSrc||img.src).map(img=>{
    img.loading="eager";return img.decode().catch(()=>{});
  }));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
});
async function sweep() {
  const page=await context.newPage();
  page.setDefaultTimeout(12500);
  let record;
  page.on("console",msg=>{
    if (!record) return;
    if (msg.type()==="error") record.errors.push(msg.text().slice(0,400));
    if (msg.type()==="warning") record.warnings.push(msg.text().slice(0,360));
    if (/Using mineral fallback/i.test(msg.text())) record.errors.push(msg.text());
  });
  page.on("pageerror",err=>record?.errors.push(err.message));
  page.on("response",res=>{ if (res.status()>=400) record?.errors.push(res.status()+" "+res.url()); });
  while(jobs.length){
    const {i,url,w}=jobs.shift();
    const key=String(i).padStart(3,"0")+"-"+w;
    record={i,url,w,key,errors:[],warnings:[],states:{},missing:[],outside:[]};
    const shot = async (name)=>{
      const size=await page.evaluate(()=>{
        const doc=document.documentElement;
        return {overflow:Math.max(0,doc.scrollWidth-innerWidth),height:doc.scrollHeight,y:scrollY};
      });
      record.states[name]=size;
      await page.screenshot({path:join(root,key+"-"+name+".jpg"),type:"jpeg",quality:84,caret:"hide"});
    };
    try {
      await page.setViewportSize({width:w,height:w===390?844:900});
      await page.emulateMedia({reducedMotion:"no-preference"});
      const response=await page.goto(base+url,{waitUntil:"domcontentloaded"});
      record.status=response.status();
      if (url!=="/games/wbwwb/play/") await page.waitForSelector("#masthead[data-ready]");
      await loadArt(page);
      if (url==="/") await page.waitForTimeout(780);
      await shot("top");
      const audit=await page.evaluate(()=>{
        const rendered=el=>el.getClientRects().length>0;
        const links=[...document.querySelectorAll("a[href],img[src],video[src],video[poster],source[src],track[src],iframe[src]")];
        const urls=links.flatMap(el=>["href","src","poster"].map(k=>el.getAttribute(k))).filter(u=>u&&!u.startsWith("data:"));
        const outside=[...document.querySelectorAll("h1,h2,h3,main a,main p,main button,main input,main select,figure,footer a")].filter(el=>{
          if(!rendered(el)||el.closest(".visually-hidden,.sr-only"))return false;
          const b=el.getBoundingClientRect();
          return b.width>5&&(b.x< -1 || b.right>innerWidth+1);
        }).map(el=>el.tagName+"."+el.className+" "+el.innerText?.slice(0,28));
        return {urls,outside,missing:[...document.images].filter(e=>!e.naturalWidth).map(i=>i.src),h1:document.querySelectorAll("h1").length,
          unlabeled:[...document.querySelectorAll("img:not([alt]),button")].filter(x=>rendered(x)&&!x.innerText.trim()&&!x.getAttribute("aria-label")&&!x.getAttribute("aria-labelledby")&&!x.hasAttribute("title")).map(x=>x.outerHTML.slice(0,100)),
          nav:document.querySelector("#masthead")?.clientHeight,heading:document.querySelector("h1")?.innerText.slice(0,96)};
      });
      for (const href of audit.urls) {
        const u = new URL(href,page.url());
        if(!u.protocol.startsWith("http"))continue;
        if(!u.href.startsWith(base+"/")&&!u.href.startsWith("https://aar246860.github.io/yflin_web/")) {external.add(u.href);continue;}
        const dest=decodeURIComponent(u.pathname.replace(/^\/yflin_web/,""));
        const target=join("dist",dest,dest.endsWith("/")?"index.html":"");
        const ref=dest+u.hash;
        if(internal.has(ref))continue;
        internal.set(ref,true);
        if(!existsSync(target))broken.push([url,ref,"missing"]);
        else if (u.hash.length>1 && target.endsWith(".html")) {
          const hash=decodeURIComponent(u.hash.slice(1));
          if(!html(dest).includes('id="'+hash+'"')&&!html(dest).includes('name="'+hash+'"'))broken.push([url,ref,"fragment"]);
        }
      }
      delete audit.urls;Object.assign(record,audit);
      await page.evaluate(()=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)/2,behavior:"instant"}));
      await page.waitForTimeout(100);
      await shot("mid");
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      let selector;
      if(url==="/publications/"){
        const sphere=page.locator(".sphere");
        await sphere.scrollIntoViewIfNeeded();
        const box=await sphere.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-box.width*.25,y+16,{steps:8});await page.mouse.up();
        await page.waitForTimeout(720);
        record.selection=await page.locator("#research-wall").getAttribute("data-selected");
        selector=".art";
      } else if (url==="/xiaolin/") {
        await page.locator(".roster-tools button[value=new]").click();
        selector=".roster-tools button[value=new]";
      } else if (url==="/xiaolin/game-room/") {
        await page.locator("[data-game-start]").click();
        selector=".signal-cell";
      } else if (url==="/") {
        // The full-bleed film's centre is intentionally covered by the
        // mobile CTAs. Hover the actual control after testing the pulse.
        selector=".specimen__pulse";
        await page.locator(selector).click();
        await page.locator(".specimen[data-ready]").waitFor();
        await page.waitForTimeout(580);
      } else if (url==="/tools/"){
        await page.locator("[data-tool-filter]").nth(1).click();
        selector="[data-tool-filter]:nth-child(2)";
      } else if (url==="/search/") {
        await page.locator("#pf-query").fill("aquifer");
        await page.locator("#pf-results a").first().waitFor();
        selector="#pf-results a";
      } else if (url==="/concepts/lagging-theory/"){
        await page.locator("[data-preset]").last().click();
        selector="[data-ldl-demo] .ldl-demo__figure";
      } else if (url.startsWith("/publications/")){
        await page.locator("bibtex-citation summary").click();
        selector="bibtex-citation summary";
      } else if(url==="/games/wbwwb/play/") selector="main button:visible";
      else selector="main a:visible,main button:visible,main summary:visible,main input:visible";
      const el=page.locator(selector).first();
      if(await el.count()){
        if(url!=="/")await el.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
        await el.hover();
        record.active=selector;
      } else record.active="no target";
      await page.waitForTimeout(125);
      await shot("active");
      await page.mouse.move(0,0);
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      await page.waitForTimeout(85);
      await shot("reduce");
    } catch(err) {record.errors.push(String(err).slice(0,550));}
    checks.push(record);
    writeFileSync(join(root,key+".json"),JSON.stringify(record,null,2));
    if(record.errors.length||checks.length%20===0)console.log(checks.length,key,record.errors.join(" ").slice(0,120));
    record=null;
  }
  await page.close();
}
try {
 await Promise.all(Array.from({length:Number(process.env.WORKERS||5)},sweep));
 const page=await context.newPage();
 for(const r of redirects) {
   const response=await page.goto(base+r.url,{waitUntil:"domcontentloaded"});
   if(r.redirect)await page.waitForURL(u=>u.pathname===r.redirect,{timeout:6000});
   r.status=response?.status();r.destination=new URL(page.url()).pathname;
   if(r.redirect)await page.screenshot({path:join(root,r.i+"-redirect.jpg"),type:"jpeg"});
 }
} finally {
 await browser.close();
 checks.sort((a,b)=>a.i-b.i||b.w-a.w);
 const summary={pages:checks.length,images:checks.reduce((c,x)=>c+Object.keys(x.states).length,0),errors:checks.flatMap(x=>x.errors),warnings:checks.flatMap(x=>x.warnings),missing:checks.flatMap(x=>x.missing),overflow:checks.filter(x=>Object.values(x.states).some(v=>v.overflow)).map(x=>x.key),outside:checks.filter(x=>x.outside.length).map(x=>x.key),internal:internal.size,broken,redirects,external:[...external].sort()};
 writeFileSync(join(root,"results.json"),JSON.stringify({summary,checks},null,2));
 console.log(JSON.stringify({...summary,external:external.size,redirects:redirects.length},null,2).slice(0,1400));
 if(summary.errors.length||summary.warnings.some(x=>/WebGL|GL_INVALID|GPU stall/i.test(x))||summary.missing.length||summary.overflow.length||broken.length)process.exitCode=1;
}
