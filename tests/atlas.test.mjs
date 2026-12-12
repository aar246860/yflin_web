import test from "node:test";
import assert from "node:assert/strict";
import {experiments} from "../src/lib/sci/lab/registry.ts";
for(const s of experiments)test(s.id+" · "+s.heading,()=>{
  assert.equal(experiments.filter(m=>m.id===s.id).length,1);
  assert.ok(s.verify(s.solve),"physical limit or invariant");
  const [[,,a,b,,p],[,,c,d,,q]]=s.controls;
  for(const args of [[a,c],[a,d],[b,c],[b,d],[p,q]]){
    const m=s.solve(...args);
    for(let i=0;i<=480;i++){
      const t=i/480;
      assert.ok(m.pair(t).every(Number.isFinite),"invalid response at "+args+" "+t);
      if(m.profile)for(let j=0;j<=40;j++){
        const v=m.profile(j/40,t);
        assert.ok(Number.isFinite(v)&&v<=1.000001&&v>=((s.diagram==="tide"?-1:0)-.000001),"profile "+v);
      }
      if(m.map)assert.ok(Number.isFinite(m.map(.35,0,t)));
    }
  }
});
