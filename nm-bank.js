/* Native NMGRCH mask banks, explicitly imported and fingerprinted per pose. */
;(function(g){'use strict';
const PALETTE=3397802044, known=/^NMGRCH$/, fileRe=/^masks\/(NMGRCH)-([A-Z]{2})\.json$/;
const map=[0,0,5,4,1,2,3,6,8,10,11,7,9],text=new TextDecoder();
let rows=new Map(), rank=new Map(), cache=new WeakMap(), version=0;
const key=(m,a,d,i)=>m+'|'+a+'|'+d+'|'+i;
function unassign(f,reason='No matching reviewed mask. Kept the original pose.'){
 return {width:f.width,height:f.height,labels:new Uint8Array(f.pixels.length),confidence:new Uint8Array(f.pixels.length),protected:Uint8Array.from(f.pixels,c=>c?1:0),mode:'hf-unavailable',warnings:[reason]};
}
function clear(){rows=new Map();rank=new Map();cache=new WeakMap();version++;}
async function load(bytes,C){
 const warnings=[];
 const entries=await C.readZip(bytes,n=>n==='coverage.json'||fileRe.test(n),warnings);
 if(warnings.length)throw Error('Could not read the NMGRCH mask ZIP: '+warnings[0]);
 const manifests=entries.filter(e=>e.name==='coverage.json');
 if(manifests.length!==1)throw Error('Choose a NMGRCH mask ZIP containing coverage.json.');
 const m=JSON.parse(text.decode(manifests[0].bytes));
 if(!['NM-native-mask-v1'].includes(m.schema)||m.palette_crc32!==PALETTE)throw Error('Unrecognized NMGRCH mask manifest or palette.');
 const rs=new Map(), qs=new Map(), files=new Set(),counts={reviewed:0,scoped:0,draft:0,poses:0,clips:0};
 for(const e of entries){
  const n=fileRe.exec(e.name); if(!n)continue;
  const [,model,act]=n,part=m.quality?.[model]?.byClip?.[act]||{};
  if(files.has(e.name))throw Error('Duplicate mask clip: '+e.name);
  files.add(e.name);counts.clips++;
  const data=JSON.parse(text.decode(e.bytes));
  if(!Array.isArray(data)||data.length!==6||data.some(x=>!Array.isArray(x)||x.length>4096))throw Error('Invalid mask directions: '+e.name);
  const review=new Set(), scoped=new Set();
  for(const [which,out] of [['reviewedFull',review],['idleReferences',scoped],['tracedCombatFeatures',scoped],['reviewedParts',scoped]])for(const pose of Array.isArray(part[which])?part[which]:[]){
   if(!Array.isArray(pose)||pose.length!==2)continue;
   const [d,i]=pose;
   if(Number.isInteger(d)&&Number.isInteger(i)&&d>=0&&d<6&&i>=0&&i<data[d].length)out.add(d+':'+i);
  }
  for(const [d,seq] of data.entries())for(const [i,r] of seq.entries()){
   if(r===null)continue; // sparse banks preserve source frame numbers
   const k=key(model,act,d,i);
   if(!Array.isArray(r)||r.length!==8||r[0]<1||r[1]<1||r[0]*r[1]>1000000||![r[0],r[1],r[2],r[4],r[5],r[7]].every(Number.isInteger)||r[2]<0||r[2]>4294967295||r[7]<0||r[7]>65535||typeof r[3]!=='string'||r[3].length>r[0]*r[1]*3+8||typeof r[6]!=='string'||!/^[a-f0-9]{64}$/.test(r[6]))throw Error('Invalid pose row in '+e.name+' at '+d+':'+i);
   rs.set(k,r);
   const q=review.has(d+':'+i)?'reviewed':scoped.has(d+':'+i)?'scoped':'draft';qs.set(k,q);counts[q]++;counts.poses++;
  }
 }
 if(!counts.poses)throw Error('No native NMGRCH pose masks in this ZIP.');
 rows=rs;rank=qs;cache=new WeakMap();version++;return counts;
}
function decode(f,r,q){
 let s;try{s=atob(r[3])}catch{return null;}
 if(s.length%2)return null;
 const n=f.pixels.length,labels=new Uint8Array(n),confidence=new Uint8Array(n),protect=new Uint8Array(n),classes=new Uint8Array(n);
 let x=0,headX=0,headY=0,c=0,bottom=0;
 for(let j=0;j<s.length;j+=2){
  const run=s.charCodeAt(j),v=s.charCodeAt(j+1),cl=v>>4,cf=(v&15)*17;
  if(!run||x+run>n||cl>=map.length)return null;
  const label=map[cl];
  for(let end=x+run;x<end;x++){
   const k=f.pixels[x];if(Boolean(k)!==Boolean(cl))return null;if(!k)continue;
   classes[x]=cl;labels[x]=label;
   if(cl===1||label>=7||k===55||k>=229)protect[x]=1;
   else if(label){
    confidence[x]=cf;const y=(x/f.width)|0;bottom=Math.max(bottom,y);
    if(label===4||label===5){headX+=x%f.width;headY+=y;c++;}
   }
  }
 }
 if(x!==n)return null;
 return {width:f.width,height:f.height,labels,classes,confidence,protected:protect,mode:'hf-'+q,warnings:q==='reviewed'?[]:[q==='scoped'?'Only some parts of this mask were checked. Review the rest before use.':'Initial fitted NMGRCH mask. Review all seams before export.'],landmarks:{headX:c?headX/c:(f.width-1)/2,headY:c?headY/c:0,bottom,quality:c?1:0}};
}
async function prepare(model,act,d,arr,fps,crc,allowDraft=false){
 if(!known.test(model)||!arr?.length||!rows.size)return;
 const keep=cache, source=rows, quality=rank;
 await Promise.all(arr.map((f,i)=>{
  const k=key(model,act,d,i),r=source.get(k),q=quality.get(k);
  if(!r||!allowDraft&&q!=='reviewed'||r[0]!==f.width||r[1]!==f.height||r[4]!==f.x-(f.width>>1)||r[5]!==f.y-f.height||r[7]!==fps||r[2]!==crc(f.pixels))return;
  let m=keep.get(f);if(!m){m=new Map();keep.set(f,m)}
  if(m.has(k))return m.get(k).promise;
  const result={mask:null,promise:null};m.set(k,result);
  result.promise=frameFingerprint(f.pixels).then(hash=>{
   if(hash===r[6])result.mask=decode(f,r,q);
  }).catch(e=>{m.delete(k);throw e});
  return result.promise;
 }));
}
function get(f,c,palette,allowDraft=false){
 const k=key(c.model,c.action,c.direction,c.frame),q=rank.get(k);
 if(!rows.size)return unassign(f,'Import a NMGRCH mask ZIP first. Kept the original pose.');
 if(palette!==PALETTE)return unassign(f,'NMGRCH masks require the original Fallout palette. Kept the original pose.');
 if(!q||!known.test(c.model))return unassign(f);
 if(q!=='reviewed'&&!allowDraft)return unassign(f,(q==='scoped'?'Only some parts were checked.':'This mask is an automatic draft.')+' The reviewed-only setting keeps the original pose.');
 return cache.get(f)?.get(k)?.mask??unassign(f,'Source frame not yet verified or does not match the mask. Kept the original pose.');
}
// Shape-only reference templates use labels, not proprietary sprite pixels.
// Exact imports still go through prepare/get and the original fingerprint.
const templates=new WeakMap();
function template(act,d,i,count){
 if(!Number.isInteger(i)||!Number.isInteger(count)||i<0||i>=count||count<1)return null;
 let n=0;while(rows.has(key('NMGRCH',act,d,n)))n++;
 if(!n)return null;
 const j=count===1?0:Math.round(i*(n-1)/(count-1)),k=key('NMGRCH',act,d,j),r=rows.get(k);
 if(!r||rank.get(k)!=='reviewed')return null;
 if(templates.has(r))return templates.get(r);
 let s;try{s=atob(r[3])}catch{return null;}
 if(s.length%2)return null;
 const pixels=new Uint8Array(r[0]*r[1]);let pos=0;
 for(let a=0;a<s.length;a+=2){const run=s.charCodeAt(a),cl=s.charCodeAt(a+1)>>4;
  if(!run||pos+run>pixels.length||cl>=map.length)return null;
  if(cl)pixels.fill(1,pos,pos+run);pos+=run;
 }
 if(pos!==pixels.length)return null;
 const frame={width:r[0],height:r[1],x:r[4]+(r[0]>>1),y:r[5]+r[1],pixels,template:true};
 const mask=decode(frame,r,'reviewed'),out=mask?{frame,mask}:null;templates.set(r,out);return out;
}
const api={load,clear,prepare,get,template,version:()=>version,size:()=>rows.size};
if(typeof module!=='undefined')module.exports=api;else g.MixerMidget=api;
})(globalThis);
