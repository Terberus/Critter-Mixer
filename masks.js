/* Fallout classic indexed part masks. No network, DOM, or write operations. */
;(function (root) {
"use strict";
const parts = [
 {id:"arms",code:1,label:"Arms",color:"#ffcc45"},
 {id:"torso",code:2,label:"Torso",color:"#f470aa"},
 {id:"pants",code:3,label:"Pants",color:"#45de8b"},
 {id:"head",code:4,label:"Head",color:"#ffc89c"},
 {id:"hair",code:5,label:"Hair",color:"#ac8bff"},
 {id:"boots",code:6,label:"Boots",color:"#a7c7ed"},
];
const auditParts=[
 {id:'hfbackpack',code:10,label:'HF backpack (protected)',color:'#37d5dc',readOnly:true},
 {id:'hfhelmet',code:11,label:'HF helmet (protected)',color:'#f75f69',readOnly:true},
 {id:"cast",code:7,label:"Ground shadow (inspect)",color:"#8c9cde",readOnly:true},
 {id:"gear",code:8,label:"Held gear (inspect)",color:"#ff7759",readOnly:true},
 {id:"effect",code:9,label:"Effects (inspect)",color:"#fff057",readOnly:true},
];
const byId=Object.fromEntries([...parts,...auditParts].map(p=>[p.id,p]));
const aliases={arm:"arms",arms_hands:"arms",face:"head",face_neck:"head",legs:"pants",torso_skin:"torso"};
const getPart=id=>byId[aliases[id]||id]||[...parts,...auditParts].find(p=>p.code===Number(id));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function parsePalette(input){
 if(!input)return null;
 if(input.rgb) return parsePalette(input.rgb);
 if(Array.isArray(input)&&input.length===256&&Array.isArray(input[0]))input=input.flat();
 const p=ArrayBuffer.isView(input)?new Uint8Array(input.buffer,input.byteOffset,input.byteLength):input instanceof ArrayBuffer?new Uint8Array(input):Uint8Array.from(input);
 if(p.length<768) throw new Error("Provide Fallout color.pal (768 palette bytes or more)");
 let max=0; for(let i=0;i<768;i++)max=Math.max(max,p[i]);
 return Uint8Array.from(p.subarray(0,768),v=>max<=63?Math.round(v*255/63):v);
}
const colorsCache=new WeakMap();
function traits(p){
 if(p&&typeof p==="object"&&colorsCache.has(p))return colorsCache.get(p);
 const rgb=parsePalette(p),skin=new Uint8Array(256),dark=new Uint8Array(256),blue=new Uint8Array(256),luma=new Uint8Array(256),gold=new Uint8Array(256);
 if(rgb)for(let k=1;k<256;k++){
  const r=rgb[k*3],g=rgb[k*3+1],b=rgb[k*3+2];
  skin[k]=r>=112&&r>g+15&&g>b+8&&g>50&&!(56<=k&&k<=65);
  dark[k]=r>=78&&r>g+11&&g>b+4&&g>=39&&!(56<=k&&k<=65);
  blue[k]=b>=r+6&&b>=g+4;
  luma[k]=Math.round(.299*r+.587*g+.114*b);
  gold[k]=(56<=k&&k<=65&&r>=65&&g>b+12)||(r>=118&&g>=97&&g>=r*.72&&g-b>=31);
 }
 const t={rgb,skin,dark,blue,luma,gold};
 if(p&&typeof p==="object")colorsCache.set(p,t);
 return t;
}
function checkFrame(f){
 if(!f||!Number.isInteger(f.width)||!Number.isInteger(f.height)||f.width<1||f.height<1||f.width*f.height>1000000||!f.pixels||f.pixels.length!==f.width*f.height)throw new Error("Invalid classic indexed frame");
}
function modelKind(s){
 const m=String(s?.model||s?.name||"").toUpperCase();
 return /JMPS/.test(m)?"vault":/WARR/.test(m)?"tribal":/CMBT/.test(m)?"combat":"generic";
}
function contextKey(v){return [String(v?.prefix||"").toUpperCase(),String(v?.model||"").toUpperCase(),String(v?.action||"").toUpperCase(),Number(v?.direction??0),Number(v?.frame??0)].join("|");}
function pixelHash(p){let h=2166136261;for(let i=0;i<p.length;i++)h=Math.imul(h^p[i],16777619)>>>0;return h;}
const refs=new Map();
function addReference(frame,context,seed){
 checkFrame(frame);
 const m=seed.labels??seed, conf=seed.confidence;
 if(m.length!==frame.pixels.length)throw new Error("Reference mask has wrong dimensions");
 refs.set(contextKey(context)+"|"+pixelHash(frame.pixels),{labels:Uint8Array.from(m),confidence:conf&&Uint8Array.from(conf)});
}
function refFor(frame,c){return refs.get(contextKey(c)+"|"+pixelHash(frame.pixels));}
const HEAD=[
 [[[0,0,0,0,30,207,30,14,15,0,0],[0,0,0,204,78,78,204,202,207,0,0],[0,0,0,78,78,78,78,30,100,0,0],[0,0,0,204,78,78,78,31,100,202,0],[0,0,14,30,204,204,204,31,100,0,0],[0,0,204,31,202,30,202,207,100,0,0],[0,0,0,207,68,202,31,31,100,0,0],[0,0,0,206,204,204,30,100,0,0,0],[0,77,186,172,173,122,203,193,0,0,0]],5],
 [[[0,0,0,78,31,78,14,0,0,0,0],[0,0,202,30,78,78,204,31,0,0,0],[0,0,204,78,78,78,204,30,15,0,0],[0,0,78,78,204,204,204,202,204,0,0],[0,0,204,204,204,30,206,122,202,0,0],[0,0,31,31,78,78,161,193,206,14,0],[0,0,207,77,124,78,122,206,15,0,0],[77,174,78,161,122,122,203,206,0,0,0],[173,161,190,159,121,29,207,0,0,0,0]],5],
 [[[0,0,0,204,204,30,31,14,0,0,0],[0,0,0,78,78,78,78,31,15,0,0],[0,0,207,204,78,78,78,202,207,0,0],[0,0,14,30,78,78,204,78,78,0,0],[0,0,14,206,121,173,203,174,31,0,0],[0,0,121,123,173,160,122,203,77,0,0],[0,0,78,77,121,173,173,173,30,0,0],[0,0,0,122,203,174,161,122,14,204,206],[78,203,159,173,121,123,77,31,195,27,194]],5],
 [[[0,0,0,0,14,202,30,78,15,0,0],[0,0,0,14,78,78,202,30,207,15,0],[0,0,0,204,78,206,78,202,31,15,0],[0,0,77,83,203,78,30,202,207,202,0],[0,0,77,188,159,160,121,193,31,14,0],[0,0,77,173,121,173,122,206,31,0,0],[0,0,0,159,188,173,203,30,207,0,0],[203,77,30,174,123,121,195,195,78,0,0],[174,203,206,189,159,203,30,123,173,203,77]],5],
 [[[0,0,0,0,0,14,14,0,0,0,0],[0,0,0,204,204,78,204,31,15,0,0],[0,0,30,78,78,206,78,31,15,0,0],[0,0,83,78,78,78,204,204,100,0,0],[0,14,191,77,204,204,204,31,100,0,0],[0,13,173,159,203,204,204,31,14,0,0],[0,173,160,173,173,206,122,100,202,0,0],[0,0,121,203,122,173,194,204,31,206,0],[0,0,0,77,29,77,173,78,155,29,78]],5],
 [[[0,0,0,78,30,202,204,0,0,0,0],[0,0,202,204,78,204,31,204,0,0,0],[0,0,31,78,78,204,78,202,14,0,0],[0,0,31,204,78,204,31,31,14,0,0],[0,0,78,30,204,30,202,78,15,0,0],[0,0,206,30,31,97,31,207,202,0,0],[0,0,77,206,202,31,207,100,0,0,0],[0,0,13,123,206,31,207,100,0,0,0],[0,0,0,173,121,83,192,195,203,206,202]],5]
];
const headSamples=HEAD.map(([rows,c])=>({c,s:rows.flatMap((r,y)=>r.flatMap((k,x)=>k&&y<=7?[[x-c,y,k]]:[]))}));
function getHead(f,t,dir){
 const {width:w,height:h,pixels:a}=f;
 let top=-1,bottom=-1,minX=w,maxX=-1,n=0;
 const rowCounts=new Uint16Array(h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(a[y*w+x]!==0&&a[y*w+x]!==55){
   n++;rowCounts[y]++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);
  }
 }
 for(let y=0;y<h;y++){
  if(rowCounts[y]>=4&&(rowCounts[y+1]||0)>=4&&top<0)top=y;
  if(rowCounts[y]>=3)bottom=y;
 }
 if(top<0) top=0;
 const s=headSamples[dir].s, rgb=t.rgb;
 let best=Infinity,bx=Math.floor((minX+maxX)/2),by=top;
 const end=Math.min(h-8,top+15);
 for(let y=Math.max(0,top-5);y<=end;y++)for(let x=Math.max(1,minX);x<=Math.min(w-2,maxX);x++){
  let err=0,nz=0,darkCount=0;
  for(const [dx,dy,k] of s){
   const u=x+dx, j=u<0||u>=w?0:a[(y+dy)*w+u];
   if(!j){err+=100;continue}
   nz++;
   if(j===k){err-=8;continue}
   if(rgb){const d0=3*j,d1=3*k;err+=Math.abs(rgb[d0]-rgb[d1])*.29+Math.abs(rgb[d0+1]-rgb[d1+1])*.45+Math.abs(rgb[d0+2]-rgb[d1+2])*.26}
   else err+=j===k?0:42;
   if(dy<=4&&t.luma[j]<96)darkCount++;
  }
  if(nz<s.length*.68)continue;
  const score=err/s.length+Math.max(0,y-top-6)*1.5+Math.max(0,top-y-1)*1.5;
  if(score<best){best=score;bx=x;by=y}
 }
 const headQuality=isFinite(best)?clamp(1-best/90,0,1):0;
 return {x:bx,y:by,top,bottom,count:n,minX,maxX,quality:headQuality,rowCounts};
}
function rowsByCenter(a,w,h,hx,top,bottom,half){
 const c=[];let x0=hx;
 for(let y=top;y<=bottom;y++){
  let best=-Infinity,tx=x0;
  for(let x=Math.max(0,Math.round(x0)-3);x<=Math.min(w-1,Math.round(x0)+3);x++){
   let occupied=0;
   for(let dx=-half;dx<=half;dx++) if(x+dx>=0&&x+dx<w&&a[y*w+x+dx]&&a[y*w+x+dx]!==55)occupied+=1-Math.abs(dx)/(half+2)*.35;
   const val=occupied-Math.abs(x-x0)*.24-Math.abs(x-hx)*.11;
   if(val>best){best=val;tx=x}
  }
  c[y]=x0=x0*.3+tx*.7;
 }
 return c;
}
function estimateWaist(f,t,H,c,span,kind){
 const {width:w,pixels:a}=f, y0=H.y;
 if(kind==="vault"&&t.rgb){
  let best=0,by;
  for(let y=y0+Math.round(.30*span);y<=y0+Math.round(.49*span);y++){
   let score=0;for(let x=Math.max(0,Math.round(c[y])-8);x<=Math.min(w-1,Math.round(c[y])+8);x++)if(t.gold[a[y*w+x]])score+=1;
   if(score>best){best=score;by=y}
  }
  if(best>=3) return by+1;
 }
 return y0+Math.round(span*.435);
}
function components(m,w,h){
 const seen=new Uint8Array(m.length), out=[];
 for(let i=0;i<m.length;i++){
  if(!m[i]||seen[i])continue;
  const q=[i];seen[i]=1;
  for(let k=0;k<q.length;k++){
   const j=q[k],x=j%w,y=Math.floor(j/w);
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    if(x+ox<0||x+ox>=w||y+oy<0||y+oy>=h) continue;
    const u=j+oy*w+ox;if(!m[u]||seen[u])continue;
    q.push(u);seen[u]=1;
   }
  }
  out.push(q);
 }
 return out;
}
function distanceToLine(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;
 const u=l2?clamp(((x-a[0])*dx+(y-a[1])*dy)/l2,0,1):0;
 return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy);
}
function uprightMask(frame,palette,context={}){
 checkFrame(frame);
 const a=frame.pixels,w=frame.width,h=frame.height,t=traits(palette),kind=modelKind(context);
 const direction=clamp(Number(context.direction)||0,0,5)|0, action=String(context.action||"").toUpperCase(), step=Number(context.frame)||0;
 const labels=new Uint8Array(w*h),confidence=new Uint8Array(w*h),warnings=[];
 const H=getHead(frame,t,direction), side=direction===1||direction===4;
 const minTop=H.quality>=.35?H.y:H.top;
 const span=H.bottom-minTop+1;
 let mode="upright";
 if(!t.rgb)warnings.push("A Fallout palette is needed for evidence-based color separation.");
 if(/^[BR]/.test(action)||(/^(CH|CJ)$/.test(action)&&step<2)||span<35||H.count<65||/^(NA|NN)$/.test(action)){
  mode="manual";warnings.push("Low-confidence, fallen, or non-body pose: use pixel marking; no automatic mask.");
 }else{
  if(H.quality<.41)warnings.push("Head landmark low confidence; hair and face coverage may be sparse.");
  const torsoHalf=side?5:7;
  const center=rowsByCenter(a,w,h,H.x,minTop,Math.max(minTop,H.bottom),torsoHalf);
  const waist=estimateWaist(frame,t,{...H,y:minTop},center,span,kind);
  const thighBottom=minTop+Math.round(span*(kind==="vault"?.86:.80));
  const topBody=minTop+clamp(Math.round(span*.14),8,12), headCut=minTop+clamp(Math.round(span*.16),9,13);
  const bodyX=center[clamp(topBody+6,minTop,H.bottom)]??H.x;const armEnd=minTop+Math.round(span*.65);
  const handCandidates=new Uint8Array(a.length);
  const arm=new Uint8Array(a.length);
  for(let y=Math.max(minTop+9,topBody-2);y<=Math.min(h-1,armEnd+4);y++)for(let x=0;x<w;x++){
   const i=y*w+x,k=a[i],tx=center[y]??bodyX;
   if(!k||t.gold[k]&&kind==="vault"||!t.skin[k])continue;
   if(Math.abs(x-tx)>(side?2:4.7)||y>=waist+1)handCandidates[i]=1;
  }
  if(t.rgb)for(const group of components(handCandidates,w,h)){
   if(group.length<3||group.length>(kind==="tribal"?150:64))continue;
   let sx=0,sy=0;
   for(const i of group){sx+=i%w;sy+=Math.floor(i/w)}
   sx/=group.length;sy/=group.length;
   if(sy<topBody+6&&Math.abs(sx-bodyX)<torsoHalf+2.5)continue;
   if(sy>armEnd+2)continue;
   const sideSign=sx<bodyX?-1:1,profile=side?3.2:torsoHalf+1.6;
   const shoulder=[clamp(bodyX+sideSign*profile,0,w-1),topBody+2];
   const wrist=[sx,sy],elbow=[shoulder[0]*.49+sx*.51,shoulder[1]*.45+sy*.55];
   for(let y=Math.max(topBody-2,Math.floor(Math.min(shoulder[1],wrist[1])-3));y<=Math.min(h-1,Math.ceil(Math.max(sy,elbow[1])+3));y++){
    for(let x=Math.max(0,Math.floor(Math.min(sx,shoulder[0])-5));x<=Math.min(w-1,Math.ceil(Math.max(sx,shoulder[0])+5));x++){
     const i=y*w+x,k=a[i],tx=center[y]??bodyX;
     if(!k||(kind==="vault"&&t.gold[k])||k===55||y>armEnd+4)continue;
     const near=context.armCut==="forearm"?distanceToLine(x,y,elbow,wrist):Math.min(distanceToLine(x,y,shoulder,elbow),distanceToLine(x,y,elbow,wrist));
     if(near>(side?2.45:2.65))continue;
     if(!side&&Math.abs(x-tx)<(y<waist?torsoHalf-1.6:4)&&Math.hypot(x-sx,y-sy)>3)continue;
     if(y>=waist-1&&Math.hypot(x-sx,y-sy)>Math.max(4,sy-waist+2)&&Math.abs(x-tx)<torsoHalf)continue;
     if(!t.skin[k]&&!t.dark[k]&&y>waist+2&&Math.hypot(x-sx,y-sy)>5)continue;
     arm[i]=Math.max(arm[i],near<=1.9?178:137);
    }
   }
   for(const i of group)arm[i]=Math.max(arm[i],202);
  }
  for(let y=minTop;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,k=a[i],tx=center[y]??bodyX,dx=Math.abs(x-tx);
   if(!k||k===55||y>H.bottom||k===207&&y>minTop+span*.73)continue;
   const hairWidth=side?4.7:5.2, faceWidth=hairWidth+.3, hx=Math.abs(x-H.x),hy=y-minTop;
   const color=t.rgb;
   let z=0,q=0;
   if(kind!=="combat"&&H.quality>=.30&&hy<=6&&hx<=hairWidth&&color&&!t.skin[k]&&(!t.dark[k]||hy<=3)&&t.luma[k]<105){
    z=5;q=hy<=4?217:167;
   }else if(H.quality>=.28&&y<=headCut&&hx<=faceWidth&&color&&(kind==="combat"||(t.skin[k]||(hy>=4&&t.dark[k])))){
    z=4;q=kind==="combat"?176:t.skin[k]?217:176;
   }else if(arm[i]){
    z=1;q=arm[i];if(kind==="tribal"&&!t.skin[k]&&!t.dark[k]&&dx<torsoHalf)q-=36;
   }else if(y>=topBody&&y<=waist&&dx<=torsoHalf){
    if(kind==="vault"&&t.gold[k]){z=0;q=0;}
    else if(kind==="tribal"&&color&&!t.dark[k]&&!t.skin[k]&&(k===207||t.luma[k]<58)){z=0;q=0;}
    else {z=2;q=dx<=torsoHalf-2?209:155;if(y>=waist-1)q-=23;if(!color)q=Math.min(q,110);}
   }else if(y>waist+1&&y<=thighBottom&&dx<=torsoHalf+7){
    const warmExposed=color&&t.skin[k]&&y<armEnd;
    if(!warmExposed&&!(kind==="vault"&&t.gold[k])&&k!==207){z=3;q=y<=waist+4?148:y>=thighBottom-2?143:187;if(!color)q=Math.min(q,110);}
   }else if(y>=topBody&&y<armEnd&&dx>=torsoHalf+1&&dx<=torsoHalf+12&&color&&t.skin[k]){
    z=1;q=kind==="tribal"?155:134;
   }
   if(!z&&y>=topBody+4&&y<=armEnd&&dx>=torsoHalf+1&&dx<=torsoHalf+10&&(kind==="combat"||kind==="generic")&&!t.gold[k]&&color){
    // Isolate an arm silhouette even with opaque gauntlets; a visible background gap is required.
    const txi=Math.round(tx),s=x<txi?-1:1;
    let gap=0,local=0;
    for(let xx=txi;xx!==x;xx+=s)if(xx>=0&&xx<w&&!a[y*w+xx])gap++;
    for(let yy=Math.max(topBody,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++)if(a[yy*w+xx])local++;
    if(gap>=2&&local>=5){z=1;q=y<=waist+6?167:148;}
   }
   if(H.quality<.29&&kind==="generic")q=Math.min(q,162);
   labels[i]=z;confidence[i]=Math.max(0,q);
  }
  if(kind==="generic")warnings.push("Generic outfit fit: check overlap and helmet/hair boundaries.");
  if(kind==="combat")warnings.push("Combat armor helmet covers the hair; hair has no automatic mask.");
 }
 const seed=context.seedMask??refFor(frame,context);
 if(seed){
  const lb=seed.labels??seed,cf=seed.confidence;
  if(lb.length!==a.length)throw new Error("Seed mask dimensions do not match frame");
  const codes=seed.sourceLabels===true?{1:5,2:4,3:2,4:1,5:3}:null;
  for(let i=0;i<a.length;i++){
   if(!a[i])continue;
   const n=codes?(codes[lb[i]]||0):lb[i];
   if(n>=1&&n<=5){labels[i]=n;confidence[i]=cf?.[i]??240}
   else if(seed.authoritative){labels[i]=0;confidence[i]=0}
  }
 }
 return {width:w,height:h,labels,confidence,warnings,mode,landmarks:{headX:H.x,headY:minTop,bottom:H.bottom,quality:H.quality}};
}
const poseAPI=typeof module!=="undefined"&&module.exports?require("./pose-masks.js"):root.MixerPoseMasks;
const deathAPI=typeof module!=="undefined"&&module.exports?require("./death-masks.js"):root.CritterDeathMasks;
const poseMask=(frame,palette,c)=>poseAPI?.makeMask(frame,palette,c);
const effectHelpers={upright:uprightMask,pose:poseMask};
function makeMask(frame,palette,context={}){
 checkFrame(frame);
 const action=String(context.action||"").toUpperCase();
 if(poseAPI?.isPriority(action))return poseMask(frame,palette,context);
 const effect=deathAPI?.makeMask(frame,palette,context,effectHelpers);
 if(effect)return effect;
 const m=uprightMask(frame,palette,context);
 if(m.mode==="manual"&&(action==="AK"||action==="AF")){
  const q=poseAPI?.makeMask(frame,palette,context,{x:m.landmarks.headX,y:m.landmarks.headY});
  if(q)return q;
 }
 return m;
}
function phaseMatch(action){return Boolean(poseAPI?.isPriority(action));}
function patchMask(mask,frame,part,points,mode="add"){
 checkFrame(frame);
 const p=getPart(part);if(!p||p.readOnly)throw new Error("Unknown editable mask part: "+part);
 const labels=mask.labels.slice(),confidence=mask.confidence?.slice()||new Uint8Array(labels.length);
 for(const xy of points){
  const x=Array.isArray(xy)?xy[0]:xy.x,y=Array.isArray(xy)?xy[1]:xy.y,i=y*frame.width+x;
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=frame.width||y<0||y>=frame.height||!frame.pixels[i])continue;
  if(mode==="remove"||mode==="red"){if(labels[i]===p.code){labels[i]=0;confidence[i]=255}}
  else {labels[i]=p.code;confidence[i]=255}
 }
 return {...mask,labels,confidence};
}
function align(base,donor,bm,dm,palette){
 const T=traits(palette),a=base.pixels,b=donor.pixels,wa=base.width,wb=donor.width,ha=base.height,hb=donor.height;
 const prone=bm.mode==="posed"||dm.mode==="posed";
 const solid=k=>k&&k!==55&&(!prone||k!==207);
 const la=bm.landmarks||{},ld=dm.landmarks||{},cx=Math.round((la.headX??wa/2)-(ld.headX??wb/2)),cy=Math.round((la.headY??Math.max(0,ha-hb))-(ld.headY??0));
 const step=Math.max(1,Math.ceil(Math.sqrt(a.length/2600)));
 let best={dx:cx,dy:cy,score:-Infinity,overlap:0};
 for(let dy=cy-4;dy<=cy+4;dy++)for(let dx=cx-5;dx<=cx+5;dx++){
  let inter=0,un=0,bonus=0;
  for(let ya=0;ya<ha;ya+=step)for(let xa=0;xa<wa;xa+=step){
   const ia=ya*wa+xa, xb=xa-dx,yb=ya-dy,k=a[ia];
   if(xb<0||xb>=wb||yb<0||yb>=hb){if(solid(k))un++;continue}
   const ib=yb*wb+xb,q=b[ib];
   if(solid(k)||solid(q))un++;
   if(!solid(k)||!solid(q))continue;
   inter++;
   const p=bm.labels[ia],z=dm.labels[ib];
   if(p&&p===z)bonus+=.25;
   if(k===q&&(p>=4||T.skin[k]))bonus+=p>=4?.9:.35;
   else if(T.skin[k]&&T.skin[q])bonus+=.15;
  }
  // Count donor pixels that lie outside the base canvas as silhouette disagreement.
  for(let yd=0;yd<hb;yd+=step)for(let xd=0;xd<wb;xd+=step){
   if(xd+dx>=0&&xd+dx<wa&&yd+dy>=0&&yd+dy<ha)continue;
   const q=b[yd*wb+xd];if(solid(q))un++;
  }
  const cover=inter/Math.max(1,un), score=(inter+bonus)/Math.max(1,un)-((dx-cx)**2+(dy-cy)**2)*.0028;
  if(score>best.score)best={dx,dy,score,overlap:cover};
 }
 return best;
}
function compatible(a,b){
 return !(a?.prefix&&b?.prefix&&a.prefix.toUpperCase()!==b.prefix.toUpperCase()&&!b.allowCrossFamily)&&!(a?.action&&b?.action&&a.action.toUpperCase()!==b.action.toUpperCase())&&!(a?.direction!=null&&b?.direction!=null&&Number(a.direction)!==Number(b.direction));
}
// Match in the coordinates of the verified Combat sprite that supplied the footprint.
function footprintFit(base,donor,bm,dm){
 const guide=bm.packSource||dm.packSource;
 if(!guide||((bm.packSource||base)!==guide)||((dm.packSource||donor)!==guide))return null;
 const b=bm.packFit,d=dm.packFit;
 if(!b&&!d)return null;
 const overlap=Math.min(b?.cover??1,d?.cover??1);
 if(overlap<.65)return null;
 const dy=(b?.dy??0)-(d?.dy??0),dx=(b?.dx??0)-(d?.dx??0);
 return {dx,dy,overlap,score:overlap,geometry:'shared Backpack footprint',mapPixel:(x,y)=>{
  const sy=y-(b?.dy??0);
  return [x-dx-(b?.rows[sy]??0)+(d?.rows[sy]??0),y-dy];
 },toBase:(x,y)=>{
  const sy=y-(d?.dy??0);
  return [x+dx+(b?.rows[sy]??0)-(d?.rows[sy]??0),y+dy];
 }};
}
function chooseFrame(base,donorFrames,fromIndex,toCount,palette,baseContext={},donorContext={}){
 checkFrame(base);
 if(!donorFrames.length||!compatible(baseContext,donorContext))return null;
 const n=donorFrames.length, anchor=n===toCount?fromIndex:Math.round(fromIndex*(n-1)/Math.max(1,toCount-1));
 const bm=baseContext.baseMask??makeMask(base,palette,baseContext);
 let best=null;
 const wing=phaseMatch(baseContext.action)&&(fromIndex===0||fromIndex===toCount-1)?0:1;
 for(let i=Math.max(0,anchor-wing);i<=Math.min(n-1,anchor+wing);i++){
  const frame=donorFrames[i]; if(!frame)continue;
  const context={...donorContext,frame:i,frameCount:n},mask=donorContext.pickMask?.(frame,context)??makeMask(frame,palette,context),fit=(donorContext.packMatch&&footprintFit(base,frame,bm,mask))||align(base,frame,bm,mask,palette);
  const score=fit.score-Math.abs(i-anchor)*(n===toCount?.13:.075);
  if(!best||score>best.score)best={frame,index:i,context,mask,fit,score};
 }
 if(best&&best.fit.overlap>=.44)return best;
 return null;
}
function collect(m,w,h,p){
 const rows=Array.from({length:h},()=>[]),used=[];let sx=0,sy=0;
 for(let i=0;i<m.labels.length;i++)if(m.labels[i]===p){
  const x=i%w,y=Math.floor(i/w);
  rows[y].push(x);used.push(i);sx+=x;sy+=y;
 }
 return {id:used,rows,x:used.length?sx/used.length:0,y:used.length?sy/used.length:0,
  top:used.length?Math.floor(used[0]/w):0,bottom:used.length?Math.floor(used[used.length-1]/w):0};
}
function mixFrame(base,donors,palette,context={}){
 checkFrame(base);
 const bm=context.baseMask??makeMask(base,palette,context),w=base.width,h=base.height;
 const pixels=Uint8Array.from(base.pixels),coverage={},skipped=[],warnings=[...(bm.warnings||[])],changed=new Uint8Array(pixels.length),applied=new Uint8Array(pixels.length);
 const threshold=clamp(context.minConfidence??145,0,255),fitCache=new Map();
 for(const part of parts){
  const input=donors?.[part.id]??donors?.[part.code];
  if(!input)continue;
  const donor=input.frame??input,dc=input.context??{};
  if(!compatible(context,dc)){skipped.push(part.id);warnings.push(part.label+": different model family, animation, or facing.");continue;}
  checkFrame(donor);
  const dm=input.mask??makeMask(donor,palette,dc), wb=donor.width,hb=donor.height;
  const A=collect(bm,w,h,part.code),B=collect(dm,wb,hb,part.code);
  let fit=input.fit??fitCache.get(donor);
  if(!fit){fit=align(base,donor,bm,dm,palette);fitCache.set(donor,fit);}
  if(!A.id.length||!B.id.length||(!input.reusedReference&&fit.overlap<.44)){
   coverage[part.id]={target:A.id.length,eligible:0,matched:0,changed:0,confidence:fit.overlap};
   skipped.push(part.id);warnings.push(part.label+": pose or donor mask cannot be matched safely.");continue;
  }
  let eligible=0,matched=0,nChanged=0;
  for(const ia of A.id){
   if((bm.confidence?.[ia]??255)<threshold||!base.pixels[ia]||base.pixels[ia]===55||((context.metalReference||context.hfBank)&&bm.protected?.[ia]))continue;
   eligible++;
   const x=ia%w,y=Math.floor(ia/w),[px,py]=fit.mapPixel?fit.mapPixel(x,y):[x-fit.dx,y-fit.dy];
   let best=-1,score=Infinity;
   // Local projection is deliberately bounded. Larger pose mismatches leave the base visible.
   const dy2=clamp(Math.round(B.y-(A.y-fit.dy)),-3,3);
   // A backpack is a discrete accessory; never smear it outward onto adjacent torso pixels.
   const maxDist=part.id==="torso"&&dm.mode?.startsWith("backpack-")?0:part.id==="arms"?3:part.id==="hair"||part.id==="head"?2:3;
   const headA=bm.landmarks?.headX??(w-1)/2,headB=dm.landmarks?.headX??(wb-1)/2;
   for(let yb=Math.max(0,py-maxDist);yb<=Math.min(hb-1,py+maxDist);yb++){
    for(const xb of B.rows[yb]){
     const ib=yb*wb+xb,dx=xb-px,dy=yb-py;
     if(Math.abs(dx)>maxDist||dx*dx+dy*dy>maxDist*maxDist||!donor.pixels[ib]||donor.pixels[ib]===55||((context.metalReference||context.hfBank)&&dm.protected?.[ib])||(dm.confidence?.[ib]??255)<threshold)continue;
     if(part.id==="arms"&&!phaseMatch(context.action)&&![1,4].includes(Number(context.direction))&&Math.abs(x-headA)>=4&&Math.abs(xb-headB)>=3&&(x-headA)*(xb-headB)<0)continue;
     const err=dx*dx+dy*dy*.85+Math.abs(dy-dy2)*.12+(255-(dm.confidence?.[ib]??255))*.0007;
     if(err<score){score=err;best=ib}
    }
   }
   if(best<0)continue;
   matched++;applied[ia]=part.code;
   if(pixels[ia]!==donor.pixels[best]){pixels[ia]=donor.pixels[best];changed[ia]=1;nChanged++}
  }
  coverage[part.id]={target:A.id.length,eligible,matched,changed:nChanged,confidence:Math.round(fit.overlap*100)/100};
  if(!matched){skipped.push(part.id);warnings.push(part.label+": no overlapping, confident donor pixels in this pose.");}
  else if(matched<Math.ceil(.7*A.id.length))warnings.push(part.label+": partial coverage; unmatched or uncertain pixels remain from the base.");
 }
 return {pixels,mask:bm,coverage,skipped,changed,applied,warnings};
}
root.MixerMasks={parts,auditParts,parsePalette,makeMask,mixFrame,patchMask,chooseFrame,addReference,align,pixelHash,getPart,phaseMatch};
if(typeof module!=="undefined"&&module.exports)module.exports=root.MixerMasks;
})(typeof globalThis!=="undefined"?globalThis:this);
