// Run with an Astro preview at 127.0.0.1:4321 after the production build.
import {chromium,expect} from '@playwright/test';
import {writeFileSync,mkdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
const base=process.env.AUDIT_BASE||'http://127.0.0.1:4321/yflin_web';
const out=process.argv[2]||'../inspection/cinema';
mkdirSync(out,{recursive:true});
const routes=new Map([['projects','projects'],['team','people'],['people','people'],['field-notes','updates'],['xiaolin','arena'],['collaborate','collaborate'],['research-summary','summary'],['zh','summary']]);
const movies=['aquifer','well','lag','energy','coast','data'];
const browser=await chromium.launch({channel:'chromium'});
const results=[],errors=[];
try{
 for(const width of [1440,390]){
  const mobile=width===390;
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  p.setDefaultTimeout(8000);
  p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&/WebGL|GPU stall/.test(m.text())))errors.push(m.text())});
  p.on('pageerror',err=>errors.push(err.message));
  let playbackRequests=0;
  p.on('request',r=>{if(/\/media\/mineral\/.+\.(mp4|webm)/.test(r.url()))playbackRequests++});
  const run={width,plates:[],themeChecks:[],files:[]};
  results.push(run);
  const fits=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
  const go=async route=>{
    const response=await p.goto(base+'/'+route,{waitUntil:'domcontentloaded'});
    expect(response.status()).toBe(200);
    await p.evaluate(()=>document.fonts.ready);
    await fits();
  };
  const capture=async title=>p.screenshot({path:join(out,width+'-'+title+'.png')});
  for(const [route,key] of routes){
    await go(route+'/');
    const plate=p.locator('[data-plate="'+key+'"]');
    await expect(plate).toBeVisible();
    await expect(p.locator('h1')).toHaveCount(1);
    const image=plate.locator(':scope > img');
    const [w,h]=await image.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]});
    expect([w,h]).toEqual([1440,900]);
    expect(await plate.locator('video').count()).toBe(0);
    expect(statSync('public/media/plates/'+key+'.webp').size).toBeLessThan(120000);
    const rect=await plate.boundingBox();
    expect(rect.x).toBe(0);expect(rect.width).toBe(width);
    await capture(route);
    run.plates.push(route);
  }
  await go('');
  const stage=p.locator('[data-diorama]'),intro=stage.locator('video');
  await stage.locator('img').evaluate(i=>i.decode());
  const rect=await stage.boundingBox();
  expect(rect.x).toBe(0);expect(rect.width).toBe(width);
  await expect(intro).not.toHaveAttribute('src',/.+/);
  expect(playbackRequests).toBe(0);
  run.reducedMotionNoPreviewRequests=true;
  await capture('poster');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const playing=async v=>expect.poll(()=>v.evaluate(x=>!x.paused&&x.readyState>=2&&x.currentTime>0)).toBe(true);
  const stopped=async v=>{
    await expect.poll(()=>v.evaluate(x=>x.paused)).toBe(true);
    const t=await v.evaluate(x=>x.currentTime);
    await p.waitForTimeout(120);
    expect(Math.abs(t-await v.evaluate(x=>x.currentTime))).toBeLessThan(.002);
  };
  await playing(intro);await p.waitForTimeout(830);await capture('hero');
  await p.locator('.mineral').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
  await stopped(intro);
  for(const button of await p.locator('[data-film]').all()){
    const id=await button.getAttribute('data-film');
    await button.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
    await button.click();await p.waitForTimeout(570);
    const video=button.locator('video');
    await playing(video);await expect(button).toHaveAttribute('aria-pressed','true');
    expect(await video.evaluate(v=>[v.videoWidth,v.videoHeight])).toEqual([960,600]);
    expect(await p.locator('[data-film] video').evaluateAll(v=>v.filter(x=>!x.paused).length)).toBe(1);
    await capture(id);await fits();
    run.themeChecks.push(id);
  }
  await p.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
  await stopped(p.locator('[data-film="data"] video'));
  await expect.poll(()=>p.locator('[data-film] video').evaluateAll(v=>v.every(x=>x.paused))).toBe(true);
  run.stoppedOffScreen=true;
  for(const [i,key] of movies.entries()){
    for(const ext of ['mp4','webm','webp']){
      const size=statSync('public/media/mineral/'+key+'.'+ext).size;
      expect(size).toBeLessThan(i?800000:ext==='mp4'?3500000:2500000);
      run.files.push({key,ext,size});
    }
  }
  await p.close();console.log(width,run.plates.length,run.themeChecks.length,'passed');
 }
 expect(errors).toEqual([]);
}finally{
 await browser.close();
 writeFileSync(join(out,'report.json'),JSON.stringify({results,errors},null,2));
}
