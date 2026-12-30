/* Indexed-color ramps and masked replacement. No resampling or true-color output. */
;(function(root){
'use strict';
const families=['Grey','Green','Blue','Teal','Red','Orange','Yellow','Brown','Purple'];
const presets={
 Grey:['#888888'],Green:['#3b863a'],Blue:['#4373bd'],Teal:['#2e8a82'],Red:['#ad4349'],Orange:['#c0752f'],Yellow:['#c6ac32'],Brown:['#805438'],Purple:['#8951a4'],
 'Charcoal':['#393b42',[[8,15],[38,47],[199,199],[207,208],[228,228]]],
 'Silver':['#b3baca',[[1,8],[32,40],[117,117],[220,220]]],
 'Ivory':['#e2d7b6',[[56,57],[141,142],[169,171],[182,184],[220,222]]],
 'Olive':['#80843b',[[69,84],[217,219]]],
 'Forest green':['#2b593e',[[69,75],[85,88],[92,100],[197,200],[209,214]]],
 'Lime':['#8bc83d',[[69,71],[196,198],[215,219]]],
 'Navy':['#2c426c',[[35,47],[103,111],[113,116]]],
 'Slate blue':['#7185a6',[[32,40],[101,106],[112,115]]],
 'Cyan':['#49b6cf',[[89,91],[101,106],[213,214]]],
 'Crimson':['#9e2537',[[126,140]]],
 'Pink':['#d58a9f',[[16,24],[48,49],[126,131],[182,183]]],
 'Copper':['#a75d37',[[142,152],[169,176],[183,191]]],
 'Gold':['#bf9e38',[[57,66],[141,146],[221,223]]],
 'Tan':['#b29166',[[56,56],[118,122],[141,145],[156,162],[169,173],[221,225]]],
 'Violet':['#704bbb',[[32,37],[48,54]]],
 'Magenta':['#b74094',[[48,54],[126,130]]],
 'Indigo':['#4d4a9d']
};
const hexOK=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
const parseHex=x=>Number.parseInt(x.slice(1),16);
const rgb=v=>[v>>16&255,v>>8&255,v&255];
const rgbHex=v=>'#'+v.toString(16).padStart(6,'0');
const presetNames=Object.keys(presets);
const toChoices=(info,bits,original)=>presetNames.filter(f=>bits===32||candidates(info,f,original).length);
function candidates(info,to,original){
 const p=presets[to];if(!p)return [];
 if(families.includes(to))return info.filter(x=>x.family===to);
 if(original)return p[1]?info.filter(x=>valid(x.i)&&p[1].some(([a,b])=>x.i>=a&&x.i<=b)):[];
 const anchor=metrics(...rgb(parseHex(p[0])));
 return info.filter(x=>x.family&&Math.abs(x.L-anchor.L)<.35&&Math.hypot(x.a-anchor.a,x.b-anchor.b)<.145);
}
const protectedIndex=i=>i===0||i===55||i>=229;
const valid=i=>Number.isInteger(i)&&i>0&&i<229&&!protectedIndex(i);
const ranges={
 Grey:[[1,15],[112,112],[114,114],[117,117],[199,199],[201,202],[207,208],[220,220],[228,228]],
 Green:[[69,75],[79,80],[85,88],[92,100],[196,198],[200,200],[209,212],[215,219]],
 Blue:[[32,47],[104,111],[113,113],[115,116]],
 Teal:[[89,91],[101,103],[213,214]],
 Red:[[16,31],[126,140]],
 Orange:[[141,155]],
 Yellow:[[56,68],[221,221]],
 Brown:[[76,78],[81,84],[118,125],[156,195],[203,206],[222,227]],
 Purple:[[48,54]]
};
const vanilla=Array(256).fill(null);
for(const [f,rs] of Object.entries(ranges))for(const [a,b] of rs)for(let i=a;i<=b;i++)vanilla[i]=f;
const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
function metrics(r,g,b){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),delta=hi-lo;
 let h=0;
 if(delta)h=((hi===r?(g-b)/delta:hi===g?(b-r)/delta+2:(r-g)/delta+4)*60+360)%360;
 const R=linear(r),G=linear(g),B=linear(b);
 const x=Math.cbrt(.41222147*R+.53633254*G+.05144599*B);
 const y=Math.cbrt(.21190350*R+.68069955*G+.10739696*B);
 const z=Math.cbrt(.08830246*R+.28171884*G+.62997870*B);
 const L=.21045426*x+.79361779*y-.00407205*z;
 const a=1.97799850*x-2.42859221*y+.45059371*z,bb=.02590404*x+.78277177*y-.80867577*z;
 return {L,a,b:bb,c:Math.hypot(a,bb),h,s:hi?delta/hi:0};
}
function classify({h,s,L,c}){
 if(c<.023||s<.10)return 'Grey';
 if(h<15||h>=338)return 'Red';
 if(h<50)return L<.57||s<.32?'Brown':'Orange';
 if(h<66)return 'Yellow';
 if(h<161)return 'Green';
 if(h<198)return 'Teal';
 if(h<263)return 'Blue';
 return 'Purple';
}
const cache=new WeakMap();
function cleanFamilies(raw){
 const out={};
 for(const [k,v] of Object.entries(raw??{}).slice(0,256)){
  const i=Number(k);if(String(i)===k&&valid(i)&&families.includes(v))out[i]=v;
 }
 return out;
}
function paletteInfo(pal,original,overrides){
 const custom=cleanFamilies(overrides),key=JSON.stringify(custom);
 const prev=cache.get(pal);if(prev&&prev.original===original&&prev.key===key)return prev.info;
 const info=Array.from({length:256},(_,i)=>{
  const rgb=Array.from(pal.subarray(3*i,3*i+3)),m=metrics(...rgb);
  return {...m,i,rgb,family:valid(i)?(custom[i]??(original?vanilla[i]:classify(m))):null};
 });
 cache.set(pal,{original,info,key});return info;
}
// Keep the lightness ranking monotonic. Penalize flattening adjacent
// distinct shades and choose saturation/accent detail second to lightness.
function ramp(source,target,neutral){
 const order=(x,y)=>x.L-y.L||x.c-y.c||x.i-y.i;
 const s=source.slice().sort(order),t=target.slice().sort(order);
 if(!s.length||!t.length)return [];
 const parents=[],cost=(x,y)=>{
  const dl=x.L-y.L,dc=x.c-y.c,ds=x.s-y.s;
  return 13*dl*dl+(neutral?0:.18*dc*dc+.016*ds*ds);
 };
 let prev=t.map(y=>cost(s[0],y));
 for(let k=1;k<s.length;k++){
  const gap=s[k].L-s[k-1].L,own=new Int16Array(t.length);
  const next=t.map((y,j)=>{
   let best=Infinity,at=0;
   for(let p=0;p<=j;p++){
    const dg=(y.L-t[p].L)-gap;
    const err=prev[p]+1.8*dg*dg+(p===j&&gap>.009?.0012:0);
    if(err<best){best=err;at=p;}
   }
   own[j]=at;return best+cost(s[k],y);
  });
  parents.push(own);prev=next;
 }
 let at=prev.indexOf(Math.min(...prev)),out=[];
 for(let k=s.length-1;k>=0;k--){out.push([s[k].i,t[at].i]);if(k)at=parents[k-1][at];}
 return out.reverse();
}
// Tolerance is Euclidean distance in perceptually uniform OKLab, scaled by 100.
const tolerance=v=>Math.max(0,Math.min(30,Number.isFinite(Number(v))?Math.round(Number(v)):0));
function cleanIndices(raw,allow=valid){return [...new Set((Array.isArray(raw)?raw:[]).filter(allow))].sort((a,b)=>a-b);}
function expandIndices(info,indices,threshold=0,allow=valid){
 const seeds=cleanIndices(indices,allow),t=tolerance(threshold)/100;
 if(!t||!seeds.length)return seeds;
 const refs=seeds.filter(valid).map(i=>info[i]);
 const result=new Set(seeds);
 for(const x of info)if(valid(x.i)&&allow(x.i)&&refs.some(y=>Math.hypot(x.L-y.L,x.a-y.a,x.b-y.b)<=t+1e-10))result.add(x.i);
 return [...result].sort((a,b)=>a-b);
}
function autoIndices(info,auto){
 if(!auto)return [];
 const seeds=auto.from==='Selected colors'?auto.indices:auto.from==='All colors'?info.filter(x=>valid(x.i)).map(x=>x.i):info.filter(x=>x.family===auto.from).map(x=>x.i);
 return expandIndices(info,seeds,auto.threshold,valid);
}
function sampleRect(frame,x0,y0,x1,y1){
 const l=Math.max(0,Math.min(x0,x1)),r=Math.min(frame.width-1,Math.max(x0,x1)),t=Math.max(0,Math.min(y0,y1)),b=Math.min(frame.height-1,Math.max(y0,y1));
 const selected=new Set();
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){const i=frame.pixels[y*frame.width+x];if(i)selected.add(i);}
 return [...selected].sort((a,b)=>a-b);
}
function cleanRule(rule,bits=8,whole=false){
 const allowed=whole?i=>Number.isInteger(i)&&i>0&&i<256:valid;
 const auto=rule?.auto;
 const from=families.includes(auto?.from)||['All colors','Selected colors'].includes(auto?.from)?auto.from:null;
 const to=Object.hasOwn(presets,auto?.to)?auto.to:bits===32&&hexOK(auto?.to)?auto.to.toLowerCase():null;
 const manual=Object.create(null);
 for(const [a,b] of Object.entries(rule?.manual??{}).slice(0,256)){
  const i=Number(a);if(String(i)===a&&allowed(i)&&(bits===32?hexOK(b):allowed(b)))manual[i]=bits===32?b.toLowerCase():b;
 }
 const indices=cleanIndices(auto?.indices);
 return {auto:from&&to&&from!==to&&(from!=='Selected colors'||indices.length)?{from,to,threshold:tolerance(auto?.threshold),...(from==='Selected colors'?{indices}:{})}:null,manual};
}
const tables=new WeakMap();
function lookup(info,rule,original=true,whole=false){
 let cache=tables.get(info);if(!cache){cache=new Map();tables.set(info,cache);}
 const clean=cleanRule(rule,8,whole),key=String(original)+String(whole)+JSON.stringify(clean);
 if(cache.has(key))return cache.get(key);
 const out=Uint8Array.from({length:256},(_,i)=>i);
 if(clean.auto){
  const {from,to}=clean.auto;
  const target=candidates(info,to,original);
  // Matching each source family separately maintains its own tone ramp.
  const chosen=new Set(autoIndices(info,clean.auto));
  for(const f of families)if(f!==to||from==='Selected colors'){
   for(const [i,j] of ramp(info.filter(x=>x.family===f&&chosen.has(x.i)),target,to==='Grey'))out[i]=j;
  }
 }
 for(const [a,b] of Object.entries(clean.manual))out[a]=b;
 if(cache.size>=128)cache.delete(cache.keys().next().value);
 cache.set(key,out);return out;
}
const trueTables=new WeakMap();
function linearFromLab(L,a,b){
 const l=(L+.3963377774*a+.2158037573*b)**3;
 const m=(L-.1055613458*a-.0638541728*b)**3;
 const s=(L-.0894841775*a-1.2914855480*b)**3;
 return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s];
}
function pixel24(x){
 return x.reduce((n,v)=>n*256+Math.round(255*Math.max(0,Math.min(1,v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))),0);
}
function trueLookup(info,rule,whole=false){
 let cache=trueTables.get(info);if(!cache){cache=new Map();trueTables.set(info,cache);}
 const clean=cleanRule(rule,32,whole),key=String(whole)+JSON.stringify(clean);if(cache.has(key))return cache.get(key);
 const out=Uint32Array.from(info,x=>x.rgb[0]*65536+x.rgb[1]*256+x.rgb[2]);
 if(clean.auto){
  const {from,to}=clean.auto,anchor=metrics(...rgb(parseHex(hexOK(to)?to:presets[to][0])));
  const hue=Math.atan2(anchor.b,anchor.a);
  const chosen=new Set(autoIndices(info,clean.auto));
  for(const x of info)if(chosen.has(x.i)&&(x.family!==to||from==='Selected colors')){
   // Move the chroma into the requested hue while retaining lightness and local shade variation.
   const L=Math.max(0,Math.min(1,x.L+(.25*(anchor.L-.61))));
   let hi=anchor.c<.012?0:Math.min(.4,anchor.c*(.62+1.7*x.c)),lo=0;
   let y=linearFromLab(L,Math.cos(hue)*hi,Math.sin(hue)*hi);
   if(y.some(c=>c<0||c>1)){
    for(let k=0;k<12;k++){const a=(lo+hi)/2;const tryRgb=linearFromLab(L,Math.cos(hue)*a,Math.sin(hue)*a);if(tryRgb.every(c=>c>=0&&c<=1)){lo=a;y=tryRgb;}else hi=a;}
   }
   out[x.i]=pixel24(y);
  }
 }
 for(const [a,b] of Object.entries(clean.manual))out[a]=parseHex(b);
 if(cache.size>=128)cache.delete(cache.keys().next().value);
 cache.set(key,out);return out;
}
function apply32(frame,mask,plans,info){
 const source=frame.pixels,rgba=new Uint8ClampedArray(source.length*4),coverage={};let changedCount=0;
 const a=Object.fromEntries(plans.map(({id,code,table})=>[code,{table,stats:coverage[id]={matched:0,changed:0,target:0}}]));
 const unedited=trueLookup(info,null);
 for(let i=0;i<source.length;i++){
  const code=mask.labels[i],p=source[i],plan=a[code];if(!p)continue;
  let v=unedited[p];
  if(plan&&eligible(p,mask,i,code)){
   plan.stats.target++;v=plan.table[p];
   if(v!==unedited[p]){changedCount++;plan.stats.matched++;plan.stats.changed++;}
  }
  rgba[i*4]=(v>>16)&255;rgba[i*4+1]=(v>>8)&255;rgba[i*4+2]=v&255;rgba[i*4+3]=255;
 }
 return {pixels:source,rgba,changedCount,coverage,warnings:[]};
}
// GIF is only a preview. Exact arbitrary RGB is retained by FRM v5, not GIF.
function gifIndexed(frames){
 const freq=new Map(),key=(p,i)=>p[i]*65536+p[i+1]*256+p[i+2];
 for(const {rgba:p} of frames)for(let i=0;i<p.length;i+=4)if(p[i+3]>=128){const c=key(p,i);freq.set(c,(freq.get(c)??0)+1);}
 const colors=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,255).map(([v])=>v),palette=new Uint8Array(768);
 const map=new Map(colors.map((v,i)=>[v,i+1]));colors.forEach((v,i)=>palette.set(rgb(v),3*(i+1)));
 for(const v of freq.keys())if(!map.has(v)){
  const [r,g,b]=rgb(v);let best=Infinity,index=0;
  colors.forEach((x,i)=>{const [R,G,B]=rgb(x),d=.23*(r-R)**2+.58*(g-G)**2+.19*(b-B)**2;if(d<best){best=d;index=i+1;}});
  map.set(v,index);
 }
 return {palette,reduced:freq.size>255,frames:frames.map(f=>({...f,pixels:Uint8Array.from({length:f.width*f.height},(_,i)=>f.rgba[i*4+3]>=128?map.get(key(f.rgba,4*i)):0)}))};
}
function eligible(index,m,i,code){return m.whole?index>0&&code===254:valid(index)&&m.labels[i]===code&&!m.protected?.[i];}
function count(frame,mask,code,into=new Uint32Array(256)){
 for(let i=0;i<frame.pixels.length;i++){const p=frame.pixels[i];if(eligible(p,mask,i,code))into[p]++;}
 return into;
}
function apply(frame,mask,plans){
 const source=frame.pixels,pixels=source.slice(),coverage={};let changedCount=0;
 const a=Object.fromEntries(plans.map(({id,code,table})=>[code,{table,stats:coverage[id]={matched:0,changed:0,target:0}}]));
 for(let i=0;i<source.length;i++){
  const code=mask.labels[i],p=source[i],plan=a[code];
  if(!plan||!eligible(p,mask,i,code))continue;
  const v=plan.table[p];plan.stats.target++;
  if(v!==p&&(mask.whole?v>0:valid(v))){pixels[i]=v;changedCount++;plan.stats.matched++;plan.stats.changed++;}
 }
 return {pixels,changedCount,coverage,warnings:[]};
}
// A clip entry overrides a part’s global rule, including an explicit reset.
function cleanAtlas(globalRules,clipRules,parts,bits=8){
 const base={},clips={};
 const has=r=>r.auto||Object.keys(r.manual).length;
 for(const id of parts){const r=cleanRule(globalRules?.[id],bits,id==='whole');if(has(r))base[id]=r;}
 for(const [act,group] of Object.entries(clipRules??{})){
  if(!/^[A-Z]{2}$/.test(act))continue;
  const local={};
  for(const id of parts)if(Object.hasOwn(group??{},id)){
   const r=cleanRule(group[id],bits,id==='whole');
   if(!sameRule(r,base[id],bits,id==='whole'))local[id]=has(r)?r:null;
  }
  if(Object.keys(local).length)clips[act]=local;
 }
 return {base,clips};
}
function sameRule(a,b,bits=8,whole=false){
 a=cleanRule(a,bits,whole);b=cleanRule(b,bits,whole);
 return JSON.stringify(a.auto)===JSON.stringify(b.auto)&&
  Object.keys(a.manual).length===Object.keys(b.manual).length&&Object.entries(a.manual).every(([i,v])=>b.manual[i]===v);
}
function effective(base,clips,act){
 const out={...base,...clips?.[act]};
 for(const [id,r] of Object.entries(out))if(!r)delete out[id];
 return out;
}
function patchRule(old,patch,bits=8,whole=false){
 const r=cleanRule(patch.reset?null:old,bits,whole);
 if(Object.hasOwn(patch,'auto'))r.auto=patch.auto;
 for(const [i,v] of Object.entries(patch.manual??{})){
  if(v===null)delete r.manual[i];else r.manual[i]=v;
 }
 const safe=cleanRule(r,bits,whole);
 return safe.auto||Object.keys(safe.manual).length?safe:null;
}
function patchAtlas(base,clips,parts,patch,act,bits=8){
 const updated={...base},local={...clips};
 if(act){
  const old=effective(base,clips,act),next={...clips?.[act]};
  for(const id of parts){
   const r=patchRule(old[id],patch,bits,id==='whole');
   if(sameRule(r,base[id],bits,id==='whole'))delete next[id];else next[id]=r;
  }
  if(Object.keys(next).length)local[act]=next;else delete local[act];
 }else{
  for(const id of parts){
   const r=patchRule(base[id],patch,bits,id==='whole');
   if(r)updated[id]=r;else delete updated[id];
  }
  for(const [k,g] of Object.entries(clips??{})){
   const next={...g};
   for(const id of parts)if(Object.hasOwn(g,id)){
    const r=patchRule(g[id],patch,bits,id==='whole');
    if(sameRule(r,updated[id],bits,id==='whole'))delete next[id];else next[id]=r;
   }
   if(Object.keys(next).length)local[k]=next;else delete local[k];
  }
 }
 return {base:updated,clips:local};
}
const api={families,valid,cleanFamilies,cleanIndices,expandIndices,autoIndices,sampleRect,tolerance,paletteInfo,ramp,cleanRule,lookup,eligible,count,apply,cleanAtlas,effective,patchRule,patchAtlas,toChoices,presets,rgb,rgbHex,parseHex,trueLookup,apply32,gifIndexed};
if(typeof module==='object')module.exports=api;else root.MixerRecolor=api;
})(typeof globalThis==='undefined'?globalThis:this);
