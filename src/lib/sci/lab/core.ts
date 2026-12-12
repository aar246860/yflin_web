export type Control = [label:string, unit:string, min:number, max:number, step:number, initial:number];
export type Pair = readonly [number,number];
export type Diagram = "lens"|"tide"|"well"|"heat"|"boundary"|"wedge"|"fault"|"skin"|"river"|"earth"|"solute"|"inverse"|"dual";
export type Result = {
  // Both traces use the same x and y axes. The left plate is an independent
  // section, plan or explicitly lumped diagram, never a synthetic field map.
  pair:(t:number)=>Pair;
  profile?:(x:number,t:number)=>number;
  map?:(x:number,y:number,t:number)=>number;
  span?:number;
  aspect?:number;
};
export interface Study {
  id:string; wave:number; family:string; diagram:Diagram; heading:string;
  controls:[Control,Control]; labels:[string,string]; acts:[string,string,string];
  story:[string,string,string]; math:string; scope:string; scale:string;
  legend:[string,string]; metric:string; unit:string;
  axis:string; end:number; solve:(a:number,b:number)=>Result;
  // One physical constraint or reference limit per study.
  verify:(solve:Study["solve"])=>boolean;
}
export const pi=Math.PI;
export const near=(a:number,b:number,tol=1e-6)=>Math.abs(a-b)<tol;
export const series=(v:number[],t:number)=>{
  const u=t*(v.length-1),i=Math.min(v.length-2,Math.floor(u));
  return v[i]+(u-i)*(v[i+1]-v[i]);
};
// Fixed-step RK4, used only on parameter changes. Interpolate readouts
// between stored states so a scrub never changes integration history.
export function solveODE(y:number[],end:number,f:(u:number[],t:number)=>number[],steps=1200){
  const samples=y.map(v=>[v]),h=end/steps;
  for(let j=0;j<steps;j++){
    const t=j*h, step=(v:number[],dt:number)=>y.map((s,i)=>s+dt*v[i]);
    const a=f(y,t), b=f(step(a,h/2),t+h/2), c=f(step(b,h/2),t+h/2), d=f(step(c,h),t+h);
    y=y.map((s,i)=>s+h*(a[i]+2*b[i]+2*c[i]+d[i])/6);
    y.forEach((v,i)=>samples[i].push(v));
  }
  return (i:number,t:number)=>series(samples[i],t);
}
// Complex wavenumber with positive attenuation, exp(iωt − kx).
export function wave(re:number,im:number,amp=1,phase=0){
  const r=Math.hypot(re,im),a=Math.sqrt((r+re)/2),b=Math.sign(im)*Math.sqrt((r-re)/2);
  return (x:number,t:number)=>amp*Math.exp(-a*x)*Math.sin(4*pi*t-b*x-phase);
}
export function lagWave(w:number,d:number,q:number,s:number){
  const scale=w/d/(1+(w*s)**2);
  return wave(scale*w*(s-q),scale*(1+w*w*q*s));
}
// Unit pulse in a uniform one-dimensional medium, with cumulative
// advective displacement X and variance σ₀² + 2αt.
export const pulse=(z:number,X:number,variance:number)=>Math.exp(-.5*(z-X)**2/variance)/Math.sqrt(variance);
