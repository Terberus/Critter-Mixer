/* Indexed donor pixels mapped directly into a base frame, without a destination mask. */
;(function(g){'use strict';
function compose(base,parts,inputs,baseMask,{protect=false}={}){
 const painted=new Map(),coverage={},warnings=[],w=base.width,h=base.height;
 let left=0,top=0,right=w,bottom=h;
 const before=(x,y)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
 for(const part of parts){
  const input=inputs[part.id];if(!input)continue;
  const {frame:f,mask,fit}=input, places=[];
  let target=0,blocked=0,matched=0,changed=0,added=0;
  for(let i=0;i<f.pixels.length;i++){
   if(mask.labels[i]!==part.code)continue;
   target++;
   const value=f.pixels[i];if(!value||value===55||mask.protected?.[i])continue;
   const sx=i%f.width,sy=(i/f.width)|0;
   const [x,y]=fit.toBase?fit.toBase(sx,sy):[sx+fit.dx,sy+fit.dy];
   if(!Number.isInteger(x)||!Number.isInteger(y)){blocked++;continue;}
   const j=before(x,y),label=baseMask.labels[j];
   // Palette 55 is reserved in this workbench. Optional layering does not require the base to have the donor part.
   const isBackpack=part.id==='torso'&&mask.mode?.startsWith('backpack-');
   const front=isBackpack?(label===1||label===4||label===5):(part.id==='torso'&&(label===1||label===4||label===5));
   if(j>=0&&(base.pixels[j]===55||protect&&(baseMask.protected?.[j]||label>=7||front))){blocked++;continue;}
   places.push({x,y,value,j});matched++;
  }
  let l=left,t=top,r=right,b=bottom;
  for(const {x,y} of places){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
  if(r-l>2048||b-t>2048||(r-l)*(b-t)>1000000){
   warnings.push(part.label+': mapped frame would exceed the paste size limit.');matched=0;places.length=0;
  }else{left=l;top=t;right=r;bottom=b;}
  coverage[part.id]={target,eligible:matched,matched,changed,added,blocked,confidence:fit.overlap};
  for(const q of places)painted.set(q.x+','+q.y,{...q,part:part.id,code:part.code});
 }
 const width=right-left,height=bottom-top,pixels=new Uint8Array(width*height),applied=new Uint8Array(pixels.length);
 for(let y=0;y<h;y++)pixels.set(base.pixels.subarray(y*w,(y+1)*w),(y-top)*width-left);
 let changedCount=0,addedCount=0;
 for(const {x,y,value,j,part,code} of painted.values()){
  const i=(y-top)*width+x-left,old=j<0?0:base.pixels[j];
  pixels[i]=value;applied[i]=code;
  if(old!==value){changedCount++;coverage[part].changed++;}
  if(!old){addedCount++;coverage[part].added++;}
 }
 const x=base.x-Math.floor(w/2)+left+Math.floor(width/2),y=base.y-h+bottom;
 return {pixels,applied,coverage,warnings,changedCount,addedCount,frame:{...base,width,height,x,y,pixels},left,top};
}
const api={compose};if(typeof module!=='undefined')module.exports=api;else g.MixerPaste=api;
})(globalThis);
