/* Indexed masks for non-upright poses. Six reference landmarks per facing and action.
   Rows contain width, height, head center x/y, pelvis x/y in the Vault reference. */
;(function(root){
"use strict";
const keys={
BA:[
[[26,60,10,5,11,26],[52,57,9,36,23,28],[55,44,12,35,25,24],[58,35,11,26,27,17],[59,34,11,26,27,17],[59,35,11,26,27,17]],
[[34,63,5,4,14,24],[64,63,6,31,24,29],[65,39,5,21,24,22],[68,26,5,11,25,9],[68,26,5,7,25,9],[68,27,5,7,25,9]],
[[42,63,14,5,20,27],[53,67,9,26,20,35],[56,35,13,6,24,13],[59,35,14,4,25,12],[59,37,14,4,25,13],[59,34,14,4,25,12]],
[[25,68,14,5,11,27],[51,61,44,15,34,26],[55,34,45,7,31,15],[57,36,47,5,32,14],[58,38,47,5,34,14],[58,35,47,5,34,14]],
[[34,63,27,5,24,25],[63,47,58,18,40,15],[65,40,60,26,39,23],[67,32,62,15,42,16],[67,28,63,10,42,14],[67,27,63,10,42,14]],
[[42,54,27,4,23,24],[51,51,43,29,30,18],[56,46,43,36,29,25],[58,35,43,27,29,17],[59,34,43,27,29,17],[59,35,43,27,29,17]]
],
BB:[
[[27,59,23,4,15,25],[40,60,33,14,17,28],[75,46,52,5,35,19],[71,35,42,13,29,23],[76,43,47,12,30,20],[76,39,47,10,31,18]],
[[53,56,28,5,16,24],[47,47,24,7,12,20],[79,37,56,11,35,19],[68,48,48,34,29,35],[83,28,62,13,43,13],[82,29,62,13,43,13]],
[[41,53,13,6,13,21],[33,44,16,7,11,20],[47,44,30,18,20,17],[47,55,28,42,15,35],[64,40,43,27,29,17],[62,40,43,27,28,17]],
[[28,60,6,6,12,25],[41,48,8,11,19,24],[76,43,28,18,47,17],[70,58,28,49,42,38],[77,40,37,28,49,19],[78,40,37,28,49,19]],
[[52,58,23,4,30,27],[48,52,21,6,31,20],[80,55,20,22,40,29],[69,43,19,28,39,29],[83,26,19,11,40,10],[83,26,19,11,40,10]],
[[41,60,25,4,24,26],[34,60,13,9,16,23],[48,59,13,16,22,35],[48,31,14,16,31,18],[65,38,32,8,42,18],[62,37,34,7,42,18]]
],
CH:[
[[76,38,49,5,33,16],[61,41,44,5,30,19],[60,51,40,5,28,22],[29,57,18,5,12,29],[25,62,15,5,13,29],[28,63,15,5,14,29]],
[[78,30,64,13,44,13],[67,30,62,10,42,16],[62,37,58,5,40,17],[51,43,47,5,30,20],[38,55,24,5,16,25],[13,65,6,5,7,30]],
[[69,40,43,27,30,17],[63,35,43,20,32,17],[60,32,39,8,29,17],[46,40,29,5,25,22],[36,54,18,6,18,25],[28,64,15,5,15,28]],
[[79,42,32,28,49,19],[61,34,18,21,33,18],[61,34,20,9,36,18],[29,42,10,6,14,27],[25,58,11,5,13,27],[28,63,13,5,15,28]],
[[78,27,14,11,36,12],[68,31,5,10,25,13],[63,38,5,5,22,18],[51,46,5,5,17,24],[37,57,13,5,18,28],[14,65,7,5,8,30]],
[[70,36,25,6,40,17],[63,41,21,5,35,21],[62,50,21,5,29,23],[47,55,17,5,22,30],[36,59,14,5,17,28],[27,63,14,5,14,28]]
],
CJ:[
[[59,34,11,26,27,17],[57,35,13,18,26,24],[54,31,12,6,24,22],[49,40,28,5,23,27],[43,54,24,5,19,28],[28,63,14,5,14,28]],
[[63,32,5,14,26,12],[58,37,5,11,22,18],[51,38,9,6,17,23],[40,40,21,4,14,23],[33,55,12,5,12,25],[13,65,6,5,7,30]],
[[54,35,14,5,25,12],[47,43,20,5,25,17],[39,45,24,5,23,23],[24,41,16,5,12,23],[25,57,12,5,13,27],[28,64,15,5,15,28]],
[[58,33,47,5,33,13],[57,37,44,5,32,20],[54,37,43,7,31,23],[49,37,25,5,24,25],[43,53,20,5,20,26],[28,63,13,5,15,28]],
[[62,27,57,10,37,13],[58,28,53,5,37,14],[52,31,41,6,36,21],[40,41,20,7,22,24],[33,56,18,5,18,25],[14,65,7,5,8,30]],
[[53,35,37,26,26,18],[47,34,28,22,20,17],[39,32,17,6,20,21],[24,46,7,6,13,25],[26,56,14,5,13,28],[27,63,14,5,14,28]]
]};
const phases={BA:[0,2/9,4/9,5/9,7/9,1],BB:[0,.2,.4,.6,.8,1],CH:[0,.2,.4,.6,.8,1],CJ:[0,3/16,6/16,10/16,13/16,1]};
const lengths={HMCMBT:{BA:11,BB:7,CH:11,CJ:15,AK:9},HMJMPS:{BA:10,BB:6,CH:11,CJ:17,AK:9},HMWARR:{BA:11,BB:7,CH:11,CJ:15,AK:9}};
const skinIds=new Set([121,122,123,143,158,159,160,169,172,173,186,187,190,191,195,203]);
const hairIds=new Set([14,15,29,30,31,78,97,100,202,204,205,206,207]);
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)), dist=(x,y,xx,yy)=>Math.hypot(x-xx,y-yy);
const paletteCache=new WeakMap();
function traits(p){
 if(paletteCache.has(p))return paletteCache.get(p);
 const six=p?.every(v=>v<=63);
 let t=Array.from({length:256},(_,i)=>{
  let r=p?.[3*i]??0,g=p?.[3*i+1]??0,b=p?.[3*i+2]??0;
  if(six){r*=4;g*=4;b*=4}
  return {skin:skinIds.has(i)||(r>115&&r>g+19&&g>b+13&&g>63&&!(i>=56&&i<=65)),hair:hairIds.has(i),blue:b>r+6&&b>g+4,green:g>r*1.04&&g>b+5,gold:(i>=56&&i<=65)||(r>=118&&g>=97&&g>=r*.72&&g-b>=31),brown:r>g+5&&g>b+4};
 });
 if(p&&typeof p==="object")paletteCache.set(p,t);
 return t;
}
function guide(a,d,t,w,h){
 const ks=keys[a][d],ps=phases[a];let j=0;while(j<4&&t>ps[j+1])j++;
 const f=clamp((t-ps[j])/(ps[j+1]-ps[j]),0,1),p=ks[j],q=ks[j+1];
 return [2,3,4,5].map(i=>{const dim=i%2;return ((p[i]+.5)/p[dim]*(1-f)+(q[i]+.5)/q[dim]*f)*(dim?h:w)-.5});
}
function isPriority(action){return Object.prototype.hasOwnProperty.call(keys,action)}
function makeMask(frame,pal,c={},hint={}){
 const a=String(c.action||"").toUpperCase();
 if(!isPriority(a)&&a!=="AK"&&a!=="AF")return null;
 const {pixels:p,width:w,height:h}=frame,d=clamp(Math.trunc(c.direction)||0,0,5),model=String(c.model||"").toUpperCase(), combat=/CMBT/.test(model),vault=/JMPS/.test(model),tribal=/WARR/.test(model);
 const n=c.frameCount||lengths[model]?.[a]||(isPriority(a)?(a==="BA"?11:a==="BB"?7:a==="CH"?11:15):9),t=clamp((c.frame||0)/Math.max(1,n-1),0,1);
 const labels=new Uint8Array(p.length),confidence=new Uint8Array(p.length),protectedPixels=new Uint8Array(p.length),T=traits(pal);
 const solid=[];for(let i=0;i<p.length;i++){if(p[i]===55||p[i]===207){protectedPixels[i]=1;continue}if(p[i])solid.push(i)}
 if(solid.length<40)return {width:w,height:h,labels,confidence,protected:protectedPixels,mode:"protected",warnings:["No intact body to fit in this pose."]};
 let [gx,gy,wx,wy]=isPriority(a)?guide(a,d,t,w,h):[hint.x??w*.5,(hint.y??0)+4,w*.53,h*.49];
 // Locate a real opaque head center near the posed landmark; its colors help distinguish
 // hair or helmet from hands. Keep the search local so it cannot jump to the opposite end.
 let best=-Infinity,hx=gx,hy=gy;
 const radius= isPriority(a)?Math.min(10,Math.max(5,w*.13)):7;
 for(const i of solid){
  const x=i%w,y=i/w|0,r=dist(x,y,gx,gy);if(r>radius||dist(x,y,wx,wy)<6)continue;
  let fill=0,match=0;
  for(let yy=Math.max(0,y-3);yy<=Math.min(h-1,y+3);yy++)
   for(let xx=Math.max(0,x-3);xx<=Math.min(w-1,x+3);xx++){
    const k=p[yy*w+xx];if(!k||protectedPixels[yy*w+xx]||dist(x,y,xx,yy)>3.6)continue;
    const q=T[k];fill++;match+=combat?(q.green?.8:q.skin?.22:0):(q.skin?.9:q.hair?.58:q.blue?-.55:q.gold?-.7:0);
   }
  const score=fill*.17+match*.32-r*.88;
  if(score>best){best=score;hx=x;hy=y}
 }
 // Bright belt pixels refine the torso-to-leg boundary without using the Vault number on the chest.
 if(vault){
  let sx=0,sy=0,weight=0;
  for(const i of solid){const x=i%w,y=i/w|0,r=dist(x,y,wx,wy);if(r<8&&T[p[i]].gold&&dist(x,y,hx,hy)>12){const f=(8-r)**2;sx+=x*f;sy+=y*f;weight+=f}}
  if(weight>20){wx=.36*wx+.64*sx/weight;wy=.36*wy+.64*sy/weight}
 }
 let len=dist(hx,hy,wx,wy);
 if(len<8){const q=dist(gx,gy,wx,wy);if(q>=8){hx=gx;hy=gy;len=q}else{wx=hx;wy=hy+Math.max(9,Math.min(20,h*.38));len=wy-hy}}
 const ux=(wx-hx)/len,uy=(wy-hy)/len, torsoRadius=combat?10:8, rHead=combat?6.6:5.7;
 const A=new Float32Array(p.length),B=new Float32Array(p.length),R=new Float32Array(p.length);
 for(const i of solid){const x=i%w-hx,y=(i/w|0)-hy;A[i]=x*ux+y*uy;B[i]=x*(-uy)+y*ux;R[i]=Math.hypot(x,y)}
 // Hand seeds sit outside the chest and thigh silhouette. Geodesic growth follows the
 // contiguous sprite rather than jumping across a hole or to the other arm.
 let hands=[];
 for(const i of solid){
  const k=p[i],q=T[k],s=A[i],b=Math.abs(B[i]),r=R[i],x=i%w,y=i/w|0;
  if(r<rHead+6||s>len+9||s< -22||vault&&q.gold||combat&&q.brown&&s>len*.62)continue;
  const exposed=q.skin&&(b>torsoRadius*.83||s<len*.18||s>len-3&&b>5);
  const extended=(b>=torsoRadius+5&&s<len*.92)||(b>=torsoRadius+3&&s<0);
  if(!exposed&&!extended)continue;
  let neighbors=0;
  for(const j of [x>0?i-1:-1,x+1<w?i+1:-1,y>0?i-w:-1,y+1<h?i+w:-1])if(j>=0&&p[j]&&!protectedPixels[j])neighbors++;
  if(neighbors>=2)hands.push([i,(exposed?13:0)+b*.52+Math.max(0,len*.4-s)*.16+neighbors*.35]);
 }
 hands.sort((a,b)=>b[1]-a[1]);
 const tips=[];
 for(const [i,s] of hands){
  if(tips.length>=2)break;
  if(tips.every(([j])=>Math.sign(B[i])!==Math.sign(B[j])&&dist(i%w,i/w|0,j%w,j/w|0)>9))tips.push([i,s]);
 }
 const arm=new Uint8Array(p.length);
 for(const [tip] of tips){
  const queue=[[tip,0]],seen=new Set([tip]),limit=c.armCut==="full"?19:11;
  for(let ii=0;ii<queue.length;ii++){
   const [i,dd]=queue[ii],x=i%w,y=i/w|0,k=p[i],g=T[k];
   if(!k||protectedPixels[i]||R[i]<=rHead+1||A[i]>len+11||vault&&g.gold)continue;
   if(Math.abs(B[i])<torsoRadius*.70&&A[i]>4&&A[i]<len+2&&!g.skin)continue;
   if(A[i]>len-1&&Math.abs(B[i])<torsoRadius+2&&!g.skin||combat&&g.brown&&A[i]>len*.74)continue;
   arm[i]=Math.max(arm[i],dd<=6?181:156);
   if(dd>=limit)continue;
   for(const j of [x>0?i-1:-1,x+1<w?i+1:-1,y>0?i-w:-1,y+1<h?i+w:-1])if(j>=0&&!seen.has(j)){seen.add(j);queue.push([j,dd+1])}
  }
 }
 for(const i of solid){
  const k=p[i],q=T[k],s=A[i],b=Math.abs(B[i]),r=R[i];
  let z=0,cf=0;
  if(r<=rHead&&(s<=3||b<4)&&!(vault&&(q.blue||q.gold))){
   z=!combat&&q.hair&&!q.skin&&s<2?5:4;cf=r<rHead-1.6?(best>5?197:163):151;
  }else if(arm[i]){z=1;cf=arm[i]}
  else if(s>=rHead-1&&s<=len+1&&b<torsoRadius+(combat?2:1)){
   z=2;cf=b<=torsoRadius-2?181:156;
  }else if(s>len+.6&&(!vault||!q.gold)){
   z=3;cf=s>=len+4?175:152;
  }else if(s>=2&&s<len&&b<torsoRadius+3&&!q.skin){
   z=2;cf=128; // marked in the editor, not used to mix automatically
  }
  labels[i]=z;confidence[i]=cf;
 }
 return {width:w,height:h,labels,confidence,protected:protectedPixels,mode:"posed",warnings:["Draft pose masks. Review crossed limbs, shoulder boundaries, and foreshortened views."],landmarks:{headX:hx,headY:hy,bottom:h-1,quality:clamp(best/18,0,1),hipX:wx,hipY:wy}};
}
root.MixerPoseMasks={makeMask,isPriority};
if(typeof module!=="undefined"&&module.exports)module.exports=root.MixerPoseMasks;
})(typeof globalThis!=="undefined"?globalThis:this);
