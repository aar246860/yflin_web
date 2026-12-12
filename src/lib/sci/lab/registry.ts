import {first} from "./wave1.ts";
export const experiments=[...first];
export const lookup=(id:string)=>experiments.find(item=>item.id===id);
export function presentation(id:string){
  const model=lookup(id)!;
  return {...model,scene:"lab" as const,note:model.family+" · Example",duration:30,
    scope:"Illustrative parameters. "+model.scope+" Diagrams are schematic. Graph axes show the computed values."};
}
