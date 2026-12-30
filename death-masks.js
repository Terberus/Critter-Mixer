/* Indexed classic FRM effects: only visible actor pixels are eligible for outfit mixing. */
;(function(root){
"use strict";
const allFx=/^(BE|BH|BJ|BK|BN|RE|RH|RJ|RK|RL|RM)$/;
const belongs=a=>/^(B[C-P]|R[A-P]|NA|NN)$/.test(a);
const stableBack=/^(BO|RA|RO)$/;
const stableFront=/^(BP|RB|RP)$/;
const held=(k)=>k===55||k===207||k===228||(k>=126&&k<=140)||(k>=145&&k<=155);
const patches=new WeakMap(), masks=new WeakMap();
function patch(f,x,y){
 const w=f.width,p=f.pixels,i=y*w+x,k=p[i];
 if(!k||held(k)||x<1||x>=w-1||y<1||y>=f.height-1)return 0;
 const a=p[i-1],b=p[i+1],c=p[i-w],d=p[i+w];
 if((a!==k)+(b!==k)+(c!==k)+(d!==k)<2 || (a>0)+(b>0)+(c>0)+(d>0)<2)return 0;
 return (Math.imul((Math.imul((a+1)*257+(b+1),257)+(c+1))|0,65599)^Math.imul((d+1)*257+(k+1),8191))>>>0||1;
}
function index(f){
 if(patches.has(f))return patches.get(f);
 const m=new Map();
 for(let y=1;y<f.height-1;y++)for(let x=1;x<f.width-1;x++){
  const h=patch(f,x,y);if(!h)continue;
  const list=m.get(h)||[];if(list.length<12)list.push([x,y]);m.set(h,list);
 }
 patches.set(f,m);return m;
}
function score(f,g,dx,dy){
 const w=f.width,h=f.height,v=g.width,k=g.height,b=g.pixels,a=f.pixels;
 let exact=0,overlap=0,normal=0;
 for(let y=0;y<k;y++)for(let x=0;x<v;x++){
  const j=y*v+x,o=b[j],tx=x+dx,ty=y+dy;
  if(!o||held(o))continue;
  normal++;
  if(tx<0||ty<0||tx>=w||ty>=h)continue;
  const p=a[ty*w+tx];if(!p||held(p))continue;overlap++;
  if(p===o)exact++;
 }
 return {exact,overlap,normal,quality:exact/Math.max(1,normal)};
}
function track(f,list){
 if(!list.length||f.width*f.height>16000)return null;
 const keys=[];
 for(let y=1;y<f.height-1;y++)for(let x=1;x<f.width-1;x++){
  if((x+y)%3!==0)continue;const h=patch(f,x,y);if(h)keys.push([x,y,h]);
 }
 let best=null;
 for(const {g,action,n} of list){
  if(!g||Math.abs(f.width-g.width)>92||Math.abs(f.height-g.height)>72)continue;
  const im=index(g), votes=new Map();
  for(const [x,y,h] of keys)for(const [u,v] of im.get(h)||[]){
   const dx=x-u,dy=y-v,bin=(dx+2048)*4096+dy+2048;
   if(Math.abs(dx)>100||Math.abs(dy)>100)continue;
   votes.set(bin,(votes.get(bin)||0)+1);
  }
  for(const [bin,vote] of Array.from(votes).sort((a,b)=>b[1]-a[1]).slice(0,3)){
   if(vote<5)break;
   const dx=Math.floor(bin/4096)-2048,dy=bin%4096-2048;
   const s=score(f,g,dx,dy),weight=s.exact*(.55+.45*s.quality);
   if(s.exact>=46&&s.quality>.13&&s.exact/Math.max(1,s.overlap)>.45&&(!best||weight>best.weight))best={g,action,n,dx,dy,weight,...s};
  }
 }
 return best;
}
function refMask(rec,palette,c,{upright,pose}){
 let m=masks.get(rec.g);
 if(m&&m.palette===palette&&m.cut===c.armCut&&m.upright===upright&&m.pose===pose)return m.mask;
 const context={...c,action:rec.action,frame:rec.n,frameCount:(c.referenceFrames?.(rec.action)||[]).length||undefined};
 const mask=rec.action==='AA'?upright?.(rec.g,palette,context):pose?.(rec.g,palette,context);
 masks.set(rec.g,{palette,cut:c.armCut,upright,pose,mask});return mask;
}
function components(f){
 const p=f.pixels,w=f.width,h=f.height,done=new Uint8Array(p.length),groups=[];
 for(let i=0;i<p.length;i++){
  if(!p[i]||held(p[i])||done[i])continue;
  const g=[i];done[i]=1;
  for(let n=0;n<g.length;n++){
   const j=g[n],x=j%w,y=Math.floor(j/w);
   for(const k of [x?j-1:-1,x+1<w?j+1:-1,y?j-w:-1,y+1<h?j+w:-1]){
    if(k<0||done[k]||!p[k]||held(p[k]))continue;
    done[k]=1;g.push(k);
   }
  }
  groups.push(g);
 }
 return groups.sort((a,b)=>b.length-a.length);
}
function makeMask(f,palette,c={},api={}){
 const action=String(c.action||"").toUpperCase();
 if(!belongs(action))return null;
 const {upright}=api,p=f.pixels,w=f.width,h=f.height,len=p.length;
 const labels=new Uint8Array(len),confidence=new Uint8Array(len),protectedPixels=new Uint8Array(len);
 let landmarks;
 const effect=(warning)=>{for(let i=0;i<len;i++)if(p[i]&&!labels[i])protectedPixels[i]=1;return {width:w,height:h,labels,confidence,landmarks,protected:protectedPixels,mode:"effects",warnings:warning?[warning]:[]};};
 if(action==="NA"||action==="NN")return effect("Called-shot/interface artwork protected from outfit mixing.");
 if(allFx.test(action)||len>16000)return effect("Visual effect or transformed remains; retained as source artwork.");
 const list=[];
 const keys=stableBack.test(action)?["BA"]:stableFront.test(action)?["BB"]:["BA","BB","AA"];
 for(const k of keys){
  const frames=c.referenceFrames?.(k)||[];
  for(let n=0;n<frames.length;n++){
   const g=frames[n]?.frame||frames[n];
   if(!g?.pixels)continue;
   // The blood-pool variants share the final fall, not the airborne frames.
   if(keys.length===1&&n<frames.length-4)continue;
   if(k==="AA"&&n>0&&n%3!==0)continue;
   list.push({g,action:k,n});
  }
 }
 const fit=track(f,list);
 let transferred=0;
 if(fit){
  const m=refMask(fit,palette,c,api),g=fit.g,l=m?.landmarks;
  if(l&&fit.quality>.45&&Number.isFinite(l.headX)&&Number.isFinite(l.headY))landmarks={...l,headX:l.headX+fit.dx,headY:l.headY+fit.dy,bottom:(l.bottom??g.height-1)+fit.dy};
  if(m?.labels)for(let y=0;y<g.height;y++)for(let x=0;x<g.width;x++){
   const j=y*g.width+x,tx=x+fit.dx,ty=y+fit.dy;
   if(tx<0||ty<0||tx>=w||ty>=h||m.labels[j]<1||m.labels[j]>5)continue;
   const i=ty*w+tx,k=p[i];
   if(!k||k!==g.pixels[j]||held(k))continue;
   const evidence=(x>0&&tx>0&&p[i-1]===g.pixels[j-1])+(x+1<g.width&&tx+1<w&&p[i+1]===g.pixels[j+1])+
    (y>0&&ty>0&&p[i-w]===g.pixels[j-g.width])+(y+1<g.height&&ty+1<h&&p[i+w]===g.pixels[j+g.width]);
   if(evidence<2)continue;
   labels[i]=m.labels[j];confidence[i]=Math.min(m.confidence?.[j]||175,fit.quality>.65?215:168);transferred++;
  }
 }
 // The mid-animation hit reaction sometimes has no exact normal counterpart.
 // Only recover an upright continuous actor, never isolated fragments or a floor smear.
 if(transferred<70&&!/^R|^BO$|^BP$/.test(action)&&upright){
  const groups=components(f),lead=groups[0]||[],solid=groups.reduce((s,g)=>s+g.length,0);
  let minY=h,maxY=-1,minX=w,maxX=-1;
  for(const i of lead){
   const x=i%w,y=Math.floor(i/w);
   minY=Math.min(minY,y);maxY=Math.max(maxY,y);minX=Math.min(minX,x);maxX=Math.max(maxX,x);
  }
  if(lead.length>=220 && lead.length/solid>.62 && maxY-minY>=40 && maxY-minY>(maxX-minX)*.87){
   const pixels=new Uint8Array(len);for(const i of lead)pixels[i]=p[i];
   const m=upright({...f,pixels},palette,{...c,action:"AA"});
   if(m?.labels)for(const i of lead){
    if(labels[i]||m.labels[i]<1||m.labels[i]>5||m.confidence?.[i]<145)continue;
    labels[i]=m.labels[i];confidence[i]=Math.min(m.confidence?.[i]||155,155);transferred++;
   }
  }
 }
 return effect(transferred?"Visible actor masked; blood, debris, shadow, and uncertain effect pixels stay unchanged.":"No reliable visible outfit pixels; preserved this effect frame.");
}
const api={belongs,makeMask};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.CritterDeathMasks=api;
})(typeof globalThis!=="undefined"?globalThis:this);
