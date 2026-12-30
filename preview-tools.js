'use strict';
// FRM x/y already include the rotation offset and each frame delta.
// During game locomotion, Fallout retains each accumulated frame delta across loops.
const MixerPreview=(()=>{
 const cycles=2;
 const isTravel=action=>action==='AT'||/^[ADEFGHIJKLM]B$/.test(action);
 const boxAt=(f,x=0,y=0)=>[f.x-Math.floor(f.width/2)+x,f.y-f.height+y,f.width,f.height];
 function runway(frames){
  if(!frames.length)return null;
  let dx=0,dy=0,left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const f of frames){dx+=f.xOffset;dy+=f.yOffset;}
  for(let n=0;n<cycles;n++)for(const f of frames){
   const [x,y,w,h]=boxAt(f,dx*n,dy*n);
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+w);bottom=Math.max(bottom,y+h);
  }
  const pad=4;left-=pad;top-=pad;right+=pad;bottom+=pad;
  if(right-left>2048||bottom-top>2048)return null; // Reject implausibly large custom FRM offsets for preview only.
  return {left,top,width:right-left,height:bottom-top,dx,dy};
 }
 function zoom(width,height,availableWidth,availableHeight,fit,manual){
  const limit=Math.min(14,Math.floor(4096/width),Math.floor(4096/height),Math.floor(Math.sqrt(3200000/(width*height))));
  const visual=fit?Math.min(14,availableWidth/width,availableHeight/height):manual;
  const css=Math.max(.01,visual>=1&&fit?Math.floor(visual):visual);
  return {scale:Math.max(1,Math.min(limit,Math.ceil(css))),css};
 }
 return {boxAt,cycles,isTravel,runway,zoom};
})();
if(typeof module!=='undefined')module.exports=MixerPreview;
