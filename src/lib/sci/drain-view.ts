import type { Build } from "./player";
import {response,minutes,radial,interpolate,probeR,count,near,b,type Profile} from "./drainage";
import {ink,blue,muted,paper,dashed,line,range,label,rect,marker,dot,screen,arrow,setup,trace,update,f} from "./drawing";

const X=228, scale=3.25, obs=X+scale*probeR, datum=74, base=222;
const a=72,w=383,bottom=208,height=154;
const first=Math.log(20)/Math.log(86400);
export const physicalTime=(t:number)=>first+(1-first)*t;
const x=(t:number)=>a+t*w;
const y=(s:number)=>bottom-height*(Math.log10(1000*s)+3)/6;
const tx=(minute:number)=>x(Math.log(minute)/Math.log(4320));
const classical=response(1,true);

function makeField(){
  const buffer=document.createElement("canvas");
  buffer.width=223;buffer.height=9;
  const painter=buffer.getContext("2d")!,pixels=painter.createImageData(223,9);
  return function field(c:CanvasRenderingContext2D,state:Profile,Q:number){
  c.clearRect(0,0,480,260);c.fillStyle="#cde1e4";c.fillRect(18,datum,444,base-datum);
  // Interpolate the computed radial head field between the vertical nodes.
  for(let j=0;j<223;j++){
    const r=Math.max(near,Math.abs(18+j*2-X)/scale);
    for(let k=0;k<9;k++){
      const v=Math.max(0,radial(state,r,k)*Q),p=(k*223+j)*4;
      const fade=1-Math.exp(-2.65*v);
      pixels.data[p]=205-146*fade;
      pixels.data[p+1]=225-91*fade;
      pixels.data[p+2]=228-70*fade;
      pixels.data[p+3]=255;
    }
  }
  painter.putImageData(pixels,0,0);
  c.save();c.beginPath();c.rect(18,datum,444,base-datum);c.clip();
  c.drawImage(buffer,17,datum-(base-datum)/16,446,(base-datum)*9/8);
  c.restore();
  // Draw iso-drawdown lines between adjacent radial stations.
  c.save();c.beginPath();c.rect(18,datum,444,base-datum);c.clip();
  for(const limit of [.025,.075,.15,.25,.4,.65,1,1.4]){
    c.beginPath();
    for(const side of [-1,1]){
      let first=true;
      for(let k=0;k<=80;k++){
        const z=k/10,i=Math.min(7,Math.floor(z)),u=z-i;
        let lo=near,hi=90;
        for(let pass=0;pass<14;pass++){
          const mid=(lo+hi)/2;
          const v=(radial(state,mid,i)*(1-u)+radial(state,mid,i+1)*u)*Q;
          if(v>limit)lo=mid;else hi=mid;
        }
        const xx=X+side*lo*scale,yy=datum+(base-datum)*z/8;
        if(first)c.moveTo(xx,yy);else c.lineTo(xx,yy);
        first=lo===near;
      }
    }
    c.strokeStyle="rgba(30,91,115,.44)";c.lineWidth=.95;c.stroke();
  }
  c.restore();
  };
}
export const build:Build=(section,plot)=>{
  const field=makeField();
  const set=setup(section,"drain",`
    <path data-part="air" fill="#e8dfcd"/>
    <path data-part="texture" fill="url(#@sand)"/>
    ${rect(18,base,444,13,"#e0d9c9")}${rect(18,base,444,13,"url(#@rock)")}
    ${line("M18 222H462")}
    ${label(240,252,"Impermeable base","middle","axis")}
    ${line("M18 74H462",muted,1,dashed)}
    ${marker("surface")}
    <path data-part="reference" fill="none" stroke="${muted}" stroke-width="1.3" ${dashed}/>
    ${screen(X,31,177,124,176)}
    ${arrow("M228 153V13")}
    ${label(210,21,"Q","end","key")}
    ${line("M18 42H462",ink,1,'data-part="land"')}
    ${line("M30 0h8m-4 0V74m-4 0h8",ink,1,'data-part="bracket"')}
    <text data-part="L" x="14" text-anchor="middle" font-style="italic" class="key halo">L</text>
    ${line(`M30 ${datum}h8m-4 0V${base}m-4 0h8`,ink,1)}
    ${label(14,(datum+base)/2+5,"b","middle","key halo")}
    ${label(26,35,"Unsaturated zone","start","halo")}
    ${label(447,167,"Saturated zone","end","halo")}
    ${line("M147 186H189L218 156")}
    ${label(141,191,"Screen","end","halo")}
    ${line(`M${obs} 74V222`,muted,1,"stroke-dasharray='2 4'")}
    <path data-part="leader" stroke="${ink}" fill="none" stroke-width="1"/>
    ${label(281,21,"10 m probe","start","halo")}
    <g data-part="pointer">${dot(obs,0,5)}</g>
    ${label(466,35,"Initial level","end","halo")}${line("M432 39V72",muted,1)}
    <g data-part="drain">${[117,157,301,345].map(x=>arrow(`M${x} 54v15`)).join("")}</g>
    ${line("M23 248h32.5m0 -4v8m-32.5 -8v8")}${label(62,252,"10 m","start","axis")}
  `);
  const chart=setup(plot,"chart",`
    ${line("M58 18H84",blue,1.5)}${label(90,23,"Thin zone","start","key")}
    ${line("M237 18H263",muted,1.25,dashed)}${label(269,23,"Instantaneous")}
    ${[.001,.01,.1,1,10,100,1000].map(v=>line(`M72 ${y(v/1000)}H455`,"#b8cbd2",.85)+label(64,y(v/1000)+5,String(v),"end","axis")).join("")}
    ${label(8,39,"s (mm)","start","axis")}
    ${[1,10,100,1000,4320].map(v=>line(`M${tx(v)} 54V212`,"#c6d5d9",.8)+label(tx(v),230,String(v),"middle","axis")).join("")}
    ${line("M72 54V208H455",ink,1.2)}
    ${label(257,253,"Time (min) · log–log","middle","axis")}
    <path data-part="classic" stroke="${muted}" fill="none" stroke-width="1.3" ${dashed}/>
    <path data-part="guide" stroke="${blue}" opacity=".22" fill="none" stroke-width="1.3"/>
    ${marker("line")}
    <g data-part="cursor">${line("M0 55V208",blue,.95,dashed)}${dot(0,0,5,blue,paper).replace("<circle",'<circle data-part="point"')}</g>
  `);
  let thickness=0,flow=0,data:Profile[]=[];
  let values:number[]=[],reference:number[]=[];
  return (t,L,Q,act)=>{
    if(L!==thickness||Q!==flow){
      if(L!==thickness)data=response(L);
      values=Array.from({length:count+1},(_,i)=>radial(interpolate(data,physicalTime(i/count)),probeR)*Q);
      const coords=(i:number)=>x(i/count);
      chart("guide",{d:trace(count,coords,i=>y(values[i]))});
      reference=Array.from({length:count+1},(_,i)=>radial(interpolate(classical,physicalTime(i/count)),probeR)*Q);
      chart("classic",{d:trace(count,coords,i=>y(reference[i]))});
      const ground=datum-17-L*8;
      set("land",{d:`M18 ${ground}H462`});
      set("bracket",{d:`M30 ${ground}h8m-4 0V74m-4 0h8`});
      set("L",{y:(ground+datum)/2+5});
      thickness=L;flow=Q;
    }
    const state=interpolate(data,physicalTime(t)),s=radial(state,probeR)*Q;
    const Y=datum+93*s;
    const profile=trace(222,i=>18+2*i,i=>datum+93*Q*radial(state,Math.abs(18+2*i-X)/scale));
    field(section.ctx,state,Q);
    const ground=datum-17-L*8;
    const fill=profile+`L462 ${ground}H18Z`;
    set("air",{d:fill});set("texture",{d:fill});
    set("surface",{d:profile});
    const ref=interpolate(classical,physicalTime(t));
    set("reference",{d:trace(222,i=>18+2*i,i=>datum+93*Q*radial(ref,Math.abs(18+2*i-X)/scale)),opacity:act===2?.86:0});
    set("pointer",{transform:`translate(0 ${Y})`});
    set("leader",{d:`M${obs} ${Y-6}V32L276 17`});
    set("drain",{opacity:Math.min(1,Math.max(0,(t-.26)*5)),transform:`translate(0 ${f((Y-datum)*.6)})`});
    chart("line",{d:trace(Math.floor(count*t),i=>x(i/count),i=>y(values[i]))+`L${f(x(t))} ${f(y(s))}`});
    chart("classic",{opacity:act===2?1:.56});
    chart("cursor",{transform:`translate(${f(x(t))} 0)`});
    chart("point",{cy:y(s)});
    const c=plot.ctx;
    c.clearRect(0,0,480,260);
    c.beginPath();
    for(let i=0;i<=count*t;i++)c.lineTo(x(i/count),y(values[i]));
    c.lineTo(x(t),y(s));c.lineTo(x(t),y(radial(ref,probeR)*Q));
    for(let i=Math.floor(count*t);i>=0;i--)c.lineTo(x(i/count),y(reference[i]));
    c.closePath();c.fillStyle=act===2?"#a5cfd9":"#d3e8ed";c.fill();
    const min=minutes(physicalTime(t));
    update(section.note,`L/b = ${(L/b).toFixed(3)}`);
    update(plot.note,(min<10?min.toFixed(2):min.toFixed(0))+" min");
    return (1000*s).toFixed(s<.0001?3:s<.001?2:1)+" mm";
  };
};
