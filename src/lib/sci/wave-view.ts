import {kernel,wave,rw,observation,peak} from "./oscillation";
import type {Build} from "./player";
import {ink,blue,muted,water,paper,dashed,line,label,rect,arrow,screen,dot,marker,range,trace,setup,update,f} from "./drawing";
const mid=239,depth=90,scale=36,obs=mid+observation*scale;
const xx=(t:number)=>60+390*t;
const yy=(drawdown:number)=>163-330*drawdown;
const rate=(t:number)=>60-20*Math.sin(4*Math.PI*t);
export const build:Build=(section,plot)=>{
  const set=setup(section,"opt",`
    ${rect(16,126,448,17,"#d6d4c9")}${rect(16,126,448,17,"url(#@rock)")}
    ${rect(16,225,448,12,"#d6d4c9")}${rect(16,225,448,12,"url(#@rock)")}
    ${rect(16,143,448,82,"url(#@sand)",'opacity=".62"')}
    ${line("M16 126H464M16 143H464M16 225H464")}
    ${label(23,119,"Confining bed","start","halo")}
    ${label(23,212,"Aquifer","start","halo")}
    ${line("M16 90H464",muted,1,dashed)}
    ${label(23,83,"Static head","start","axis")}
    <path data-part="head" stroke="${blue}" stroke-width="1.35" fill="none"/>
    <g data-part="skin">
      ${rect(mid-19,143,38,82,"#d2c8b7")}
      ${rect(mid-19,143,38,82,"url(#@rock)")}
      ${line("M220 143V225M258 143V225",ink,1)}
    </g>
    ${screen(mid,19,225,144,222)}
    ${rect(mid-5,depth,10,224-depth,water,'data-part="column"')}
    ${screen(obs,43,200,174,199)}
    ${rect(obs-5,depth,10,199-depth,water,'data-part="sensor"')}
    ${dot(obs,depth,4).replace("<circle",'<circle data-part="probe"')}
    <path data-part="forcing" marker-end="url(#@arrow)" stroke="${blue}" stroke-width="1.5" fill="none"/>
    <text x="214" y="26" text-anchor="end" data-part="word" class="key">Extract</text>
    ${label(obs-7,27,"Probe","middle")}
    ${line("M251 44H336m-85 -3v6m85 -6v6")}
    ${label(294,38,"3 m","middle","axis")}
    ${line("M186 176h33")}
    <text x="469" y="65" text-anchor="end" data-part="amplitude" class="axis"></text>
    ${label(180,181,"Skin","end","halo")}
    ${label(240,254,"Fully penetrating screen","middle","axis")}
  `);
  const chart=setup(plot,"waves",`
    ${label(15,18,"Q (L/min)","start","axis")}
    ${label(450,18,"+ extraction","end","axis")}
    ${line("M60 35V83M60 60H450M60 106V219M60 163H450",muted,1)}
    ${label(48,45,"+2","end","axis")}${label(48,85,"−2","end","axis")}
    ${label(48,119,"150","end","axis")}${label(48,168,"0","end","axis")}${label(48,217,"−150","end","axis")}
    ${line("M60 113.5H450M60 212.5H450","#bbcfd6",.85,dashed)}
    ${label(58,101,"s (mm)","start","axis")}
    ${range(5,i=>line(`M${xx(i/4)} 35V83M${xx(i/4)} 107V220`,"#bdd0d6",.75)+label(xx(i/4),237,String(i/2),"middle","axis"))}
    ${label(255,255,"Cycles","middle","axis")}
    ${line('M189 95h22',blue,1.5)}${label(217,100,"With skin","start","key")}
    ${line("M325 95h22",muted,1.2,dashed)}${label(353,100,"Skin-free")}
    ${line(trace(200,i=>xx(i/200),i=>rate(i/200)),ink,1.2)}
    <path data-part="compare" fill="none" stroke="${muted}" stroke-width="1.4" ${dashed}/>
    <path data-part="base" stroke="${blue}" fill="none" stroke-width="1.4" opacity=".23"/>
    ${marker("active")}
    <g data-part="delay">
      <path data-part="interval" stroke="${blue}" stroke-width="1.2" fill="none"/>
      <path data-part="projection" stroke="${blue}" stroke-width="1" stroke-opacity=".43" stroke-dasharray="3 3" fill="none"/>
      <circle data-part="peak" r="2.9" fill="${paper}" stroke="${blue}" stroke-width="1.4"/>
      <text data-part="angle" class="axis" y="27" text-anchor="middle"></text>
    </g>
    <g data-part="cursor">${line("M0 32V85M0 107V219",blue,1,dashed)}
    ${dot(0,0,4.5,ink).replace("<circle",'<circle data-part="input"')}
    ${dot(0,0,5).replace("<circle",'<circle data-part="output"')}</g>
  `);
  let lastPeriod=0,lastSkin=-1, response=wave(75,4),reference=wave(75,0,0);
  let field:ReturnType<typeof kernel>[]=[];
  return (t,period,skin,act)=>{
    if(lastPeriod!==period||lastSkin!==skin){
      response=wave(period,skin);
      if(lastPeriod!==period){
        reference=wave(period,0,0);
        field=Array.from({length:226},(_,i)=>kernel(Math.max(rw,i/scale),period));
      }
      lastPeriod=period;lastSkin=skin;
      chart("compare",{d:trace(400,i=>xx(i/400),i=>yy(reference.values[i]))});
      chart("base",{d:trace(400,i=>xx(i/400),i=>yy(response.values[i]))});
      const start=xx(.125),delay=195*response.lag/360;
      // The first harmonic and the nonlinear maximum need not coincide.
      // Follow the phase line vertically and finish at the plotted maximum.
      const firstCycle=response.values.slice(0,200);
      const peakValue=Math.max(...firstCycle);
      const peakX=xx(firstCycle.indexOf(peakValue)/400), peakY=yy(peakValue);
      const phaseX=start+delay;
      chart("interval",{d:`M${start} 38V31H${f(phaseX)}`});
      chart("projection",{d:`M${f(phaseX)} 31V${f(peakY-8)}L${f(peakX)} ${f(peakY)}`});
      chart("peak",{cx:peakX,cy:peakY});
      set("amplitude",{text:"A₁ "+(response.amplitude*1000).toFixed(1)+" mm"});
      chart("angle",{text:response.lag.toFixed(1)+"°",x:start+delay/2});
    }
    const now=response.sample(2*t);
    const c=section.ctx;
    c.clearRect(0,0,480,260);
    const g=c.createLinearGradient(16,0,464,0);
    for(let i=0;i<=224;i++){
      const s=now.at(field[Math.abs(i*2+16-mid)].k);
      const v=Math.tanh(s*6);
      g.addColorStop(i/224,`rgb(${Math.round(173-58*v)},${Math.round(207-34*v)},${Math.round(218-24*v)})`);
    }
    c.fillStyle=g;c.fillRect(16,143,448,82);
    // Positive extraction makes the local Darcy flux point towards the well.
    // The sign of -r ds/dr is evaluated at each arrow, not copied from Q.
    for(const dir of [-1,1])for(let k=0;k<5;k++){
      const r=39+k*39, v=now.at(field[r].d), a=dir*Math.sign(v);
      const len=Math.min(22,Math.abs(v)*310);
      if(len<4.5)continue;
      c.beginPath();
      for(const py of [157,191]){
        const x=mid+dir*r;
        c.moveTo(x+a*len/2,py);c.lineTo(x-a*len/2,py);
        c.moveTo(x-a*(len/2-4),py-2.7);c.lineTo(x-a*len/2,py);c.lineTo(x-a*(len/2-4),py+2.7);
      }
      c.lineWidth=1.2;c.strokeStyle="#275d72";c.stroke();
    }
    const level=depth+now.well*26, sensor=depth+now.probe*26;
    set("head",{d:trace(448,i=>16+i,i=>depth+26*now.at(field[Math.abs(i+16-mid)].k))});
    set("column",{y:level,height:224-level});
    set("sensor",{y:sensor,height:199-sensor});set("probe",{cy:sensor});
    set("forcing",{d:now.Q>0?"M239 62V6":"M239 6V62",opacity:Math.min(1,Math.abs(now.Q/peak)*4)});
    set("word",{text:Math.abs(now.Q)<.00001?"Turning":now.Q>0?"Extraction":"Injection"});
    set("skin",{opacity:act===0?.6:1});
    const value=yy(now.probe);
    const graph=plot.ctx;
    graph.clearRect(0,0,480,260);
    graph.beginPath();
    for(let i=0;i<=400*t;i++)graph.lineTo(xx(i/400),yy(response.values[i]));
    for(let i=Math.floor(400*t);i>=0;i--)graph.lineTo(xx(i/400),yy(reference.values[i]));
    graph.closePath();
    graph.fillStyle=act===2?"#b0d4dd":"#e0edef";graph.fill();
    chart("cursor",{transform:`translate(${f(xx(t))} 0)`});
    chart("input",{cy:rate(t)});chart("output",{cy:value});
    chart("active",{d:trace(Math.floor(400*t),i=>xx(i/400),i=>yy(response.values[i]))+`L${f(xx(t))} ${f(value)}`});
    chart("compare",{opacity:act===2?1:.46});chart("delay",{opacity:act===2?1:0});
    update(section.note,(now.Q*1000).toFixed(2)+" L/min");
    update(plot.note,(now.probe*1000).toFixed(1)+" mm");
    return response.lag.toFixed(1)+"°";
  };
};
