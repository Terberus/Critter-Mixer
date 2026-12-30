/* Pose-local transfer from each fitted metal mask to a different outfit.
   Works on imported indexed pixels. Neither input mask nor sprite is edited. */
;(function(root) {
"use strict";
const isBody=c=>c>=1&&c<=6, hard=(m,i)=>Boolean(m.protected?.[i])||m.labels[i]>=7;
const group=c=>c===5?4:c;
const majority=(a,c)=>a[c]??0;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function valid(f,m){
 return Number.isInteger(f?.width)&&Number.isInteger(f?.height)&&f.width>0&&f.height>0&&f.width*f.height<=1e6&&f.pixels?.length===f.width*f.height&&m?.labels?.length===f.pixels.length;
}
const coreSkin=new Set([159,160,161,172,173,174,175,187,188,189,190,191]);
function centerOffset(target,metal,tm,mm){
 const nx=f=>f.x-Math.floor(f.width/2),ny=f=>f.y-f.height;
 if([target.x,target.y,metal.x,metal.y].every(Number.isFinite))return [nx(metal)-nx(target),ny(metal)-ny(target)];
 return [Math.round((tm.landmarks?.headX??target.width/2)-(mm.landmarks?.headX??metal.width/2)),
  Math.round((tm.landmarks?.headY??0)-(mm.landmarks?.headY??0))];
}
function solid(f,m,i,model,action){
 if(!f.pixels[i]||f.pixels[i]===55||hard(m,i))return false;
 // Waist/shoe ink can share 207, treat it as soft evidence rather than a
 // foreground silhouette anchor unless an existing mask labels it body.
 return f.pixels[i]!==207||isBody(m.labels[i]);
}
function fitGeometry(target,tm,metal,mm,context){
 const [x0,y0]=centerOffset(target,metal,tm,mm),w=target.width,h=target.height,v=metal.width,z=metal.height;
 const ai=[],mi=[];
 const step=Math.max(1,Math.ceil(Math.sqrt(Math.max(w*h,v*z)/5000)));
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const i=y*w+x;if(solid(target,tm,i,context.model,context.action))ai.push([x,y,i]);
 }
 for(let y=0;y<z;y+=step)for(let x=0;x<v;x+=step){
  const i=y*v+x;if(isBody(mm.labels[i])&&solid(metal,mm,i,'HMMETL',context.action))mi.push([x,y,i]);
 }
 if(ai.length<12||mi.length<12)return null;
 let best=null;
 for(let dy=y0-6;dy<=y0+6;dy++)for(let dx=x0-8;dx<=x0+8;dx++){
  let hit=0,agree=0,skin=0,head=0;
  for(const [x,y,j] of mi){
   const tx=x+dx,ty=y+dy;if(tx<0||ty<0||tx>=w||ty>=h)continue;
   const i=ty*w+tx;if(!solid(target,tm,i,context.model,context.action))continue;
   hit++;const mc=group(mm.labels[j]),tc=group(tm.labels[i]);
   if(tc===mc){agree++;if(mc===4)head++;}
   if(coreSkin.has(metal.pixels[j])&&coreSkin.has(target.pixels[i]))skin++;
  }
  const cover=2*hit/(ai.length+mi.length);
  const score=cover+(0.20*agree+0.12*skin+0.14*head)/(Math.max(1,mi.length))-.00135*((dx-x0)**2+(dy-y0)**2);
  if(!best||score>best.score)best={dx,dy,cover,score};
 }
 if(!best||best.cover<.53)return null;
 // Refine horizontal center by scanning torso-containing horizontal bands.
 // Narrow stripes are not allowed to chase a weapon-sized silhouette.
 const rows=new Int8Array(z),cols=new Map();
 for(const [x,y,j] of mi){
  if(mm.labels[j]!==2)continue;
  const band=Math.floor(y/6);if(!cols.has(band))cols.set(band,[]);cols.get(band).push([x,y]);
 }
 const local=new Map();
 for(const [band,p] of cols){
  if(p.length<10)continue;
  let bx=0,bv=-Infinity;
  for(let dd=-2;dd<=2;dd++){
   let score=-Math.abs(dd)*1.8;
   for(const [x,y] of p){
    const u=x+best.dx+dd,t=y+best.dy;
    if(u<0||u>=w||t<0||t>=h){score-=1;continue;}
    const i=t*w+u;if(!solid(target,tm,i,context.model,context.action)){score-=1;continue;}
    score+=tm.labels[i]===2?1.18:.25;
   }
   if(score>bv){bv=score;bx=dd;}
  }
  local.set(band,bx);
 }
 for(let y=0;y<z;y++){
  const t=(y-2.5)/6, n=Math.floor(t),a=local.get(n)??0,b=local.get(n+1)??0;
  rows[y]=Math.round(a+(b-a)*(t-n));
 }
 return {...best,rows};
}
// Explicit selection: transfer the fitted ownership, not the intersection of two drafts.
function projectReference(target,tm,ref,rm,context){
 const [x0,y0]=centerOffset(target,ref,tm,rm);
 // Body-only registration is preferred; sparse/occluded reference frames
 // still have their original FRM origin even when a silhouette fit is impossible.
 const fit=fitGeometry(target,tm,ref,rm,context)||{dx:x0,dy:y0,cover:0,rows:new Int8Array(ref.height)};
 const w=target.width, labels=tm.labels.slice(),confidence=new Uint8Array(labels.length),protectedMask=tm.protected?.slice()??new Uint8Array(labels.length);
 let projected=0;
 const sourceIsFitted=['metal-fitted','leather-fitted','vault-fitted','maxx-fitted','midget-fitted'].includes(tm.mode);
 for(let i=0;i<labels.length;i++){
  const old=tm.labels[i],v=target.pixels[i];
  if(isBody(old))labels[i]=0;
  if(!v||v===55||hard(tm,i))continue;
  const sy=Math.floor(i/w)-fit.dy,sx=i%w-fit.dx-(fit.rows[sy]??0);
  if(sx<0||sy<0||sx>=ref.width||sy>=ref.height)continue;
  const ri=sy*ref.width+sx;
  if(!isBody(rm.labels[ri])||hard(rm,ri))continue;
  // Do not infer visible hair over a helmet. A verified target mask
  // is stronger evidence of this occlusion than the reference outfit.
  labels[i]=rm.labels[ri]===5&&(context.model==='HMCMBT'||sourceIsFitted&&old===4)?4:rm.labels[ri];
  confidence[i]=fit.cover?Math.min(220,Math.max(165,rm.confidence?.[ri]??185)):160;
  projected++;
 }
 return {...tm,labels,confidence,protected:protectedMask,mode:context.guideModel==='NMGRCH'?'midget-projected':context.guideModel==='HMMAXX'?'maxx-projected':context.guideModel==='HMJMPS'?'vault-projected':context.guideModel==='HMLTHR'?'leather-projected':'metal-projected',metalFit:{dx:fit.dx,dy:fit.dy,coverage:fit.cover,pixels:projected,rows:fit.rows},
  warnings:[(context.guideModel==='NMGRCH'?'Midget':context.guideModel==='HMMAXX'?'Maxx':context.guideModel==='HMJMPS'?'Vault jumpsuit':context.guideModel==='HMLTHR'?'Leather':'Metal')+' reference projected. '+(projected?'Check the seams.':'No visible part overlaps the reference in this pose.')]};
}
function project(target,tm,metal,mm,palette,context={}){
 if(!valid(target,tm)||!valid(metal,mm))return null;
 if(context.explicitReference)return projectReference(target,tm,metal,mm,context);
 if(!/^HM/i.test(context.model??'HM')||context.model===(context.guideModel??'HMMETL')||tm.mode==='manual')return null;
 const fit=fitGeometry(target,tm,metal,mm,context);if(!fit)return null;
 const w=target.width,h=target.height,v=metal.width,z=metal.height;
 const labels=tm.labels.slice(),confidence=context.explicitReference?new Uint8Array(labels.length):tm.confidence?.slice()??new Uint8Array(labels.length);
 const protectedMask=tm.protected?.slice()??new Uint8Array(labels.length);
 let projected=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;
  if(!target.pixels[i]||target.pixels[i]===55||hard(tm,i))continue;
  const sy=y-fit.dy;if(sy<0||sy>=z)continue;
  const sx=x-fit.dx-fit.rows[sy];if(sx<0||sx>=v)continue;
  const ji=sy*v+sx,anchor=mm.labels[ji];if(!isBody(anchor))continue;
  // A 3x3 vote establishes whether the proposed part owns this point or is
  // merely grazing its seam. Same material evidence is local and weak.
  const votes=new Float32Array(7);let total=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const mx=sx+dx,my=sy+dy;if(mx<0||my<0||mx>=v||my>=z)continue;
   const j=my*v+mx,p=mm.labels[j];if(!isBody(p))continue;
   const a=dx||dy?(dx&&dy?.7:1):2.15;
   votes[p]+=a;total+=a;
  }
  let winner=anchor;for(let p=1;p<=6;p++)if(votes[p]>votes[winner])winner=p;
  const old=tm.labels[i],oldConf=tm.confidence?.[i]??0;
  if(winner===5&&context.model==='HMCMBT'&&old!==5)winner=4; // visible helmet, no inferred hair
  const support=majority(votes,winner)+(winner===4&&anchor===5&&context.model==='HMCMBT'?votes[5]:0);
  const bodyAgree=group(winner)===group(old);
  const grade=support/Math.max(1,total);
  if(!isBody(winner)||total<3.8||grade<(bodyAgree?.47:.68))continue;
  if(!bodyAgree&&winner!==anchor&&group(winner)!==group(anchor))continue;
  if(!context.explicitReference&&!bodyAgree&&isBody(old)&&oldConf>=225)continue;
  // Metal shoulder plates can occlude flesh which is visible in the other
  // outfit. A clear local existing arm label wins rigid armor in that case.
  if(old===1&&winner===2&&coreSkin.has(target.pixels[i])&&oldConf>=130)continue;
  if(!bodyAgree&&group(winner)===4&&old&&group(old)!==4&&oldConf>=150)continue;
  if(!bodyAgree&&old===6&&winner===3&&oldConf>=145)continue;
  if(!bodyAgree&&winner===6&&old===3&&oldConf>=180)continue;
  labels[i]=winner;
  const inferred=clamp(Math.round(100+fit.cover*52+grade*40+(bodyAgree?10:0)),145,206);
  confidence[i]=bodyAgree&&!context.explicitReference?Math.max(oldConf,inferred):inferred;
  projected++;
 }
 if(projected<12)return null;
 if(context.explicitReference)for(let i=0;i<labels.length;i++)if(isBody(labels[i])&&!confidence[i]&&!hard(tm,i))labels[i]=0;
 const head=[];
 for(let i=0;i<labels.length;i++)if(labels[i]===4||labels[i]===5)head.push(i);
 const landmarks=head.length>=6?{...tm.landmarks,headX:head.reduce((sum,i)=>sum+i%w,0)/head.length,headY:Math.floor(head[0]/w)}:tm.landmarks;
 return {...tm,labels,confidence,protected:protectedMask,landmarks,mode:context.guideModel==='NMGRCH'?'midget-projected':context.guideModel==='HMMAXX'?'maxx-projected':context.guideModel==='HMJMPS'?'vault-projected':context.guideModel==='HMLTHR'?'leather-projected':'metal-projected',metalFit:{dx:fit.dx,dy:fit.dy,coverage:fit.cover,pixels:projected},
  warnings:[...(tm.warnings||[]),(context.guideModel==='NMGRCH'?'Midget':context.guideModel==='HMMAXX'?'Maxx':context.guideModel==='HMJMPS'?'Vault jumpsuit':context.guideModel==='HMLTHR'?'Leather':'Metal')+' mask projected onto this outfit; check the seams.']};
}
function fitReferencePair(base,donor,bm,dm,adaptive){
 // When both masks used the same reference raster, map through that
 // raster (including row shifts) rather than fitting their outer outlines again.
 const guide=bm.referenceFrame||base,other=dm.referenceFrame||donor;
 const b=bm.referenceFrame?bm.metalFit:null,d=dm.referenceFrame?dm.metalFit:null;
 if(guide===other&&(b||d)){
  const dx=(b?.dx??0)-(d?.dx??0),dy=(b?.dy??0)-(d?.dy??0),overlap=Math.min(b?.coverage??1,d?.coverage??1);
  return {dx,dy,overlap,score:overlap,geometry:'shared fitted reference',mapPixel:(x,y)=>{
   const row=y-(b?.dy??0);return [x-dx-(b?.rows?.[row]??0)+(d?.rows?.[row]??0),y-dy];
  },toBase:(x,y)=>{
   const row=y-(d?.dy??0);return [x+dx+(b?.rows?.[row]??0)-(d?.rows?.[row]??0),y+dy];
  }};
 }
 if(adaptive.overlap>=.65)return adaptive;
 // Use the sprite anchors rather than rejecting a valid donor cutout
 // on whole-body overlap. This also covers narrow or bulky silhouettes.
 const [dx,dy]=centerOffset(base,donor,bm,dm);
 return {dx,dy,overlap:adaptive.overlap,score:adaptive.score,geometry:'FRM origin'};
}
const api={project,fitGeometry,fitReferencePair};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.MixerMetalProject=api;
})(typeof globalThis!=="undefined"?globalThis:this);
