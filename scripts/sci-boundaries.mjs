// After a production build and Astro preview: node scripts/sci-boundaries.mjs ../pilot/edges
import {chromium, expect} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const dir=process.argv[2]??"../pilot/edges";
const base=process.env.AUDIT_BASE||"http://127.0.0.1:4321/yflin_web";
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:"chromium"});
const results=[], errors=[];
const times=[...new Set([
  ...Array.from({length:41},(_,i)=>i/40),
  .332,.333,.334,.666,.667,.668,
  // Every marked node visited in the third act, including the endpoints.
  ...Array.from({length:29},(_,k)=>+(1-(k/28)**.25/3).toFixed(3))
])].sort((a,b)=>a-b);
try{
  for(const width of [1440,390]){
    const mobile=width===390;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,
      hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:"reduce"});
    page.on("pageerror",e=>errors.push(String(e)));
    page.on("console",m=>{if(m.type()==="error"||m.type()==="warning")errors.push(m.text())});
    await page.goto(base+"/publications/",{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>document.fonts.ready);
    const stages=page.locator("[data-sci]");
    await expect(stages).toHaveCount(3);
    for(const root of await stages.all()){
      const scene=await root.getAttribute("data-scene");
      await expect(root.getByRole("link",{name:"Paper details",exact:true})).toHaveCount(1);
      expect(await root.locator(".sci-links a").first().getAttribute("href")).toBe(await root.locator(".sci-cite a").getAttribute("href"));
      await root.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await expect(root).toHaveAttribute("data-mounted","");
      const section=root.locator(".sci-board").first();
      if(scene==="island"){
        await expect(root.locator(".scale-note")).toHaveText(["Water table vertically","exaggerated 5.6×"]);
        await expect(section.locator('[data-part="node"] text')).toHaveText("C");
      }
      if(scene==="drainage"){
        await expect(section.locator('[data-part="L"]')).toHaveText("L");
        await expect(section.getByText("b",{exact:true})).toHaveCount(1);
      }
      if(scene==="oscillation")await expect(root.locator('[data-part="angle"]')).toHaveText("76.6°");
      const inputs=root.locator("[data-param]");
      await expect(inputs).toHaveCount(2);
      for(const ends of [["min","min"],["min","max"],["max","min"],["max","max"]]){
        for(const [i,end] of ends.entries()){
          const input=inputs.nth(i);
          await input.press(end==="min"?"Home":"End");
          expect(+await input.inputValue()).toBe(+await input.getAttribute(end));
          await input.blur();
        }
        await root.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
        const stats=await root.evaluate((stage,steps)=>{
          const errors=new Set(),scrub=stage.querySelector(".sci-scrub");
          const scene=stage.dataset.scene;
          const boards=[...stage.querySelectorAll(".sci-board")];
          const param=[...stage.querySelectorAll("[data-param]")].map(x=>x.valueAsNumber);
          const part=name=>stage.querySelector('[data-part="'+name+'"]');
          const invalid=/NaN|Infinity|undefined/i;
          const curve=scene==="drainage"?["classic","guide","line"]:scene==="oscillation"?["base","compare","active"]:["table","base","natural"];
          const limits=scene==="drainage"?[72,455,54,208]:scene==="oscillation"?[60,450,106,219]:[51,440,0,227];
          const plotted={minY:Infinity,maxY:-Infinity};
          let maxOffset=0;
          function check(t){
            const fail=msg=>errors.add(t+" "+msg);
            scrub.value=String(t);
            scrub.dispatchEvent(new Event("input",{bubbles:true}));
            if(Math.abs(+stage.dataset.t-t)>.00051)fail("scrub time");
            if(invalid.test(stage.innerText)||invalid.test(stage.querySelector(".sci-panes").innerHTML))fail("nonfinite or missing value");
            if(document.documentElement.scrollWidth>innerWidth||stage.scrollWidth>stage.clientWidth)fail("overflow");
            for(const board of boards){
              const area=board.getBoundingClientRect(),svg=board.querySelector("svg");
              const canvas=board.querySelector("canvas");
              if(canvas.width<=0||canvas.height<=0||Math.abs(canvas.width-area.width*devicePixelRatio)>1)fail("canvas bounds");
              const labels=[];
              for(const el of svg.querySelectorAll("text")){
                if(el.closest('g[opacity="0"]')||el.getAttribute("opacity")==="0")continue;
                const r=el.getBoundingClientRect();
                if(r.left<area.left-1||r.right>area.right+1||r.top<area.top-1||r.bottom>area.bottom+1)fail("label out "+el.textContent);
                for(const [s,label] of labels){
                  if(Math.min(r.right,s.right)-Math.max(r.left,s.left)>1&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1)fail(label+" / "+el.textContent);
                }
                labels.push([r,el.textContent]);
              }
            }
            for(const key of curve){
              const path=part(key);
              const {x,y,width:w,height:h}=path.getBBox();
              if(![x,y,w,h].every(Number.isFinite)||!path.getAttribute("d"))fail("invalid "+key);
              if(x<limits[0]-.02||x+w>limits[1]+.02||y<limits[2]-.02||y+h>limits[3]+.02)fail("curve bounds "+key);
              plotted.minY=Math.min(plotted.minY,y);plotted.maxY=Math.max(plotted.maxY,y+h);
            }
            if(scene==="island"&&t>=.667){
              const n=part("node"),p=n.transform.baseVal.getItem(0).matrix;
              const point=n.querySelector("circle").getBoundingClientRect();
              if(!part("balance").textContent.includes("h²(C)")||part("check").getAttribute("opacity")!=="1")fail("coast reference");
              if(p.e<9||p.e>471||p.f<9||p.f>251||point.width<10)fail("coast lock");
            }
            if(scene==="drainage"){
              const box=part("bracket").getBBox(),center=box.y+box.height/2;
              if(Math.abs(+part("L").getAttribute("y")-5-center)>.01)fail("L not centered");
            }
            if(scene==="oscillation"&&t>=.667){
              const peak=part("peak"),X=+peak.getAttribute("cx"),Y=+peak.getAttribute("cy");
              const pts=part("base").getAttribute("d").match(/-?[\d.]+/g).map(Number);
              let lo=1;
              for(let j=3;j<400;j+=2)if(pts[j]<pts[lo])lo=j;
              const guide=part("projection"),end=guide.getPointAtLength(guide.getTotalLength());
              const bracket=part("interval"),origin=bracket.getPointAtLength(bracket.getTotalLength());
              const start=guide.getPointAtLength(0);
              if(Math.hypot(start.x-origin.x,start.y-origin.y)>.02)fail("guide detached from bracket");
              const offset=Math.max(Math.abs(Y-pts[lo]),Math.abs(X-pts[lo-1]),Math.abs(Y-end.y),Math.abs(X-end.x));
              maxOffset=Math.max(maxOffset,offset);
              if(offset>.02)fail("phase guide misses maximum");
              if(part("delay").getAttribute("opacity")!=="1")fail("guide not visible");
            }
          }
          for(const t of steps)check(t);
          check(.95);
          return {param,plotted,maxOffset,errors:[...errors],reading:stage.querySelector("[data-reading]").textContent};
        },times);
        const name=[scene,width,...ends].join("-");
        results.push({name,width,scene,ends,...stats});
        console.log(name,stats.param,stats.reading,stats.errors.length,stats.errors.slice(0,2));
        const box=await root.locator(".sci-panes").evaluate(async el=>{
          el.scrollIntoView({block:"center",behavior:"instant"});
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const r=el.getBoundingClientRect();return {x:r.left,y:r.top+scrollY,width:r.width,height:r.height};
        });
        await page.screenshot({fullPage:true,clip:box,path:join(dir,name+".png")});
      }
    }
    await page.close();
  }
  expect(results).toHaveLength(24);
  expect(errors).toEqual([]);
  expect(results.filter(x=>x.errors.length).map(x=>x.name)).toEqual([]);
}finally{
  writeFileSync(join(dir,"boundaries.json"),JSON.stringify({times,results,errors},null,2));
  await browser.close();
}
