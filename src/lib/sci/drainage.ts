// Lin & Lin (2025), radial saturated flow with a thin surface store (eq. 15).
// Finite volumes on logarithmic rings. z runs down from the initial water table.
// Uniform K, no recharge at the top, sealed base and a distant fixed head.
export const b=20, Kr=14, Kz=1.4, Ss=1e-4, Sy=.18, ac=1;
export const probeR=10, near=.16, outer=2400, count=144;
const nr=48,nz=9,n=nr*nz,dz=b/(nz-1),logStep=Math.log(outer/near)/(nr-1);
export const times=Array.from({length:count+1},(_,i)=>.05*Math.pow(86400,i/count));
export const radii=Array.from({length:nr},(_,i)=>near*Math.exp(logStep*i));
const area=(j:number)=>Math.PI*(Math.exp(logStep)*radii[j]**2 -
  (j===0?near**2:Math.exp(-logStep)*radii[j]**2));
export type Profile=Float64Array;
export function radial(field:Profile,r:number,depth=0) {
  const z=Math.max(0,Math.min(nr-1,Math.log(Math.max(near,r)/near)/logStep));
  const i=Math.min(nr-2,Math.floor(z));
  return field[i*nz+depth]*(1-z+i)+field[(i+1)*nz+depth]*(z-i);
}
export function interpolate(series:Profile[],t:number) {
  const j=Math.min(count-1,Math.floor(t*count)), u=t*count-j;
  return series[j].map((x,k)=>x+u*(series[j+1][k]-x));
}
export function minutes(t:number){return times[0]*Math.pow(86400,t)}
// Factor the symmetric positive definite system in its lower band.
// Column k stores A(i,i-k). Backward Euler keeps the zero-flow boundaries passive.
function solve(a:Float64Array,f:Profile) {
  const stride=nz+1;
  for(let i=0;i<n;i++){
    const row=i*stride, start=Math.max(0,i-nz);
    for(let j=start;j<=i;j++){
      const col=j*stride;
      let v=a[row+i-j];
      for(let k=start;k<j;k++)v-=a[row+i-k]*a[col+j-k];
      if(j<i){
        const c=v/a[col];
        a[row+i-j]=c;
        f[i]-=c*f[j];
      }else{
        a[row]=Math.sqrt(v); f[i]/=a[row];
      }
    }
  }
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<=Math.min(n-1,i+nz);j++) f[i]-=a[j*stride+j-i]*f[j];
    f[i]/=a[i*stride];
  }
  return f;
}
export function response(L:number,classic=false) {
  const stride=nz+1;
  const matrix=new Float64Array(n*stride), mass=new Float64Array(n), source=new Float64Array(n);
  function connect(i:number,j:number,conductance:number) {
    matrix[i*stride]+=conductance;matrix[j*stride]+=conductance;
    matrix[i*stride+i-j]=-conductance;
  }
  for(let j=0;j<nr;j++)for(let z=0;z<nz;z++){
    const i=j*nz+z, thickness=(z===0||z===nz-1)?dz/2:dz;
    const store=z===0?Sy*(classic?1:L*ac):0;
    mass[i]=area(j)*(Ss*thickness+store);
    const lateral=2*Math.PI*Kr*(thickness+(z===0&&!classic?L:0))/logStep;
    if(j>0)connect(i,i-nz,lateral);
    if(j===nr-1)matrix[i*stride]+=lateral;
    if(z>0)connect(i,i-1,Kz*area(j)/dz);
    // A unit discharge spread over three nodes at depths 7.5, 10 and 12.5 m.
    if(!j&&z>=3&&z<=5)source[i]=1/3;
  }
  const snapshots:Profile[]=[];
  let last=new Float64Array(n) as Profile, time=0;
  for(const minute of times){
    const dt=(minute-time)/1440;
    const a=matrix.slice(), f=source.slice();
    for(let i=0;i<n;i++){
      const c=mass[i]/dt;
      a[i*stride]+=c; f[i]+=last[i]*c;
    }
    last=solve(a,f); snapshots.push(last);time=minute;
  }
  return snapshots;
}
