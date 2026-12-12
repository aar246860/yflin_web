// node --experimental-strip-types scripts/atlas-check.mjs [wave or 0] [output directory]
import {chromium,expect} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
import {experiments} from "../src/lib/sci/lab/registry.ts";
const wave=Number(process.argv[2]||0),dir=process.argv[3]||"../delivery/wave"+wave;
const base=process.env.AUDIT_BASE||"http://127.0.0.1:4321/yflin_web";
const browser=await chromium.launch({channel:"chromium"});
const reports=[],errors=[];
mkdirSync(dir,{recursive:true});
try{
  await Promise.all([1440,390].map(async width=>{
    const mobile=width===390;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
    page.setDefaultTimeout(7000);
    page.on("console",msg=>{if(["warning","error"].includes(msg.type()))errors.push(msg.text())});
    page.on("pageerror",e=>errors.push(String(e)));
    await page.goto(base+"/publications/");
    const links=await page.locator("[data-study-link]").evaluateAll(els=>Object.fromEntries(els.map(e=>[e.dataset.studyLink,e.href])));
    expect(Object.keys(links)).toHaveLength(experiments.length+3);
    for(const s of experiments.filter(x=>!wave||x.wave===wave)){
      const id=s.id;
      await page.goto(links[id],{waitUntil:"domcontentloaded"});
      const root=page.locator('[data-sci="'+id+'"]');
      await root.evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
      await expect(root).toHaveAttribute("data-mounted","");
      await expect(root).toHaveAttribute("data-t","0.9500");
      await expect(root.locator('.sci-links a[href$=".mp4"]')).toHaveCount(1);
      await page.evaluate(()=>document.fonts.ready);
      const shots=[];
      for(const t of [.1,.4,.7,.95]){
        await root.locator(".sci-scrub").fill(String(t));
        const clip=await root.evaluate(e=>{
          const b=e.getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height};
        });
        const name=id+"-"+width+"-"+Math.round(100*t)+".png";
        await page.screenshot({path:dir+"/"+name,fullPage:true,clip});
        shots.push(name);
      }
      const stats=await root.evaluate(e=>{
        const issues=new Set(),sliders=[...e.querySelectorAll("[data-param]")],scrub=e.querySelector(".sci-scrub");
        let states=0;
        const set=(el,v)=>{el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}))};
        for(const ends of ["initial","min min","min max","max min","max max"]){
          if(ends!=="initial")ends.split(" ").forEach((key,i)=>set(sliders[i],sliders[i][key]));
          for(const t of [...Array.from({length:21},(_,i)=>i/20),.333,.334,.666,.667]){
            set(scrub,t);states++;
            if(document.documentElement.scrollWidth>innerWidth||e.scrollWidth>e.clientWidth)issues.add("overflow");
            if(/NaN|Infinity|undefined/.test(e.innerHTML))issues.add("nonfinite");
            for(const board of e.querySelectorAll(".sci-board")){
              const labels=[],r=board.getBoundingClientRect();
              for(const el of board.querySelectorAll("text")){
                const box=el.getBoundingClientRect();
                if(box.left<r.left-.5||box.right>r.right+.5||box.top<r.top-.5||box.bottom>r.bottom+.5)issues.add("outside "+el.textContent);
                for(const [b,label] of labels)if(Math.min(b.right,box.right)-Math.max(b.left,box.left)>1&&Math.min(b.bottom,box.bottom)-Math.max(b.top,box.top)>1)issues.add("overlap "+label+" / "+el.textContent);
                labels.push([box,el.textContent]);
              }
              for(const line of board.querySelectorAll("path[data-part]")){
                const k=line.dataset.part;
                if(k==="cursor")continue;
                const a=line.getBBox(),[l,u,w,h]=k==="field"?[0,0,480,260]:[70,48,384,156];
                if(a.x<l-.05||a.y<u-.05||a.x+a.width>l+w+.05||a.y+a.height>u+h+.05)issues.add("curve "+k);
              }
            }
          }
        }
        return {states,issues:[...issues]};
      });
      await root.locator("[data-reset-scene]").click();
      await root.locator('[data-act="1"]').click();
      await expect(root).toHaveAttribute("data-t","0.5000");
      await root.locator(".sci-play").click();
      await expect(root).toHaveAttribute("data-playing","true");
      await page.locator("[data-preview-toggle]").click();
      await expect(root).toHaveAttribute("data-playing","false");
      await page.locator("[data-preview-toggle]").click();
      await expect(root).toHaveAttribute("data-playing","true");
      await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      if(await root.evaluate(e=>e.getBoundingClientRect().top>=innerHeight))await expect(root).toHaveAttribute("data-playing","false");
      reports.push({id,width,url:links[id],shots,...stats});
      console.log(width,id,stats.issues.slice(0,6));
    }
    await page.close();
  }));
  expect(errors).toEqual([]);
  expect(reports.flatMap(r=>r.issues)).toEqual([]);
}finally{
  writeFileSync(dir+"/results.json",JSON.stringify({reports,errors},null,2));
  await browser.close();
}
