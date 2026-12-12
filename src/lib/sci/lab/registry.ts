import {first} from "./wave1.ts";
import {second} from "./wave2.ts";
import {third} from "./wave3.ts";
import {fourth} from "./wave4.ts";
import {fifth} from "./wave5.ts";
import {sixth} from "./wave6.ts";
export const experiments=[...first,...second,...third,...fourth,...fifth,...sixth];
export const lookup=(id:string)=>experiments.find(item=>item.id===id);
export function presentation(id:string){
  const model=lookup(id)!;
  return {...model,scene:"lab" as const,note:model.family+" · Example",duration:30,
    scope:"Illustrative parameters. "+model.scope+" Diagrams are schematic. Graph axes show the computed values."};
}
