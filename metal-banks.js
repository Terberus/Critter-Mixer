/* Indexed masks only; no sprite pixels leave this browser. */
;(function(root){
'use strict';
const expectedPalette=3397802044, url='metal-reference-v1/';
const known=new Set(['HMMETL','HMLTHR','HMJMPS','HMMAXX']), banks=new Map(), digestCache=new WeakMap(), decoded=new WeakMap();
const keys=(model,act)=>known.has(model)&&/^[A-Z]{2}$/.test(act)?model+'-'+act:null;
const labelMap=[0,0,5,4,1,2,3,6,8,0,0,7,9];
const manifests=new Map();
async function request(path,directory){
 const r=await maskBankResponse(directory+path);if(!r.ok)throw Error('Reference mask data unavailable ('+r.status+').');return r.json();
}
function index(directory){
 if(manifests.has(directory))return manifests.get(directory);
 const p=request('index.json',directory).then(x=>{
  if(x.format!==1||x.palette_crc32!==expectedPalette||!Array.isArray(x.clips)||x.clips.length>300)throw Error('Invalid reference mask index.');
  return new Set(x.clips.filter(k=>typeof k==='string'&&keys(k.slice(0,6),k.slice(7))===k));
 }).catch(e=>{manifests.delete(directory);throw e;});
 manifests.set(directory,p);return p;
}
function prepare(model,act){
 const k=keys(model,act);if(!k)return Promise.resolve(false);
 const prev=banks.get(k);if(prev)return prev.promise;
 const rec={status:'loading',frames:null,promise:null};
 const directory=model==='HMMAXX'?'maxx-fitted-v1/':model==='HMJMPS'?'vault-fitted-v1/':url;
 rec.promise=index(directory).then(async clips=>{
  if(!clips.has(k)){rec.status='missing';return false}
  const shard=await request(k+'.json',model==='HMLTHR'?'leather-fitted-v1/':directory);
  if(!Array.isArray(shard)||shard.length!==6||shard.some(seq=>!Array.isArray(seq)||seq.length>4096))throw Error('Invalid reference mask shard.');
  rec.frames=shard;rec.status='ready';return true;
 }).catch(e=>{banks.delete(k);throw e});
 banks.set(k,rec);return rec.promise;
}
function status(model,act){const k=keys(model,act);return k?banks.get(k)?.status||'unloaded':'unsupported'}
function getRow(model,act,d,i){const bank=banks.get(keys(model,act));return bank?.status==='ready'?bank.frames[d]?.[i]:null}
function validGeometry(frame,row,crc){
 return row&&frame.width===row[0]&&frame.height===row[1]&&row[2]===crc(frame.pixels)&&
  row[4]===frame.x-Math.floor(frame.width/2)&&row[5]===frame.y-frame.height&&typeof row[6]==='string'&&/^[a-f0-9]{64}$/.test(row[6]);
}
function digest(f){
 let p=digestCache.get(f);
 if(!p){
  p=frameFingerprint(f.pixels);
  digestCache.set(f,p);
 }
 return p;
}
function decode(f,row,mode){
 const n=f.pixels.length;
 if(typeof row[3]!=='string'||row[3].length>n*3+8)return null;
 let s;try{s=atob(row[3])}catch{return null}
 if(s.length%2)return null;
 const labels=new Uint8Array(n),confidence=new Uint8Array(n),protect=new Uint8Array(n),classes=new Uint8Array(n);
 for(let i=0,j=0;;j+=2){
  if(j===s.length){if(i!==n)return null;break}
  const count=s.charCodeAt(j),v=s.charCodeAt(j+1),cl=v>>4,cf=(v&15)*17;
  if(!count||i+count>n||cl>=labelMap.length)return null;
  const code=labelMap[cl];
  for(let end=i+count;i<end;i++){
   const k=f.pixels[i];if(Boolean(k)!==Boolean(cl))return null;if(!k)continue;
   classes[i]=cl;labels[i]=code;
   if(cl===1||cl===9||cl===10||code>=7||k===55)protect[i]=1;
   else if(code)confidence[i]=cf;
  }
 }
 const xs=[0,0],ys=[0,0],counts=[0,0];let bot=0;
 for(let i=0;i<n;i++)if(labels[i]){
  const y=Math.floor(i/f.width),x=i%f.width;
  if(labels[i]===4||labels[i]===5){xs[0]+=x;ys[0]+=y;counts[0]++}
  if(labels[i]===2){xs[1]+=x;ys[1]+=y;counts[1]++}
  if(!protect[i])bot=Math.max(bot,y);
 }
 const anchor=counts[0]?0:1,headX=counts[anchor]?Math.round(xs[anchor]/counts[anchor]):Math.floor(f.width/2),headY=counts[anchor]?Math.round(ys[anchor]/counts[anchor]):0;
 return {width:f.width,height:f.height,labels,confidence,protected:protect,classes,mode,warnings:[],landmarks:{headX,headY,bottom:bot,quality:counts[0]?1:.45}};
}
function verifyFrame(model,act,d,i,frame,crc){
 const row=getRow(model,act,d,i);
 if(!validGeometry(frame,row,crc))return Promise.resolve(null);
 let seen=decoded.get(frame);if(!seen){seen=new Map();decoded.set(frame,seen)}
 if(seen.has(row))return seen.get(row).promise;
 const rec={mask:null,promise:null};
 rec.promise=digest(frame).then(h=>{if(h!==row[6])return null;return rec.mask=decode(frame,row,model==='HMMAXX'?'maxx-fitted':model==='HMJMPS'?'vault-fitted':model==='HMMETL'?'metal-fitted':'leather-fitted')}).catch(e=>{seen.delete(row);throw e});
 seen.set(row,rec);return rec.promise;
}
async function prepareDirection(model,act,d,arr,crc){
 if(!arr?.length||!(await prepare(model,act)))return false;
 await Promise.all(arr.map((f,i)=>verifyFrame(model,act,d,i,f,crc)));return true;
}
function lookup(f,c,palId){
 if(palId!==expectedPalette)return null;
 const row=getRow(c.model,c.action,c.direction,c.frame);
 return row&&decoded.get(f)?.get(row)?.mask||null;
}
const shapeCache=new WeakMap();
function phaseIndex(i,count,n){
 if(!Number.isInteger(i)||!Number.isInteger(count)||!Number.isInteger(n)||i<0||i>=count||n<1)return -1;
 return count===1?0:Math.round(i*(n-1)/(count-1));
}
function template(act,d,i,count,model='HMMETL',retime=false){
 const rec=banks.get(keys(model,act));if(rec?.status!=='ready')return null;
 const seq=rec.frames[d];if(!seq||!retime&&seq.length!==count)return null;
 const r=seq[phaseIndex(i,count,seq.length)];if(!r)return null;
 if(shapeCache.has(r))return shapeCache.get(r);
 if(!Number.isInteger(r[0])||!Number.isInteger(r[1])||r[0]<1||r[1]<1||r[0]*r[1]>1000000||!Number.isInteger(r[4])||!Number.isInteger(r[5])||typeof r[3]!=='string'||r[3].length>r[0]*r[1]*3+8)return null;
 let s;try{s=atob(r[3])}catch{return null}
 if(s.length%2)return null;
 const pixels=new Uint8Array(r[0]*r[1]);let pos=0;
 for(let j=0;j<s.length;j+=2){
  const n=s.charCodeAt(j),cl=s.charCodeAt(j+1)>>4;
  if(!n||pos+n>pixels.length||cl>=labelMap.length)return null;
  if(cl)pixels.fill(1,pos,pos+n);pos+=n;
 }
 if(pos!==pixels.length)return null;
 const frame={width:r[0],height:r[1],x:r[4]+Math.floor(r[0]/2),y:r[5]+r[1],pixels,template:true};
 const mask=decode(frame,r,'metal-template');
 const out=mask?{frame,mask}:null;shapeCache.set(r,out);return out;
}
const api={prepare,prepareDirection,verifyFrame,lookup,decode,status,keys,expectedPalette,template,phaseIndex};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MixerMetal=api;
})(typeof globalThis!=='undefined'?globalThis:this);
