import type {Board} from "./player";
export const ink="#233e4c", muted="#536e7b", blue="#006e89", paper="#f7f9f8", water="#c4dce2";
export const f=(n:number)=>+n.toFixed(2);
export const line=(d:string,stroke=ink,width=1,extra="")=>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
export const label=(x:number,y:number,words:string,anchor="start",type="")=>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${type}">${words}</text>`;
export const rect=(x:number,y:number,w:number,h:number,fill:string,extra="")=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
export const dot=(x:number,y:number,r=4,fill=blue,stroke=paper)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
export const range=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join("");
export function trace(n:number,x:(i:number)=>number,y:(i:number)=>number){
  let d="";
  for(let i=0;i<=n;i++)d+=(i?"L":"M")+f(x(i))+" "+f(y(i));
  return d;
}
export function setup(board:Board,prefix:string,content:string){
  const svg=board.svg;
  svg.innerHTML=(`<defs>
    <pattern id="@sand" patternUnits="userSpaceOnUse" width="19" height="13">
      <path fill="#556779" opacity=".4" d="M2 4h1.6v1.1H2zM8 10h1v1H8zM15 2h1v1h-1zM13 8h1.3v1H13z"/>
    </pattern>
    <pattern id="@rock" width="9" height="9" patternUnits="userSpaceOnUse">
      <path d="M-1 1L1 -1M0 9L9 0M8 10L10 8" stroke="#627f87" stroke-width=".76" opacity=".52"/>
    </pattern>
    <pattern id="@slots" width="5" height="5" patternUnits="userSpaceOnUse">
      <path d="M0 1H5" stroke="#203a49" stroke-width="1.6"/>
    </pattern>
    <marker id="@arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto-start-reverse">
      <path d="M0 0L6 3 0 6 1.6 3Z" fill="${blue}"/>
    </marker>
  </defs>`+content).replaceAll("@",prefix+"-");
  const parts=new Map([...svg.querySelectorAll<SVGElement>("[data-part]")].map(e=>[e.dataset.part!,e]));
  return (key:string,attrs:Record<string,number|string>)=>{
    const el=parts.get(key)!;
    for(const name in attrs){
      const value=attrs[name], str=String(typeof value==="number"?f(value):value);
      if(name==="text"){if(el.textContent!==str)el.textContent=str}
      else if(el.getAttribute(name)!==str)el.setAttribute(name,str);
    }
  };
}
export const update=(el:HTMLElement,text:string)=>{if(el.textContent!==text)el.textContent=text};
export const arrow=(d:string)=>line(d,blue,1.4,'marker-end="url(#@arrow)"');
export const dashed='stroke-dasharray="4 4"';
export function screen(x:number,top:number,bottom:number,start:number,end:number){
  return rect(x-8,top,16,bottom-top,"#fbfcfd",'stroke="#294451" stroke-width="1.2"')+
    rect(x-8,start,3,end-start,"url(#@slots)")+rect(x+5,start,3,end-start,"url(#@slots)")+
    line(`M${x-11} ${top}h22m-22 3h22`,ink,1.5);
}
export const marker=(tag:string)=>`<path data-part="${tag}" fill="none" stroke="${blue}" stroke-width="1.5"/>`;
