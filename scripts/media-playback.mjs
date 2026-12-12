import {chromium,expect} from "@playwright/test";
import {writeFileSync} from "node:fs";
const browser=await chromium.launch({channel:"chromium"});
const base=process.env.AUDIT_BASE||"http://127.0.0.1:4321/yflin_web";
const report={errors:[],films:[],originals:[]};
try{
  const page=await browser.newPage({reducedMotion:"reduce"});
  page.on("pageerror",e=>report.errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")report.errors.push(m.text())});
  await page.goto(base+"/publications/");
  const items=await page.locator(".publication-record").evaluateAll(cards=>cards.flatMap(card=>{
    const a=card.querySelector("a[data-video-tile]");if(!a)return [];
    return [{url:a.href,caption:a.dataset.captions,native:!!card.querySelector("[data-study-link]")}];
  }));
  expect(items).toHaveLength(41);
  expect(items.filter(i=>i.native)).toHaveLength(34);
  const check=async(url,original)=>{
    return page.evaluate(async({url,original})=>{
      const v=document.createElement("video");v.muted=true;v.playsInline=true;
      v.src=url;v.loop=true;document.body.appendChild(v);
      const wait=event=>new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error("missing "+event+" "+url)),6500);
        v.addEventListener(event,()=>{clearTimeout(timer);resolve(true)},{once:true});
      });
      await v.play();
      const duration=v.duration,width=v.videoWidth;
      const seeking=wait("seeked");v.currentTime=duration*.5;await seeking;
      if(!original){
        const seekingEnd=wait("seeked");v.currentTime=duration-.13;await seekingEnd;
        await new Promise(resolve=>setTimeout(resolve,420));
        if(v.currentTime>duration*.5||v.paused)throw Error("loop failed "+url);
      }
      v.pause();v.removeAttribute("src");v.load();v.remove();
      return {duration,width};
    },{url,original});
  };
  for(const key of ["aquifer","well","lag","energy","coast","data"]){
    for(const ext of ["mp4","webm"]){
      const url=base+"/media/mineral/"+key+"."+ext;
      const result=await check(url,false);
      expect(result.duration).toBeCloseTo(key==="aquifer"?6:5,1);
      report.films.push({key,ext,...result});
    }
  }
  for(const item of items){
    const playback=await check(item.url,true);
    expect(playback.width).toBeGreaterThan(0);
    if(item.caption){
      const response=await page.request.get(new URL(item.caption,base).href);
      expect(response.status()).toBe(200);expect(await response.text()).toContain("WEBVTT");
    }
    report.originals.push({...item,...playback});
  }
  expect(report.errors).toEqual([]);
  console.log(report.films.length,"loop and seek checks",report.originals.length,"originals",report.originals.filter(x=>x.caption).length,"caption files");
}finally{writeFileSync(process.argv[2]||"../delivery/playback.json",JSON.stringify(report,null,2));await browser.close()}
