import type { Build } from "./player";
import { boundary, head2, conductivity, basis, images, nodes, coastline, span, wellX, section, stress, head, pumped, alpha } from "./island";
import { ink, muted, blue, paper, line, label, dot, arrow, rect, range, trace, setup, dashed, marker, update, f } from "./drawing";
import { quartOut,unit } from "../../utils/juice.js";

const mapX=(x:number)=>227+.163*x, mapY=(y:number)=>134-.163*y;
const cutX=(x:number)=>51+389*(x-span[0])/(span[1]-span[0]);
const well=cutX(wellX),m=mapX(wellX);
const contour=trace(coastline.length-1,i=>mapX(coastline[i][0]),i=>mapY(coastline[i][1]))+"Z";
const sea=83, depthScale=4.3, headScale=24;
const depth=(h:number)=>sea+h*alpha*depthScale;
const sample=(p:[number,number])=>[mapX(p[0]),mapY(p[1])] as const;

// The contour lattice stores the two unit solutions only. Paths between grid
// points are interpolated, not quantized to the backing canvas pixel grid.
function lattice(){
  const nx=98, ny=62, dx=4;
  const grid=Array.from({length:ny*nx},(_,i)=>basis((40+(i%nx)*dx-227)/.163,(134-8-Math.floor(i/nx)*dx)/.163));
  const v=new Float64Array(grid.length);
  const path=new Path2D(contour);
  const paint=document.createElement("canvas");
  paint.width=nx; paint.height=ny;
  const brush=paint.getContext("2d")!,raster=brush.createImageData(nx,ny);
  const cached=document.createElement("canvas");
  let old="";
  return (c:CanvasRenderingContext2D,s:ReturnType<typeof stress>)=>{
    const key=[s.q,s.r,c.canvas.width,c.canvas.height].join("/");
    if(old===key&&cached.width&&cached.height){
      c.clearRect(0,0,480,260);
      c.drawImage(cached,0,0,480,260);
      return;
    }
    old=key;
    for(let i=0;i<grid.length;i++){
      v[i]=head2(grid[i],s);
      const q=Math.min(1,Math.sqrt(Math.max(0,v[i]))/.77);
      const j=i*4;
      raster.data[j]=229-167*q;
      raster.data[j+1]=240-92*q;
      raster.data[j+2]=237-70*q;
      raster.data[j+3]=255;
    }
    brush.putImageData(raster,0,0);
    c.clearRect(0,0,480,260);
    c.save();c.clip(path);
    c.drawImage(paint,38,6,dx*nx,dx*ny);
    c.beginPath();
    for(let level=1;level<=6;level++){
      const b=(level/9)**2;
      for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
        const k=y*nx+x,a=v[k],r=v[k+1],d=v[k+nx],e=v[k+nx+1];
        const X=40+x*dx,Y=8+y*dx;
        let n=0;
        function edge(u:number,v:number){if(n++%2)c.lineTo(u,v);else c.moveTo(u,v)}
        if((a<b)!==(r<b))edge(X+dx*(b-a)/(r-a),Y);
        if((r<b)!==(e<b))edge(X+dx,Y+dx*(b-r)/(e-r));
        if((d<b)!==(e<b))edge(X+dx*(b-d)/(e-d),Y+dx);
        if((a<b)!==(d<b))edge(X,Y+dx*(b-a)/(d-a));
      }
    }
    c.lineWidth=1.25;c.strokeStyle="#346e81";c.stroke();c.restore();
    cached.width=c.canvas.width;cached.height=c.canvas.height;
    cached.getContext("2d")!.drawImage(c.canvas,0,0);
  };
}
export const build:Build=(plan,cut)=>{
  const map=lattice();
  const left=setup(plan,"isle",`
    ${line(contour,"#527389",1.25)}
    ${line('M23 134H458',ink,1,'stroke-dasharray="8 3 1 3"')}
    ${label(17,129,"A")}${label(460,129,"A′","middle")}
    ${label(25,28,"N","middle","axis")}${line("M25 36V66M20 46L25 36 30 46",ink,1.2)}
    <g data-part="bar">${line("M367 231h81m-81 -4v8m81 -8v8")}${label(408,251,"500 m","middle","axis")}
    ${label(25,244,"Sea level · h = 0","start","axis")}</g>
    <g data-part="images">${range(32,i=>{
      const [x,y]=sample(nodes[i*4]),[u,v]=sample(images[i*4]);
      return line(`M${x} ${y} L${u} ${v}`,muted,.85)+dot(x,y,2.3,paper,ink)+dot(u,v,2.7,"#eaf3f6",blue);
    })}</g>
    <g data-part="key">${dot(328,17,3,paper,blue)}${label(338,22,"Image wells","start","key")}</g>
    ${dot(m,134,6,ink)}${dot(m,134,1.6,paper)}
    ${line(`M${m} 126l14 -20h19`)}
    ${label(m+38,110,"Well","start","halo")}
    <circle data-part="well" cx="${m}" cy="134" r="10" stroke="${blue}" stroke-width="1.5" fill="none"/>
    <g data-part="check">
      <path data-part="rays" fill="none" stroke="${blue}" stroke-width="1.15" stroke-dasharray="3 3"/>
      <g data-part="node">
        ${line("M6 -6L19 -19H24",ink,1.15)}
        ${dot(0,0,9,paper,paper)}
        ${dot(0,0,8,paper,blue)}
        ${dot(0,0,4.4,blue,paper)}
        ${label(28,-14,"C","start","key halo")}
      </g>
      <text data-part="balance" x="238" y="254" text-anchor="middle" class="axis"></text>
    </g>
  `);
  const right=setup(cut,"lens",`
    <path d="M51 83Q115 23 218 35T440 83Z" fill="#e4dbc6"/>
    <path d="M51 83Q115 23 218 35T440 83Z" fill="url(#@sand)"/>
    ${line("M51 83Q115 23 218 35T440 83",ink,1.4)}
    ${rect(28,sea,434,144,"url(#@rock)",'opacity=".44"')}
    <path data-part="fresh" fill="none"/>
    ${marker("base")}${marker("table")}
    ${line("M28 83H462",ink,1,dashed)}
    ${label(49,73,"A","middle")}${label(445,73,"A′","middle")}
    <path data-part="natural" stroke="${muted}" stroke-width="1.2" fill="none" ${dashed}/>
    ${label(8,15,"Water table vertically","start","axis scale-note")}
    ${label(8,35,`exaggerated ${(headScale/depthScale).toFixed(1)}×`,"start","axis scale-note")}
    <g data-part="rain">${[218,235,331,360,389].map(x=>arrow(`M${x} 10v24`)).join("")}</g>
    ${label(311,23,"R","middle","key")}
    ${rect(well-5,35,10,63,paper,'stroke="#163949" stroke-width="1.2"')}
    ${rect(well-5,81,10,17,"url(#@slots)")}
    <g data-part="out">${arrow(`M${well} 93V12`)}${label(well+10,21,"Q","start","key")}</g>
    ${range(4,i=>line(`M28 ${sea+43*i}h6`)+label(23,sea+5+43*i,String(i*10),"end","axis"))}
    ${label(31,247,"Depth (m)","start","axis")}
    ${label(169,110,"Freshwater","middle","halo")}
    ${label(373,204,"Saltwater","middle","halo")}
    <path data-part="measure" stroke="${ink}" stroke-width="1.1" fill="none"/>
    <text data-part="depth" class="halo" x="${well+22}">H</text>
    <g data-part="legend">${line("M280 242h25",muted,1.2,dashed)}${label(313,247,"Without pumping","start","axis")}</g>
  `);
  let last="",lens:Path2D,initial:Path2D;
  return (t,R,Q,act)=>{
    const s=stress(t,R,Q), H=head(pumped,s)*alpha;
    map(plan.ctx,s);
    const key=quartOut(unit((t-.60)/.2));
    left("images",{opacity:.21+.79*key});
    left("key",{opacity:act===2?1:0});
    left("bar",{opacity:act===2?0:1});
    left("check",{opacity:act===2?1:0});
    if(act===2){
      // Inspect the signed squared-head contributions at an actual coastal node.
      const k=Math.round(28*(1-quartOut(unit((t-2/3)*3))));
      const [x,y]=nodes[k], [u,v]=sample(nodes[k]);
      const base=-(x*x+y*y)*s.r/(2000*(1+alpha)*conductivity)+
        s.q*Math.log(Math.hypot(x-wellX,y)/2800)/(Math.PI*(1+alpha)*conductivity);
      const correction=head2(boundary[k],s)-base;
      left("balance",{text:`h²(C) = ${base.toFixed(3)} + ${correction.toFixed(3)} ≈ 0 m²`});
      left("node",{transform:`translate(${f(u)} ${f(v)})`});
      left("rays",{d:range(5,i=>{
        const [a,b]=sample(images[(k+128+4*i-8)%128]);
        return `M${f(a)} ${f(b)}L${f(u)} ${f(v)}`;
      })});
    }
    left("well",{r:7+7*s.q/70,opacity:s.q>0?1:0});
    update(plan.note,act===2?"128 coast nodes":"Head contours");
    update(cut.note, "Q = "+s.q.toFixed(0)+" m³/d");
    const signature=s.q+" "+s.r;
    if(last!==signature){
      const path=(fn:(h:number)=>number,q=s.q)=>trace(section.length-1,i=>cutX(section[i].x),i=>fn(head(section[i].b,{r:s.r,q})));
      const lower=path(depth);
      const top=trace(section.length-1,i=>cutX(section[section.length-1-i].x),i=>sea-headScale*head(section[section.length-1-i].b,s));
      right("base",{d:lower});right("table",{d:top});
      lens=new Path2D(lower+top.replace("M","L")+"Z");
      initial=new Path2D(path(depth,0)+top.replace("M","L")+"Z");
      right("fresh",{d:lower+top.replace("M","L")+"Z"});
      right("legend",{opacity:s.q>1?1:0});
      right("natural",{d:path(depth,0),opacity:s.q>1?1:0});
      const y=sea+depthScale*H;
      right("measure",{d:`M${well+7} 83h10m-5 0V${f(y)}m-5 0h10`});
      right("depth",{y:Math.max(103,(83+y)/2+5)});
      right("out",{opacity:s.q>0?1:0});
      right("rain",{transform:`translate(0 ${f(9*s.r)})`});
      last=signature;
    }
    const water=cut.ctx;
    water.clearRect(0,0,480,260);
    water.fillStyle="#ccd8dd";water.fillRect(28,sea,434,144);
    water.fillStyle="#8da8b5";water.fill(initial);
    const gradient=water.createLinearGradient(0,sea,0,sea+110);
    gradient.addColorStop(0,"#d8eff0");gradient.addColorStop(1,"#7ab8c7");
    water.fillStyle=gradient;water.fill(lens);
    return H.toFixed(1)+" m";
  };
};
