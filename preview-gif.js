/* Indexed GIF89a rendering. Keep Fallout's original palette and sprite coordinates. */
;(function(g){'use strict';
function bounds(frames,{dx=0,dy=0,cycles=1,pad=0}={}){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 for(let s=0;s<cycles;s++)for(const f of frames){
  const x=f.x-Math.floor(f.width/2)+s*dx,y=f.y-f.height+s*dy;
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+f.width);bottom=Math.max(bottom,y+f.height);
 }
 if(!frames.length||![left,top,right,bottom].every(Number.isFinite)||right-left+2*pad>2048||bottom-top+2*pad>2048)return null;
 return {left:left-pad,top:top-pad,width:right-left+2*pad,height:bottom-top+2*pad,dx,dy};
}
function lzw(pixels){
 // Dictionary codes are assigned one entry ahead of the decoder.
 let bits=9,next=258,buffer=0,used=0,n=0,dict=new Map();
 const data=new Uint8Array(pixels.length*2+32),write=code=>{
  buffer|=code<<used;used+=bits;
  while(used>=8){data[n++]=buffer&255;buffer>>>=8;used-=8;}
 };
 write(256);let prior=pixels[0];
 for(let i=1;i<pixels.length;i++){
  const c=pixels[i],key=(prior<<8)|c,match=dict.get(key);
  if(match!==undefined){prior=match;continue;}
  write(prior);
  if(next<4096){dict.set(key,next++);if(next>(1<<bits)&&bits<12)bits++;}
  else{write(256);dict.clear();bits=9;next=258;}
  prior=c;
 }
 write(prior);if(next===(1<<bits)&&bits<12)bits++;write(257);
 if(used)data[n++]=buffer&255;
 return data.subarray(0,n);
}
function encode(frames,palette,{fps=10,scale=3,background=null,pad=2}={}){
 if(!frames.length||frames.length>4096||palette.length!==768||!Number.isInteger(scale)||scale<1||scale>4)throw Error('This animation cannot be exported as a GIF.');
 const b=bounds(frames,{pad});if(!b)throw Error('This action travels too far for one GIF.');
 const w=b.width*scale,h=b.height*scale;
 if(w>2048||h>2048||w*h*frames.length>24000000)throw Error('GIF is too large at this scale. Choose a smaller GIF size.');
 const trans=background===null;
 const pal=Uint8Array.from(palette);if(!trans)pal.set(background,0);
 const parts=[],add=(...n)=>parts.push(Uint8Array.from(n)),le=v=>[v&255,v>>8&255];
 add(71,73,70,56,57,97,...le(w),...le(h),247,0,0);parts.push(pal);
 add(33,255,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0);
 const rate=Math.max(1,Math.min(50,fps||10));
 for(const [i,f] of frames.entries()){
  const x=(f.x-Math.floor(f.width/2)-b.left)*scale,y=(f.y-f.height-b.top)*scale;
  const pixels=new Uint8Array(w*h),scan=new Uint8Array(f.width*scale);
  for(let dy=0;dy<f.height;dy++){
   for(let dx=0;dx<f.width;dx++)scan.fill(f.pixels[dy*f.width+dx],dx*scale,(dx+1)*scale);
   for(let k=0;k<scale;k++)pixels.set(scan,(y+dy*scale+k)*w+x);
  }
  const delay=Math.round((i+1)*100/rate)-Math.round(i*100/rate);
  add(33,249,4,8|Number(trans),...le(delay),0,0);
  add(44,0,0,0,0,...le(w),...le(h),0,8);
  const data=lzw(pixels),blocks=new Uint8Array(data.length+Math.ceil(data.length/255)+1);
  let p=0;for(let j=0;j<data.length;j+=255){const block=data.subarray(j,j+255);blocks[p++]=block.length;blocks.set(block,p);p+=block.length;}
  parts.push(blocks);
 }
 add(59);
 const out=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));let i=0;
 for(const p of parts){out.set(p,i);i+=p.length;}
 return {bytes:out,width:w,height:h,frames:frames.length};
}
const api={bounds,encode};if(typeof module!=='undefined')module.exports=api;else g.MixerGIF=api;
})(globalThis);
