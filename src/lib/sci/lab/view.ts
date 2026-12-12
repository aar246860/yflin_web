import {lookup} from "./registry.ts";
import type {Build,Board} from "../player";
import {setup,range,line,label,rect,ink,blue,dot,paper,muted,trace,dashed,update,screen,arrow} from "../drawing";
import type {Study,Result} from "./core.ts";
export {presentation} from "./registry.ts";
const tick=(n:number)=>Math.abs(n)<1e-9?"0":+n.toPrecision(3)+"";
const part=(key:string)=>'data-part="'+key+'"';
const guide=(d:string)=>line(d,"#becfd3",.85);
const X=(t:number)=>70+384*t;
const circle=(x:number,y:number,r:number,fill:string,stroke=ink)=>
  '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.3"/>';
function radialCursor(m:Result,t:number){
  const limit=Math.log10(10*m.aspect!)/3;
  const x=t<limit?248+28*t/limit:276+174*(t-limit)/(1-limit);
  return "M"+x+" 55V206";
}
function plate(s:Study){
  switch(s.diagram){
    case "lens":return circle(202,128,110,"none")+
      line("M92 128H450",muted,1,dashed)+dot(240.5,128)+line("M244 124L320 48H343")+
      label(350,53,"Well","start","key")+line("M307 164L340 194H361")+label(368,199,"Coast")+
      line("M24 226H79M24 221v10M79 221v10")+label(51,251,"500 m","middle","axis")+
      label(330,237,"Sea level · 0 m","start","axis");
    case "tide":return rect(14,48,64,164,"#afccd6")+rect(78,48,380,164,"url(#@sand)")+
      rect(78,212,380,13,"url(#@rock)")+line("M78 48V212H458M78 48H458")+
      line("M14 130H458M268 48V212",ink,1,dashed)+label(16,29,"Inlet")+label(268,29,"Probe","middle","key")+
      label(453,29,"Inland","end")+range(3,i=>label(78+i*190,247,i===0?"0":i===1?"60 m":"120 m","middle","axis"));
    case "heat":case "solute":return rect(74,40,300,178,"url(#@sand)")+
      rect(374,40,62,178,"url(#@rock)")+line("M74 40V218H436M74 40H436")+
      range(5,i=>line("M66 "+(40+44.5*i)+"h8")+label(60,45+44.5*i,String(i*50),"end","axis"))+
      label(20,21,"z (cm)","start","axis")+label(375,21,s.diagram==="heat"?"Thermal profile":"Solute profile","end","key")+
      label(74,247,"0","middle","axis")+label(227,247,s.diagram==="heat"?"Relative temperature":"Relative concentration","middle","axis")+label(374,247,"1","middle","axis");
    case "boundary":return rect(18,43,222,169,"url(#@sand)")+rect(240,43,222,169,"url(#@rock)")+
      line("M240 32V223",blue,2)+label(120,26,"Pumping well","middle")+label(365,26,"Image well","middle")+
      label(240,249,"Plane of reflection","middle","axis");
    case "wedge":return label(24,25,"Fixed head","start","key")+label(440,25,"Angular mode","end")+
      label(240,249,"Both banks at zero drawdown","middle","axis");
    case "fault":return rect(18,48,168,151,"url(#@sand)")+rect(186,48,108,151,"url(#@rock)")+
      rect(294,48,168,151,"url(#@sand)")+line("M18 48H462M18 199H462M186 48V199M294 48V199")+
      label(87,28,"Aquifer","middle")+label(240,28,"Core","middle","key")+label(390,28,"Aquifer","middle")+
      label(240,239,s.id==="2026-01-4"?"Normal flux magnitude":"Hydraulic head","middle","axis");
    case "skin":return rect(19,55,442,151,"url(#@sand)")+rect(19,39,442,16,"url(#@rock)")+
      rect(19,206,442,16,"url(#@rock)")+rect(204,55,72,151,"#a9c5cd")+
      line("M19 55H461M19 206H461M204 55V206M276 55V206")+
      screen(240,15,203,s.id==="2024-09-17"?136:66,199)+
      label(23,26,"Formation")+label(338,26,"Near-well zone","middle","key")+line("M329 32L269 79")+
      label(238,248,s.labels[1]+" · scaled","middle","axis");
    case "river":case "dual":{
      const river=s.diagram==="river";
      return rect(18,43,444,175,"url(#@sand)")+rect(18,106,444,14,"url(#@rock)")+
        line("M18 43H462M18 106H462M18 120H462M18 218H462")+
        (river?'<path d="M42 43L66 89H180L204 43" fill="#90bfcd" stroke="#254354"/>':"")+
        screen(342,24,206,148,192)+arrow("M342 130V8")+
        label(40,27,river?"Stream":s.labels[0],"start","key")+label(364,22,"Well")+
        label(278,184,"Pumped zone","end","halo")+label(240,247,s.legend[0]+" / "+s.legend[1],"middle","axis");
    }
    case "earth":return rect(18,48,444,163,"url(#@sand)")+
      (s.id==="2019-08-37"?rect(18,48,444,37,"url(#@rock)")+rect(18,174,444,37,"url(#@rock)")+
        line("M18 85H462M18 174H462")+screen(238,26,160,111,153)+arrow("M238 10V119")+
        label(30,30,"Caprock")+label(440,244,"Bedrock","end")+label(362,123,"Aquifer","middle","halo"):
        rect(198,48,84,163,"url(#@rock)")+
        line("M18 48H462M198 48V211H282V48")+line("M219 14V170Q219 187 240 187T261 170V14",ink,9)+
        line("M219 14V170Q219 187 240 187T261 170V14","#f9ede0",5)+
        label(140,29,"Grout","middle")+line("M162 22L206 72")+label(360,125,"Formation","middle","halo")+
        label(240,245,"Heat exchange loop","middle","axis"));
    case "inverse":return s.id==="2023-07-25"?
      circle(227,125,104,"none")+dot(227,125)+line("M227 125L320 75H360")+label(366,80,"Probe")+
      label(227,250,"Uniform withdrawal","middle","axis"):
      label(24,27,s.id==="2024-06-19"?"Pumping schedule":"Model difference","start","key")+
      label(24,143,"Head response")+line("M24 106H456M24 198H456",muted,1,dashed)+
      label(240,247,"Common time axis","middle","axis");
    default:return wellPlate(s);
  }
}
function wellPlate(s:Study){
  return rect(22,63,436,152,"url(#@sand)")+rect(22,215,436,16,"url(#@rock)")+
    line("M22 63H458M22 215H458")+line("M22 96H458",muted,1,dashed)+screen(191,39,202,140,192)+
    arrow("M191 122V10")+label(173,26,"Pumping","end","key")+
    label(446,45,"Initial level","end")+line("M406 52V96")+
    label(44,189,"Screen","start","halo")+line("M111 184H150L182 167")+
    label(236,251,"Impermeable base","middle","axis");
}
const buffers=new WeakMap<CanvasRenderingContext2D,HTMLCanvasElement>();
function drawField(c:CanvasRenderingContext2D,m:Result,s:Study,t:number,v:number,span:number){
  c.clearRect(0,0,480,260);
  const shape=s.diagram;
  if(m.map&&shape==="lens"){
    // Isolines follow the same disk Green function as the gauge.
    let buf=buffers.get(c);
    if(!buf){
      buf=document.createElement("canvas");buf.width=buf.height=220;
      buffers.set(c,buf);
    }
    const ctx=buf.getContext("2d")!,raster=ctx.createImageData(220,220);
    for(let y=-110;y<110;y++)for(let x=-110;x<110;x++){
      if((x+.5)**2+(y+.5)**2>12100)continue;
      const h=m.map((x+.5)/110,(y+.5)/110,t);
      const i=4*((y+110)*220+x+110);
      const u=h/60, band=38*Math.exp(-((h/10-Math.round(h/10))**2)*260);
      raster.data[i]=233-192*u+band;
      raster.data[i+1]=243-128*u+band;
      raster.data[i+2]=245-111*u+band;
      raster.data[i+3]=255;
    }
    ctx.putImageData(raster,0,0);c.drawImage(buf,92,18,220,220);
    return "";
  }
  if(m.profile&&(shape==="heat"||shape==="solute")){
    const color=shape==="heat"?"#bd7640":blue;
    const xx=(i:number)=>74+300*m.profile!(i/178,t);
    for(let j=0;j<178;j++){
      const frac=(xx(j)-74)/300;
      c.fillStyle=color;c.globalAlpha=.08+.32*frac;c.fillRect(74,40+j,300,1);
    }
    c.globalAlpha=1;
    const path=trace(178,xx,i=>i+40);
    c.fillStyle=paper+"a0";c.fill(new Path2D("M74 40L"+path.slice(1)+"L74 218Z"));
    const probe=m.aspect;
    if(probe!==undefined){
      const py=40+178*probe/200,px=74+300*m.profile(probe/200,t);
      c.strokeStyle=muted;c.setLineDash([4,4]);c.beginPath();c.moveTo(74,py);c.lineTo(374,py);c.stroke();c.setLineDash([]);
      c.fillStyle=color;c.beginPath();c.arc(px,py,4,0,2*Math.PI);c.fill();
    }
    return path;
  }
  if(m.profile&&shape==="tide"){
    const yy=(i:number)=>130-70*m.profile!(i/380,t);
    const d=trace(380,i=>78+i,yy);
    c.fillStyle="#afd2d9";c.fill(new Path2D(d+"L458 212H78Z"));
    c.fillStyle=blue;c.beginPath();c.arc(268,yy(190),5,0,2*Math.PI);c.fill();
    return d;
  }
  if(shape==="boundary"){
    const d=m.aspect!*2.34;
    for(const sign of [-1,1]){
      const x=240+sign*d;
      c.save();c.beginPath();c.rect(18,43,444,169);c.clip();
      if(sign===1&&!m.span){c.restore();continue}
      c.strokeStyle=sign===1?muted:blue;
      if(sign===1)c.setLineDash([3,4]);
      for(let i=1;i<=6;i++){c.beginPath();c.arc(x,129,(8+35*t)*i,0,2*Math.PI);c.stroke()}
      c.fillStyle=sign===1?muted:blue;c.beginPath();c.arc(x,129,6,0,7);c.fill();c.restore();
    }
    return m.span?"M"+(240-d)+" 129H"+(240+d)+"M"+(240+d-8)+" 108h16"+(m.span>0?"m-8 -8v16":""):"";
  }
  if(shape==="wedge"){
    const a=m.aspect!*Math.PI/360;c.save();c.translate(128,131);c.scale(2.85,.86);
    for(let i=0;i<140;i++){
      const u=i/140;
      c.fillStyle="hsl(193 35% "+(94-44*v/span*Math.sin(u*Math.PI))+"%)";
      c.beginPath();c.moveTo(0,0);c.arc(0,0,118,-a+2*a*u,-a+2*a*(i+1.3)/140);c.fill();
    }
    c.strokeStyle=ink;c.lineWidth=.8;
    for(let j=1;j<=5;j++){c.beginPath();c.arc(0,0,118*j/5,-a,a);c.stroke()}c.restore();
    const x=128+336*Math.cos(a),h=101.5*Math.sin(a);
    return "M"+x+" "+(131-h)+"L128 131L"+x+" "+(131+h);
  }
  if(shape==="fault"){
    c.fillStyle="#97b8c6";c.globalAlpha=.28;c.fillRect(186,48,108,151);c.globalAlpha=1;
    if(s.id==="2026-01-4")return trace(100,i=>186+108*i/100,i=>193-132*Math.sinh(m.aspect!*t*i/100)/span);
    const drop=110*v/span,loss=(130-drop)*t/2;
    return "M18 57L186 "+(57+loss)+"L294 "+(57+loss+drop)+"L462 "+(57+loss*2+drop);
  }
  if(shape==="skin"){
    const slug=s.id==="2022-03-32",radius=s.id==="2016-07-41";
    const y=197-132*v/span;
    c.fillStyle="#c4dce2";c.fillRect(19,55,442,151);
    if(radius)return radialCursor(m,t);
    c.strokeStyle=blue;c.lineWidth=1.4;
    for(const side of [-1,1])for(let i=1;i<=4;i++){
      if(i<3&&s.id==="2024-09-17")continue;
      const u=side*(slug?-1:1),px=240+side*125,py=54+i*32,len=9+40*v/span;
      c.beginPath();c.moveTo(px+u*len,py);c.lineTo(px,py);c.lineTo(px+u*6,py-4);c.moveTo(px,py);c.lineTo(px+u*6,py+4);c.stroke();
    }

    return slug?"M232 "+y+"H248":"M42 197V"+y+"H56V197Z";
  }
  if(shape==="dual"||shape==="river"){
    const [a,b]=m.pair(t);
    c.fillStyle="#c9dfe3";c.fillRect(18,120,444,98);
    for(let i=0;i<3;i++){
      const x=90+32*i;c.strokeStyle=blue;c.lineWidth=1;
      c.beginPath();c.moveTo(x,94);c.lineTo(x,139);c.lineTo(x-4,133);c.moveTo(x,139);c.lineTo(x+4,133);c.stroke();
    }
    c.fillStyle="#b1bdc1";c.fillRect(407,206-73*b/span,16,73*b/span);
    c.fillStyle="#458899";c.fillRect(380,206-73*a/span,16,73*a/span);
    return "M378 "+(206-73*a/span)+"h20";
  }
  if(shape==="earth"){
    c.fillStyle="#d3e1e5";c.fillRect(18,48,444,163);
    c.save();c.beginPath();c.rect(18,48,444,163);c.clip();
    c.translate(238,130);
    const core=s.id==="2026-01-2";
    c.scale(core?1:1.9,core?1.9:.68);
    const g=c.createRadialGradient(0,0,0,0,0,120);
    g.addColorStop(0,"#bd7335");g.addColorStop(.34,"#d8a05a");g.addColorStop(1,"#f7d6a000");
    c.globalAlpha=v/span;c.fillStyle=g;c.fillRect(-240,-180,480,360);c.restore();
    return "M32 206V"+(206-141*v/span)+"H46V206Z";
  }
  if(shape==="inverse"){
    if(s.id==="2023-07-25"){
      c.fillStyle="#ccdee4";c.beginPath();c.arc(227,125,104,0,7);c.fill();
      const g=c.createRadialGradient(227,125,0,227,125,104);
      g.addColorStop(0,"#397e96");g.addColorStop(1,"#a2c6d4");
      c.fillStyle=g;c.globalAlpha=.2+.8*v;c.beginPath();c.arc(227,125,104,0,7);c.fill();
      c.globalAlpha=1;c.strokeStyle=blue;c.setLineDash([3,4]);c.beginPath();c.arc(227,125,104/Math.sqrt(2),0,7);c.stroke();c.setLineDash([]);
      return "M227 125h"+(104*t);
    }
    const pulse=s.id==="2024-06-19";
    c.fillStyle="#ccdee4";c.fillRect(24,43,432,63);
    c.strokeStyle=muted;c.beginPath();
    for(let i=0;i<=216;i++){
      const [a,b]=m.pair(i/216);
      c.lineTo(24+i*2,pulse?106-48*Number(i/216<m.aspect!):75-29*(a-b)/span);
    }
    c.stroke();
    c.strokeStyle="#7195a3";c.beginPath();c.moveTo(24+432*t,39);c.lineTo(24+432*t,221);c.stroke();
    return trace(216,i=>24+i*2,i=>198-36*m.pair(i/216)[0]/span);
  }
  const y=96+66*v/span;
  c.fillStyle="#d4e5e9";c.fillRect(22,96,436,119);
  c.fillStyle="#85b5c0";c.fillRect(22,y,436,215-y);
  return "M22 "+y+"H458";
}
export function create(id:string):Build{
  const s=lookup(id)!;
  return (left:Board,right:Board)=>{
    const warm=s.diagram==="heat"||s.diagram==="earth",color=warm?"#954f21":blue;
    const field=setup(left,"section-"+id,plate(s)+line("",color,1.9,part("field")));
    const chart=setup(right,"plot-"+id,
      line("M72 15H92",color,2)+label(99,20,s.legend[0])+
      line("M266 15H286",muted,1.6,dashed)+label(293,20,s.legend[1])+
      range(5,i=>guide("M70 "+(48+i*39)+"H454")+guide("M"+X(i/4)+" 48V204")+
        '<text x="61" class="axis" text-anchor="end" y="'+(53+i*39)+'" '+part("y"+i)+'></text>'+
        label(X(i/4),224,tick(s.end*i/4),"middle","axis"))+
      label(262,250,s.axis,"middle","axis")+line("M70 48V204H454")+
      line("",muted,1.5,dashed+" "+part("ref"))+line("",color,1.2,part("all")+' opacity=".35"')+
      line("",color,2,part("action"))+
      line("M0 48V204",muted,1,dashed+" "+part("cursor"))+
      dot(0,0,4,paper,muted).replace("<circle",'<circle '+part("second"))+
      dot(0,0,5,color).replace("<circle",'<circle '+part("first")));
    let signature="",m:Result,lo=0,hi=1,pts:number[][]=[];
    const Y=(v:number)=>204-(v-lo)*156/(hi-lo);
    return (t,a,b,act)=>{
      const sig=a+"/"+b;
      if(sig!==signature){
        m=s.solve(a,b);
        pts=Array.from({length:241},(_,i)=>[...m.pair(i/240)]);
        const data=pts.flat(),max=Math.max(1e-8,...data),min=Math.min(0,...data);
        const step=10**(Math.floor(Math.log10(max-min))-1);
        hi=Math.ceil((max+.04*(max-min))/step)*step;
        lo=min<0?Math.floor((min-.04*(max-min))/step)*step:0;
        for(let i=0;i<=4;i++)chart("y"+i,{text:tick(hi-(hi-lo)*i/4)});
        for(const [i,key] of ["all","ref"].entries())chart(key,{d:trace(240,j=>X(j/240),j=>Y(pts[j][i]))});
        signature=sig;
      }
      const [v,r]=m.pair(t),x=X(t),y=Y(v),n=Math.floor(t*240);
      chart("cursor",{transform:"translate("+x+" 0)"});
      chart("first",{cx:x,cy:y});chart("second",{cx:x,cy:Y(r)});
      chart("action",{d:trace(n,j=>X(j/240),j=>Y(pts[j][0]))+"L"+x+" "+y});
      chart("ref",{opacity:act===2?1:.62});
      const c=right.ctx;
      c.clearRect(0,0,480,260);
      c.beginPath();
      for(let j=0;j<=n;j++)c.lineTo(X(j/240),Y(pts[j][0]));
      for(let j=n;j>=0;j--)c.lineTo(X(j/240),Y(pts[j][1]));
      c.closePath();c.fillStyle=warm?"#e9d7c6":"#c2dee3";c.fill();
      const d=drawField(left.ctx,m,s,t,v,Math.max(hi,-lo));
      field("field",{d});
      update(left.note,"Step "+(act+1)+" / 3");
      update(right.note,s.unit||"Ratio");
      return tick(v)+(s.unit?" "+s.unit:"");
    };
  };
}
