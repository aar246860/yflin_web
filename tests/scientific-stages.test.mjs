import {test} from "node:test";
import assert from "node:assert/strict";
import * as lens from "../src/lib/sci/island.ts";
import * as layer from "../src/lib/sci/drainage.ts";
import * as opt from "../src/lib/sci/oscillation.ts";

test("island superposition independently sampled around and between all coast nodes",()=>{
  const coast=lens.coastline.map(([x,y])=>lens.basis(x,y));
  for (const r of [.7,1.5])for(const q of [0,70]){
    const s={r,q};
    const residual=points=>Math.max(...points.map(p=>Math.abs(lens.head2(p,s))));
    assert.ok(residual(lens.boundary)<1e-10);
    assert.ok(residual(coast)<1e-4);
    assert.ok(lens.section.every(({b})=>lens.head2(b,s)>-1e-10));
  }
});
test("the interface rises with extraction and deepens with recharge",()=>{
  const depth=(r,q)=>lens.alpha*lens.head(lens.pumped,{r,q});
  assert.ok(depth(1,0)>depth(1,60));
  assert.ok(depth(1,60)<depth(1.4,60));
  assert.equal(lens.stress(0,1,70).q,0);
  assert.equal(lens.stress(1,1,70).q,70);
});

test("thin-zone and classical responses conserve a unit rate and remain causal",()=>{
  const {radii,Ss,Sy,ac,b,Kr,times}=layer;
  const step=Math.log(radii[1]/radii[0]);
  for(const [L,classic] of [[.3,false],[1.9,false],[1,true]]){
    const data=layer.response(L,classic),nz=data[0].length/radii.length;
    let prev=0,volume=0,draw=0;
    data.forEach((u,i)=>{
      const dt=(times[i]-prev)/1440;
      let store=0,boundary=0;
      for(let j=0;j<radii.length;j++){
        const area=Math.PI*radii[j]**2*(Math.exp(step)-(j?Math.exp(-step):1));
        for(let z=0;z<nz;z++){
          const H=b/(nz-1)*(z===0||z===nz-1?.5:1);
          const s=u[j*nz+z];
          assert.ok(Number.isFinite(s)&&s>=0);
          store+=s*area*(Ss*H+(!z?Sy*(classic?1:L*ac):0));
          if(j===radii.length-1)boundary+=s*2*Math.PI*Kr*(H+(!classic&&!z?L:0))/step;
        }
      }
      assert.ok(Math.abs((store-volume)/dt+boundary-1)<1e-8);
      const point=layer.radial(u,10);
      assert.ok(point>=draw);
      draw=point;prev=times[i];volume=store;
    });
  }
});
test("complex kernel matches independent SciPy 1.17 kv(0,z), z kv(1,z)",()=>{
  for (const [r,P,exact] of [
    [.08,30,[3.972714174673329,-.7848427132407069,.9998246055297719,-.0009992041402519525]],
    [3,75,[.853497227470517,-.6711398156741035,.9094542904471101,-.1671691657004699]],
    [6.25,30,[.014021377398416248,-.28832915516423974,.36750811990174054,-.4511083318245226]]
  ]){
    const {k,d}=opt.kernel(r,P);
    [...k,...d].forEach((v,i)=>assert.ok(Math.abs(v-exact[i])<1e-12));
  }
});
test("zero mean, anti-periodicity and independent screen jump",()=>{
  for(const P of [30,75,150]){
    const a=opt.wave(P,0,0),m=opt.wave(P,4),b=opt.wave(P,8);
    assert.ok(a.amplitude>m.amplitude&&m.amplitude>b.amplitude);
    assert.ok(a.lag<m.lag&&m.lag<b.lag);
    let volume=0;
    for(let i=0;i<100;i++){
      const v=m.sample(i/100);
      volume+=v.Q*P/100;
      assert.ok(Math.abs(v.probe+m.sample(i/100+.5).probe)<1e-12);
      assert.ok(Math.abs(v.well-v.formation-(4+opt.D*Math.abs(v.Q))*v.flux)<1e-12);
    }
    assert.ok(Math.abs(volume)<1e-12);
  }
});
