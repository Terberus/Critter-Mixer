/* FRM v5: big-endian metadata; straight-alpha BGRA payload. */
;(function(root){
'use strict';
const HEADER=62,LIMIT=32*1024*1024;
function write(frm,rgbaFor,preserveAliases=false){
 const groups=[],seen=new Map(),alias=[];let size=0;
 for(let d=0;d<6;d++){
  const seq=frm.dirs[d];if(!seq.length)continue;
  if(seq.length!==frm.frameCount)throw Error('Direction frame count differs from the FRM header.');
  const original=frm.directionOffsets[d];
  if(preserveAliases&&frm.split===null&&seen.has(original)){alias.push([d,seen.get(original)]);continue;}
  seen.set(original,size);groups.push([d,seq,size]);
  for(const f of seq){
   if(f.width<1||f.height<1||f.width>32767||f.height>32767)throw Error('Frame dimensions exceed the FRM v5 limits.');
   size+=12+4*f.width*f.height;
  }
 }
 if(!groups.length||size+HEADER>LIMIT)throw Error('This FRM v5 exceeds the 32 MiB file limit.');
 const out=new Uint8Array(HEADER+size),v=new DataView(out.buffer);
 out.set(frm.bytes.subarray(0,HEADER));v.setUint32(0,5);v.setUint32(58,size);
 // A split FR file contains one direction; the engine reads that block at offset zero.
 if(frm.split!==null)for(let d=0;d<6;d++)v.setUint32(34+d*4,0);
 for(const [d,offset] of alias)v.setUint32(34+d*4,offset);
 for(const [d,seq,offset] of groups){
  if(frm.split===null)v.setUint32(34+d*4,offset);
  let p=HEADER+offset;
  for(const [i,f] of seq.entries()){
   const rgba=rgbaFor(d,i,f),n=f.width*f.height*4;
   if(!rgba||rgba.length!==n)throw Error('RGBA pixel count differs from the frame dimensions.');
   v.setUint16(p,f.width);v.setUint16(p+2,f.height);v.setUint32(p+4,n);
   v.setInt16(p+8,f.xOffset);v.setInt16(p+10,f.yOffset);p+=12;
   for(let j=0;j<n;j+=4){
    out[p++]=rgba[j+2];out[p++]=rgba[j+1];out[p++]=rgba[j];out[p++]=rgba[j+3];
   }
  }
 }
 return out;
}
const api={write};if(typeof module==='object')module.exports=api;else root.MixerFrm32=api;
})(globalThis);
