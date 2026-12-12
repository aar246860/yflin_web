// Steady Dupuit reduction of Lin et al. (2025), eqs. 1, 2, 8–9.
// Solve for h², with Q positive for extraction. Distances m, time d.
type Point = [number, number];
export const alpha = 40, conductivity = 12, wellX = 125, bore = 4;
const count = 128, reference = 2800;
function shore(angle: number, scale = 1): Point {
  const r = scale * (1 + .113*Math.sin(3*angle+.8) + .099*Math.cos(4*angle-.4)
    + .069*Math.sin(5*angle-.2) + .038*Math.cos(7*angle));
  return [r*810*Math.cos(angle),r*515*Math.sin(angle)];
}
export const coastline = Array.from({length:256},(_,i)=>shore(i*Math.PI/128));
export const nodes = Array.from({length:count},(_,i)=>shore(i*2*Math.PI/count));
export const images:Point[] = nodes.map(([x,y],i)=>{
  const [l,b]=nodes[(i+count-1)%count], [r,t]=nodes[(i+1)%count];
  const m=60/Math.hypot(t-b,r-l);
  return [x+(t-b)*m,y-(r-l)*m];
});
export const span = [nodes[count/2][0],nodes[0][0]];
const source = (x:number,y:number,x0:number,y0:number) =>
  .5*Math.log(Math.max(bore*bore, (x-x0)**2+(y-y0)**2)/(reference*reference));
const denom = (1+alpha)*conductivity;
const recharge = (x:number,y:number)=>-(x*x+y*y)/2000/denom;
const pump = (x:number,y:number)=>source(x,y,wellX,0)/(Math.PI*denom);

// Two right-hand sides, one per unit stress. Reuse the fields when scrubbing.
function collocate() {
  const a = nodes.map(([x,y])=>[
    ...images.map(([u,v])=>source(x,y,u,v)), -recharge(x,y), -pump(x,y)
  ]);
  for (let i=0;i<count;i++) {
    let p=i;
    for(let k=i+1;k<count;k++) if(Math.abs(a[k][i])>Math.abs(a[p][i])) p=k;
    [a[i],a[p]]=[a[p],a[i]];
    const pivot=a[i][i];
    if (Math.abs(pivot)<1e-12) throw new Error("Degenerate shoreline");
    for(let j=i;j<count+2;j++) a[i][j]/=pivot;
    for(let k=0;k<count;k++) if(k!==i) {
      const c=a[k][i];
      for(let j=i;j<count+2;j++) a[k][j]-=c*a[i][j];
    }
  }
  return a.map(row=>row.slice(count));
}
export const weights = collocate();
export function basis(x:number,y:number):Point {
  let r = recharge(x,y), q = pump(x,y);
  for(let j=0;j<count;j++) {
    const [u,v] = images[j], green = source(x,y,u,v);
    r+=weights[j][0]*green;
    q+=weights[j][1]*green;
  }
  return [r,q];
}
export function stress(t:number, R:number, Q:number) {
  // Story time indexes a family of equilibria, not a transient forecast.
  const u=Math.min(1,Math.max(0,(t-.22)/.43));
  return {r:R*(.72+.28*Math.min(1,t/.22)),q:Q*(u*u*(3-2*u))};
}
export function head2(b:Point,s:ReturnType<typeof stress>) {return b[0]*s.r+b[1]*s.q}
export const head=(b:Point,s:ReturnType<typeof stress>)=>Math.sqrt(Math.max(0,head2(b,s)));
export const pumped=basis(wellX,0);
export const section=Array.from({length:241},(_,i)=>{
  const x=span[0]+(span[1]-span[0])*i/240;
  return {x,b:basis(x,0)};
}).concat([{x:wellX,b:pumped}]).sort((a,b)=>a.x-b.x);
export const boundary=nodes.map(([x,y])=>basis(x,y));
