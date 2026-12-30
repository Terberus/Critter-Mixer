/* Fallout 1 and Fallout 2 archive reader. Only the directory and requested ranges are read.
   Format references: fallout1-ce src/plib/db/db.cc and lzss.cc; fallout2-ce src/dfile.cc. */
;(function(root){'use strict';
const ENTRY_CAP=32*1024*1024,TREE_CAP=32*1024*1024,MAX_ENTRIES=300000,IMPORT_CAP=192*1024*1024;
const decoder=new TextDecoder('windows-1252');
const view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength);
class ShortTable extends Error{}
function cursor(a){
 const d=view(a);let p=0;
 function need(n){if(p+n>a.length)throw new ShortTable('Truncated DAT directory.');}
 return {get offset(){return p;},u8(){need(1);return d.getUint8(p++);},u32(le=false){need(4);const v=d.getUint32(p,le);p+=4;return v;},
  str(n){if(n<1||n>4096)throw Error('Invalid DAT path length.');need(n);const s=decoder.decode(a.subarray(p,p+n));p+=n;return s;}};
}
function normalized(raw){
 const s=raw.replace(/\\/g,'/');
 if(s.startsWith('/')||/[:\x00-\x1f]/.test(s)||s.split('/').includes('..'))return null;
 return s.split('/').filter(p=>p&&p!=='.').join('/');
}
function supported(p){
 if(!p)return false;
 return /\.fr(?:m|[0-5])$/i.test(p)||
  /^(?:(?:data\/)?art\/critters\/|critters\/)?critters\.lst$/i.test(p)||
  /^(?:data\/)?color\.pal$/i.test(p);
}
async function slice(file,off,n){
 if(!Number.isSafeInteger(off)||!Number.isSafeInteger(n)||off<0||n<0||off+n>file.size)throw Error('DAT range is outside the file.');
 const a=new Uint8Array(await file.slice(off,off+n).arrayBuffer());if(a.length!==n)throw Error('DAT file was truncated.');return a;
}
async function index2(file,treeSize,total){
 const start=file.size-treeSize-8, dataStart=file.size-total;
 const a=await slice(file,start,treeSize),r=cursor(a),count=r.u32(true),rows=[];
 if(count>MAX_ENTRIES||count>Math.floor((treeSize-4)/18))throw Error('Invalid Fallout 2 DAT file count.');
 for(let j=0;j<count;j++){
  const path=normalized(r.str(r.u32(true))),compressed=r.u8(),size=r.u32(true),stored=r.u32(true),offset=dataStart+r.u32(true);
  if(compressed>1||(!compressed&&stored!==size)||offset+stored>start)throw Error('Invalid Fallout 2 DAT entry.');
  if(supported(path))rows.push({path,codec:compressed?'zlib':'raw',size,stored,offset});
 }
 if(r.offset!==treeSize)throw Error('Unexpected data at the end of the Fallout 2 directory.');
 return rows;
}
function index1(a,total){
 const r=cursor(a),groups=r.u32(),hint=r.u32();
 r.u32();r.u32();
 if(!groups||groups>8192||hint<groups||hint>65536)throw Error('Invalid Fallout 1 DAT header.');
 const directories=[];for(let i=0;i<groups;i++)directories.push(r.str(r.u8()));
 const rows=[];let count=0,minOffset=total;
 for(const dir of directories){
  const n=r.u32();r.u32();r.u32();r.u32();
  if((count+=n)>MAX_ENTRIES)throw Error('Invalid Fallout 1 DAT file count.');
  for(let i=0;i<n;i++){
   const name=r.str(r.u8()),flags=r.u32(),offset=r.u32(),size=r.u32(),packed=r.u32();
   const mode=flags===0?0x10:flags&0xf0,stored=mode===0x20?size:packed;
   if(stored){if(offset+stored>total)throw Error('Invalid Fallout 1 DAT entry range.');minOffset=Math.min(minOffset,offset);}
   const path=normalized((dir==='.'?'':dir+'/')+name);
   if(supported(path))rows.push({path,size,stored,offset,codec:mode===0x20?'raw':mode===0x40?'blocks':mode===0x10?'lzss':'unsupported'});
  }
 }
 if(r.offset>minOffset)throw Error('Fallout 1 DAT entries overlap the directory.');
 return rows;
}
async function open(file){
 if(!Number.isSafeInteger(file?.size)||file.size<20||typeof file.slice!=='function')throw Error('This is not a Fallout 1 or Fallout 2 DAT archive.');
 const t=view(await slice(file,file.size-8,8)),tree=t.getUint32(0,true),total=t.getUint32(4,true);
 let error2;
 if(tree>=4&&tree+8<=total&&total<=file.size){
  if(tree>TREE_CAP)error2=Error('Fallout 2 DAT directory is too large to open in-browser.');
  else try{return {file,format:'Fallout 2',entries:await index2(file,tree,total)};}catch(e){error2=e;}
 }
 let n=Math.min(file.size,65536);
 for(;;){
  try{return {file,format:'Fallout 1',entries:index1(await slice(file,0,n),file.size)};}
  catch(e){if(!(e instanceof ShortTable)||n>=Math.min(file.size,TREE_CAP))throw error2??e;n=Math.min(file.size,TREE_CAP,n*2);}
 }
}
function unpackTokens(data,start,end,out,at){
 const ring=new Uint8Array(4096);ring.fill(32,0,4078);let ringPos=4078;
 const put=v=>{if(at>=out.length)throw Error('DAT entry exceeds its declared size.');out[at++]=v;ring[ringPos]=v;ringPos=(ringPos+1)&4095;};
 while(start<end){
  const flags=data[start++];
  for(let bit=1;bit<256&&start<end;bit<<=1){
   if(flags&bit)put(data[start++]);
   else{
    if(start+2>end)throw Error('Truncated Fallout 1 LZSS match.');
    const low=data[start++],high=data[start++];let base=low|((high&240)<<4),len=(high&15)+3;
    while(len--){put(ring[base]);base=(base+1)&4095;}
   }
  }
 }
 return at;
}
function unpack1(data,expected,blocks){
 const out=new Uint8Array(expected);let pos=0,at=0;
 if(!blocks)at=unpackTokens(data,0,data.length,out,0);
 else while(at<expected){
  if(pos+2>data.length)throw Error('Truncated Fallout 1 DAT block.');
  const hdr=(data[pos]<<8)|data[pos+1],n=hdr&32767;pos+=2;
  if(!n||pos+n>data.length)throw Error('Invalid Fallout 1 DAT block length.');
  if(hdr&32768){if(at+n>expected)throw Error('DAT entry exceeds its declared size.');out.set(data.subarray(pos,pos+n),at);at+=n;}
  else at=unpackTokens(data,pos,pos+n,out,at);
  pos+=n;
 }
 if(at!==expected)throw Error('Fallout 1 DAT entry size differs from directory.');
 return out;
}
async function unpack2(a,expected){
 let ds;
 try{ds=new DecompressionStream('deflate');}catch{throw Error('This browser cannot decompress Fallout 2 DAT entries. Try a current browser.');}
 const reader=new Blob([a]).stream().pipeThrough(ds).getReader(),out=new Uint8Array(expected);
 let p=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(p+value.length>expected){await reader.cancel();throw Error('DAT entry exceeds its declared size.');}out.set(value,p);p+=value.length;}}finally{reader.releaseLock();}
 if(p!==expected)throw Error('Fallout 2 DAT entry size differs from directory.');
 return out;
}
async function entry(archive,e){
 if(e.size>ENTRY_CAP||e.stored>ENTRY_CAP)throw Error('DAT entry exceeds the in-browser size limit.');
 if(e.codec==='unsupported')throw Error('Unsupported Fallout 1 DAT entry storage.');
 const data=await slice(archive.file,e.offset,e.stored);
 if(e.codec==='raw'){if(data.length!==e.size)throw Error('DAT entry size differs from directory.');return data;}
 if(e.codec==='zlib')return unpack2(data,e.size);
 return unpack1(data,e.size,e.codec==='blocks');
}
const api={open,entry,IMPORT_CAP};if(typeof module!=='undefined')module.exports=api;else root.FalloutDAT=api;
})(globalThis);
