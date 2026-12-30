/* Native Combat Armor backpack labels. Only fingerprint-matched sources can use the labels. */
;(function(root){
'use strict';
const model='HMCMBT',base='backpack-fitted-v1/',code=10;
let index;
const shards=new Map(),sequences=new WeakMap(),verified=new WeakMap(),hex=/^[a-f0-9]{64}$/;
const has=(bits,i)=>!!(bits?.[i>>>3]&(1<<(i&7)));
async function read(path){const r=await maskBankResponse(base+path);if(!r.ok)throw Error('Backpack data unavailable.');return r.json();}
async function shard(action){
 if(!/^[A-Z]{2}$/.test(action))return null;
 if(!index)index=read('index.json').then(x=>{
  if(x.format!==1||!Array.isArray(x.clips)||x.clips.length>300||!x.clips.every(c=>/^[A-Z]{2}$/.test(c)))throw Error('Invalid backpack index.');
  return new Set(x.clips);
 }).catch(e=>{index=null;throw e;});
 if(!(await index).has(action))return null;
 if(!shards.has(action))shards.set(action,read(action+'.json').then(rows=>{
  if(!Array.isArray(rows)||rows.length!==6||!rows.every(d=>Array.isArray(d)&&d.length<=4096))throw Error('Invalid backpack clip.');
  return rows;
 }).catch(e=>{shards.delete(action);throw e;}));
 return shards.get(action);
}
async function decode(row,frame,crc){
 const size=frame.width*frame.height,len=Math.ceil(size/8);
 if(!Array.isArray(row)||row.length<7||!Number.isSafeInteger(size)||size<=0||size>1000000||frame.pixels.length!==size||row[0]!==frame.width||row[1]!==frame.height||row[2]!==crc(frame.pixels)||row[4]!==frame.x-Math.floor(frame.width/2)||row[5]!==frame.y-frame.height||typeof row[6]!=='string'||!hex.test(row[6])||typeof row[3]!=='string'||row[3].length!==4*Math.ceil(len/3))return null;
 let str;try{str=atob(row[3]);}catch{return null;}
 if(str.length!==len)return null;
 const bits=Uint8Array.from(str,x=>x.charCodeAt(0));
 if(size%8&&(bits[len-1]>>>(size%8)))return null;
 for(let i=0;i<size;i++)if(has(bits,i)&&(frame.pixels[i]===0||frame.pixels[i]===55))return null;
 const hash=await frameFingerprint(frame.pixels);
 return hash===row[6]?bits:null;
}
function prepare(action,d,frames,crc){
 if(!frames?.length||!Number.isInteger(d)||d<0||d>5)return null;
 let cache=sequences.get(frames);if(!cache){cache=new Map();sequences.set(frames,cache)}
 const key=action+':'+d;let rec=cache.get(key);if(rec)return rec;
 rec={status:'loading',promise:null};cache.set(key,rec);
 rec.promise=shard(action).then(async(rows)=>{
  if(!rows){rec.status='missing';return;}
  await Promise.all(frames.map(async(f,i)=>{
   const bits=await decode(rows[d][i],f,crc);let m=verified.get(f);if(!m){m=new Map();verified.set(f,m)}
   m.set(key+':'+i,bits?{bits,quality:rows[d][i][7]??'estimated'}:null);
  }));
  rec.status='loaded';
 }).catch(()=>{rec.status='failed';});
 return rec;
}
function record(f,c){return c.model===model?verified.get(f)?.get(c.action+':'+c.direction+':'+c.frame)??null:null;}
function lookup(f,c){return record(f,c)?.bits??null;}
function edit(bits,marks,frame){
 if(!bits||!marks?.size)return bits;
 const out=bits.slice(),n=frame.pixels.length;
 for(const [i,t] of marks)if(Number.isInteger(i)&&i>=0&&i<n&&frame.pixels[i]&&frame.pixels[i]!==55){
  if(t===1)out[i>>>3]|=1<<(i&7);else if(t===-1)out[i>>>3]&=~(1<<(i&7));
 }
 return out;
}
const api={model,code,has,decode,prepare,lookup,record,edit};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MixerBackpack=api;
})(typeof globalThis!=='undefined'?globalThis:this);
