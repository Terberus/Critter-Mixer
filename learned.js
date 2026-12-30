/* Indexed, fingerprint-gated draft masks. No sprite data is sent anywhere. */
;(function(root){
"use strict";
const expectedPalette=3397802044;
const models=new Set(['HMCMBT','HMJMPS','HMWARR']);
const keys=(model,act)=>models.has(model)&&/^[A-Z]{2}$/.test(act)&&act!=='AB'?model+'-'+act:null;
const baseURL='learned-05/';
const bank=new Map();
let manifest;
const requestJSON=async path=>{
 const r=await maskBankResponse(baseURL+path);
 if(!r.ok)throw Error('Draft mask data unavailable ('+r.status+').');
 return r.json();
};
const loadManifest=()=>manifest??=(requestJSON('index.json').then(x=>{
 if(x.format!==1||x.palette_crc32!==expectedPalette||!Array.isArray(x.clips)||x.clips.length>300)throw Error('Invalid draft mask index.');
 return new Set(x.clips.filter(x=>typeof x==='string'&&keys(x.slice(0,6),x.slice(7))===x));
}).catch(error=>{manifest=null;throw error}));
function prepare(model,a){
 const k=keys(model,a);if(!k)return Promise.resolve(false);
 const existing=bank.get(k);
 if(existing)return existing.promise;
 const rec={status:'loading',frames:null,promise:null};
 rec.promise=loadManifest().then(async list=>{
  if(!list.has(k)){rec.status='missing';return false}
  const x=await requestJSON(k+'.json');
  if(!Array.isArray(x)||x.length!==6||x.some(seq=>!Array.isArray(seq)||seq.length>4096))throw Error('Invalid draft mask shard.');
  rec.frames=x;rec.status='ready';return true
 }).catch(e=>{bank.delete(k);throw e});
 bank.set(k,rec);return rec.promise;
}
function status(model,a){const k=keys(model,a);return !k?'unsupported':bank.get(k)?.status||'unloaded'}
function decode(f,row,crc){
 if(!row||row[0]!==f.width||row[1]!==f.height||row[2]!==crc(f.pixels)||typeof row[3]!=='string'||row[3].length>f.pixels.length*3+8)return null;
 let s;try{s=atob(row[3])}catch{return null}
 if(s.length%2)return null;
 const n=f.pixels.length,t=new Uint8Array(n),labels=new Uint8Array(n),confidence=new Uint8Array(n),protect=new Uint8Array(n);
 const map=[0,0,1,1,2,3,4,5,0,4,0,0,0];
 let i=0;
 for(let j=0;j<s.length;j+=2){
  const nRun=s.charCodeAt(j),v=s.charCodeAt(j+1),cl=v>>4,cf=(v&15)*17;
  if(!nRun||i+nRun>n||cl>12)return null;
  for(let e=i+nRun;i<e;i++){
   const k=f.pixels[i];
   if(!k){if(cl!==0)return null;continue}
   if(k===55){if(cl!==11)return null;protect[i]=1;continue}
   if(cl===0)return null;
   t[i]=cl;labels[i]=map[cl];confidence[i]=labels[i]?cf:0;
   if(cl===8||cl===10||cl===11||cl===12)protect[i]=1
  }
 }
 if(i!==n)return null;
 return {width:f.width,height:f.height,labels,confidence,protected:protect,classes:t,mode:'learned',warnings:[]};
}
const decoded=new WeakMap();
function lookup(f,c,palId,crc){
 if(palId!==expectedPalette)return null;
 const k=keys(c.model,c.action),rec=bank.get(k);
 if(rec?.status!=='ready')return null;
 const row=rec.frames[c.direction]?.[c.frame];
 const old=decoded.get(f);
 if(old&&old.row===row)return old.mask;
 const mask=decode(f,row,crc);
 decoded.set(f,{row,mask});return mask;
}
const api={prepare,status,lookup,decode,keys,expectedPalette};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MixerLearned=api;
})(typeof globalThis!=='undefined'?globalThis:this);
