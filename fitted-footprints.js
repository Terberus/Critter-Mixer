/* Reusable geometry only: never write the replacement palette values in this file. */
;(function(root){
function record(core,asset,direction,frame,z){
 const {f,active}=z,parts={};
 for(const [part,map] of Object.entries(active)){
  const source=[],insert=[],erase=[];
  for(const [i,v] of [...map].sort(([a],[b])=>a-b)){
   if(f.pixels[i]===v)continue;
   if(f.pixels[i]===0)insert.push(i);
   else if(v===0)erase.push(i);
   else source.push(i);
  }
  parts[part]={replace:source,insert,erase};
 }
 return {asset:asset.name,action:asset.action,direction,frame,width:f.width,height:f.height,
  x:f.x,y:f.y,source_crc32:core.crc(f.pixels),parts};
}
const api={record};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FittedFootprints=api;
})(typeof globalThis!=='undefined'?globalThis:this);
