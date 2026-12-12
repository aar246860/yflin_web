// Mahdavi et al. (2024), eqs. 4, 9–11. Drawdown is positive down.
// m, min, m³/min. Demonstration inputs, not fitted Boise parameters.
export const T=.003, S=.001, rw=.08, observation=3, peak=.002, D=600;
type Pair=[number,number];
// Complex modified Bessel functions at z = sqrt(i ω S/T) r.
// I0 power series and its derivative, restricted to the short plotted reach.
export function kernel(radius:number,period:number):{k:Pair;d:Pair}{
  const v=.5*Math.PI*S*radius*radius/(T*period);
  const L=.5*Math.log(v)+.5772156649015329, B=Math.PI/4;
  let a=1,b=0,h=0,kx=-L,ky=-B,dx=1,dy=0;
  for(let j=1;j<=24;j++){
    [a,b]=[-b*v/(j*j),a*v/(j*j)];
    h+=1/j;
    const x=(h-L)*a+B*b, y=(h-L)*b-B*a;
    kx+=x;ky+=y;dx+=a-2*j*x;dy+=b-2*j*y;
    if(Math.abs(a)+Math.abs(b)<1e-17)break;
  }
  return {k:[kx,ky],d:[dx,dy]}; // K₀(z), z K₁(z)
}
export function wave(period:number,skin:number,rate=D) {
  const wall=kernel(rw,period), probe=kernel(observation,period);
  const omega=2*Math.PI/period, storage=Math.PI*rw*rw*omega;
  const [a,b]=wall.k, [c,d]=wall.d;
  function sample(turns:number) {
    const phase=turns*2*Math.PI, sin=Math.sin(phase), cos=Math.cos(phase);
    const Q=peak*sin, loss=skin+rate*Math.abs(Q);
    const x=2*Math.PI*T*c-storage*(b+loss*d);
    const y=2*Math.PI*T*d+storage*(a+loss*c);
    const scale=peak/(x*x+y*y);
    const A=scale*(x*sin-y*cos), B=scale*(x*cos+y*sin);
    const at=([u,v]:Pair)=>u*A+v*B;
    const flux=at(wall.d);
    return {Q,at,formation:at(wall.k),well:at(wall.k)+loss*flux,probe:at(probe.k),flux};
  }
  const values=Array.from({length:401},(_,i)=>sample(i/200).probe);
  let u=0,v=0;
  for (let i=0;i<200;i++){
    u+=values[i]*Math.sin(i*Math.PI/100);
    v+=values[i]*Math.cos(i*Math.PI/100);
  }
  return {sample,values,amplitude:Math.hypot(u,v)/100,lag:-Math.atan2(v,u)*180/Math.PI};
}
