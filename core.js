(function(g){'use strict';
const H=62,LIMIT=192*1024*1024,MAXFILE=32*1024*1024;
const en=new TextEncoder(),de=new TextDecoder(),u=x=>x instanceof Uint8Array?x:x instanceof ArrayBuffer?new Uint8Array(x):ArrayBuffer.isView(x)?new Uint8Array(x.buffer,x.byteOffset,x.byteLength):Uint8Array.from(x),view=x=>new DataView(x.buffer,x.byteOffset,x.byteLength);
const table=Uint32Array.from({length:256},(_,c)=>{for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0});
function crc(a){let c=-1;for(let i=0;i<a.length;i++)c=(c>>>8)^table[(c^a[i])&255];return(c^-1)>>>0}
function path(x){x=String(x).replaceAll('\\','/');if(!x||x[0]==='/'||/^[a-z]:/i.test(x)||/[\x00-\x1f]/.test(x)||x.split('/').includes('..'))throw Error('Unsafe archive path');return x.split('/').filter(p=>p&&p!=='.').join('/')}
function classify(p,forceArt=false){let name=p.split('/').pop().toUpperCase(),m=/^([A-Z][A-Z][A-Z0-9]{0,4})([A-Z]{2})\.(FRM|FR[0-5])$/.exec(name);const art=/\.(FRM|FR[0-5])$/i.exec(name);if(!art)return null;
 const folder=p.split('/').slice(0,-1).join('/'),nonCritter=/(?:^|\/)art\/(?!critters(?:\/|$))[^/]+(?:\/|$)/i.test(p)||/(?:^|\/)(?:items|scenery|tiles|walls|intrface|interface|inven|misc|skilldex|heads|backgrnd|splash)(?:\/|$)/i.test(folder);
 if(m&&!forceArt&&!nonCritter)return {name,model:m[1],prefix:m[1].slice(0,2),variant:m[1].slice(2),action:m[2],ext:m[3]};
 const stem=p.slice(0,-4),model='@'+stem.toUpperCase();return {name,model,prefix:'ART',variant:stem,action:'AA',ext:art[1],generic:true,assetKey:'@'+p.toUpperCase()};}
function nameAsset(a,model){model=String(model).trim().toUpperCase();if(!/^[A-Z]{2}[A-Z0-9]{1,4}$/.test(model)||model.slice(0,2)!==a.prefix)throw Error('Use a 3–6 character model ID with the same two-letter prefix');return model+a.action+'.'+a.ext}
function decodePalette(input){const a=u(input);if(a.length<768)throw Error('COLOR.PAL is shorter than 768 RGB bytes');const b=a.slice(0,768),six=b.every(x=>x<=63);return Uint8Array.from(b,x=>six?Math.round(x*255/63):x)}
function parseFRM(input,name='ART.FRM'){
 const bytes=u(input);if(bytes.length<H||bytes.length>MAXFILE)throw Error('Invalid FRM file size');
 const d=view(bytes),version=d.getUint32(0),fps=d.getUint16(4),actionFrame=d.getUint16(6),frameCount=d.getUint16(8);
 if(version!==4)throw Error('Only indexed FRM v4 is supported (found v'+version+')');if(!frameCount||frameCount>4096)throw Error('Invalid frame count');
 const rotationX=[],rotationY=[],directionOffsets=[],dirs=Array.from({length:6},()=>[]),dataSize=d.getUint32(58),sm=/\.FR([0-5])$/i.exec(name),split=sm?Number(sm[1]):null,blocks=new Map();
 for(let j=0;j<6;j++){rotationX.push(d.getInt16(10+j*2));rotationY.push(d.getInt16(22+j*2));directionOffsets.push(d.getUint32(34+j*4))}
 for(let j=0;j<6;j++){if(split!==null&&j!==split)continue;const start=H+(split===null?directionOffsets[j]:0);let p=start,x=rotationX[j],y=rotationY[j];
  for(let f=0;f<frameCount;f++){
   if(p+12>bytes.length)throw Error('Truncated FRM frame header');
   const width=d.getUint16(p),height=d.getUint16(p+2),length=d.getUint32(p+4),xOffset=d.getInt16(p+8),yOffset=d.getInt16(p+10),offset=p+12;
   if(!width||!height||width*height!==length||length>MAXFILE||offset+length>bytes.length)throw Error('Invalid or truncated FRM pixels');
   x+=xOffset;y+=yOffset;dirs[j].push({width,height,xOffset,yOffset,x,y,offset,pixels:bytes.subarray(offset,offset+length)});p=offset+length;
  }
  if(blocks.has(start)&&blocks.get(start)!==p)throw Error('Inconsistent stored direction');blocks.set(start,p);
 }
 const ranges=[...blocks].sort((a,b)=>a[0]-b[0]);for(let i=1;i<ranges.length;i++)if(ranges[i-1][1]>ranges[i][0])throw Error('Overlapping direction blocks');
 const aliases=dirs.map((a,j)=>a.length?dirs.flatMap((b,i)=>i!==j&&b.length&&a[0].offset===b[0].offset?[i]:[]):[]);
 return {version,fps,actionFrame,frameCount,rotationX,rotationY,directionOffsets,dataSize,dirs,split,aliases,name,bytes};
}
function patchFRM(frm,changes){const out=frm.bytes.slice(),done=new Map();for(const c of changes){const f=frm.dirs[c.direction]?.[c.frame],p=u(c.pixels);if(!f||p.length!==f.pixels.length)throw Error('Edited sprite dimensions do not match base frame');if(done.has(f.offset)&&!done.get(f.offset).every((v,i)=>v===p[i]))throw Error('Conflicting edits to shared direction pixels');done.set(f.offset,p);out.set(p,f.offset)}return out}
// Rebuild variable-sized frames while retaining world placement, timing and loop travel.
function rebuildFRM(frm,changes){
 if(!changes.length)return frm.bytes;
 const selected=new Map(changes.map(c=>[c.direction+':'+c.frame,c])),groups=[];
 let body=0;
 for(let d=0;d<6;d++){
  const source=frm.dirs[d];if(!source.length)continue;
  const seq=source.map((f,i)=>selected.get(d+':'+i)?.geometry??(selected.has(d+':'+i)?{...f,pixels:selected.get(d+':'+i).pixels}:f));
  const end=seq.length-1,rx=frm.rotationX[d]+seq[end].x-source[end].x,ry=frm.rotationY[d]+seq[end].y-source[end].y;
  const off=body;let x=rx,y=ry;
  const i16=v=>Number.isInteger(v)&&v>=-32768&&v<=32767;
  if(!i16(rx)||!i16(ry))throw Error('Expanded sprite rotation is outside FRM limits.');
  const frames=seq.map(f=>{
   if(!Number.isInteger(f.width)||!Number.isInteger(f.height)||f.width<1||f.height<1||f.width>65535||f.height>65535||f.width*f.height!==f.pixels.length)throw Error('Invalid pasted FRM frame.');
   const dx=f.x-x,dy=f.y-y;
   if(!i16(dx)||!i16(dy))throw Error('Expanded sprite offset is outside FRM limits.');
   body+=12+f.pixels.length;x=f.x;y=f.y;
   return {f,dx,dy};
  });
  groups.push({d,rx,ry,off,frames});
 }
 if(body+H>MAXFILE)throw Error('Expanded FRM exceeds the file size limit.');
 const out=new Uint8Array(H+body),v=view(out);out.set(frm.bytes.subarray(0,H));
 v.setUint32(58,frm.split===null?body:Math.max(body,frm.dataSize+out.length-frm.bytes.length));
 let p=H;
 for(const {d,rx,ry,off,frames} of groups){
  v.setInt16(10+2*d,rx);v.setInt16(22+2*d,ry);
  if(frm.split===null)v.setUint32(34+4*d,off);
  for(const {f,dx,dy} of frames){
   v.setUint16(p,f.width);v.setUint16(p+2,f.height);v.setUint32(p+4,f.pixels.length);
   v.setInt16(p+8,dx);v.setInt16(p+10,dy);out.set(f.pixels,p+12);p+=12+f.pixels.length;
  }
 }
 return out;
}
async function inflate(packed,expected,sum){
 let ds,parts=[packed];
 try{ds=new DecompressionStream('deflate-raw')}
 catch{
  // Older browser builds can decompress gzip, but do not expose raw deflate.
  try{ds=new DecompressionStream('gzip')}
  catch{throw Error('ZIP decompression is unavailable. Open the Mixer in an up-to-date browser.')}
  const trailer=new Uint8Array(8),t=view(trailer);
  t.setUint32(0,sum,true);t.setUint32(4,expected,true);
  parts=[Uint8Array.of(31,139,8,0,0,0,0,0,0,255),packed,trailer];
 }
 const reader=new Blob(parts).stream().pipeThrough(ds).getReader(),out=new Uint8Array(expected);
 let p=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(p+value.length>expected){await reader.cancel();throw Error('ZIP entry inflates past declared size')}out.set(value,p);p+=value.length}}
 finally{reader.releaseLock()}
 if(p!==expected)throw Error('ZIP entry length mismatch');
 return out;
}
async function readZip(input,select=()=>true,warnings=[]){
 const a=u(input),d=view(a);if(a.length<22||a.length>LIMIT)throw Error('Invalid ZIP size or exceeds import limit');let end=-1;
 for(let i=a.length-22;i>=Math.max(0,a.length-22-65535);i--){if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===a.length){end=i;break}}
 if(end<0)throw Error('ZIP end record not found');const total=d.getUint16(end+10,true),csize=d.getUint32(end+12,true),cstart=d.getUint32(end+16,true);
 if(d.getUint16(end+4,true)||d.getUint16(end+6,true)||d.getUint16(end+8,true)!==total||total===65535||cstart>end||csize>end-cstart)throw Error('Split or ZIP64 archives are not supported');
 const desc=[];let p=cstart,est=0;
 for(let i=0;i<total;i++){if(p+46>cstart+csize||d.getUint32(p,true)!==0x02014b50)throw Error('Invalid ZIP directory');
  const flags=d.getUint16(p+8,true),method=d.getUint16(p+10,true),sum=d.getUint32(p+16,true),packed=d.getUint32(p+20,true),size=d.getUint32(p+24,true),n=d.getUint16(p+28,true),extra=d.getUint16(p+30,true),comment=d.getUint16(p+32,true),disk=d.getUint16(p+34,true),loc=d.getUint32(p+42,true),q=p+46+n+extra+comment;
  if(q>cstart+csize)throw Error('Truncated ZIP directory entry');const raw=de.decode(a.subarray(p+46,p+46+n));p=q;if(raw.endsWith('/'))continue;
  let name;try{name=path(raw)}catch{warnings.push('Skipped unsafe ZIP path');continue}
  if(!name||!select(name))continue;
  if(disk||flags&1||![0,8].includes(method)||size>MAXFILE||size===0xffffffff||packed===0xffffffff){warnings.push(name+': unsupported ZIP compression, encryption or entry size');continue}
  est+=size;if(est>LIMIT)throw Error('Selected ZIP entries exceed 192 MiB uncompressed');desc.push({name,method,sum,packed,size,loc});
 }
 const out=[];
 for(const e of desc){try{
  const {name,method,packed,size,loc,sum}=e;if(loc>cstart-30||d.getUint32(loc,true)!==0x04034b50)throw Error('Invalid local ZIP header');
  const n=d.getUint16(loc+26,true),extra=d.getUint16(loc+28,true),offs=loc+30+n+extra;
  if(offs>cstart||packed>cstart-offs||d.getUint16(loc+8,true)!==method||d.getUint16(loc+6,true)&1||path(de.decode(a.subarray(loc+30,loc+30+n)))!==name)throw Error('Local ZIP header does not match directory');
  const p=a.subarray(offs,offs+packed),bytes=method===0?p.slice():await inflate(p,size,sum);
  if(bytes.length!==size||crc(bytes)!==sum)throw Error('ZIP size or checksum mismatch');out.push({name,bytes});
 }catch(err){warnings.push(e.name+': '+err.message)}}
 return out;
}
async function readInputs(files,{forceArt=false}={}){
 const warnings=[],assets=[],seen=new Set();let palette=null,used=0;
 const isPal=p=>/(^|\/)color\.pal$/i.test(p),wanted=p=>isPal(p)||!!classify(p,forceArt);
 function add(p,b){if(used+b.length>LIMIT)throw Error('Combined indexed sprites exceed 192 MiB');
  if(isPal(p)){if(!palette){decodePalette(b);palette=b}return}
  const a=classify(p,forceArt);if(!a)return;const id=a.assetKey??a.name;if(seen.has(id)){warnings.push(p+': duplicate sprite name; kept the first copy');return}
  const frm=parseFRM(b,a.name);seen.add(id);used+=b.length;assets.push({...a,path:p,bytes:b,frm});
 }
 for(const f of files){let p;try{p=path(f.webkitRelativePath||f.path||f.name)}catch(err){warnings.push(String(f.name)+': '+err.message);continue}const zip=/\.zip$/i.test(p);if(!zip&&!wanted(p))continue;
  try{const supplied=typeof f.bytes==='function'?undefined:f.bytes;const size=f.size??supplied?.byteLength;if(size>(zip?LIMIT:MAXFILE))throw Error('File exceeds import size limit');const b=u(supplied??await f.arrayBuffer());if(zip){for(const e of await readZip(b,wanted,warnings)){try{add(e.name,e.bytes)}catch(err){warnings.push(e.name+': '+err.message)}}}else add(p,b)}catch(err){warnings.push(p+': '+err.message)}
 }
 assets.sort((a,b)=>a.name.localeCompare(b.name));return {assets,palette,warnings};
}
function zipFiles(files){
 const seen=new Set(),a=[];let body=0,csize=0;if(files.length>65534)throw Error('Too many files to export');
 for(const f of files){const name=path(f.name),n=en.encode(name),b=u(f.bytes),k=name.toUpperCase();if(!name||n.length>65535||seen.has(k))throw Error('Invalid or duplicate ZIP path: '+name);seen.add(k);a.push({n,b,off:body,crc:crc(b)});body+=30+n.length+b.length;csize+=46+n.length;if(body+csize+22>LIMIT)throw Error('Export exceeds 192 MiB')}
 const out=new Uint8Array(body+csize+22),v=view(out),s=(p,x)=>v.setUint16(p,x,true),l=(p,x)=>v.setUint32(p,x,true);let c=body;
 for(const {n,b,off,crc} of a){
  l(off,0x04034b50);s(off+4,20);s(off+6,0x800);s(off+12,0x21);l(off+14,crc);l(off+18,b.length);l(off+22,b.length);s(off+26,n.length);out.set(n,off+30);out.set(b,off+30+n.length);
  l(c,0x02014b50);s(c+4,20);s(c+6,20);s(c+8,0x800);s(c+14,0x21);l(c+16,crc);l(c+20,b.length);l(c+24,b.length);s(c+28,n.length);l(c+42,off);out.set(n,c+46);c+=46+n.length;
 }
 l(c,0x06054b50);s(c+8,a.length);s(c+10,a.length);l(c+12,csize);l(c+16,body);return out;
}
const api={readInputs,readZip,parseFRM,patchFRM,rebuildFRM,nameAsset,classify,decodePalette,zipFiles,crc};g.MixerCore=api;if(typeof module==='object')module.exports=api;
})(globalThis);
