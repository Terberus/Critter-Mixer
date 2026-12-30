/* Indexed manual corrections for the fitted preset. */
;(function(root){
const encode=i=>i+2, color=v=>Number.isInteger(v)&&v>=2&&v<=257?v-2:null;
const allowed=(frame,part,k,v)=>Number.isInteger(k)&&k>=0&&k<frame.pixels.length&&Number.isInteger(v)&&v>=0&&v<=255&&v!==55&&frame.pixels[k]!==55&&(part==='head'||(v!==0&&v!==207&&frame.pixels[k]!==207));
function nearest(frame,list,k,part){
 const x=k%frame.width,y=Math.floor(k/frame.width);
 let n=null,score=Infinity;
 for(const [j,v] of list){
  if(v===0||!allowed(frame,part,k,v))continue;
  const dd=(x-j%frame.width)**2+(y-Math.floor(j/frame.width))**2;
  if(dd<score){n=v;score=dd;}
 }
 return n;
}
function apply(frame,ref,marks){
 const pixels=frame.pixels.slice(), parts=['head','arms'], active={head:new Map(),arms:new Map()}, owner=new Map();
 for(const part of parts)for(const [k,v] of ref[part])if(marks[part]?.get(k)!==-1){
  pixels[k]=v;active[part].set(k,v);owner.set(k,part);
 }
 for(const part of parts)for(const [k,mark] of marks[part]??[]){
  const v=color(mark);
  if(ref.protectedPixels?.has(k)||!allowed(frame,part,k,v)||(owner.has(k)&&owner.get(k)!==part))continue;
  pixels[k]=v;active[part].set(k,v);owner.set(k,part);
 }
 return {pixels,active,owner};
}
const api={encode,color,allowed,nearest,apply};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FittedEdit=api;
})(typeof globalThis!=='undefined'?globalThis:this);
