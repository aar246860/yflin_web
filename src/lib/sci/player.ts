import { studies, type PilotId, type SceneKey } from "./catalog";
import { unit } from "../../utils/juice.js";

export interface Board {
  svg: SVGSVGElement;
  ctx: CanvasRenderingContext2D;
  note: HTMLElement;
}
export type Render = (t:number, a:number, b:number, act:number)=>string;
export type Build = (left:Board,right:Board)=>Render;
const loaders = {
  island: () => import("./lens-view"),
  drainage: () => import("./drain-view"),
  oscillation: () => import("./wave-view"),
} satisfies Record<SceneKey,()=>Promise<{build:Build}>>;
const stamp = (sec:number)=>Math.floor(sec/60)+":"+String(Math.floor(sec)%60).padStart(2,"0");
const mounted = new WeakSet<HTMLElement>();

export function installScience(){
  const main=document.querySelector("main");
  const stages=main?.querySelectorAll<HTMLElement>("[data-sci]");
  if (!main||!stages?.length||mounted.has(main)) return;
  mounted.add(main);
  const controller=new AbortController(), {signal}=controller;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const hub=main.querySelector<HTMLElement>("[data-publication-hub]");
  const blocked=()=>document.hidden || hub?.hasAttribute("data-preview-paused") || !!main.querySelector("dialog[open]");
  let current:HTMLElement|undefined, frame=0, last=0;
  const entries=new Map<HTMLElement,{ratio:number;wants:boolean;manual:boolean;tick:(dt:number)=>void;resize?:()=>void;button:HTMLButtonElement;ready:boolean}>();
  function stop(){
    cancelAnimationFrame(frame);frame=0;last=0;
    if(current){
      const button=entries.get(current)!.button;
      button.setAttribute("aria-label","Play");
      current.dataset.playing="false";
    }
    current=undefined;
  }
  function loop(now:number){
    frame=0;
    if(!current || blocked() || signal.aborted) {stop();return;}
    const dt=last?Math.min(.08,(now-last)/1000):0;
    last=now;
    entries.get(current)!.tick(dt);
    if(current&&!frame)frame=requestAnimationFrame(loop);
  }
  function sync(){
    if(signal.aborted)return;
    let best:HTMLElement|undefined, priority=0;
    if(!blocked())for(const [el,e] of entries){
      const score=(e.manual?2:0)+e.ratio;
      if(e.ready&&e.wants&&e.ratio>0&&(e.manual||e.ratio>=.44)&&score>priority){best=el;priority=score}
    }
    if(current===best)return;
    stop();
    if(best){
      current=best;
      current.dataset.playing="true";
      entries.get(best)!.button.setAttribute("aria-label","Pause");
      frame=requestAnimationFrame(loop);
    }
    hub?.toggleAttribute("data-science-active",!!best);
    hub?.dispatchEvent(new Event("science-playback"));
  }
  const observer=new IntersectionObserver(changes=>{
    for(const e of changes){
      const root=e.target as HTMLElement, entry=entries.get(root);
      if(!entry)continue;
      const entering=!entry.ratio;
      entry.ratio=e.isIntersecting?e.intersectionRatio:0;
      if(entering&&entry.ratio>0)entry.resize?.();
      if(entering&&entry.ratio>0&&!root.hasAttribute("data-mounting")){
        // The globe above the gallery can expand between the observer's
        // snapshot and delivery. Check the settled layout before importing.
        requestAnimationFrame(()=>{
          if(signal.aborted||!entry.ratio||!root.isConnected||root.hasAttribute("data-mounting"))return;
          const rect=root.getBoundingClientRect();
          if(rect.top>=innerHeight||rect.bottom<=0||rect.left>=innerWidth||rect.right<=0)return;
          root.dataset.mounting="";
          void mount(root).catch(()=>{
            // Keep the original illustration, source and MP4 available.
            root.dataset.fallback="";
            observer.unobserve(root);
          });
        });
      }
    }
    sync();
  },{threshold:[0,.05,.25,.44,.55,.7,.85,1]});
  async function mount(root:HTMLElement){
    const id=root.dataset.sci as PilotId;
    const lab=root.dataset.scene==="lab" ? await import("./lab/view") : null;
    const item=lab ? lab.presentation(id) : studies[id];
    const build:Build=lab ? lab.create(id) : (await loaders[studies[id].scene]()).build;
    if(signal.aborted||!root.isConnected)return;
    const state=entries.get(root)!;
    const find=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!;
    const panes=[...root.querySelectorAll<HTMLElement>(".sci-pane")];
    const boards=panes.map(pane=>{
      const ctx=pane.querySelector("canvas")!.getContext("2d");
      if(!ctx)throw new Error("Canvas unavailable");
      return {svg:pane.querySelector("svg")!,ctx,note:pane.querySelector<HTMLElement>("[data-pane-note]")!};
    });
    const draw=build(boards[0],boards[1]);
    const scrub=find<HTMLInputElement>(".sci-scrub");
    const actuators=[...root.querySelectorAll<HTMLInputElement>("[data-param]")];
    const chapters=[...root.querySelectorAll<HTMLButtonElement>("[data-act]")];
    const story=find(".sci-story"),value=find("[data-reading]"),clock=find("[data-stamp]");
    find("[data-metric]").textContent=item.scene==="lab"?item.metric:({island:"Lens depth at well",drainage:"Drawdown at 10 m",oscillation:"Phase lag"})[item.scene];
    let act=-1,t=reduced.matches ? .95 : .1;
    state.wants=!reduced.matches;
    function paint(){
      if(signal.aborted || !state.ratio || boards.some(({ctx})=>!ctx.canvas.width||!ctx.canvas.height))return;
      const next=Math.min(2,Math.floor(t*3));
      if(next!==act){
        act=next;
        for(let i=0;i<3;i++)chapters[i].setAttribute("aria-current",i===act?"step":"false");
        story.textContent=item.story[act];
        if(!reduced.matches && current===root) {
          story.getAnimations().forEach(a=>a.cancel());
          story.animate([{opacity:.56,translate:"0 4px"},{opacity:1,translate:"0"}],
            {duration:320,easing:"cubic-bezier(.16,1,.3,1)"});
        }
      }
      const duration=item.duration;
      const reading=draw(t,actuators[0].valueAsNumber,actuators[1].valueAsNumber,act);
      if(reading!==value.textContent)value.textContent=reading;
      root.dataset.t=t.toFixed(4);
      scrub.value=t.toFixed(3);
      scrub.style.setProperty("--progress",t*100+"%");
      const time=stamp(t*duration)+" / "+stamp(duration);
      if(time!==clock.textContent){clock.textContent=time;scrub.setAttribute("aria-valuetext",time)}
    }
    function resize(){
      if(!state.ratio || signal.aborted)return;
      const ratio=Math.min(devicePixelRatio||1,3);
      for(const {ctx} of boards){
        const c=ctx.canvas, box=c.getBoundingClientRect();
        if(box.width<1||box.height<1)return;
        const w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
        if(c.width!==w)c.width=w;
        if(c.height!==h)c.height=h;
        ctx.setTransform(c.width/480,0,0,c.height/260,0,0);
      }
      paint();
    }
    const size=new ResizeObserver(resize);
    function params(){
      for(const [i,el] of actuators.entries()){
        const [,suffix,min,max,step]=item.controls[i];
        const label=el.valueAsNumber.toFixed(step<.1?2:step<1?1:0)+(suffix?" "+suffix:"");
        el.closest("label")!.querySelector("output")!.textContent=label;
        el.setAttribute("aria-valuetext",label);
        el.style.setProperty("--progress",100*(el.valueAsNumber-min)/(max-min)+"%");
      }
    }
    function manual(){
      state.manual=true;state.wants=false;sync();
    }
    state.tick=dt=>{
      t=unit(t+dt/item.duration);
      paint();
      if(t>=1)manual();
    };
    state.button.addEventListener("click",()=>{
      if(current===root){manual();return}
      if(t>=1)t=0;
      entries.forEach(s=>{if(s.manual)s.wants=false;});
      state.manual=true;state.wants=true;
      if(hub?.hasAttribute("data-preview-paused"))hub.querySelector<HTMLButtonElement>("[data-preview-toggle]")?.click();
      sync();
    },{signal});
    scrub.addEventListener("input",()=>{manual();t=scrub.valueAsNumber;paint()},{signal});
    chapters.forEach((button,i)=>button.addEventListener("click",()=>{
      manual();t=[.1,.5,.86][i];paint();
    },{signal}));
    for(const el of actuators)el.addEventListener("input",()=>{params();paint()},{signal});
    find("[data-reset-scene]").addEventListener("click",()=>{
      manual();t=reduced.matches ? .95 : .1;
      actuators.forEach((el,i)=>el.value=String(item.controls[i][5]));
      params();paint();
    },{signal});
    reduced.addEventListener("change",()=>{
      state.wants=!reduced.matches && !state.manual;
      if(reduced.matches)t=.95;
      else if(!state.manual)t=.1;
      sync();paint();
    },{signal});
    signal.addEventListener("abort",()=>size.disconnect(),{once:true});
    params();
    root.dataset.mounted="";
    find(".sci-live").hidden=false;
    state.resize=resize;
    resize();size.observe(panes[0]);
    for (const {ctx} of boards) ctx.canvas.addEventListener("contextrestored", resize, {signal});
    state.ready=true;
    sync();
  }
  for(const root of stages){
    entries.set(root,{ratio:0,wants:!reduced.matches,manual:false,ready:false,tick:()=>{},button:root.querySelector("button.sci-play")!});
    observer.observe(root);
  }
  hub?.addEventListener("previews-change",sync,{signal});
  document.addEventListener("visibilitychange",sync,{signal});
  const dialogs=new MutationObserver(sync);
  for(const d of main.querySelectorAll("dialog"))dialogs.observe(d,{attributes:true,attributeFilter:["open"]});
  document.addEventListener("astro:before-swap",()=>{
    controller.abort();stop();observer.disconnect();dialogs.disconnect();entries.clear();mounted.delete(main);
  },{once:true});
}
