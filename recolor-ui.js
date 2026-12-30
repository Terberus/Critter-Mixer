/* Integration with the Mixer’s shared masks, frame preview and FRM export. */
'use strict';
const RC=MixerRecolor,recolorRecipes=new Map(),WHOLE_PART={id:'whole',code:254,label:'Whole frame'};
const wholeMode=()=>recolorMode()&&($('maskMode').value==='none'||$('prefix').value==='ART');
const rcAvailable=whole=>whole?[WHOLE_PART]:M.parts;
let recolorBits=8;
const familyProfiles=new Map();
function readFamilies(){
 if(!familyProfiles.has(palId)){
  let raw={};try{raw=JSON.parse(localStorage.getItem('mixer.families.'+palId)||'{}');}catch{}
  familyProfiles.set(palId,RC.cleanFamilies(raw));
 }
 return familyProfiles.get(palId);
}
function saveFamilies(raw){
 const clean=RC.cleanFamilies(raw);familyProfiles.set(palId,clean);
 try{localStorage.setItem('mixer.families.'+palId,JSON.stringify(clean));}catch{}
}
const recolorMode=()=>!state.fitted&&$('operation').value==='recolor';
const recolorKey=(model=$('base').value,bits=recolorBits)=>String(palId)+'|'+model+'|'+bits;
function readRecolorAtlas(model,bits){return recolorRecipes.get(recolorKey(model,bits))??{base:{},clips:{}};}
function writeRecolorRules(model,raw,clips,bits=recolorBits){recolorRecipes.set(recolorKey(model,bits),RC.cleanAtlas(raw,clips,[...M.parts.map(p=>p.id),'whole'],bits));}
function recolorSetup(){const {base,clips}=readRecolorAtlas();return {recolor:base,recolorClips:clips,recolorBits,recolorFamilies:readFamilies()};}
const rcOriginal=()=>palId===MT.expectedPalette;
const recolorInfo=(overrides=readFamilies())=>RC.paletteInfo(pal,rcOriginal(),overrides);
const rcLookup=(info,rule,bits,whole=false)=>bits===32?RC.trueLookup(info,rule,whole):RC.lookup(info,rule,rcOriginal(),whole);
function recolorPose(conf,a,d,i){
 const f=a.frm.dirs[d][i],c={...context(a.model,a.action,d,i),...hfContext(conf.maskMode),learned:conf.maskMode==='learned',metalReference:conf.maskMode==='metal',maskGuide:pickReference(conf.maskReferences?.base),backpackReference:conf.maskMode==='metal'&&conf.maskReferences?.base===PACK_REF};
 const whole=conf.maskMode==='none',bm=whole?{whole:true,mode:'whole-frame',labels:new Uint8Array(f.pixels.length).fill(254),confidence:new Uint8Array(f.pixels.length).fill(255),warnings:[]}:maskFor(f,c,null),info=recolorInfo(conf.recolorFamilies),rules=RC.effective(conf.recolor,conf.recolorClips,a.action);
 const bits=conf.recolorBits===32?32:8,plans=rcAvailable(whole).filter(p=>rules[p.id]).map(p=>({...p,table:rcLookup(info,rules[p.id],bits,whole)}));
 return {f,c,bm,matches:{},mixed:bits===32?RC.apply32(f,bm,plans,info):RC.apply(f,bm,plans),warnings:bm.warnings??[],recolor:true};
}
let recolorDialogState=null;
function recolorSummary(){
 const {base,clips}=readRecolorAtlas(),names=rcAvailable(wholeMode()).filter(p=>base[p.id]||Object.values(clips).some(r=>r[p.id])).map(p=>p.label);
 $('openRecolor').disabled=state.busy||!state.assets.length;
 $('recolorSummary').textContent=names.length?'Recolor rules: '+names.join(', ')+'. Open the palette to edit their parts or animation scope.':wholeMode()?'No masks needed. Open the palette to recolor the entire frame.':'Open the palette to select body parts and animations. No parts selected means all body parts.';
}
function swatch(el,c){el.style.setProperty('--swatch',c?'rgb('+c.rgb.join(',')+')':'repeating-linear-gradient(45deg,#736c5c 0 4px,#30352f 4px 8px)');return el;}
function rcMake(tag,label,cls){const e=document.createElement(tag);if(label)e.textContent=label;if(cls)e.className=cls;if(tag==='button')e.type='button';return e;}
function rcParts(r){return rcAvailable(r.q.conf.maskMode==='none').filter(p=>!r.checked.size||r.checked.has(p.id));}
function rcClip(r){return $('rcScope').value==='clip'?r.q.a.action:null;}
function rcDraft(r){
 const {model}=r.q.conf,{base,clips}=readRecolorAtlas(model,r.bits),parts=rcParts(r).map(p=>p.id);
 return RC.patchAtlas(base,clips,parts,r.patch,rcClip(r),r.bits);
}
function rcPose(r){
 const q=r.q,x=rcDraft(r);
 return recolorPose({...q.conf,recolor:x.base,recolorClips:x.clips,recolorBits:r.bits,recolorFamilies:r.families},q.a,q.d,q.i);
}
function renderRecolorImages(r,z){
 const {f,bm,mixed}=z,ids=new Set(rcParts(r).map(p=>p.code)),seq=r.q.a.frm.dirs[r.q.d];
 const box=MixerGIF.bounds(seq,{pad:2})??{width:f.width,height:f.height,left:f.x-Math.floor(f.width/2),top:f.y-f.height};
 const left=f.x-Math.floor(f.width/2)-box.left,top=f.y-f.height-box.top;
 r.sampleLayout={left,top,width:box.width,height:box.height,frame:f};
 const picked=new Set(rcSampleExpanded(r));
 for(const [id,after] of [['rcBefore',false],['rcAfter',true]]){
  const el=$(id);if(el.width!==box.width)el.width=box.width;if(el.height!==box.height)el.height=box.height;
  const c=el.getContext('2d');c.clearRect(0,0,box.width,box.height);
  for(let i=0;i<f.pixels.length;i++){
   const ix=f.pixels[i];if(!ix)continue;
   const hit=ids.has(bm.labels[i])&&RC.eligible(ix,bm,i,bm.labels[i]);
   const list=after&&mixed.rgba?mixed.rgba.subarray(i*4,i*4+3):r.info[after?mixed.pixels[i]:ix].rgb;
   c.fillStyle='rgb('+Array.from(list).join(',')+')';
   c.fillRect(left+i%f.width,top+Math.floor(i/f.width),1,1);
   if(!after&&(r.sampleActive&&picked.size?!picked.has(ix):!hit)){c.fillStyle='#151815a6';c.fillRect(left+i%f.width,top+Math.floor(i/f.width),1,1);}
  }
  if(!after&&r.drag){
   const {start,end}=r.drag,x=Math.min(start.x,end.x)+left,y=Math.min(start.y,end.y)+top,w=Math.abs(start.x-end.x)+1,h=Math.abs(start.y-end.y)+1;
   c.fillStyle='#e4bf7040';c.fillRect(x,y,w,h);c.strokeStyle='#ffdb82';c.lineWidth=.5;c.strokeRect(x+.25,y+.25,Math.max(.5,w-.5),Math.max(.5,h-.5));
  }
 }
}
function rcCount(r,z,parts){
 const counts=new Uint32Array(256),scanned=r.scans.get(r.q.a.action);
 for(const p of parts){
  if(scanned){const c=scanned.get(p.code);for(let i=0;i<c.length;i++)counts[i]+=c[i];}
  else RC.count(z.f,z.bm,p.code,counts);
 }
 return counts;
}
function rcPreview(r,withRows=true){
 const q=r.q,z=rcPose(r);r.lastPose=z;
 $('rcFrame').value=String(q.i);
 $('rcPose').textContent=q.conf.model+' · '+q.a.action+' · D'+q.d+' · Frame '+String(q.i).padStart(2,'0')+' · '+prettyMode(z.bm.mode);
 $('rcFrameStatus').textContent=z.mixed.changedCount+' pixels recolored in this frame.';
 renderRecolorImages(r,z);
 if(withRows){renderRecolorDialog(r,z);rcSampleStatus(r);}
}
function rcTable(r){
 const {base,clips}=rcDraft(r),rules=RC.effective(base,clips,r.q.a.action);
 return rcParts(r).map(p=>({p,rule:rules[p.id],table:rcLookup(r.info,rules[p.id],r.bits,p.id==='whole')}));
}
function rcFocusRow(i){$('recolorRows').querySelector('[data-index="'+i+'"] .rc-target')?.focus();}
function renderRecolorDialog(r,z){
 const tables=rcTable(r),parts=tables.map(t=>t.p),counts=rcCount(r,z,parts);
 const rows=$('recolorRows'),frag=document.createDocumentFragment();
 const baseline=rcLookup(r.info,null,r.bits,r.q.conf.maskMode==='none');
 const chosen=new Set(rcSampleExpanded(r)),only=$('rcOnlySample').checked;
 const colors=r.info.filter(c=>(counts[c.i]||chosen.has(c.i)||tables.some(t=>Object.hasOwn(t.rule?.manual??{},c.i)))&&(!only||chosen.has(c.i)));
 for(const a of colors){
  const targets=[...new Set(tables.map(t=>t.table[a.i]))],b=targets.length===1?(r.bits===32?{rgb:RC.rgb(targets[0]),name:RC.rgbHex(targets[0])}:r.info[targets[0]]):null,manual=tables.some(t=>Object.hasOwn(t.rule?.manual??{},a.i));
  const row=rcMake('div',null,'rc-map-row'),source=rcMake('div',null,'rc-cell');
  source.append(swatch(rcMake('span',null,'rc-chip'),a),rcMake('span',' #'+a.i+' · '+(a.family??'Reserved / effect')+' ('+counts[a.i]+')'));
  if(RC.valid(a.i)){source.classList.add('rc-family-edit');source.title='Edit color category';source.onclick=()=>{ $('rcFamilies').open=true;rcFamilySelect(r,a.i);$('rcFamilyValue').scrollIntoView({block:'nearest'});};}
  const target=rcMake('button',null,'rc-cell rc-target');
  target.append(swatch(rcMake('span',null,'rc-chip'),b),rcMake('span',b?(b.name??'#'+b.i)+(manual?' · manual':targets[0]!==baseline[a.i]?' · auto':' · same'):'Varies by part'));
  target.setAttribute('aria-label','Change index '+a.i+(b?' (currently maps to '+(b.name??b.i)+')':' (varies by part)'));
  target.onclick=()=>openRecolorPicker(a.i);
  const reset=rcMake('button','Auto','quiet rc-reset');
  reset.disabled=!manual;reset.setAttribute('aria-label','Clear manual override for index '+a.i);
  reset.onclick=()=>rcEdit({i:a.i,value:null},()=>rcFocusRow(a.i));
  row.dataset.index=a.i;row.append(source,target,reset);frag.append(row);
 }
 rows.replaceChildren(frag);
 const changed=colors.filter(x=>counts[x.i]&&tables.some(t=>t.table[x.i]!==baseline[x.i])).length;
 const scope=r.scans.has(r.q.a.action)?'current animation (all directions).':'selected area on this frame.';
 $('rcCoverage').textContent=colors.length?changed+' of '+colors.filter(x=>counts[x.i]).length+' listed indices change in the '+scope:'No editable colors in the '+scope+' Try another frame or scan the animation.';
 const autos=new Set(tables.map(t=>t.rule?.auto? t.rule.auto.from+' → '+t.rule.auto.to+' · threshold '+t.rule.auto.threshold:''));
 $('recolorRuleStatus').textContent=autos.size>1?'Automatic settings vary by part. A new automatic rule changes all selected parts.':autos.has('')?'No automatic rule. Pick a replacement square for manual recoloring.':'Auto: '+[...autos][0]+'. Manual overrides win.';
 $('rcTargets').textContent=r.q.conf.maskMode==='none'?'All visible pixels. Index 0 stays transparent.':r.checked.size?parts.map(p=>p.label).join(', ')+'.':'All body parts (none checked).';
 $('rcScopeHint').textContent=rcClip(r)?'Changes apply only to '+r.q.a.action+'.':'Changes apply across every animation in this outfit.';
 $('rcScan').disabled=r.loading||r.scanning||!!r.timer;
}
function rcPause(r,redraw=false){
 if(r.timer)clearInterval(r.timer);r.timer=null;
 $('rcPlay').textContent='Play';$('rcPlay').setAttribute('aria-pressed','false');
 if(redraw&&!r.loading)rcPreview(r);
}
function rcEdit(change,done){
 const r=recolorDialogState;if(!r||r.loading)return;
 rcPause(r);
 if(change.reset)r.patch={reset:true,manual:{}};
 else if(Object.hasOwn(change,'auto'))r.patch.auto=change.auto;
 else r.patch.manual[change.i]=change.value;
 rcPreview(r);renderRecolorPicker();done?.();
}
function closeRecolorPicker(i,refocus=true){
 $('rcPicker').hidden=true;$('rcSwatches').replaceChildren();const r=recolorDialogState;if(r)r.selected=null;
 if(refocus)rcFocusRow(i);
}
function renderRecolorPicker(){
 const r=recolorDialogState,i=r?.selected;if(i==null)return;
 const filter=$('rcFilter').value,table=rcTable(r),grid=$('rcSwatches'),frag=document.createDocumentFragment();
 for(const x of r.info)if((r.q.conf.maskMode==='none'?x.i>0:RC.valid(x.i))&&(!filter||x.family===filter)){
  const b=swatch(rcMake('button','#'+x.i,'rc-choice'),x);
  b.style.color=x.L>.6?'#151515':'#fff';b.title='#'+x.i+' · '+x.family;
  b.setAttribute('aria-label','Use palette index '+x.i+' · '+x.family);
  b.setAttribute('aria-pressed',String(table.every(t=>t.table[i]===(r.bits===32?RC.parseHex('#'+x.rgb.map(v=>v.toString(16).padStart(2,'0')).join('')):x.i))));
  b.onclick=()=>rcEdit({i,value:r.bits===32?'#'+x.rgb.map(v=>v.toString(16).padStart(2,'0')).join(''):x.i},()=>closeRecolorPicker(i));
  frag.append(b);
 }
 grid.replaceChildren(frag);
}
function openRecolorPicker(i){
 const r=recolorDialogState;rcPause(r);r.selected=i;
 $('rcPicker').hidden=false;$('rcPickTitle').textContent='Replacement for index #'+i;
 $('rcFilter').value='';$('rcManualRGB').hidden=r.bits!==32;
 if(r.bits===32){const value=RC.rgbHex(rcTable(r)[0].table[i]);$('rcHex').value=value;$('rcColor').value=value;}
 renderRecolorPicker();$(r.bits===32?'rcHex':'rcFilter').focus();
}
function rcNavigation(r){
 const {a,d,i}=r.q;
 $('rcAction').value=a.action;
 options($('rcDirection'),Array.from({length:6},(_,d)=>d).filter(n=>state.index.has(key(a.model,a.action,n))).map(n=>[n,'Direction '+n]),d);
 options($('rcFrame'),a.frm.dirs[d].map((_,n)=>[n,'Frame '+String(n).padStart(2,'0')]),i);
 const single=a.frm.dirs[d].length<2;
 for(const id of ['rcPrev','rcNext','rcPlay','rcFrame'])$(id).disabled=single||r.loading;
 $('rcDone').disabled=r.loading;
}
async function rcMove(action,d,i){
 const r=recolorDialogState;if(!r)return;
 rcPause(r);r.drag=null;closeRecolorPicker(null,false);
 const options=Array.from({length:6},(_,n)=>n).filter(n=>state.index.has(key(r.q.a.model,action,n)));
 if(!options.length)return;
 if(!options.includes(d))d=options[0];
 const a=state.index.get(key(r.q.a.model,action,d));i=Math.min(a.frm.dirs[d].length-1,Math.max(0,i));
 const q={...r.q,a,d,i},stamp=++r.nav;r.loading=true;r.q=q;rcNavigation(r);
 $('rcFrameStatus').textContent='Loading masks for '+action+'…';
 try{
  await readyClip(q);
  if(recolorDialogState===r&&r.nav===stamp){r.loading=false;rcNavigation(r);rcPreview(r);}
 }catch(e){if(recolorDialogState===r&&r.nav===stamp){r.loading=false;rcNavigation(r);$('rcFrameStatus').textContent=e.message;}}
}
function rcStep(delta){
 const r=recolorDialogState;if(!r||r.loading)return;
 const {a,d,i}=r.q,n=a.frm.dirs[d].length;rcPause(r);r.q.i=(i+delta+n)%n;rcPreview(r);
}
async function openRecolorDialog(){
 if(state.busy||!recolorMode())return;
 stopPlay();const q=active();if(!q)return;
 setBusy(true);
 try{
  await readyClip(q);
  const families={...readFamilies()},info=recolorInfo(families),checked=new Set();
  const r=recolorDialogState={q,info,families,checked,sample:new Set(),threshold:0,sampleActive:false,drag:null,familyIndex:1,bits:recolorBits,patch:{manual:{}},patches:{},scans:new Map(),nav:0,loading:false,scanning:false,timer:null,selected:null};
  const sourceFamilies=['All colors','Selected colors',...RC.families],targets=RC.families;
  const first=Object.values(RC.effective(readRecolorAtlas().base,readRecolorAtlas().clips,q.a.action)).find(x=>x.auto)?.auto;
  if(first?.from==='Selected colors')r.sample=new Set(first.indices);
  r.threshold=first?.threshold??0;
  options($('rcFrom'),sourceFamilies.map(f=>[f,f]),first?.from??'Green');
  $('rcDepth').value=String(r.bits);rcTargetControls(r,first?.to??'Blue');if(first?.to?.startsWith('#')&&r.bits===32){$('rcTo').value='custom';$('rcCustomColor').value=first.to;$('rcCustom').hidden=false;}
  options($('rcFilter'),[['','All palette colors'],...targets.map(f=>[f,f])],'');
  options($('rcAction'),Array.from($('action').options,o=>[o.value,o.textContent]),q.a.action);
  const controls=$('rcParts');controls.replaceChildren();
  const whole=q.conf.maskMode==='none';$('rcTitle').textContent=whole?'Recolor whole frame':'Recolor masks';$('rcParts').hidden=whole;$('rcLegend').textContent=whole?'Recolor area':'Body parts to recolor';$('rcBeforeCaption').textContent=whole?'Original frame':'Original mask area';$('rcProtectedNote').textContent=whole?'Index 0 stays transparent. Automatic rules preserve palette effect indices; manual replacements can explicitly change any visible index.':'Effects and transparent pixels aren’t recolored. Manual choices override automatic ones.';
  for(const p of whole?[]:M.parts){
   const l=rcMake('label',null,'rc-part'),e=rcMake('input');e.type='checkbox';e.checked=checked.has(p.id);
   e.onchange=()=>{rcPause(r);if(e.checked)checked.add(p.id);else checked.delete(p.id);closeRecolorPicker(null,false);if(!r.loading)rcPreview(r);};
   l.append(e,document.createTextNode(p.label));controls.append(l);
  }
  $('rcScope').value='all';$('rcScanStatus').textContent='';
  $('rcSampleMode').value='add';$('rcOnlySample').checked=r.sample.size>0;$('rcThreshold').value=String(r.threshold);$('rcSample').setAttribute('aria-pressed','false');$('rcBefore').classList.remove('rc-sampling');
  $('rcFamilies').open=false;options($('rcFamilyValue'),RC.families.map(x=>[x,x]),'Grey');rcFamilySelect(r,1);closeRecolorPicker(null,false);rcNavigation(r);rcPreview(r);
  $('recolorDialog').showModal();$('rcAction').focus();
 }catch(e){$('recolorSummary').textContent=e.message;}finally{setBusy(false);}
}
async function scanRecolorAnimation(){
 const r=recolorDialogState;if(!r||r.loading)return;
 rcPause(r);const q={...r.q},counts=new Map(rcAvailable(q.conf.maskMode==='none').map(p=>[p.code,new Uint32Array(256)]));let poses=0;
 r.scanning=true;$('rcScan').disabled=true;$('rcScanStatus').textContent='Scanning pixels for '+q.a.action+' in all directions…';
 try{
  for(let d=0;d<6;d++){
   const a=state.index.get(key(q.a.model,q.a.action,d));if(!a)continue;
   await readyClip({...q,a,d});
   if(recolorDialogState!==r)return;
   for(let i=0;i<a.frm.dirs[d].length;i++){
    const z=recolorPose({...q.conf,recolor:{},recolorClips:{}},a,d,i);
    for(const [code,c] of counts)RC.count(z.f,z.bm,code,c);poses++;
   }
  }
  r.scans.set(q.a.action,counts);
  $('rcScanStatus').textContent=q.a.action+': '+poses+' frames scanned across all directions.';
 }catch(e){if(recolorDialogState===r)$('rcScanStatus').textContent=e.message;}
 finally{if(recolorDialogState===r){r.scanning=false;$('rcScan').disabled=false;if(!r.loading&&!r.timer)rcPreview(r);}}
}
function rcTargetControls(r,prefer){
 const names=RC.toChoices(r.info,r.bits,rcOriginal()),list=names.map(f=>[f,f]);
 if(r.bits===32)list.push(['custom','Custom RGB color']);
 options($('rcTo'),list,list.some(([v])=>v===prefer)?prefer:names.includes('Blue')?'Blue':names[0]);
 $('rcCustom').hidden=$('rcTo').value!=='custom';
 $('rcDepthNote').textContent=r.bits===32?'32-bit: custom RGB and FRM v5 export.':'8-bit: Fallout palette colors and classic FRM v4 export.';
}
function rcSampleExpanded(r){
 return RC.expandIndices(r.info,[...r.sample],r.threshold,i=>r.q.conf.maskMode==='none'?Number.isInteger(i)&&i>0&&i<256:RC.valid(i));
}
function rcSampleStatus(r){
 $('rcThresholdValue').textContent=String(r.threshold);
 const indices=rcSampleExpanded(r),auto=RC.autoIndices(r.info,{from:$('rcFrom').value,indices:[...r.sample],threshold:r.threshold});
 $('rcSampleStatus').textContent=r.sample.size?
  r.sample.size+' sampled indices · '+indices.length+' including similar colors · '+auto.length+' eligible for current auto source. Tap a solid chip to remove its seed.':
  'No sampled colors. Current automatic source matches '+auto.length+' palette indices at this threshold.';
 const frag=document.createDocumentFragment();
 for(const i of indices){
  const c=r.info[i],seed=r.sample.has(i),b=swatch(rcMake('button','#'+i,seed?'':'near'),c);
  b.style.color=c.L>.6?'#151515':'#fff';b.title=seed?'Remove sampled index '+i:'Include index '+i+' as an explicit seed';
  b.onclick=()=>{if(seed)r.sample.delete(i);else r.sample.add(i);rcPreview(r);};frag.append(b);
 }
 $('rcSampleChips').replaceChildren(frag);
}
function rcFamilySelect(r,i){
 if(!RC.valid(i))return;
 r.familyIndex=i;
 const c=r.info[i];$('rcFamilyIndex').textContent='Index #'+i+' · '+c.family+' · '+RC.rgbHex(c.rgb[0]*65536+c.rgb[1]*256+c.rgb[2]);
 $('rcFamilyValue').value=c.family;$('rcFamilyReset').disabled=!Object.hasOwn(r.families,i);
 const frag=document.createDocumentFragment();
 for(const x of r.info)if(RC.valid(x.i)){
  const b=swatch(rcMake('button','#'+x.i,'rc-choice'),x);b.style.color=x.L>.6?'#151515':'#fff';b.title='#'+x.i+' · '+x.family+(Object.hasOwn(r.families,x.i)?' (custom)':'');
  b.setAttribute('aria-pressed',String(x.i===i));b.onclick=()=>rcFamilySelect(r,x.i);frag.append(b);
 }
 $('rcFamilyGrid').replaceChildren(frag);
}
function rcChangeFamilies(r){
 rcPause(r);r.info=recolorInfo(r.families);rcFamilySelect(r,r.familyIndex);rcTargetControls(r,$('rcTo').value);rcPreview(r);renderRecolorPicker();
}
function rcSamplePoint(e,r){
 const el=$('rcBefore'),rect=el.getBoundingClientRect(),l=r.sampleLayout,s=Math.min(rect.width/l.width,rect.height/l.height);
 return {x:Math.floor((e.clientX-rect.left-(rect.width-l.width*s)/2)/s)-l.left,y:Math.floor((e.clientY-rect.top-(rect.height-l.height*s)/2)/s)-l.top};
}
function rcEndSample(e){
 const r=recolorDialogState;if(!r?.drag||r.drag.id!==e.pointerId)return;
 const {start}=r.drag,end=rcSamplePoint(e,r),picked=RC.sampleRect(r.sampleLayout.frame,start.x,start.y,end.x,end.y),mode=$('rcSampleMode').value;
 if(mode==='replace')r.sample.clear();
 for(const i of picked)if(mode==='remove')r.sample.delete(i);else r.sample.add(i);
 r.drag=null;$('rcFrom').value='Selected colors';$('rcOnlySample').checked=r.sample.size>0;rcPreview(r);
}
function initRecolor(){
 $('rcSample').onclick=()=>{const r=recolorDialogState;if(!r||r.loading)return;rcPause(r);r.sampleActive=!r.sampleActive;r.drag=null;$('rcSample').setAttribute('aria-pressed',String(r.sampleActive));$('rcBefore').classList.toggle('rc-sampling',r.sampleActive);rcPreview(r);};
 $('rcClearSample').onclick=()=>{const r=recolorDialogState;if(!r)return;r.sample.clear();$('rcOnlySample').checked=false;rcPreview(r);};
 $('rcBefore').onpointerdown=e=>{const r=recolorDialogState;if(!r?.sampleActive||r.loading||r.drag||e.button!==0)return;e.preventDefault();rcPause(r);const start=rcSamplePoint(e,r);r.drag={id:e.pointerId,start,end:start};$('rcBefore').setPointerCapture(e.pointerId);renderRecolorImages(r,r.lastPose);};
 $('rcBefore').onpointermove=e=>{const r=recolorDialogState;if(!r?.drag||r.drag.id!==e.pointerId)return;r.drag.end=rcSamplePoint(e,r);renderRecolorImages(r,r.lastPose);};
 $('rcBefore').onpointerup=rcEndSample;
 $('rcBefore').onpointercancel=()=>{const r=recolorDialogState;if(r){r.drag=null;rcPreview(r);}};
 $('rcThreshold').oninput=()=>{const r=recolorDialogState;if(r){rcPause(r);r.threshold=RC.tolerance($('rcThreshold').value);rcPreview(r);}};
 $('rcFrom').onchange=()=>{const r=recolorDialogState;if(r)rcSampleStatus(r);};
 $('rcOnlySample').onchange=()=>{const r=recolorDialogState;if(r)rcPreview(r);};
 $('rcFamilyValue').onchange=()=>{const r=recolorDialogState;if(r){r.families[r.familyIndex]=$('rcFamilyValue').value;rcChangeFamilies(r);}};
 $('rcFamilyReset').onclick=()=>{const r=recolorDialogState;if(r){delete r.families[r.familyIndex];rcChangeFamilies(r);}};
 $('rcFamilyResetAll').onclick=()=>{const r=recolorDialogState;if(r){r.families={};rcChangeFamilies(r);}};

 $('openRecolor').onclick=openRecolorDialog;
 $('rcAction').onchange=()=>rcMove($('rcAction').value,recolorDialogState.q.d,0);
 $('rcDirection').onchange=()=>rcMove(recolorDialogState.q.a.action,Number($('rcDirection').value),recolorDialogState.q.i);
 $('rcFrame').onchange=()=>{const r=recolorDialogState;if(!r||r.loading)return;rcPause(r);r.q.i=Number($('rcFrame').value);rcPreview(r);};
 $('rcPrev').onclick=()=>rcStep(-1);$('rcNext').onclick=()=>rcStep(1);
 $('rcPlay').onclick=()=>{
  const r=recolorDialogState;if(!r||r.loading)return;
  if(r.timer){rcPause(r,true);return;}
  closeRecolorPicker(null,false);$('rcPlay').textContent='Pause';$('rcPlay').setAttribute('aria-pressed','true');$('rcScan').disabled=true;
  const {a,d}=r.q,n=a.frm.dirs[d].length;
  r.timer=setInterval(()=>{r.q.i=(r.q.i+1)%n;rcPreview(r,false);},1000/Math.max(1,a.frm.fps||10));
 };
 $('rcScope').onchange=()=>{const r=recolorDialogState;if(!r)return;rcPause(r,true);};
 $('rcScan').onclick=scanRecolorAnimation;
 $('rcFilter').onchange=renderRecolorPicker;
 $('rcPickClose').onclick=()=>closeRecolorPicker(recolorDialogState?.selected);
 $('rcDepth').onchange=()=>{
  const r=recolorDialogState;if(!r)return;
  rcPause(r);closeRecolorPicker(null,false);r.patches[r.bits]=r.patch;
  r.bits=Number($('rcDepth').value)===32?32:8;r.patch=r.patches[r.bits]??{manual:{}};
  rcTargetControls(r,$('rcTo').value);if(!r.loading)rcPreview(r);
 };
 $('rcTo').onchange=()=>{$('rcCustom').hidden=$('rcTo').value!=='custom';};
 $('rcColor').oninput=()=>{$('rcHex').value=$('rcColor').value;};
 $('rcHex').oninput=()=>{const v=$('rcHex').value.trim();if(/^#[a-f0-9]{6}$/i.test(v))$('rcColor').value=v;};
 $('rcSetRGB').onclick=()=>{
  const r=recolorDialogState,v=$('rcHex').value.trim();
  if(!r||r.bits!==32||r.selected===null)return;
  if(!/^#[a-f0-9]{6}$/i.test(v)){$('rcHex').setCustomValidity('Enter a color like #3158d2.');$('rcHex').reportValidity();return;}
  const i=r.selected;rcEdit({i,value:v.toLowerCase()},()=>closeRecolorPicker(i));
 };
 $('rcHex').addEventListener('input',()=>$('rcHex').setCustomValidity(''));
 $('rcAuto').onclick=()=>{
  const from=$('rcFrom').value,to=$('rcTo').value==='custom'?$('rcCustomColor').value:$('rcTo').value;
  if(from===to){$('recolorRuleStatus').textContent='Choose two different color families.';return;}
  const r=recolorDialogState;if(!r)return;
  if(from==='Selected colors'&&!RC.cleanIndices([...r.sample]).length){$('recolorRuleStatus').textContent='Select at least one ordinary palette color on the original preview first.';return;}
  rcEdit({auto:{from,to,threshold:r.threshold,...(from==='Selected colors'?{indices:[...r.sample]}:{})}});
 };
 $('rcRemoveAuto').onclick=()=>rcEdit({auto:null});
 $('rcReset').onclick=()=>rcEdit({reset:true});
 $('rcDone').onclick=()=>{
  const r=recolorDialogState;if(!r||r.loading)return;
  rcPause(r);const {base,clips}=rcDraft(r),{q}=r;
  recolorBits=r.bits;saveFamilies(r.families);writeRecolorRules(q.conf.model,base,clips,r.bits);
  $('recolorDialog').close();$('subject').value='base';$('action').value=q.a.action;onAction(q.d,q.i);setView('mix');syncMode();recolorSummary();refresh();
 };
 $('rcCancel').onclick=()=>$('recolorDialog').close();
 $('recolorDialog').onclose=()=>{const r=recolorDialogState;if(r)rcPause(r);recolorDialogState=null;closeRecolorPicker(null,false);};
}
