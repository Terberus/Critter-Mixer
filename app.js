'use strict';
const C=MixerCore,M=MixerMasks,BP=MixerBackpack,L=MixerLearned,MT=MixerMetal,HF=MixerHeroFemale,NM=MixerMidget,MP=MixerMetalProject,E=FittedEdit,$=id=>document.getElementById(id);
const OUTFIT_GEAR={D:'knife',E:'club',F:'hammer',G:'spear',H:'pistol',I:'SMG',J:'shotgun',K:'laser rifle',L:'minigun',M:'launcher'};
const GEAR_TRANSITIONS=Object.keys(OUTFIT_GEAR).flatMap(x=>[x+'C',x+'D']);
const MORE_ACTIONS=["DE", "DF", "DG", "EE", "EF", "EG", "GE", "HH", "HI", "IH", "II", "JH", "JI", "KH", "KI", "LH", "LI"];
const RECOVERY=['BA','CJ','BB','CH'],FIT_ACTIONS=['AA','AB','AT','AE','AK','AL','DA','DB','EA','EB','FA','FB','GA','GB','HA','HB','IA','IB','JA','JB','KA','KB','LA','LB','MA','MB','AN','AO','AP','AQ','AR','AS',...GEAR_TRANSITIONS,...MORE_ACTIONS,'IK','KK','KL','LE','ME','MJ','FG','GF','GM','DM','FE','FF','HE','IE','JE','KE','MH','MI','HJ','IJ','JJ','JK','KJ','LK',...RECOVERY,'RA','RB','BO','BP','RO','RP'];
const FIT_COUNTS={...FittedRecovery.counts,...FittedLibrary.counts};
const FIT_FRAMES=Object.values(FIT_COUNTS).reduce((a,b)=>a+b,0)*6;
const PAIR={BA:['BA','CJ'],CJ:['BA','CJ'],BB:['BB','CH'],CH:['BB','CH']};
const COMPLETE_COMBAT_FILES=new Set(["HMCMBTAA.FRM","HMCMBTAB.FRM","HMCMBTAE.FRM","HMCMBTAK.FRM","HMCMBTAL.FRM","HMCMBTAN.FRM","HMCMBTAO.FRM","HMCMBTAP.FRM","HMCMBTAQ.FRM","HMCMBTAR.FRM","HMCMBTAS.FRM","HMCMBTAT.FRM","HMCMBTBA.FR0","HMCMBTBA.FR1","HMCMBTBA.FR2","HMCMBTBA.FR3","HMCMBTBA.FR4","HMCMBTBA.FR5","HMCMBTBB.FR0","HMCMBTBB.FR1","HMCMBTBB.FR2","HMCMBTBB.FR3","HMCMBTBB.FR4","HMCMBTBB.FR5","HMCMBTBD.FR0","HMCMBTBD.FR1","HMCMBTBD.FR2","HMCMBTBD.FR3","HMCMBTBD.FR4","HMCMBTBD.FR5","HMCMBTBF.FR0","HMCMBTBF.FR1","HMCMBTBF.FR2","HMCMBTBF.FR3","HMCMBTBF.FR4","HMCMBTBF.FR5","HMCMBTBG.FR0","HMCMBTBG.FR1","HMCMBTBG.FR2","HMCMBTBG.FR3","HMCMBTBG.FR4","HMCMBTBG.FR5","HMCMBTBI.FR0","HMCMBTBI.FR1","HMCMBTBI.FR2","HMCMBTBI.FR3","HMCMBTBI.FR4","HMCMBTBI.FR5","HMCMBTBL.FR0","HMCMBTBL.FR1","HMCMBTBL.FR2","HMCMBTBL.FR3","HMCMBTBL.FR4","HMCMBTBL.FR5","HMCMBTBM.FR0","HMCMBTBM.FR1","HMCMBTBM.FR2","HMCMBTBM.FR3","HMCMBTBM.FR4","HMCMBTBM.FR5","HMCMBTBO.FR0","HMCMBTBO.FR1","HMCMBTBO.FR2","HMCMBTBO.FR3","HMCMBTBO.FR4","HMCMBTBO.FR5","HMCMBTBP.FR0","HMCMBTBP.FR1","HMCMBTBP.FR2","HMCMBTBP.FR3","HMCMBTBP.FR4","HMCMBTBP.FR5","HMCMBTCH.FRM","HMCMBTCJ.FRM","HMCMBTDA.FRM","HMCMBTDB.FRM","HMCMBTDC.FRM","HMCMBTDD.FRM","HMCMBTDE.FRM","HMCMBTDF.FRM","HMCMBTDG.FRM","HMCMBTDM.FRM","HMCMBTEA.FRM","HMCMBTEB.FRM","HMCMBTEC.FRM","HMCMBTED.FRM","HMCMBTEE.FRM","HMCMBTEF.FRM","HMCMBTEG.FRM","HMCMBTFA.FRM","HMCMBTFB.FRM","HMCMBTFC.FRM","HMCMBTFD.FRM","HMCMBTFE.FRM","HMCMBTFF.FRM","HMCMBTFG.FRM","HMCMBTGA.FRM","HMCMBTGB.FRM","HMCMBTGC.FRM","HMCMBTGD.FRM","HMCMBTGE.FRM","HMCMBTGF.FRM","HMCMBTGM.FRM","HMCMBTHA.FRM","HMCMBTHB.FRM","HMCMBTHC.FRM","HMCMBTHD.FRM","HMCMBTHE.FRM","HMCMBTHH.FRM","HMCMBTHI.FRM","HMCMBTHJ.FRM","HMCMBTIA.FRM","HMCMBTIB.FRM","HMCMBTIC.FRM","HMCMBTID.FRM","HMCMBTIE.FRM","HMCMBTIH.FRM","HMCMBTII.FRM","HMCMBTIJ.FRM","HMCMBTIK.FRM","HMCMBTJA.FRM","HMCMBTJB.FRM","HMCMBTJC.FRM","HMCMBTJD.FRM","HMCMBTJE.FRM","HMCMBTJH.FRM","HMCMBTJI.FRM","HMCMBTJJ.FRM","HMCMBTJK.FRM","HMCMBTKA.FRM","HMCMBTKB.FRM","HMCMBTKC.FRM","HMCMBTKD.FRM","HMCMBTKE.FRM","HMCMBTKH.FRM","HMCMBTKI.FRM","HMCMBTKJ.FRM","HMCMBTKK.FRM","HMCMBTKL.FRM","HMCMBTLA.FRM","HMCMBTLB.FRM","HMCMBTLC.FRM","HMCMBTLD.FRM","HMCMBTLE.FRM","HMCMBTLH.FRM","HMCMBTLI.FRM","HMCMBTLK.FRM","HMCMBTMA.FRM","HMCMBTMB.FRM","HMCMBTMC.FRM","HMCMBTMD.FRM","HMCMBTME.FRM","HMCMBTMH.FRM","HMCMBTMI.FRM","HMCMBTMJ.FRM","HMCMBTRA.FRM","HMCMBTRB.FRM","HMCMBTRD.FRM","HMCMBTRF.FRM","HMCMBTRG.FRM","HMCMBTRI.FRM","HMCMBTRL.FRM","HMCMBTRM.FRM","HMCMBTRO.FRM","HMCMBTRP.FRM"]);
const state={assets:[],registered:new Set(),index:new Map(),notes:[],edits:new Map(),history:[],view:'mix',brush:1,grid:true,outline:true,uncertain:false,busy:false,timer:null,selection:null,fitted:false,learnedLoad:null,fitPicking:false,showMarks:true,metalSample:false,metalLoad:null};
const likely=['HMJMPS','HMWARR','HMCMBT','HMMETL','HMLTHR','HMMAXX'],enc=new TextEncoder(),canvas=$('canvas'),ctx=canvas.getContext('2d');
const seenDiff=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n};
const sorted=a=>[...new Set(a)].sort();
const key=(model,act,d)=>model+'|'+act+'|'+d;
function options(el,arr,pick){el.replaceChildren();for(const [v,t] of arr){const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o)}if(arr.some(x=>String(x[0])===String(pick)))el.value=String(pick)}
function error(e){$('exportStatus').textContent=e?.message||String(e)}
function setBusy(on){state.busy=on;for(const id of ['folder','zip','generalArt','hfMaskOpen','openDat','datFamily','datOutfit','importDat','openRecolor','operation','protectPaste','palette','previousFrame','nextFrame','lockPreview','previewBackground','previewColor','gifScale','exportGif','clear','export','restoreProject','saveProject','prefix','base','maskMode','action','direction','frame','play','playPair','part','subject','name','includeOriginals','fitColor','sampleFit','showMarks'])$(id).disabled=on;for(const p of M.parts)if($('from-'+p.id))$('from-'+p.id).disabled=on;$('standard').disabled=on;
 if(on){stopPlay();syncReferenceControls();}else syncMode();
}
let palBytes=null,pal=null,palId=null;
function setPalette(raw){pal=C.decodePalette(raw);palBytes=raw;palId=C.crc(pal)}
function parseList(bytes){const t=new TextDecoder('windows-1252').decode(bytes);const set=new Set();for(const line of t.split(/\r?\n/)){const m=/^\s*([a-z0-9_]{2,6})(?=\s|,|;|#|$)/i.exec(line);if(m)set.add(m[1].toUpperCase())}return set}
async function ingest(files,{demo=false,prepared=null,preferIncoming=false,alreadyBusy=false,forceArt=false}={}){
 if(state.busy&&!prepared&&!alreadyBusy)return false;setBusy(true);
 try{
  $('importStatus').textContent='Reading sprites in this browser…';
  const regFiles=[],normal=[];
  for(const f of files){const n=f.webkitRelativePath||f.path||f.name;if(/(?:^|[\\/])critters\.lst$/i.test(n))regFiles.push(f);else normal.push(f)}
  // Also look up the registration list inside archives, without expanding non-list entries.
  for(const f of normal)if(/\.zip$/i.test(f.name||f.path||'')){try{const bytes=(typeof f.bytes==='function'?undefined:f.bytes)??new Uint8Array(await f.arrayBuffer());regFiles.push(...(await C.readZip(bytes,n=>/(^|\/)critters\.lst$/i.test(n))).map(e=>({bytes:e.bytes})))}catch{}}
  for(const f of regFiles){const x=(typeof f.bytes==='function'?undefined:f.bytes)??new Uint8Array(await f.arrayBuffer());if(x.length<=2000000)for(const m of parseList(x))state.registered.add(m)}
  const data=prepared??await C.readInputs(normal,{forceArt});
  if(data.palette)setPalette(data.palette);
  if(!pal)setPalette(PublicPalette());
  const index=new Map(state.assets.map(a=>[a.assetKey??a.name,a]));
  for(const a of data.assets){
   const id=a.assetKey??a.name;if(!index.has(id)||preferIncoming)index.set(id,a);
   else if(C.crc(index.get(id).bytes)!==C.crc(a.bytes))state.notes.push(a.name+' differs from the imported copy. Kept the first; clear imports to replace.');
  }
  state.assets=[...index.values()];
  state.notes.push(...data.warnings);
  reindex();
  if(data.assets.length&&data.assets.every(a=>a.generic)){state.fitted=false;$('prefix').value='ART';loadModels(data.assets[0].model);syncMode();}
  if(state.assets.length&&state.assets.every(a=>a.model==='NMGRCH')){$('operation').value='recolor';syncMode();refresh();}
  if(demo&&state.assets.some(a=>a.model==='HMJMPS')){
   $('prefix').value='HM';loadModels('HMJMPS');$('action').value='AB';onAction(2,2);
   $('from-arms').value='HMWARR';refresh();
  }
  $('importStatus').textContent=state.assets.length+' sprite files · '+sorted(state.assets.map(a=>a.model)).length+' art groups'+(state.registered.size?' · '+state.registered.size+' list entries':'')+'. '+(data.palette?'Imported palette.':'Using the supplied Fallout palette.');
  $('importDetails').hidden=!state.notes.length;$('importList').textContent=state.notes.slice(-80).join('\n');
  return true;
 }catch(e){$('importStatus').textContent=e.message||String(e);return false;}finally{setBusy(false)}
}
function reindex(){
 preview.lockedClip=null;
 state.metalLoad=null;metalFailures.clear();metalRuns.clear();hfRuns.clear();uncached=new WeakMap();state.index.clear();
 for(const a of state.assets)for(let d=0;d<6;d++)if(a.frm.dirs[d].length){const k=key(a.model,a.action,d),old=state.index.get(k);if(!old||a.frm.split!==null)state.index.set(k,a)}
 const pre=$('prefix').value;
 const all=sorted(state.assets.map(a=>a.prefix));options($('prefix'),all.map(x=>[x,x==='HM'?'HM · Hero male':x==='HF'?'HF · Hero female':x==='ART'?'Other FRM art':x==='NM'?'NM · Other male critters':x]),all.includes(pre)?pre:all.includes('HM')?'HM':all[0]);
 $('work').hidden=!state.assets.length;$('output').hidden=!state.assets.length;
 if(state.assets.length)loadModels(state.fitted?'HMCMBT':$('base').value);
}
function displayModel(x){if(x.startsWith("@"))return state.assets.find(a=>a.model===x)?.variant??x.slice(1);const h=x.startsWith('HF')?'HM'+x.slice(2):x;return x+(h==='HMJMPS'?' · Vault jumpsuit':h==='HMWARR'?' · Tribal':h==='HMCMBT'?' · Combat armor':h==='HMMETL'?' · Metal armor':h==='HMLTHR'?' · Leather armor':h==='HMMAXX'?' · Maxx':x==='NMGRCH'?' · Midget':'')+(state.registered.has(x)?' (listed)':'')}
let autoMaskPrefix=null, builtinHF=null, customHF=false,builtinNM=null,autoMaskModel=null;
function defaultMaskMode(prefix){
 if(prefix===autoMaskPrefix)return;
 autoMaskPrefix=prefix;
 $('maskMode').value=prefix==='HM'?'metal':prefix==='HF'?'hf':prefix==='NM'&&state.assets.some(a=>a.model==='NMGRCH')?'metal':'classic';
}
function loadModels(pick){
 const p=$('prefix').value;defaultMaskMode(p);if(p==='ART'){state.fitted=false;$('operation').value='recolor';$('maskMode').value='none';}
 const models=sorted(state.assets.filter(a=>a.prefix===p).map(a=>a.model));
 const chosen=models.includes(pick)?pick:models.includes('HMJMPS')?'HMJMPS':models.includes('NMGRCH')?'NMGRCH':models[0];
 if(p==='NM'&&chosen!==autoMaskModel){if(chosen==='NMGRCH'){$('maskMode').value='metal';$('referencePanel').open=true;}else if($('maskMode').value==='nm')$('maskMode').value='classic';autoMaskModel=chosen;}else if(p!=='NM')autoMaskModel=null;
 const donorModels=!state.fitted&&$('maskMode').value==='metal'?sorted(state.assets.map(a=>a.model)):models;
 options($('base'),models.map(x=>[x,displayModel(x)]),chosen);
 const before=Object.fromEntries(M.parts.map(x=>[x.id,$('from-'+x.id)?.value||'']));
 $('donorFields').replaceChildren();
 for(const x of M.parts){
  const lb=document.createElement('label'),t=document.createElement('span'),s=document.createElement('select');s.id='from-'+x.id;t.textContent=x.label;
  options(s,[['','Keep base'],...donorModels.filter(y=>y!==$('base').value&&!y.startsWith('@')).map(y=>[y,displayModel(y)])],before[x.id]);s.onchange=()=>{syncReferenceControls();refresh()};lb.append(t,s);$('donorFields').append(lb);
 }
 syncPrefixNote();if(recolorMode())recolorSummary();syncMode();
 if(p!=='ART'&&!$('name').value.startsWith(p))$('name').value=p+'MIXD';
 syncReferenceControls();loadActions();
}
function syncPrefixNote(){
 $('prefixNote').textContent=recolorMode()?(wholeMode()?'Whole-frame recoloring uses palette rules, not body-part masks.':'Choose an outfit and mask source. You can set different palette rules for each body part.'):$('maskMode').value==='metal'?'Any loaded outfit can donate with a fitted reference. Match action and direction; review the fit on different body shapes.':$('prefix').value==='HM'?'Hero male outfits can pair by matching action and direction. Projected masks are estimates.':'Classic and learned masks pair outfits from the same model family.';
}
function loadActions(){const model=$('base').value,prev=$('action').value,acts=state.fitted?FIT_ACTIONS:sorted(state.assets.filter(a=>a.model===model).map(a=>a.action));const names={AA:'Idle',AB:'Walk',AT:'Run',BA:'Fall back',BB:'Fall forward',CH:'Get up (face down)',CJ:'Get up (from back)',AK:'Pick up / reach down',DA:'Knife stance',DB:'Walk with knife',EA:'Club stance',GA:'Spear stance',EB:'Walk with club',GB:'Walk with spear',HA:'Pistol stance',HB:'Walk with pistol',IA:'SMG stance',IB:'Walk with SMG',JA:'Shotgun stance',JB:'Walk with shotgun',FA:'Hammer stance',FB:'Walk with hammer',KA:'Laser rifle stance',KB:'Walk with laser rifle',LA:'Minigun stance',LB:'Walk with minigun',MA:'Launcher stance (visible areas)',MB:'Walk with launcher (visible areas)',AE:'Climb ladder',AQ:'Unarmed punch',AR:'Unarmed kick',AS:'Unarmed throw',DM:'Throw (knife)',GM:'Throw (spear)',AL:'Reach forward',AN:'Dodge',AO:'Hit from front',AP:'Hit from back',RA:'Down (on back)',RB:'Down (face down)',BO:'Fall back (effect variant)',BP:'Fall forward (effect variant)',RO:'Down on back (effect variant)',RP:'Down face down (effect variant)',NA:'Called-shot art'};for(const [code,label] of Object.entries(OUTFIT_GEAR))for(const [suffix,verb] of [['C','Equip'],['D','Stow'],['E','Guard'],['F','Thrust'],['G','Swing'],['H','Aim'],['I','Lower'],['J','Single shot'],['K','Burst'],['L','Continuous effect']])names[code+suffix]=verb+' ('+label+')';options($('action'),acts.map(s=>[s,model.startsWith('@')?'FRM animation':s+(names[s]?' · '+names[s]:'')]),acts.includes(prev)?prev:acts.includes('AB')?'AB':acts[0]);onAction(Number($('direction').value||0),Number($('frame').value||0))}
function onAction(d=0,f=0){$('playPair').hidden=!state.fitted||!PAIR[$('action').value];const mod=$('base').value,act=$('action').value;options($('direction'),Array.from({length:6},(_,i)=>i).filter(i=>state.index.has(key(mod,act,i))).map(i=>[i,'Direction '+i]),d);onDirection(f)}
function onDirection(f=0){const a=state.index.get(key($('base').value,$('action').value,Number($('direction').value)));const d=Number($('direction').value);options($('frame'),(a?.frm.dirs[d]||[]).map((_,i)=>[i,'Frame '+String(i).padStart(2,'0')]),f);refresh()}
function pasteMode(){return !state.fitted&&$('operation').value==='paste'}
function recipe(){return {operation:recolorMode()?'recolor':pasteMode()?'paste':'swap',...(recolorMode()?recolorSetup():{}),protectPaste:pasteMode()&&$('protectPaste').checked,fittedWalk:state.fitted,fittedSet:state.fitted?19:undefined,includeOriginals:state.fitted&&$('includeOriginals').checked,maskMode:wholeMode()?'none':!state.fitted&&['learned','metal','hf','hf-draft','nm'].includes($('maskMode').value)?$('maskMode').value:'classic',prefix:$('prefix').value,model:$('base').value,donors:Object.fromEntries(M.parts.map(p=>[p.id,recolorMode()?'':$('from-'+p.id).value])),maskReferences:readMaskReferences(),name:$('name').value.trim().toUpperCase()}}
function signature(f,c,part){return [c.model,c.action,c.direction,c.frame,f.width,f.height,C.crc(f.pixels),palId,part].join(':')+(c.fitted?':fitted-ab':c.hfBank?(c.nativeMode==='nm'?':nm-native':':hf-native'):c.metalReference?':metal-reference'+(c.backpackReference&&part==='torso'?':backpack':c.maskGuide&&c.maskGuide!==c.model?':'+c.maskGuide:''):'')}
let uncached=new WeakMap();
function basic(f,c){
 let x=uncached.get(f);if(!x||x.palette!==palId){x={palette:palId,byPose:new Map()};uncached.set(f,x)}
 const k=c.action+':'+c.direction+':'+c.frame;
 if(!x.byPose.has(k))x.byPose.set(k,M.makeMask(f,pal,c));
 return x.byPose.get(k);
}
function context(model,act,d,i){
 const referenceFrames=action=>state.index.get(key(model,action,d))?.frm.dirs[d]??[];
 return {model,prefix:model.slice(0,2),action:act,direction:d,frame:i,armCut:'forearm',frameCount:referenceFrames(act).length,referenceFrames};
}
const usesHF=mode=>mode==='hf'||mode==='hf-draft';
const usesNative=mode=>usesHF(mode)||mode==='nm';
function hfContext(mode){return {hfBank:usesNative(mode),hfDraft:mode==='hf-draft',nativeMode:mode};}
async function ensureHF(){
 if(customHF)return;
 if(!builtinHF)builtinHF=(async()=>{
  $('hfImportStatus').textContent='Loading the built-in Hero Female masks…';
  const response=await fetch('hero-female-masks.zip');
  if(!response.ok)throw Error('The bundled Hero Female mask bank is missing.');
  const counts=await HF.load(new Uint8Array(await response.arrayBuffer()),C);
  if(counts.clips!==578||counts.reviewed!==29916)throw Error('The bundled Hero Female bank is incomplete.');
  $('hfImportStatus').textContent='Built-in Hero Female masks: 578 animations, 29,916 reviewed poses.';
 })().catch(e=>{builtinHF=null;$('hfImportStatus').textContent=e.message;throw e;});
 return builtinHF;
}

async function ensureNM(){
 if(!builtinNM)builtinNM=(async()=>{
  $('hfImportStatus').textContent='Loading the built-in NMGRCH (Midget) masks…';
  const response=await fetch('nmgrch-masks.zip?v=54');
  if(!response.ok)throw Error('The bundled NMGRCH mask bank is missing.');
  const counts=await NM.load(new Uint8Array(await response.arrayBuffer()),C);
  if(counts.clips!==39||counts.poses!==1746||counts.reviewed!==1746)throw Error('The bundled NMGRCH bank is incomplete.');
  $('hfImportStatus').textContent='Built-in NMGRCH: 39 animations, 1,746 manually fitted and visually reviewed poses. Check seams before export.';
 })().catch(e=>{builtinNM=null;$('hfImportStatus').textContent=e.message;throw e;});
 return builtinNM;
}
async function prepareHF(conf,a,d){
 if(!usesNative(conf.maskMode)||palId!==MT.expectedPalette)return;
 const nm=conf.maskMode==='nm',bank=nm?NM:HF;
 await (nm?ensureNM():ensureHF());
 for(const m of sorted([a.model,...Object.values(conf.donors)].filter(Boolean))){
  const s=state.index.get(key(m,a.action,d));if(s)await bank.prepare(m,a.action,d,s.frm.dirs[d],s.frm.fps,C.crc,!nm&&conf.maskMode==='hf-draft');
 }
}
const hfRuns=new Map();
function getHFRun(q){
 const k=[palId,q.conf.maskMode,q.a.action,q.d,q.a.model,...sorted(Object.values(q.conf.donors))].join('|');
 let r=hfRuns.get(k);if(r)return r;
 r={status:'loading'};r.promise=prepareHF(q.conf,q.a,q.d).then(()=>{r.status='done';},e=>{r.status='failed';r.error=e;});hfRuns.set(k,r);return r;
}
function clearPart(mask,id){const c=M.getPart(id).code;for(let i=0;i<mask.labels.length;i++)if(mask.labels[i]===c){mask.labels[i]=0;mask.confidence[i]=0}}
const metalPoseCache=new WeakMap();
function pickReference(x){return ['HMMETL','HMLTHR','HMJMPS','HMMAXX','NMGRCH'].includes(x)?x:''}
const PACK_REF='backpack';
function pickMaskReference(x){return x===PACK_REF?x:pickReference(x)}
function referenceName(x){return x===PACK_REF?'Backpack':x==='NMGRCH'?'Midget':x==='HMMAXX'?'Maxx':x==='HMJMPS'?'Vault jumpsuit':x==='HMLTHR'?'Leather':'Metal'}
const midgetReferenceCache=new WeakMap();
function referenceLookup(f,c){
 if(c.model!=='NMGRCH')return MT.lookup(f,c,palId);
 const m=NM.get(f,c,palId,false);
 if(m.mode!=='hf-reviewed')return null;
 if(!midgetReferenceCache.has(m))midgetReferenceCache.set(m,{...m,mode:'midget-fitted'});
 return midgetReferenceCache.get(m);
}
function chooseMetalMask(f,c){
 const checked=referenceLookup(f,c),native=pickReference(c.model),selected=pickReference(c.maskGuide);
 const hide=(model,why)=>{
  const n=f.pixels.length;
  return {width:f.width,height:f.height,labels:new Uint8Array(n),confidence:new Uint8Array(n),protected:Uint8Array.from(f.pixels,x=>x?1:0),mode:model==='NMGRCH'?'midget-unverified':model==='HMMAXX'?'maxx-unverified':model==='HMJMPS'?'vault-unverified':model==='HMLTHR'?'leather-unverified':'metal-unverified',warnings:[why+' Original pixels kept.']};
 };
 if(native&&!checked&&(!selected||native==='NMGRCH'&&selected===native))return hide(native,'This '+referenceName(native)+' pose could not be verified against its hand-fitted mask.');
 if(checked&&(!selected||native===selected))return checked;
 const guideModel=selected||'HMMETL', fallback=()=>selected?hide(guideModel,'No usable '+referenceName(guideModel)+' reference for this pose.'):draft;
 const draft=checked||L.lookup(f,c,palId,C.crc)||basic(f,c);
 if(selected==='NMGRCH'&&palId!==MT.expectedPalette)return fallback();
 if(!selected&&(palId!==MT.expectedPalette||c.prefix!=='HM'||draft.mode==='manual'))return fallback();
 const source=state.index.get(key(guideModel,c.action,c.direction))?.frm.dirs[c.direction];
 const gi=source&&(selected||source.length===c.frameCount)?MT.phaseIndex(c.frame,c.frameCount,source.length):-1;
 const mf=source?.[gi];
 const mm=mf&&referenceLookup(mf,{...c,model:guideModel,frame:gi});
 const guide=mm?{frame:mf,mask:mm}:(guideModel==='NMGRCH'?NM.template(c.action,c.direction,c.frame,c.frameCount):MT.template(c.action,c.direction,c.frame,c.frameCount,guideModel,!!selected));
 if(!guide)return fallback();
 let cache=metalPoseCache.get(f);if(!cache){cache=new Map();metalPoseCache.set(f,cache)}
 const k=key(c.model,c.action,c.direction)+'|'+c.frame+'|'+selected,old=cache.get(k);
 if(old?.guide===guide.frame&&old.draft===draft)return old.mask;
 const projected=MP.project(f,draft,guide.frame,guide.mask,pal,{...c,guideModel,explicitReference:!!selected});
 const mask=projected?{...projected,referenceFrame:guide.frame,...(mm?{metalGuideSource:mf}:{})}:fallback();
 cache.set(k,{guide:guide.frame,draft,mask});return mask;
}
function backpackFor(f,c){
 if(c.model!=='HMCMBT')return null;
 const native=BP.lookup(f,c);
 return BP.edit(native,state.edits.get(signature(f,backpackContext(c),'backpack')),f);
}
function backpackContext(c){return {...c,fitted:false,metalReference:false,maskGuide:'',backpackReference:false};}
function maskBlock(f,c,m,i,part){
 if(m.backpackBlocked)return 'Combat Armor backpack mask could not be verified; kept the source frame.';
 if(c.model==='HMCMBT'&&BP.has(m.backpack,i)&&!(c.backpackReference&&part==='torso'))return 'Backpack pixel protected from this swap. Edit it in Backpack mask.';
 if(c.backpackReference&&part!=='torso'&&(m.backpackRegion?.[i]||m.labels[i]===M.getPart('torso').code))return 'This pixel is in the selected Backpack footprint.';
 const v=f.pixels[i];
 if(!v)return 'Transparent source pixel. Standard masks can only label existing art.';
 if(v===55)return 'Protected palette pixel.';
 if((c.metalReference||c.hfBank)&&(m.protected?.[i]||m.labels[i]>=7))return 'Protected effect, equipment, shadow, or unverified source pixel.';
 return '';
}
// The backpack bank describes one region, not a whole-body segmentation.
function applyBackpackReference(f,c,bm,native){
 const torso=M.getPart('torso').code;
 const source=state.index.get(key(BP.model,c.action,c.direction))?.frm.dirs[c.direction];
 const guide=source?.length===c.frameCount?source[c.frame]:null;
 const bits=c.model===BP.model?native:guide&&backpackFor(guide,{...c,model:BP.model});
 let fit=null,guideMask=null;
 if(bits&&guide&&c.model!==BP.model&&bits.some(Boolean)){
  guideMask=basic(guide,{...c,model:BP.model});
  fit=MP.fitGeometry(f,bm,guide,guideMask,c);
 }
 if(c.model===BP.model&&bits)bm.packSource=f;
 else if(fit){bm.packSource=guide;bm.packFit=fit;}
 const region=bm.backpackRegion=new Uint8Array(f.pixels.length);
 const protectedMask=bm.protected=bm.protected?.slice()??new Uint8Array(f.pixels.length);
 for(let i=0;i<bm.labels.length;i++){
  const wasTorso=bm.labels[i]===torso;
  if(wasTorso){bm.labels[i]=0;bm.confidence[i]=0;}
  let inside=c.model===BP.model&&BP.has(bits,i);
  if(fit&&!protectedMask[i]&&bm.labels[i]<7){
   const sy=Math.floor(i/f.width)-fit.dy,sx=i%f.width-fit.dx-(fit.rows[sy]??0);
   inside=sy>=0&&sy<guide.height&&sx>=0&&sx<guide.width&&BP.has(bits,sy*guide.width+sx);
  }
  if(inside&&f.pixels[i]&&f.pixels[i]!==55){
   region[i]=1;bm.labels[i]=torso;bm.confidence[i]=c.model===BP.model?255:185;protectedMask[i]=0;
  }
 }
 bm.mode=c.model===BP.model&&bits?'backpack-native':fit?'backpack-projected':bits&&!bits.some(Boolean)?'backpack-empty':'backpack-unavailable';
 if(bm.mode==='backpack-unavailable')bm.warnings=[...(bm.warnings??[]),'No verified matching Backpack footprint. Torso pixels kept.'];
}
function maskFor(f,c,ref){
 const x=c.hfBank?(c.nativeMode==='nm'?NM.get(f,c,palId,false):HF.get(f,c,palId,c.hfDraft)):c.metalReference?chooseMetalMask(f,c):((c.learned&&L.lookup(f,c,palId,C.crc))||basic(f,c)),bm={...x,labels:x.labels.slice(),confidence:x.confidence.slice()};
 if(c.model==='HMCMBT'){
  const b=backpackFor(f,c);bm.backpack=b;bm.backpackBlocked=!b;
  if(b){for(let i=0;i<bm.labels.length;i++)if(BP.has(b,i)){bm.labels[i]=BP.code;bm.confidence[i]=255;}}
  else if(!pickReference(c.maskGuide)){bm.labels.fill(0);bm.confidence.fill(0);bm.warnings=[...(bm.warnings??[]),'Combat Armor backpack mask not verified; original pixels kept.'];}
  else{bm.backpackBlocked=false;bm.warnings=[...(bm.warnings??[]),'No verified Combat Backpack protection for these imported pixels.'];}
 }
 if(c.backpackReference)applyBackpackReference(f,c,bm,bm.backpack);
 if(ref){clearPart(bm,'arms');const r=M.getPart('arms').code;for(const i of ref[4]){bm.labels[i]=r;bm.confidence[i]=255}}
 for(const p of M.parts){const e=state.edits.get(signature(f,c,p.id));if(e)for(const [i,t] of e){if(maskBlock(f,c,bm,i,p.id))continue;if(t>0){bm.labels[i]=p.code;bm.confidence[i]=255}else if(bm.labels[i]===p.code){bm.labels[i]=0;bm.confidence[i]=0}}}
 return bm;
}
function selectRef(conf,a,f,d,i,donor){
 if(conf.maskMode==='metal'&&(a.model==='HMJMPS'||pickMaskReference(conf.maskReferences?.base)||pickReference(conf.maskReferences?.donors?.arms)))return null;
 if(conf.model!=='HMJMPS'||a.action!=='AB'||conf.donors.arms!=='HMWARR'||!donor)return null;
 const x=WALK_REFERENCE[d+':'+i];
 return x&&x[0]===C.crc(f.pixels)&&x[1]===C.crc(donor.pixels)&&x[2]===donor.width&&x[3]===donor.height?x:null;
}
const walkModels={base:'HMCMBT',head:'HMJMPS',arms:'HMWARR'};
function fittedRef(frame,d,i,action='AB'){
 if(action!=='AB'){
  const asset=state.index.get(key(walkModels.base,action,d));
  return (FittedLibrary.counts[action]?FittedLibrary:FittedRecovery).find(C,palId,asset?.name,frame,action,d,i);
 }
 const source=m=>state.index.get(key(walkModels[m],action,d))?.frm.dirs[d][i];
 return FittedWalk.find(C,palId,frame,source('head'),source('arms'),d,i);
}
function checkedFittedAssets(actions=FIT_ACTIONS){
 const files=new Map();
 for(const action of actions)for(let d=0;d<6;d++){
  const asset=state.index.get(key(walkModels.base,action,d)),seq=asset?.frm.dirs[d];
  if(!asset||!seq?.length||asset.frm.aliases.some(q=>q.length)||seq.length!==FIT_COUNTS[action])
   throw Error('This fitted preset needs the original Combat armor '+action+' in all directions.');
  for(let i=0;i<seq.length;i++)if(!fittedRef(seq[i],d,i,action))
   throw Error('The loaded art or palette doesn’t match the fitted '+action+'. Save any edits, then Clear imports and reopen the fitted preset.');
  files.set(asset.name,asset);
 }
 return [...files.values()];
}
function syncMode(){
 const fit=state.fitted,color=recolorMode(),trueColor=color&&recolorBits===32,generic=$('prefix').value==='ART',whole=wholeMode();
 syncReferenceControls();syncPrefixNote();
 $('maskModeControl').hidden=fit||generic;$('maskMode').disabled=state.busy||fit||generic;for(const o of $('maskMode').options)if(o.value==='none')o.disabled=!color;
 $('standard').hidden=!fit;$('fitHelp').hidden=!fit;$('originalsWrap').hidden=!fit;$('fitBrush').hidden=!fit;$('nextPartial').hidden=!fit;$('reviewBoard').hidden=!fit;if(!fit)$('reviewBoard').open=false;$('partialStatus').hidden=true;
 $('cfg').textContent=fit?'2. Fitted Combat Armor':color?'2. Set up recoloring':'2. Build the mix';
 $('operationWrap').hidden=fit;$('operation').disabled=state.busy||fit||generic;
 $('pasteOptions').hidden=!pasteMode();$('protectPaste').disabled=state.busy||usesNative($('maskMode').value);if(pasteMode()&&usesNative($('maskMode').value)) $('protectPaste').checked=true;$('operationHelp').textContent=color?(whole?'Recolors every visible pixel that matches a color rule. No masks or donor needed.':'Replaces indexed colors within the selected body-part masks. No donor outfit.'):pasteMode()?'Copies the donor mask directly onto the base. Can fill transparent areas and grow the frame.':'Replaces pixels only where the base and donor masks match.';
 $('donorFields').hidden=color;$('donorHeading').hidden=color;$('recolorOptions').hidden=!color;$('poseHelp').hidden=color;
 $('donorHeading').textContent=pasteMode()?'Donor parts to paste':'Donor parts to swap';
 for(const id of ['base','prefix','action'])$(id).disabled=state.busy||(fit&&id!=='action');
 for(const p of M.parts)if($('from-'+p.id))$('from-'+p.id).disabled=state.busy||fit||color;
  for(const o of $('part').options){o.disabled=fit&&!['head','arms'].includes(o.value);const hfFeature=['hfbackpack','hfhelmet'].includes(o.value);o.hidden=hfFeature?!usesHF($('maskMode').value):M.getPart(o.value).readOnly===true&&(color||!usesNative($('maskMode').value)&&$('maskMode').value!=='metal');}
 if($('part').selectedOptions[0]?.hidden)$('part').value='head';
 if(fit&&!['head','arms'].includes($('part').value))$('part').value='head';
 $('export').textContent=fit?($('includeOriginals').checked?'Export complete outfit ZIP':'Export fitted clips ZIP'):color?(trueColor?'Export FRM v5 ZIP':'Export recolored ZIP'):'Export animation ZIP';
 $('clear').disabled=state.busy||!state.assets.length;
 $('export').disabled=state.busy||!state.assets.length||!whole&&$('maskMode').value==='hf-draft';$('nameWrap').hidden=generic;$('exportHint').hidden=generic;$('genericExportHint').hidden=!generic;$('out').textContent=generic?'4. Export the art':'4. Export the outfit';$('baseLabel').textContent=generic?'FRM file':'Base outfit';
 document.querySelector('[data-view="donor"]').hidden=fit||color;
 document.querySelector('[data-view="mix"]').textContent=color?'Recolored':'Mixed';
 if(color&&state.view==='donor')setView('mix');
 if(color)recolorSummary();
 $('uncertain').hidden=fit;$('playPair').hidden=!fit||!PAIR[$('action').value];
 $('pixel').textContent=fit?'Green adds to this part. Red restores the original pixel. Pick a color if the missing pixel is far from the fit.':'Amber = selected mask. Green and red = your marks. Review pixels shows uncertain areas in violet and pixels kept from the source in blue.';
}
function openFitted(){
 checkedFittedAssets();
 state.fitted=true;stopPlay();$('prefix').value='HM';loadModels(walkModels.base);
 for(const p of M.parts)$('from-'+p.id).value=walkModels[p.id]||'';
 $('part').value='head';$('subject').value='base';$('action').value='AB';
 state.uncertain=false;state.grid=false;state.outline=false;for(const id of ['uncertain','grid','outline'])$(id).setAttribute('aria-pressed','false');
 onAction(2,2);syncMode();setView('mix');
}
function computeFitted(a,d,i){
 const f=a.frm.dirs[d][i],c={...context(a.model,a.action,d,i),fitted:true};
 let ref=FittedGuard.apply(C,palId,a.name,f,d,i,fittedRef(f,d,i,a.action));if(!ref)throw Error('The original fitted sources are required.');
 const backpack=backpackFor(f,c),prior=ref.protectedPixels;
 const protectedPixels={has:i=>!backpack||BP.has(backpack,i)||prior?.has(i)};
 const head=ref.head.filter(([i])=>!protectedPixels.has(i)),arms=ref.arms.filter(([i])=>!protectedPixels.has(i));
 ref={...ref,head,arms,protectedPixels,protectedCount:(ref.protectedCount??0)+ref.head.length+ref.arms.length-head.length-arms.length};
 const labels=new Uint8Array(f.pixels.length),confidence=new Uint8Array(f.pixels.length),marks={};
 for(const part of ['head','arms'])marks[part]=state.edits.get(signature(f,c,part));
 const {pixels,active,owner}=E.apply(f,ref,marks);
 for(const [k,part] of owner){labels[k]=M.getPart(part).code;confidence[k]=255}
 const warnings=[];
 if(!backpack)warnings.push('Combat Armor backpack mask not verified; original pixels kept.');
 if(ref.protectedCount)warnings.push('Kept '+ref.protectedCount+' pixels in areas you marked as protected or outside the swap.');
 if(a.action!=='AB'){
  if(a.action.startsWith('M'))warnings.push('Where the launcher overlaps the head or arms, only identifiable pixels are fitted.');
  if(a.action==='KL')warnings.push('Only the final unlit pose is fitted; all effect frames use the original art.');
  if(['BO','BP','RO','RP'].includes(a.action))warnings.push('The original fall effect and shadows stay unchanged.');
  warnings.push('Draft pose fitting. Review the head/collar edge and overlapping arms before using in-game.');
  if(!ref.head.length)warnings.push('Head is occluded or could not be isolated confidently. Original pixels retained there.');
  if(!ref.arms.length)warnings.push('Forearms are occluded or could not be isolated confidently. Original pixels retained there.');
 }
 return {f,c,bm:{labels,confidence,backpack,backpackBlocked:!backpack},matches:{},mixed:{pixels,coverage:{}},warnings,fitted:true,ref,active,owner};

}
function compute(conf,a,d,i){
 if(conf.fittedWalk)return computeFitted(a,d,i);
 if(conf.operation==='recolor')return recolorPose(conf,a,d,i);
 const paste=conf.operation==='paste';
 const f=a.frm.dirs[d][i],c={...context(a.model,a.action,d,i),...hfContext(conf.maskMode),learned:conf.maskMode==='learned',metalReference:conf.maskMode==='metal',maskGuide:paste?'':pickReference(conf.maskReferences?.base),backpackReference:!paste&&conf.maskMode==='metal'&&conf.maskReferences?.base===PACK_REF},donors={},matches={},warnings=[],byModel=new Map(),seq=a.frm.dirs[d];
 const walk=state.index.get(key('HMWARR',a.action,d));
 const ref=!paste&&selectRef(conf,a,f,d,i,walk?.frm.dirs[d][i]);
 const bm=maskFor(f,c,ref),baseContext={...c,baseMask:bm};
 if(c.hfBank&&bm.mode==='hf-unavailable')return {f,c,bm,matches,mixed:{pixels:f.pixels.slice(),coverage:{}},warnings:bm.warnings??[],paste};
 if(paste&&c.metalReference&&conf.donors.torso&&conf.maskReferences?.donors?.torso===PACK_REF){
  const alignGuide={...bm,labels:bm.labels.slice(),confidence:bm.confidence.slice()};
  applyBackpackReference(f,c,alignGuide,bm.backpack);
  bm.packSource=alignGuide.packSource;bm.packFit=alignGuide.packFit;
 }

 for(const p of M.parts){
  const model=conf.donors[p.id];if(!model)continue;
  const refKey=pickMaskReference(conf.maskReferences?.donors?.[p.id]);
  const crossFamily=model.slice(0,2)!==conf.prefix;
  const reuse=c.metalReference&&!!(pickReference(refKey)||c.maskGuide)&&refKey!==PACK_REF&&!c.backpackReference;
  if(model===a.model||crossFamily&&!reuse){warnings.push(p.label+(crossFamily?': choose a fitted mask reference to use this donor family.':': same outfit. Kept base.'));continue}
  const b=state.index.get(key(model,a.action,d));
  if(!b){warnings.push(p.label+': donor missing this action or direction.');continue}
  if(b.frm.dirs[d].length!==seq.length&&!reuse&&!M.phaseMatch(a.action)){warnings.push(p.label+': '+b.frm.dirs[d].length+' donor frames versus '+seq.length+' base frames. Kept base.');continue}
  if(a.frm.fps&&b.frm.fps&&a.frm.fps!==b.frm.fps)warnings.push(p.label+': donor FPS differs; base timing preserved.');
  const packMatch=c.metalReference&&p.id==='torso'&&(c.backpackReference||refKey===PACK_REF);
  const donorKey=model+'|'+refKey+(packMatch?'|pack-fit':reuse?'|fitted-reuse':'');
  if(!byModel.has(donorKey)){
   const bc={...context(model,a.action,d,i),hfBank:c.hfBank,hfDraft:c.hfDraft,nativeMode:c.nativeMode,learned:c.learned,metalReference:c.metalReference,packMatch,maskGuide:pickReference(refKey)||(reuse&&crossFamily?c.maskGuide:''),allowCrossFamily:reuse,backpackReference:c.metalReference&&p.id==='torso'&&refKey===PACK_REF,pickMask:(f,c)=>maskFor(f,c,null)};
   const other=b.frm.dirs[d],same=other.length===seq.length?other[i]:null;
   let found=null;
   if(reuse){
    const j=MT.phaseIndex(i,seq.length,other.length),frame=other[j],context={...bc,frame:j};
    const mask=bc.pickMask(frame,context);
    const fit=MP.fitReferencePair(f,frame,bm,mask,M.align(f,frame,bm,mask,pal));
    found={frame,index:j,context,mask,fit,score:fit.score,reusedReference:true};
   }
   if(!found&&c.metalReference&&!packMatch&&same&&(pickReference(c.model)||pickReference(model))){
    const dm=bc.pickMask(same,bc);
    const fitToBase=bm.metalGuideSource===same&&dm.mode.endsWith('-fitted')?bm.metalFit:null;
    const fitToDonor=dm.metalGuideSource===f&&bm.mode.endsWith('-fitted')?dm.metalFit:null;
    const exact=fitToBase||fitToDonor;
    if(exact?.coverage>=.75){
     const polarity=fitToBase?1:-1;
     const fit={dx:polarity*exact.dx,dy:polarity*exact.dy,overlap:exact.coverage,score:exact.coverage,geometry:'exact index / body-only projection'};
     found={frame:same,index:i,context:bc,mask:dm,fit,score:fit.score};
    }
   }
   byModel.set(donorKey,found||M.chooseFrame(f,other,i,seq.length,pal,baseContext,bc));
  }
  const picked=byModel.get(donorKey);
  if(picked){matches[p.id]=picked;if(c.hfBank)warnings.push(...(picked.mask.warnings??[]));if(picked.reusedReference)warnings.push(...(picked.mask.warnings??[]));if(picked.reusedReference||picked.fit.overlap>=.65)donors[p.id]=picked;else warnings.push(p.label+': the outlines do not line up closely enough. Kept the base.');}
  else warnings.push(p.label+': no usable pose match.');
 }
 const mixed=paste?MixerPaste.compose(f,M.parts,donors,bm,{protect:conf.protectPaste||c.hfBank}):M.mixFrame(f,donors,pal,baseContext);
 if(ref){
  const ar=M.getPart('arms').code,dm=matches.arms,trim=dm&&state.edits.has(signature(dm.frame,dm.context,'arms'));
  if(!trim){
   let count=0;for(let j=0;j<ref[4].length;j++){const k=ref[4][j];if(bm.labels[k]===ar){mixed.pixels[k]=ref[5][j];count++}}
   warnings.push('Reused the fitted Vault / tribal walk where the source frame fingerprints matched ('+count+' arm-mask pixels).');
  }
 }
 return {f,c,bm,matches,mixed,warnings:[...new Set([...warnings,...mixed.warnings])],ref,paste};
}
function active(){const d=Number($('direction').value),i=Number($('frame').value),conf=recipe(),a=state.index.get(key(conf.model,$('action').value,d));return a&&a.frm.dirs[d][i]?{a,d,i,conf}:null}
function neededDraft(conf,action){
 if(!['learned','metal'].includes(conf.maskMode)||action==='AB'||palId!==L.expectedPalette)return [];
 return sorted([conf.model,...Object.values(conf.donors)].filter(m=>L.keys(m,action)));
}
const pendingMaskLoads=new Map(),failedMaskLoads=new Map();
function prepareDraft(m,a,retry=false){
 const key=L.keys(m,a);if(!key)return Promise.resolve(false);
 if(retry)failedMaskLoads.delete(key);
 if(failedMaskLoads.has(key))return Promise.reject(failedMaskLoads.get(key));
 if(!pendingMaskLoads.has(key)){
  const p=L.prepare(m,a).catch(e=>{failedMaskLoads.set(key,e);throw e}).finally(()=>pendingMaskLoads.delete(key));
  pendingMaskLoads.set(key,p);
 }
 return pendingMaskLoads.get(key);
}
const metalInputs=(conf,a,d)=>{
 const models=sorted([conf.model,...Object.values(conf.donors)].filter(x=>x));
 const metadata=sorted(['HMMETL',...models.map(pickReference),pickReference(conf.maskReferences?.base),...M.parts.filter(p=>conf.donors[p.id]).map(p=>pickReference(conf.maskReferences?.donors?.[p.id]))].filter(Boolean));
 return {models,metadata,exact:metadata.map(m=>[m,state.index.get(key(m,a,d))?.frm.dirs[d]]).filter(([,seq])=>seq?.length)};
};
const metalRuns=new Map(),metalFailures=new Map();
function prepareMetal(conf,a,d,retry=false){
 const native=palId===MT.expectedPalette;
 const {metadata,exact:inputs}=metalInputs(conf,a,d),exact=native?inputs:[],drafts=neededDraft(conf,a),k=palId+'|'+a+'|'+d+'|'+sorted([...metadata,...drafts,...exact.map(([m])=>m)]).join(',');
 if(retry)metalFailures.delete(k);
 if(metalFailures.has(k))return Promise.reject(metalFailures.get(k));
 const known=metalRuns.get(k);
 if(known&&known.exact.length===exact.length&&known.exact.every(([m,q],i)=>m===exact[i][0]&&q===exact[i][1]))return known.promise;
 const p=Promise.all([...metadata.map(m=>m==='NMGRCH'?ensureNM():MT.prepare(m,a)),...exact.map(([m,seq])=>m==='NMGRCH'?ensureNM().then(()=>NM.prepare(m,a,d,seq,state.index.get(key(m,a,d)).frm.fps,C.crc,false)):MT.prepareDirection(m,a,d,seq,C.crc)),...drafts.map(m=>prepareDraft(m,a,retry).catch(()=>false))])
  .catch(e=>{metalRuns.delete(k);metalFailures.set(k,e);throw e});
 metalRuns.set(k,{exact,promise:p});return p;
}
const prettyMode=m=>m==='midget-fitted'?'hand-fitted Midget':m==='midget-projected'?'Midget projection (estimate)':m==='midget-unverified'?'unverified Midget (unchanged)':m==='whole-frame'?'whole frame (no mask)':m==='maxx-fitted'?'hand-fitted Maxx':m==='maxx-projected'?'Maxx projection (estimate)':m==='maxx-unverified'?'unverified Maxx (unchanged)':m==='backpack-native'?'Combat Backpack (torso only)':m==='backpack-projected'?'Backpack footprint (estimated, torso only)':m==='backpack-empty'?'no visible backpack in reference pose':m==='backpack-unavailable'?'Backpack mask unavailable (torso unchanged)':m==='vault-fitted'?'hand-fitted Vault jumpsuit':m==='vault-projected'?'Vault jumpsuit projection (estimate)':m==='vault-unverified'?'unverified Vault jumpsuit (unchanged)':m==='metal-fitted'?'hand-fitted Metal':m==='metal-projected'?'Metal projection (estimate)':m==='leather-projected'?'Leather projection (estimate)':m==='leather-fitted'?'hand-fitted Leather':m==='leather-unverified'?'unverified Leather (unchanged)':m==='learned'?'learned draft':m==='metal-unverified'?'unverified Metal (unchanged)':m==='manual'?'existing manual mask':'classic estimate';
function describeMetal(q,z){
 const status=$('maskModeStatus');
 if(!q||!z){status.textContent='Choose an imported critter outfit.';return;}
 const infos=M.parts.filter(p=>q.conf.donors[p.id]).map(p=>{
  const x=z.matches?.[p.id],sel=pickMaskReference(q.conf.maskReferences?.donors?.[p.id]);
  return p.label+': '+(x?prettyMode(x.mask.mode):sel?referenceName(sel)+' reference unavailable for this pose':'no matching pose');
 });
 status.textContent='Base: '+prettyMode(z.bm.mode)+(infos.length?' · '+infos.join(' · '):'')+'. Projected masks are estimates; check the seams.';
}
const watchedBackpack=new WeakSet();
function backpackRequests(a,d,conf){
 if(conf.maskMode==='none')return null;
 const usesPack=conf.maskMode==='metal'&&(conf.maskReferences?.base===PACK_REF||conf.donors.torso&&conf.maskReferences?.donors?.torso===PACK_REF);
 const seq=a.model===BP.model?a.frm.dirs[d]:usesPack||Object.values(conf.donors).includes(BP.model)?state.index.get(key(BP.model,a.action,d))?.frm.dirs[d]:null;
 return BP.prepare(a.action,d,seq,C.crc);
}
function refresh(){
 if(!state.assets.length)return;
 try{
  const q=active(),rec=q&&backpackRequests(q.a,q.d,q.conf);
  if(rec?.status==='loading'&&!watchedBackpack.has(rec)){
   watchedBackpack.add(rec);rec.promise.then(()=>refresh());
  }
  state.selection=q?compute(q.conf,q.a,q.d,q.i):null;draw();
  const status=$('maskModeStatus');
  if(q?.conf.maskMode==='none'){status.textContent='No masks: whole frame.';return;}
  if(q&&usesNative(q.conf.maskMode)){
   const run=getHFRun(q);
   if(run.status==='loading'){status.textContent='Checking native source fingerprints…';if(!run.draw){run.draw=true;run.promise.then(refresh);}return;}
   const z=state.selection,s=z?.bm.mode, donorModes=Object.values(z?.matches??{}).map(v=>v.mask.mode);
   const detail=q.conf.maskMode==='nm'&&s==='hf-reviewed'?'NMGRCH: exact source, manually fitted. Check seams before export.':s==='hf-reviewed'?'Base: exact native source, fully reviewed.':s==='hf-scoped'?'Base: exact source, only some parts visually checked.':s==='hf-draft'?'Base: exact source, automatic draft.':z?.bm.warnings?.[0]??'Base original kept.';
   status.textContent=(run.error?.message??detail)+(donorModes.length?' Donor: '+[...new Set(donorModes.map(v=>v.slice(3)))].join(', ')+'.':'')+(q.conf.maskMode==='hf-draft'?' Draft mode previews only; FRM export disabled.':'');return;
  }
  if(q?.conf.maskMode==='metal'){
   const k=q.a.action+'|'+q.d+'|'+q.conf.model+'|'+Object.values(q.conf.donors).join(',')+'|'+JSON.stringify(q.conf.maskReferences);
   if(state.metalLoad!==k){
    state.metalLoad=k;
    status.textContent='Loading reference masks for this pose…';
    prepareMetal(q.conf,q.a.action,q.d).then(()=>{
     if(state.metalLoad!==k||$('maskMode').value!=='metal'||state.fitted)return;
     const now=active();state.selection=now?compute(now.conf,now.a,now.d,now.i):null;draw();describeMetal(now,state.selection);
    }).catch(e=>{if(state.metalLoad===k)status.textContent=e.message+' Unverified fitted poses remain unchanged.';});
   }else describeMetal(q,state.selection);
   return;
  }
  if(!q||q.conf.maskMode!=='learned'){status.textContent='Classic masks are unchanged.';return}
  if(q.a.action==='AB'){status.textContent='Walking keeps the classic masks.';return}
  if(palId!==L.expectedPalette){status.textContent='Custom palette: using classic masks.';return}
  const need=neededDraft(q.conf,q.a.action);
  const unloaded=need.filter(m=>['unloaded','loading'].includes(L.status(m,q.a.action)));
  if(unloaded.some(m=>failedMaskLoads.has(L.keys(m,q.a.action)))){status.textContent='Couldn’t load the draft masks. Showing classic; switch modes to retry.';return}
  if(unloaded.length){
   status.textContent='Loading draft masks for this action…';
   const mark=q.a.action+'|'+unloaded.join(',');
   if(state.learnedLoad!==mark){
    state.learnedLoad=mark;
    Promise.allSettled(unloaded.map(m=>prepareDraft(m,q.a.action))).then(()=>{if(state.learnedLoad===mark){state.learnedLoad=null;refresh()}});
   }
   return;
  }
  const fitted=state.selection?.bm.mode==='learned',fallback=state.selection&&Object.values(state.selection.matches).some(x=>x.mask.mode!=='learned');
  status.textContent=fitted?(fallback?'Learned draft on the base; at least one donor uses classic.':'Learned draft. Arms selects forearms and hands; review all seams.'):'No matching draft for this source frame. Using classic masks.';
 }catch(e){$('poseStatus').textContent=e.message}
}
function paintable(){
 const z=state.selection;if(!z)return null;
 if(state.view==='backpack'&&z.c.model===BP.model)return {f:z.f,c:backpackContext(z.c),part:'backpack',name:'Backpack',m:z.bm};
 const part=$('part').value;let sub=$('subject').value,sel=z.matches[part];
 if(sub==='donor'&&!sel)sub='base';
 return sub==='donor'?{f:sel.frame,c:sel.context,m:sel.mask,part,name:'Donor'}:{f:z.f,c:z.c,m:z.bm,part,name:'Base'};
}
let scale=8,cursor=null,stroke=null,canvasOrigin=[0,0];
const preview={lock:false,lockedClip:null,fit:true,manual:4,actual:4,travel:true,cycle:0,run:null};
const zoomLevels=[.5,.75,1,1.5,2,3,4,5,6,8,10,12,14];
const previewBounds=new WeakMap();
function previewZoom(delta){
 const old=preview.actual;
 const levels=delta>0?zoomLevels:[...zoomLevels].reverse();
 const next=levels.find(x=>delta>0?x>old+1e-5:x<old-1e-5);
 if(next===undefined)return;
 preview.fit=false;preview.manual=next;draw();
}
$('zoomOut').onclick=()=>previewZoom(-1);
$('zoomIn').onclick=()=>previewZoom(1);
$('fitPreview').onclick=()=>{
 if(preview.fit)preview.manual=Math.min(14,Math.max(.5,preview.actual));
 preview.fit=!preview.fit;draw();
};
$('travelPreview').onclick=()=>{preview.travel=!preview.travel;preview.cycle=0;draw()};
const previewViewport=$('previewViewport');
function stepFrame(delta){
 const field=$('frame'),n=field.options.length;if(state.busy||n<2)return;
 stopPlay();preview.cycle=0;field.selectedIndex=(field.selectedIndex+n+delta)%n;refresh();
}
$('previousFrame').onclick=()=>stepFrame(-1);
$('nextFrame').onclick=()=>stepFrame(1);
$('lockPreview').onclick=()=>{preview.lock=!preview.lock;preview.lockedClip=null;draw();};
$('exportGif').onclick=exportCurrentGif;
try{
 const bg=JSON.parse(localStorage.getItem('critter-mixer-preview-bg-v1')||'null');
 if(bg&&['checker','dark','white','custom'].includes(bg.type)){
  $('previewBackground').value=bg.type;
  if(/^#[0-9a-f]{6}$/i.test(bg.color))$('previewColor').value=bg.color;
 }
}catch{}
function changeBackground(){
 syncBackground();
 try{localStorage.setItem('critter-mixer-preview-bg-v1',JSON.stringify({type:$('previewBackground').value,color:$('previewColor').value}));}catch{}
 draw();
}
$('previewBackground').onchange=changeBackground;$('previewColor').oninput=changeBackground;syncBackground();

let canvasPan=null;
$('panPreview').onclick=()=>{
 preview.pan=!preview.pan;
 previewViewport.classList.toggle('panning',preview.pan);
 $('panPreview').setAttribute('aria-pressed',String(preview.pan));
};
canvas.addEventListener('pointerdown',e=>{
 if(!preview.pan)return;
 // Leave touch scrolling native. Mouse users can drag in either axis.
 e.stopImmediatePropagation();
 if(e.pointerType!=='touch'&&e.button===0){
  e.preventDefault();
  canvasPan={id:e.pointerId,x:e.clientX,y:e.clientY,left:previewViewport.scrollLeft,top:previewViewport.scrollTop};
  canvas.setPointerCapture(e.pointerId);
 }
},true);
canvas.addEventListener('pointermove',e=>{
 if(canvasPan?.id!==e.pointerId)return;
 previewViewport.scrollLeft=canvasPan.left+canvasPan.x-e.clientX;
 previewViewport.scrollTop=canvasPan.top+canvasPan.y-e.clientY;
},true);
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(canvasPan?.id===e.pointerId)canvasPan=null},true);
canvas.addEventListener('keydown',e=>{if(preview.pan&&e.key===' '){e.preventDefault();e.stopImmediatePropagation();}},true);

window.addEventListener('resize',()=>{if(state.selection)draw()});
for(const id of ['base','action','direction','frame'])$(id).addEventListener('change',()=>{if(preview.cycle){preview.cycle=0;if(state.selection)draw()}});
function clipSource(q,view,part){
 if(view==='donor'){
  const model=q.conf.donors[part],a=model&&state.index.get(key(model,q.a.action,q.d));
  if(!a?.frm.dirs[q.d]?.length)return null;
  return {a,frames:a.frm.dirs[q.d],mixed:false,label:'Donor'};
 }
 return {a:q.a,frames:q.a.frm.dirs[q.d],mixed:view==='mix',label:view==='mix'?(q.conf.operation==='recolor'?'Recolored':'Mixed'):'Base'};
}
async function readyClip(q){
 if(q.conf.maskMode==='none')return;
 const rec=backpackRequests(q.a,q.d,q.conf);
 await rec?.promise;
 if(rec&&rec.status==='failed')throw Error('Could not load the Backpack masks for this clip. Reload the Mixer and retry.');
 if(usesNative(q.conf.maskMode))await prepareHF(q.conf,q.a,q.d);
 if(q.conf.maskMode==='metal')await prepareMetal(q.conf,q.a.action,q.d);
 if(q.conf.maskMode==='learned')await Promise.all(neededDraft(q.conf,q.a.action).map(m=>prepareDraft(m,q.a.action)));
}
function artFor(r,i){return r.mixed.frame??{...r.f,pixels:r.mixed.pixels,rgba:r.mixed.rgba}}
function lockClip(q,z,shown){
 const c=clipSource(q,state.view,$('part').value);
 const frames=c?.frames??[shown],travel=preview.travel&&MixerPreview.isTravel(q.a.action);
 const cycles=travel?MixerPreview.cycles:1;
 const {dx,dy}=travel?{dx:frames.reduce((n,f)=>n+f.xOffset,0),dy:frames.reduce((n,f)=>n+f.yOffset,0)}:{dx:0,dy:0};
 const {name,...conf}=q.conf;
 const k=JSON.stringify([q.a.name,q.d,conf,state.view,state.view==='donor'?$('part').value:'',travel,palId]);
 let rec=preview.lockedClip;
 if(rec?.k!==k){
  const extend=!!(z.paste&&c?.mixed);
  rec=preview.lockedClip={k,b:MixerGIF.bounds([...frames,shown],{dx,dy,cycles,pad:extend?12:2})};
  if(extend&&rec.b)readyClip(q).then(()=>{
   if(preview.lockedClip!==rec||!preview.lock)return;
   const box=rec.b,anchors=[{width:box.width,height:box.height,x:box.left+Math.floor(box.width/2),y:box.top+box.height}];
   const arts=frames.map((_,i)=>artFor(compute(q.conf,q.a,q.d,i)));
   const full=MixerGIF.bounds(arts,{dx,dy,cycles,pad:2});
   if(full&&!(full.left>=box.left&&full.top>=box.top&&full.left+full.width<=box.left+box.width&&full.top+full.height<=box.top+box.height)){
    anchors.push({width:full.width,height:full.height,x:full.left+Math.floor(full.width/2),y:full.top+full.height});
    rec.b={...MixerGIF.bounds(anchors),dx,dy};if(!rec.b.width)rec.b=full;draw();
   }
  }).catch(()=>{});
 }
 const b=rec.b;if(!b)return null;
 const cycle=travel&&preview.run===key(q.a.model,q.a.action,q.d)?preview.cycle:0;
 const [x,y,w,h]=MixerPreview.boxAt(shown,b.dx*cycle,b.dy*cycle);
 if(x<b.left||y<b.top||x+w>b.left+b.width||y+h>b.top+b.height){
  // If a newly painted donor pixel extends the clip, grow the locked area once.
  const l=Math.min(b.left,x-2),t=Math.min(b.top,y-2);
  const width=Math.max(b.left+b.width,x+w+2)-l,height=Math.max(b.top+b.height,y+h+2)-t;
  if(width>2048||height>2048)return null;
  rec.b={...b,left:l,top:t,width,height};
 }
 return {wBox:rec.b.width,hBox:rec.b.height,origin:[x-rec.b.left,y-rec.b.top],travel};
}
function previewBackground(){
 const v=$('previewBackground').value;
 const hex=v==='white'?'#ffffff':v==='dark'?'#202420':v==='custom'?$('previewColor').value:null;
 return {v,hex,rgb:hex?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):null};
}
function syncBackground(){
 const {v,hex}=previewBackground(),wrap=$('previewViewport');
 wrap.dataset.background=v;wrap.style.setProperty('--preview-bg',hex??'#202420');
 $('customPreviewWrap').hidden=v!=='custom';
}
async function exportCurrentGif(){
 const q=active();if(!q||state.busy||!pal)return;
 const view=state.view,part=$('part').value,scale=Number($('gifScale').value),bg=previewBackground(),source=clipSource(q,view,part);
 if(!source){$('gifStatus').textContent='Choose a donor with this animation and direction.';return;}
 setBusy(true);
 try{
  $('gifStatus').textContent='Preparing '+source.label.toLowerCase()+' animation…';
  if(source.mixed)await readyClip(q);
  const frames=[];
  for(const [i,f] of source.frames.entries()){
   if(i%8===0){$('gifStatus').textContent='Rendering frame '+(i+1)+' / '+source.frames.length+'…';await new Promise(r=>setTimeout(r,0));}
   frames.push(source.mixed?artFor(compute(q.conf,q.a,q.d,i)):f);
  }
  const mapped=frames[0]?.rgba?RC.gifIndexed(frames):null;
  const gif=MixerGIF.encode(mapped?.frames??frames,mapped?.palette??pal,{fps:source.a.frm.fps||10,scale,background:bg.rgb});
  save(gif.bytes,(source.a.generic?source.a.name.replace(/\.FR[M0-5]$/i,''):source.a.model)+'-'+source.a.action+'-d'+q.d+'-'+source.label.toLowerCase()+'.gif','image/gif');
  $('gifStatus').textContent='GIF exported: '+gif.frames+' frames · '+gif.width+' × '+gif.height+' · '+source.label+'.'+(mapped?.reduced?' GIF reduced to 255 visible colors; FRM v5 retains exact RGB.':'');
 }catch(e){$('gifStatus').textContent=e.message||String(e);}
 finally{setBusy(false);draw();}
}
function previewGeometry(z,shown,dn){
 const c=state.view==='donor'&&dn?dn.context:z.c;
 const selected=preview.lock&&active(),locked=selected&&lockClip(selected,z,shown);
 if(locked)return locked;
 const ground=preview.travel&&MixerPreview.isTravel(c.action);
 if(ground){
  const frames=state.index.get(key(c.model,c.action,c.direction))?.frm.dirs[c.direction];
  if(frames?.length){
   if(!previewBounds.has(frames))previewBounds.set(frames,MixerPreview.runway(frames));
   const b=previewBounds.get(frames);
   if(b){
    const cycle=preview.run===key(z.c.model,z.c.action,z.c.direction)?preview.cycle:0;
    const [x,y]=MixerPreview.boxAt(shown,b.dx*cycle,b.dy*cycle);
    const pad=z.paste&&state.view==='mix'?12:0;
    const left=Math.min(b.left-pad,x),top=Math.min(b.top-pad,y);
    const right=Math.max(b.left+b.width+pad,x+shown.width),bottom=Math.max(b.top+b.height+pad,y+shown.height);
    return {wBox:right-left,hBox:bottom-top,origin:[x-left,y-top],travel:true};
   }
  }
 }
 if(z.fitted&&!MixerPreview.isTravel(c.action)){
  const actions=PAIR[z.c.action]??[z.c.action];
  const frames=actions.flatMap(action=>state.index.get(key(walkModels.base,action,z.c.direction))?.frm.dirs[z.c.direction]??[]);
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const f of frames){const [x,y,w,h]=MixerPreview.boxAt(f);left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+w);bottom=Math.max(bottom,y+h);}
  if(frames.length&&right-left<=2048&&bottom-top<=2048){
   const [x,y]=MixerPreview.boxAt(z.f);
   return {wBox:right-left,hBox:bottom-top,origin:[x-left,y-top],travel:false};
  }
 }
 return {wBox:shown.width,hBox:shown.height,origin:[0,0],travel:false};
}
function draw(){
 const z=state.selection;if(!z){canvas.width=1;canvas.height=1;$('poseStatus').textContent='No valid source frame.';return}
 const n=$('frame').options.length;
 $('previousFrame').disabled=state.busy||n<2;$('nextFrame').disabled=state.busy||n<2;
 $('lockPreview').setAttribute('aria-pressed',String(preview.lock));
 $('exportGif').disabled=state.busy;
 const button=$('backpackView'),packAllowed=z.c.model===BP.model;
 button.hidden=!packAllowed;button.disabled=state.busy;
 if(!packAllowed&&state.view==='backpack'){
  state.view='mix';for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view==='mix'));
 }
 const audit=state.view==='backpack',q=paintable(),part=audit?{code:BP.code}:M.getPart(q.part),dn=z.matches[q.part];let shown=artFor(z);
 const configuredDonor=!z.fitted&&!audit&&active()?.conf.donors[q.part];
 $('partPicker').hidden=audit||!!z.bm.whole;document.querySelector('.edit-tools').hidden=!!z.bm.whole;$('editSide').hidden=!!z.paste||!!z.recolor;$('fitBrush').hidden=audit||!z.fitted;
 $('backpackStatus').hidden=!audit;
 if(audit){
  const current=active(),rec=backpackRequests(current.a,z.c.direction,current.conf),bits=z.bm.backpack;
  let count=0;if(bits)for(let i=0;i<z.f.pixels.length;i++)if(BP.has(bits,i))count++;
  const quality=BP.record(z.f,z.c)?.quality,source=quality==='manual'?'Hand-checked frame. ':quality==='occluded'?'Backpack hidden or no longer intact. ':'Estimated mask. ';
  $('backpackStatus').textContent=bits?source+(count?count+' protected backpack pixels in teal. Add or remove mask marks without changing the art.':'No backpack pixels marked. Add marks if you can see the backpack.'):(rec?.status==='loading'?'Checking the backpack mask for this pose…':'No verified backpack data for this pose. Original art is kept.');
 }
 if(state.view==='base'||audit)shown=z.f;if(state.view==='donor'&&dn)shown=dn.frame;
 const {wBox,hBox,origin,travel}=previewGeometry(z,shown,dn);
 canvasOrigin=origin;
 const wrap=$('previewViewport'),size=MixerPreview.zoom(wBox,hBox,Math.max(1,wrap.clientWidth-14),Math.max(1,window.innerHeight*.64-16),preview.fit,preview.manual);
 scale=size.scale;preview.actual=size.css;
 if(canvas.width!==wBox*scale)canvas.width=wBox*scale;
 if(canvas.height!==hBox*scale)canvas.height=hBox*scale;
 canvas.style.width=(wBox*size.css)+'px';canvas.style.height=(hBox*size.css)+'px';
 $('zoomReadout').textContent=Math.round(100*size.css)+'%';
 $('zoomOut').disabled=size.css<=zoomLevels[0];
 $('zoomIn').disabled=size.css>=zoomLevels.at(-1);
 $('fitPreview').setAttribute('aria-pressed',String(preview.fit));
 $('travelPreview').hidden=!MixerPreview.isTravel(z.c.action);
 $('travelPreview').setAttribute('aria-pressed',String(preview.travel));
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(travel){
  // Stationary floor markers give the eye a reference for the moving sprite.
  ctx.fillStyle=previewBackground().v==='white'?'#aaa58b':'#89866f90';
  for(let y=8;y<hBox;y+=8)for(let x=(y%16?8:16);x<wBox;x+=16)ctx.fillRect(x*scale,y*scale,scale,scale);
 }
 ctx.save();ctx.translate(canvasOrigin[0]*scale,canvasOrigin[1]*scale);
 for(let y=0;y<shown.height;y++)for(let x=0;x<shown.width;x++){
  const i=y*shown.width+x,p=shown.pixels[i]*3,rgba=shown.rgba,j=i*4;if(rgba?!rgba[j+3]:!p)continue;
  ctx.fillStyle=rgba?'rgb('+rgba[j]+','+rgba[j+1]+','+rgba[j+2]+')':'rgb('+pal[p]+','+pal[p+1]+','+pal[p+2]+')';ctx.fillRect(x*scale,y*scale,scale,scale)
 }
 if(state.grid&&scale>=4){ctx.strokeStyle='#caccba30';ctx.lineWidth=1;ctx.beginPath();
  for(let x=0;x<=shown.width;x++){ctx.moveTo(x*scale+.5,0);ctx.lineTo(x*scale+.5,shown.height*scale)}
  for(let y=0;y<=shown.height;y++){ctx.moveTo(0,y*scale+.5);ctx.lineTo(shown.width*scale,y*scale+.5)}ctx.stroke()
 }
 const compatible=q.f.width===shown.width&&q.f.height===shown.height&&(q.name==='Donor'?state.view==='donor'&&dn:state.view!=='donor'||!dn);
 if(audit&&z.bm.backpack){
  ctx.fillStyle='#22e5b29e';const w=shown.width;
  for(let i=0;i<shown.pixels.length;i++)if(BP.has(z.bm.backpack,i))ctx.fillRect((i%w)*scale,(i/w|0)*scale,scale,scale);
 }
 if(!z.bm.whole&&(compatible||z.paste&&state.view==='mix')){
  const edits=compatible&&!(z.paste&&state.view==='mix')&&state.edits.get(signature(q.f,q.c,q.part));const w=shown.width,h=shown.height;
  if(state.uncertain&&!audit&&!(z.paste&&state.view==='mix')){
   for(let i=0;i<q.m.labels.length;i++){
    if(!q.f.pixels[i]||q.m.confidence[i]>=145)continue;
    ctx.fillStyle=q.m.protected?.[i]||q.f.pixels[i]===55?'#609ad075':'#ae84ec99';
    ctx.fillRect((i%w)*scale,(i/w|0)*scale,scale,scale);
   }
  }
  if(state.outline&&!audit){ctx.strokeStyle='#ffd176';ctx.lineWidth=Math.max(1,scale/7);ctx.beginPath();
   const applied=state.view==='mix'&&configuredDonor;
   const has=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(applied?z.mixed.applied?.[y*w+x]===part.code:q.m.labels[y*w+x]===part.code);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(has(x,y)){const l=x*scale,t=y*scale,r=l+scale,b=t+scale;if(!has(x-1,y)){ctx.moveTo(l,t);ctx.lineTo(l,b)}if(!has(x+1,y)){ctx.moveTo(r,t);ctx.lineTo(r,b)}if(!has(x,y-1)){ctx.moveTo(l,t);ctx.lineTo(r,t)}if(!has(x,y+1)){ctx.moveTo(l,b);ctx.lineTo(r,b)}}ctx.stroke()
  }
  if(edits&&(!z.fitted||state.showMarks))for(const [i,n] of edits){if(i>=shown.pixels.length)continue;ctx.fillStyle=n>0?'#57ff00db':'#ff252ddb';const gap=scale>=3?1:0;ctx.fillRect((i%w)*scale+gap,Math.floor(i/w)*scale+gap,scale-2*gap,scale-2*gap)}
  if(cursor&&document.activeElement===canvas&&!(z.paste&&state.view==='mix')){ctx.strokeStyle='white';ctx.lineWidth=1;ctx.strokeRect(cursor[0]*scale+.5,cursor[1]*scale+.5,scale-1,scale-1)}
 }
 ctx.restore();
 $('subject').options[1].disabled=!dn;
 $('undo').disabled=!state.history.length;
 const count=z.mixed.changedCount??seenDiff(z.f.pixels,z.mixed.pixels), chosen=Object.entries(z.mixed.coverage||{}).map(([id,c])=>(id==='whole'?'Whole frame':M.getPart(id).label)+' '+c.matched+'/'+c.target);
 const matchInfo=$('matchInfo'),requested=configuredDonor,coverage=z.mixed.coverage?.[q.part];
 matchInfo.hidden=!requested;
 if(requested){
  const n=dn?.mask.labels.reduce((total,x)=>total+(x===part.code),0)??0;
  const target=z.bm.labels.reduce((total,x)=>total+(x===part.code),0);
  const matched=coverage?.matched??0,changed=coverage?.changed??0;
  const note=dn?.fit.geometry==='FRM origin'?' Placed using sprite origins; check the alignment.':'';
  const timing=dn?.reusedReference&&dn.context.frameCount!==z.c.frameCount?' Donor frame '+String(dn.index).padStart(2,'0')+' matched by animation progress.':'';
  const missingMask=dn?.mask.mode?.endsWith('-unverified')?'The chosen reference is unavailable for this pose.':'This donor pose has no pixels in the selected mask.';
  const reason=!dn?(z.warnings.find(s=>s.startsWith(part.label+':'))?.slice(part.label.length+2)??'No matching donor pose.'):!n?missingMask:!target?'The base pose has no pixels in the selected mask.':!dn.reusedReference&&dn.fit.overlap<.65?'The sprite outlines don’t line up closely enough.':!matched?'No eligible pixels overlapped.':matched>changed?'Some matches already have the same color.':'';
  if(z.paste){
   const why=!dn?reason:!n?missingMask:!dn.reusedReference&&dn.fit.overlap<.65?'The sprite outlines don’t line up closely enough.':!matched?'No eligible donor pixels could be pasted.':'';
   matchInfo.textContent=part.label+': '+n+' donor mask · '+matched+' pasted · '+(coverage?.added??0)+' added to silhouette.'+(coverage?.blocked?' '+coverage.blocked+' protected.':'')+(why?' '+why:'')+timing+note;
  }else matchInfo.textContent=part.label+': '+n+' donor mask · '+target+' base mask · '+matched+' matched · '+changed+' changed.'+(reason?' '+reason:'')+timing+note;
 }
 $('poseStatus').textContent=count+' changed pixels · '+(z.fitted?(z.c.action==='AB'?'Fitted GIF walk · Helmet removed, bare forearms':'Combat Armor '+z.c.action+' · Head: '+(z.active.head.size?'fitted':'original')+' · Forearms: '+(z.active.arms.size?'fitted':'original')):(z.ref?'Reviewed AB arm cut · ':'')+(z.recolor?(chosen.length?'Recolor preview · '+chosen.join(' · '):(z.bm.whole?'Open the recolor palette to change colors across the frame.':'Choose a part and open the recolor palette.')):chosen.join(' · ')||'Select a donor to mix parts.'));
 $('poseDetails').hidden=!z.warnings.length;$('poseNotes').replaceChildren();for(const v of z.warnings){const li=document.createElement('li');li.textContent=v;$('poseNotes').append(li)}
}
function point(e,q){
 const b=canvas.getBoundingClientRect();
 return [
  Math.floor((e.clientX-b.left)*canvas.width/b.width/scale)-canvasOrigin[0],
  Math.floor((e.clientY-b.top)*canvas.height/b.height/scale)-canvasOrigin[1]
 ];
}
function canPaint(q){return !state.selection?.bm.whole&&q&&(!state.selection?.paste||state.view==='donor'||state.view==='backpack')&&(q.name==='Donor'?state.view==='donor':state.view!=='donor')&&!state.busy}
function inside(q,[x,y]){return x>=0&&y>=0&&x<q.f.width&&y<q.f.height}
function mark(q,p){
 if(!inside(q,p)||M.getPart(q.part)?.readOnly)return;
 const [x,y]=p,i=y*q.f.width+x;
 q=paintable()||q;
 $('pixel').textContent=q.name+' pixel '+p.join(', ')+' (zero-based).';
 if(q.part==='backpack'){
  if(!q.m.backpack||!q.f.pixels[i]||q.f.pixels[i]===55){$('pixel').textContent='You can only mark opaque, unprotected pixels on a verified frame.';return;}
  const k=signature(q.f,q.c,q.part);if(!state.edits.has(k))state.edits.set(k,new Map());
  const marks=state.edits.get(k);if(state.brush)marks.set(i,state.brush);else marks.delete(i);
  return;
 }
 if(q.c.fitted){
  const z=state.selection,k=signature(q.f,q.c,q.part),marks=state.edits.get(k)||new Map();
  const native=z.ref[q.part].some(e=>e[0]===i), prior=marks.get(i), locked=z.owner.has(i)&&z.owner.get(i)!==q.part;
  if(!state.brush){marks.delete(i);}
  else if(state.brush===-1){
   if(native)marks.set(i,-1);else if(E.color(prior)!==null)marks.delete(i);
  }else if(!locked){
   const selected=$('fitColor').value;
   if(native&&selected==='near'){marks.delete(i);}
   else{
    const v=selected==='near'?(E.nearest(q.f,z.ref[q.part],i,q.part)??q.f.pixels[i]):Number(selected);
    if(z.ref.protectedPixels?.has(i)||!E.allowed(q.f,q.part,i,v)){
     $('pixel').textContent=v===null?'No nearby fitted color. Use Pick color from sprite, then tap a color to paint with.':'This pixel or color is protected for the selected part.';
     return;
    }
    marks.set(i,E.encode(v));
    if(v===q.f.pixels[i])$('pixel').textContent='Added to the mask. The chosen color matches the source; turn on Mask to see the new selection.';
   }
  }else {$('pixel').textContent='That pixel belongs to the other fitted part. Remove it there first.';return;}
  state.edits.set(k,marks);return;
 }
 const blocked=maskBlock(q.f,q.c,q.m,i,q.part);if(blocked){$('pixel').textContent=blocked;return;}
 const k=signature(q.f,q.c,q.part);if(!state.edits.has(k))state.edits.set(k,new Map());
 const b=state.edits.get(k);
 if(!state.brush)b.delete(i);else b.set(i,state.brush);
}
function line(q,from,to){let [x,y]=from,[tx,ty]=to,dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1,err=dx+dy;for(;;){mark(q,[x,y]);if(x===tx&&y===ty)break;const z=err*2;if(z>=dy){err+=dy;x+=sx}if(z<=dx){err+=dx;y+=sy}}}
const alignments=new Map();
function checkpoint(k){state.history.push([k,new Map(state.edits.get(k)||[]),alignments.get(k)]);if(state.history.length>100)state.history.shift()}
function begin(q){const k=signature(q.f,q.c,q.part);checkpoint(k);alignments.delete(k)}
function nudgeMask(dx,dy,reset=false){
 const q=paintable();if(!q||state.busy||M.getPart(q.part)?.readOnly||state.selection?.paste&&state.view!=='donor'&&state.view!=='backpack')return;
 if(q.part==='backpack'){$('maskUpdateStatus').textContent='Use Add or Remove to refine individual backpack pixels.';return;}
 stopPlay();
 const k=signature(q.f,q.c,q.part),z=state.selection, old=alignments.get(k);
 if(reset){if(!old){$('maskUpdateStatus').textContent='No alignment nudge to reset for this frame and part.';return;}checkpoint(k);state.edits.set(k,new Map(old.before));alignments.delete(k);refresh();$('maskUpdateStatus').textContent='Alignment reset.';return;}
 const src=old?.src??(q.c.fitted?Array.from(z.active[q.part]):Array.from(q.m.labels.entries()).filter(([,v])=>v===M.getPart(q.part).code));
 if(!src.length){$('maskUpdateStatus').textContent='This frame has no pixels in the selected mask to move.';return;}
 const x=(old?.x??0)+dx,y=(old?.y??0)+dy, before=old?.before??new Map(state.edits.get(k)||[]), next=new Map(before);
 if(x===0&&y===0){checkpoint(k);state.edits.set(k,next);alignments.delete(k);refresh();$('maskUpdateStatus').textContent='Back to original alignment.';return;}
 let kept=0;
 for(const [i] of src) next.set(i,-1);
 for(const [i,v] of src){
  const px=i%q.f.width+x,py=Math.floor(i/q.f.width)+y;
  if(!inside(q,[px,py]))continue;
  const j=py*q.f.width+px;
  if(q.c.fitted ? (z.ref.protectedPixels?.has(j)||!E.allowed(q.f,q.part,j,v)||(z.owner.has(j)&&z.owner.get(j)!==q.part)) : maskBlock(q.f,q.c,q.m,j,q.part))continue;
  next.set(j,q.c.fitted?E.encode(v):1);kept++;
 }
 if(!kept){$('maskUpdateStatus').textContent='No editable pixels at that alignment. Original mask kept.';return;}
 checkpoint(k);alignments.set(k,{before,src,x,y});state.edits.set(k,next);refresh();
 $('maskUpdateStatus').textContent=q.name+' mask alignment: '+x+' px horizontal, '+y+' px vertical.'+(kept<src.length?' '+(src.length-kept)+' pixels clipped or protected.':'');
}
function setView(v){state.view=v;for(const e of document.querySelectorAll('[data-view]'))e.setAttribute('aria-pressed',String(e.dataset.view===v));draw()}
function toggleFitPick(on){state.fitPicking=on;$('sampleFit').setAttribute('aria-pressed',String(on))}
function sampleFit(q,p){
 const i=p[1]*q.f.width+p[0],v=state.view==='base'?q.f.pixels[i]:state.selection.mixed.pixels[i];
 toggleFitPick(false);
 if(v===55||v===207||(q.part==='arms'&&!v)){$('pixel').textContent='Pick a visible palette color for this part.';return;}
 const select=$('fitColor'),rgb=pal.slice(v*3,v*3+3),ex=[...select.options].find(o=>o.value===String(v));
 if(!ex){const option=new Option('Picked color '+v+' · RGB '+[...rgb].join(', '),String(v));select.add(option);}
 select.value=String(v);
 state.brush=1;for(const b of document.querySelectorAll('[data-brush]'))b.setAttribute('aria-pressed',String(b.dataset.brush==='1'));
 $('pixel').textContent='Color '+v+' picked. Green now paints that exact color.';
}
canvas.onpointerdown=e=>{const q=paintable();if(!canPaint(q)||e.button!==0||stroke)return;const p=point(e,q);if(!inside(q,p))return;stopPlay();e.preventDefault();cursor=p;
 if(q.c.fitted&&state.fitPicking){sampleFit(q,p);return;}begin(q);canvas.setPointerCapture(e.pointerId);stroke={q,last:p,id:e.pointerId};mark(q,p);refresh()};
canvas.onpointermove=e=>{if(stroke&&e.pointerId===stroke.id){const q=stroke.q,p=point(e,q);if(!inside(q,p))return;$('pixel').textContent=q.name+' pixel '+p.join(', ')+' (zero-based)';line(q,stroke.last,p);stroke.last=p;cursor=p;refresh()}};
for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>{stroke=null});
canvas.onkeydown=e=>{
 const q=paintable();if(!canPaint(q))return;const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!cursor)cursor=[q.f.width>>1,q.f.height>>1];
 if(dirs[e.key]){e.preventDefault();const [x,y]=dirs[e.key];cursor=[Math.min(q.f.width-1,Math.max(0,cursor[0]+x)),Math.min(q.f.height-1,Math.max(0,cursor[1]+y))];draw()}
 if(e.key===' '){e.preventDefault();if(!inside(q,cursor))return;if(q.c.fitted&&state.fitPicking){sampleFit(q,cursor);return;}begin(q);mark(q,cursor);refresh()}
};
function stopPlay(){if(state.timer){clearTimeout(state.timer);clearInterval(state.timer);}state.timer=null;for(const [id,title] of [['play','Play'],['playPair','Play fall + get-up']]){$(id).textContent=title;$(id).setAttribute('aria-pressed','false');}}
function save(bytes,name,type){const u=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function project(){return {schema:'fallout-critter-mixer',version:[...state.edits.values()].some(e=>[...e.values()].some(v=>E.color(v)!==null))?2:1,config:recipe(),palette_crc32:palId,edits:[...state.edits].filter(([,e])=>e.size).map(([k,e])=>[k,[...e]])}}
const localMaskKey='fallout-critter-mixer-mask-edits-v1';
function unpackMaskEdits(p){
 if(p.schema!=='fallout-critter-mixer'||![1,2].includes(p.version)||!Array.isArray(p.edits))throw Error('Invalid mask recipe.');
 let amt=0;const m=new Map();for(const row of p.edits){if(!Array.isArray(row)||typeof row[0]!=='string'||row[0].length>150||!Array.isArray(row[1]))throw Error('Invalid mask record');const q=new Map();for(const e of row[1]){if(!Array.isArray(e)||!Number.isInteger(e[0])||e[0]<0||e[0]>33554432||(![1,-1].includes(e[1])&&!(p.version===2&&row[0].endsWith(':fitted-ab')&&E.color(e[1])!==null))||++amt>160000)throw Error('Invalid or too many mask marks');q.set(e[0],e[1])}m.set(row[0],q)}
 return m;
}
function restoreSavedMasks(){
 try{const raw=localStorage.getItem(localMaskKey);if(raw&&raw.length<=2e6)state.edits=unpackMaskEdits(JSON.parse(raw));}
 catch{/* Private mode, disabled storage, or old data must not prevent import. */}
}
async function restore(f){try{if(f.size>2e6)throw Error('Recipe too large');const p=JSON.parse(await f.text());if(p.schema!=='fallout-critter-mixer'||![1,2].includes(p.version)||p.palette_crc32!==palId||!Array.isArray(p.edits))throw Error('Recipe schema or palette does not match');const c=p.config;if(!c||!state.assets.some(a=>a.prefix===c.prefix&&a.model===c.model))throw Error('Import the recipe’s base sprites first');
 const m=unpackMaskEdits(p);
 if(c.fittedWalk)throw Error('This recipe uses a private sample preset that is not included in the public edition.');state.edits=m;alignments.clear();state.history=[];state.fitted=false;$('operation').value=['paste','recolor'].includes(c.operation)?c.operation:'swap';if(c.operation==='recolor'){recolorBits=c.recolorBits===32?32:8;if(c.recolorFamilies)saveFamilies(c.recolorFamilies);writeRecolorRules(c.model,c.recolor,c.recolorClips,recolorBits);$('subject').value='base';setView('mix');}$('protectPaste').checked=c.protectPaste===true;$('maskMode').value=['hf','learned','metal','none','nm'].includes(c.maskMode)?c.maskMode:'classic';$('prefix').value=c.prefix;autoMaskPrefix=c.prefix;autoMaskModel=c.model;loadModels(c.model);if(c.fittedWalk){openFitted();$('includeOriginals').checked=c.includeOriginals===true;syncMode();}else syncMode();$('name').value=String(c.name||'').slice(0,6);for(const x of M.parts)if([...$('from-'+x.id).options].some(o=>o.value===c.donors?.[x.id]))$('from-'+x.id).value=c.donors[x.id];writeMaskReferences(c.maskReferences);syncReferenceControls();refresh();$('exportStatus').textContent='Recipe loaded. Marks apply only to source frames with matching pixel fingerprints.'}catch(e){error(e)}}
async function exportAll(){
 if(state.busy||!pal)return;
 const conf=recipe(),trueColor=conf.operation==='recolor'&&conf.recolorBits===32;
 try{
  if(conf.maskMode==='hf-draft')throw Error('Choose Hero Female · reviewed only to export FRMs. Draft masks are for preview.');
  if(conf.maskMode==='hf'&&!HF.size())await ensureHF();
  if(conf.maskMode==='nm'&&!NM.size())await ensureNM();
  const fitFiles=conf.fittedWalk?checkedFittedAssets():[];
  const fittedNames=new Set(fitFiles.map(a=>a.name));
  let originalFiles=[];
  if(conf.includeOriginals){
   const all=state.assets.filter(a=>a.model===conf.model&&COMPLETE_COMBAT_FILES.has(a.name));
   if(all.length!==COMPLETE_COMBAT_FILES.size)throw Error('The original Combat Armor set is incomplete. Save your recipe, then reopen fitted Combat Armor.');
   originalFiles=all.filter(a=>!fittedNames.has(a.name));
  }
  const items=conf.fittedWalk?[...fitFiles,...originalFiles]:state.assets.filter(a=>a.model===conf.model);
  if(!items.length)throw Error('Choose a base outfit.');if(conf.operation==='recolor'){if(!trueColor&&!items.some(a=>Object.keys(RC.effective(conf.recolor,conf.recolorClips,a.action)).some(id=>conf.maskMode==='none'?id==='whole':id!=='whole')))throw Error('Set at least one recolor rule in the palette editor.');}else if(!Object.values(conf.donors).some(Boolean))throw Error('Choose at least one donor part.');
  if(trueColor&&items.reduce((sum,a)=>sum+62+a.frm.dirs.reduce((n,seq,d)=>n+(conf.maskMode==='none'&&a.frm.split===null&&a.frm.directionOffsets.indexOf(a.frm.directionOffsets[d])!==d?0:seq.reduce((t,f)=>t+12+4*f.width*f.height,0)),0),0)>190*1024*1024)throw Error('This FRM v5 outfit exceeds the 192 MiB ZIP limit. Import fewer clips and try again.');
  const generic=items[0].generic,whole=conf.maskMode==='none';if(!generic){C.nameAsset(items[0],conf.name);if(state.assets.some(a=>a.model===conf.name)||state.registered.has(conf.name))throw Error('That model ID already exists. Choose a new ID.');}
  const selection=project(),out=[],report=['file,status,frames,changed_frames,changed_pixels,review_frames,learned_base_frames,fitted_head_frames,fitted_forearm_frames,original_pose_frames,metal_fitted_base_frames,metal_projection_frames,leather_fitted_base_frames,leather_projection_frames,vault_fitted_base_frames,vault_projection_frames,maxx_fitted_base_frames,maxx_projection_frames,midget_fitted_base_frames,midget_projection_frames'];
  let total=0,changed=0,review=0,added=0;const sidecars=[];
  const fittedMasks=conf.fittedWalk?{format:'fallout-fitted-footprints',version:1,model:conf.model,palette_crc32:palId,coordinates:'Zero-based row-major source pixel index. Align by same action and pose, never by index alone.',frames:[]}:null;
  setBusy(true);
  for(const [x,a] of items.entries()){
   $('exportStatus').textContent='Mixing '+(x+1)+' / '+items.length+' · '+a.name;await new Promise(r=>setTimeout(r,0));
   await Promise.all(a.frm.dirs.map((seq,d)=>seq.length?backpackRequests(a,d,conf)?.promise:null));
   if(usesNative(conf.maskMode))await Promise.all(a.frm.dirs.map((seq,d)=>seq.length?prepareHF(conf,a,d):false));
   if(!conf.fittedWalk&&conf.maskMode==='metal'){
    await Promise.all(a.frm.dirs.map((seq,d)=>seq.length?prepareMetal(conf,a.action,d):false));
   }
   if(!conf.fittedWalk&&conf.maskMode==='learned')await Promise.all(neededDraft(conf,a.action).map(m=>prepareDraft(m,a.action,true)));
   if(conf.includeOriginals&&!fittedNames.has(a.name)){
    const name=C.nameAsset(a,conf.name),n=a.frm.dirs.reduce((t,v)=>t+v.length,0);
    out.push({name:'data/art/critters/'+name,bytes:a.frm.bytes});
    report.push([name,'original clip (no fitted mask)',n,0,0,0,0,0,0,n,0,0,0,0,0,0,0,0,0,0].join(','));
    total+=n;
    continue;
   }
   const rgba=trueColor?Array.from({length:6},()=>[]):null;
   let edits=[],n=0,c=0,p=0,w=0,draftCount=0,nativeMetalCount=0,projectedCount=0,leatherProjectedCount=0,leatherCount=0,vaultCount=0,vaultProjectedCount=0,maxxCount=0,maxxProjectedCount=0,midgetCount=0,midgetProjectedCount=0,headCount=0,armCount=0,originalCount=0,aliased=a.frm.aliases.some(q=>q.length);
   for(let d=0;d<6;d++)for(let i=0;i<a.frm.dirs[d].length;i++){
    n++;
    if(aliased&&conf.fittedWalk){w++;continue}
    const z=compute(conf,a,d,i),delta=z.mixed.changedCount??seenDiff(z.f.pixels,z.mixed.pixels);
    added+=z.mixed.addedCount??0;
    if(z.bm.mode==='learned')draftCount++;
    if(z.bm.mode==='metal-fitted')nativeMetalCount++;
    if(z.bm.mode==='leather-fitted')leatherCount++;
    if(z.bm.mode==='vault-fitted')vaultCount++;
    if(z.bm.mode==='maxx-fitted')maxxCount++;
    if(z.bm.mode==='midget-fitted'||conf.maskMode==='nm'&&z.bm.mode==='hf-reviewed')midgetCount++;
    if(z.bm.mode==='midget-projected'||Object.values(z.matches).some(v=>v.mask.mode==='midget-projected'))midgetProjectedCount++;
    if(z.bm.mode==='maxx-projected'||Object.values(z.matches).some(v=>v.mask.mode==='maxx-projected'))maxxProjectedCount++;
    if(z.bm.mode==='vault-projected'||Object.values(z.matches).some(v=>v.mask.mode==='vault-projected'))vaultProjectedCount++;
    if(z.bm.mode==='metal-projected'||Object.values(z.matches).some(v=>v.mask.mode==='metal-projected'))projectedCount++;
    if(z.bm.mode==='leather-projected'||Object.values(z.matches).some(v=>v.mask.mode==='leather-projected'))leatherProjectedCount++;
    if(z.warnings.some(s=>!s.startsWith('Reused the fitted')))w++;
    if(fittedMasks){
     const geometry=FittedFootprints.record(C,a,d,i,z);
     fittedMasks.frames.push(geometry);
     if(Object.values(geometry.parts.head).some(a=>a.length))headCount++;
     if(Object.values(geometry.parts.arms).some(a=>a.length))armCount++;
     if(!delta)originalCount++;
    }
    if(trueColor)rgba[d][i]=z.mixed.rgba;
    if(delta){if(!trueColor)edits.push({direction:d,frame:i,pixels:z.mixed.pixels,geometry:z.mixed.frame});p+=delta;c++}
   }
   const name=generic?a.path:C.nameAsset(a,conf.name);
   total+=n;changed+=c;review+=w;
   const needsRebuild=edits.length>0&&(aliased&&!whole||conf.operation==='paste'&&edits.some(e=>{
    const f=a.frm.dirs[e.direction][e.frame],g=e.geometry;
    return g&&(g.width!==f.width||g.height!==f.height||g.x!==f.x||g.y!==f.y);
   }));
   const file={name:generic?name:'data/art/critters/'+name,bytes:trueColor?MixerFrm32.write(a.frm,(d,i)=>rgba[d][i],whole):needsRebuild?C.rebuildFRM(a.frm,edits):C.patchFRM(a.frm,edits)};
   out.push(file);
   if(conf.operation==='paste'&&a.frm.split!==null)sidecars.push({a,file});

   report.push([name,aliased&&conf.fittedWalk?'shared direction data copied unchanged':c?(trueColor?'recolored FRM v5':conf.operation==='recolor'?'recolored':'mixed'):trueColor?'converted to FRM v5':'base copied unchanged',n,c,p,w,draftCount,...(fittedMasks?[headCount,armCount,originalCount]:['','','']),nativeMetalCount,projectedCount,leatherCount,leatherProjectedCount,vaultCount,vaultProjectedCount,maxxCount,maxxProjectedCount,midgetCount,midgetProjectedCount].join(','));
  }
  // Some original split FRMs repeat the combined payload size in all six headers.
  const totals=new Map();
  for(const {a,file} of sidecars)totals.set(a.action,(totals.get(a.action)??0)+file.bytes.length-a.frm.bytes.length);
  for(const {a,file} of sidecars){
   const delta=totals.get(a.action);
   if(!delta||a.frm.dataSize<=a.frm.bytes.length-62)continue;
   if(file.bytes===a.frm.bytes)file.bytes=a.frm.bytes.slice();
   new DataView(file.bytes.buffer,file.bytes.byteOffset,file.bytes.byteLength).setUint32(58,Math.max(file.bytes.length-62,a.frm.dataSize+delta));
  }
  if(fittedMasks)out.push({name:'fitted-masks.json',bytes:enc.encode(JSON.stringify(fittedMasks))});
  if(!changed&&!trueColor)throw Error(conf.operation==='recolor'?'No pixels changed. Check the source colors and replacement rules for the selected area.':'No pixels changed. Check whether the donor has matching actions and whether its selected mask shows pixels in the preview.');
  out.push({name:'mixer-report.csv',bytes:enc.encode(report.join('\n')+'\n')},{name:'mixer-recipe.json',bytes:enc.encode(JSON.stringify(selection))},{name:'README.txt',bytes:enc.encode('Fallout Critter Mixer 0.54\n'+(conf.fittedWalk?'Pose-fitted Combat Armor: unarmed idle, walk and run, ladder climb, reach down/forward, equipped walks and stances, equip and stow, dodge, punch, kick, throw, front/back hit, both falls/get-ups, down poses and selected guard, swing, thrust, aim, lower and flash-lit clips. Original terminal fall effects are preserved. At least some visible parts are fitted in '+FIT_ACTIONS.length+' of 115 Combat Armor clips. '+(conf.includeOriginals?'All other source clips are included unchanged.':'This fitted-only export omits the original unfitted clips.')+' fitted-masks.json contains the exact edit areas without replacement colors, including manual corrections. Align to the other outfit before reuse.\n':'')+(conf.maskMode==='metal'?'Metal, Leather, Vault jumpsuit, Maxx and Midget poses use fingerprint-verified native masks. Projected masks on other outfits require visual review. Combat Backpack is an optional torso-only mask reference, not a full outfit mask. Unverified fitted frames retain the base art.\n':'')+(conf.operation==='paste'?'Base timing and world placement preserved; frame bounds and header offsets can change to fit the donor.\n':'Original base timing, dimensions and offsets preserved.\n')+(conf.operation==='recolor'?(whole?'Whole-frame rules require no masks. Index 0 stays transparent.\n':'Recolor rules only replace colors inside selected masks; protected pixels are not recolored.\n')+'Global and per-animation recolor rules are in mixer-recipe.json.\n':'')+(trueColor?'FRM version 5, straight-alpha BGRA. Requires an engine with FRM32 support; not vanilla Fallout. Palette-index effects are not guaranteed to behave like indexed art after conversion.\n':'Classic indexed FRM v4.\n')+'Mask source is tracked in the recipe and CSV.\nUse the included files in a separate test copy. '+(generic?'Original FRM paths and names preserved. No critter registration needed.\n':'Register '+conf.name+' in CRITTERS.LST and set the intended prototype separately; do not overwrite your original list.\n')+'See mixer-report.csv.\n')});
  save(C.zipFiles(out),(generic?items[0].name.replace(/\.FR[M0-5]$/i,''):conf.name)+(trueColor?'_frm32':'')+(generic?'_recolored.zip':'_critters.zip'),'application/zip');
  $('exportStatus').textContent='Exported '+items.length+(trueColor?' FRM v5 files: ':' sprite files: ')+changed+' / '+total+' frame entries changed; '+review+' flagged for review.'+(originalFiles.length?' '+originalFiles.length+' original sprite files included unchanged.':'')+(added?' '+added+' pixels added to the silhouette.':'')+' Source files untouched.';
 }catch(e){error(e)}finally{setBusy(false)}
}
function readMaskReferences(){
 return {base:pasteMode()?'':pickMaskReference($('referenceBase').value),donors:Object.fromEntries(M.parts.map(p=>[p.id,(p.id==='torso'?pickMaskReference:pickReference)($('reference-'+p.id).value)]))};
}
function writeMaskReferences(refs){
 $('referenceBase').value=pickMaskReference(refs?.base);
 for(const p of M.parts)$('reference-'+p.id).value=(p.id==='torso'?pickMaskReference:pickReference)(refs?.donors?.[p.id]);
 if(pickMaskReference(refs?.base)||Object.values(refs?.donors||{}).some(pickMaskReference))$('referencePanel').open=true;
}
function syncReferenceControls(){
 const show=!state.fitted&&!wholeMode()&&$('maskMode').value==='metal';
 $('referencePanel').hidden=!show;
 $('baseReferenceWrap').hidden=pasteMode();$('referenceBase').disabled=state.busy||!show||pasteMode();
 for(const p of M.parts){
  const el=$('reference-'+p.id),active=show&&!recolorMode()&&!!$('from-'+p.id)?.value;
  el.parentElement.hidden=!active;el.disabled=state.busy||!active;
 }
}
function referenceSelect(el,allowBackpack=false){
 options(el,[['','Auto (matching outfit first)'],['HMMETL','Metal mask'],['HMLTHR','Leather mask'],['HMJMPS','Vault jumpsuit mask'],['HMMAXX','Maxx mask'],['NMGRCH','Midget mask (NMGRCH)'],...(allowBackpack?[[PACK_REF,'Combat Backpack mask']]:[])],'');
 el.onchange=()=>{stopPlay();metalFailures.clear();refresh();};
}
referenceSelect($('referenceBase'),true);
for(const p of M.parts){
 const label=document.createElement('label'), el=document.createElement('select');
 label.textContent=p.label+' donor mask';el.id='reference-'+p.id;label.append(el);
 $('referenceDonors').append(label);referenceSelect(el,p.id==='torso');
}
for(const x of [...M.parts,...M.auditParts]){const o=document.createElement('option');o.value=x.id;o.textContent=x.label;$('part').append(o)}
$('nextPartial').onclick=async()=>{
 if(!state.fitted||state.busy)return;
 const q=active();if(!q)return;
 const action=q.a.action,count=FIT_COUNTS[action],total=count*6,start=q.d*count+q.i;
 stopPlay(); const status=$('partialStatus');
 status.textContent='Checking this clip…';status.hidden=false;
 await Promise.all(Array.from({length:6},(_,d)=>{const a=state.index.get(key(walkModels.base,action,d));return a?backpackRequests(a,d,q.conf)?.promise:null;}));
 if(!state.fitted||state.busy||$('action').value!==action)return;
 for(let offset=1;offset<=total;offset++){
  const n=(start+offset)%total,d=Math.floor(n/count),i=n%count;
  const asset=state.index.get(key(walkModels.base,action,d));
  const z=computeFitted(asset,d,i);
  if(z.active.head.size&&z.active.arms.size)continue;
  if(offset===total){status.textContent='This is the only partial fit in this clip.';status.hidden=false;return;}
  onAction(d,i);status.textContent='Jumped to direction '+d+', frame '+(i+1)+'.';status.hidden=false;return;
 }
 status.textContent='Every frame in this clip has a head and forearm fit.';status.hidden=false;
};
function collectReviewRows(){
 if(!state.fitted||state.busy)return;
 const list=$('reviewRows'),status=$('reviewStatus'),mode=$('reviewSelect').value;
 const find=$('reviewFind').value.trim().toLowerCase();
 const labels=new Map([...$('action').options].map(o=>[o.value,o.textContent]));
 const current=$('action').value;
 const matches=(head,arms)=>mode==='head'?!head:mode==='arms'?!arms:mode==='both'?(!head&&!arms):(!head||!arms);
 const stats=[];
 for(const a of FIT_ACTIONS){
  const name=labels.get(a)||a;
  if(find&&!name.toLowerCase().includes(find))continue;
  const item={a,name,total:0,head:0,arms:0,n:0,first:null};
  for(let d=0;d<6;d++){
   const asset=state.index.get(key(walkModels.base,a,d));
   for(const [i,f] of (asset?.frm.dirs[d]??[]).entries()){
    const raw=fittedRef(f,d,i,a); if(!raw)continue;
    const c={...context(walkModels.base,a,d,i),fitted:true};
    const hMarks=state.edits.get(signature(f,c,'head')),aMarks=state.edits.get(signature(f,c,'arms'));
    const ref=FittedGuard.apply(C,palId,asset.name,f,d,i,raw);
    const active=(hMarks?.size||aMarks?.size)?E.apply(f,ref,{head:hMarks,arms:aMarks}).active:null;
    const head=active?active.head.size>0:ref.head.length>0;
    const arms=active?active.arms.size>0:ref.arms.length>0;
    item.total++; if(head)item.head++;if(arms)item.arms++;
    if(matches(head,arms)){item.n++;item.first??={d,i,head,arms};}
   }
  }
  if(item.n)stats.push(item);
 }
 stats.sort((x,y)=>Number(y.a===current)-Number(x.a===current)||y.n-x.n||x.a.localeCompare(y.a));
 const n=stats.reduce((t,q)=>t+q.n,0);
 status.textContent=n?n+' matching frames in '+stats.length+(stats.length===1?' clip.':' clips.'):'No matching frames.';
 const fragment=document.createDocumentFragment();
 for(const q of stats){
  const li=document.createElement('li'),label=document.createElement('div'),h=document.createElement('strong'),meta=document.createElement('small'),go=document.createElement('button');
  h.textContent=q.name;meta.textContent=q.n+' to review · Head '+q.head+'/'+q.total+' · Forearms '+q.arms+'/'+q.total;
  label.append(h,meta);go.type='button';go.textContent='Review '+q.a;go.setAttribute('aria-label','Review '+q.name);
  go.onclick=()=>{
   if(!state.fitted||state.busy)return;
   stopPlay();$('action').value=q.a;
   const {d,i,head,arms}=q.first;
   $('part').value=(mode==='arms'||(head&&!arms))?'arms':'head';
   toggleFitPick(false);$('fitColor').value='near';
   onAction(d,i);setView('mix');
   $('poseStatus').scrollIntoView({block:'nearest'});
  };
  li.append(label,go);fragment.append(li);
 }
 list.replaceChildren(fragment);
}
$('reviewBoard').ontoggle=()=>{if($('reviewBoard').open)collectReviewRows();};
$('reviewSelect').onchange=collectReviewRows;
let reviewTimer;
$('reviewFind').oninput=()=>{clearTimeout(reviewTimer);reviewTimer=setTimeout(collectReviewRows,180);};
const datPanel=$('datPanel');let datRecords=[];
function datSelection(){
 const family=$('datFamily').value,model=$('datOutfit').value;
 const art=family?datRecords.filter(x=>x.id?.prefix===family&&(!model||x.id.model===model)):[];
 const meta=datRecords.filter(x=>!x.id);
 const bytes=art.reduce((n,x)=>n+x.entry.size,0),retained=state.assets.reduce((n,x)=>n+x.bytes.length,0);
 const replacing=new Set(art.map(x=>x.id.assetKey??x.id.name)),old=state.assets.reduce((n,x)=>n+(replacing.has(x.assetKey??x.name)?x.bytes.length:0),0);
 return {art,meta,bytes,fits:bytes+retained-old<=FalloutDAT.IMPORT_CAP};
}
function datStatus(){
 const p=datSelection();
 $('datSummary').textContent=p.art.length+' sprite files · '+(p.bytes/(1024*1024)).toFixed(1)+' MiB decoded'+(p.meta.length?' · palette or registration list available':'')+'.'+(!p.fits?' Choose one outfit to fit the 192 MiB working limit.':'');
 $('importDat').disabled=state.busy||!p.fits||(!p.art.length&&!p.meta.length);
}
function datOutfits(preferred=''){
 const family=$('datFamily').value;
 const ids=sorted(datRecords.filter(x=>x.id?.prefix===family).map(x=>x.id.model));
 options($('datOutfit'),[['',family==='ART'?'All art files':'All outfits in this family'],...ids.map(id=>[id,displayModel(id)])],family==='ART'&&!preferred?ids[0]:preferred);
 $('datOutfitWrap').hidden=!family;
 datStatus();
}
async function scanDat(files){
 if(state.busy||!files.length)return;
 setBusy(true);stopPlay();datRecords=[];datPanel.hidden=true;
 const seen=new Map(),notes=[],opened=[];
 try{
  for(const f of files){
   $('importStatus').textContent='Reading DAT directory: '+f.name+'…';
   try{
    const archive=await FalloutDAT.open(f);
    for(const entry of archive.entries){
     const id=C.classify(entry.path),k=id?.assetKey??id?.name??entry.path.split('/').pop().toUpperCase();
     if(!id&&!['COLOR.PAL','CRITTERS.LST'].includes(k))continue;
     // Search roots are processed in selection order: a later patch replaces the same path.
     seen.set(k,{archive,entry,id,k});
    }
    opened.push(f.name+' ('+archive.format+')');
    if(!archive.entries.length)notes.push(f.name+': no FRM art, palette, or critter list.');
   }catch(e){notes.push(f.name+': '+e.message);}
  }
  datRecords=[...seen.values()];
  $('datArchives').textContent=opened.join(' · ');$('datNotes').textContent=notes.join(' ');
  $('importStatus').textContent=opened.length?'DAT directory read. Pick what to import below.':notes.join(' ');
  if(!datRecords.length){if(opened.length)$('importStatus').textContent=notes.join(' ')||'No resources for the Mixer in these DATs.';return;}
  const families=sorted(datRecords.filter(x=>x.id).map(x=>x.id.prefix));
  options($('datFamily'),[...families.map(x=>[x,x==='HM'?'HM · Hero male':x==='HF'?'HF · Hero female':x==='ART'?'Other FRM art':x==='NM'?'NM · Other male critters':x]),['','Palette and critter list only']],families.includes('HM')?'HM':families[0]??'');
  datPanel.hidden=false;datOutfits();
 }finally{setBusy(false);datStatus();}
}
$('datFamily').onchange=()=>datOutfits();$('datOutfit').onchange=datStatus;
$('importDat').onclick=async()=>{
 if(state.busy)return;
 const {art,meta,fits}=datSelection();if(!fits||!art.length&&!meta.length)return;
 setBusy(true);
 const notices=[],extra=[];let n=0;
 // Read optional metadata separately, so a defective palette/list never blocks sprite extraction.
 for(const x of meta){
  try{extra.push({path:x.k,bytes:await FalloutDAT.entry(x.archive,x.entry)});}
  catch(e){notices.push(x.k+': '+e.message);}
 }
 const lazy=art.map(x=>({path:x.entry.path,size:x.entry.size,async arrayBuffer(){
  if(++n===1||n%12===0||n===art.length)$('importStatus').textContent='Reading '+n+' / '+art.length+' sprite files from DAT…';
  return FalloutDAT.entry(x.archive,x.entry);
 }}));
 state.fitted=false;state.metalSample=false;stopPlay();
 if(notices.length)state.notes.push(...notices);
 const before=state.assets.length,chosen=art[0]?.id?.model;
 const ok=await ingest([...extra,...lazy],{preferIncoming:true,alreadyBusy:true});
 if(ok){
  if(chosen&&state.assets.some(a=>a.model===chosen)){
   $('prefix').value=chosen.startsWith('@')?'ART':chosen.slice(0,2);loadModels(chosen);syncMode();refresh();
  }
  if(!before&&!state.assets.length&&art.length)$('importStatus').textContent='No valid indexed FRM art could be loaded. See Import details.';
 }
 datStatus();
 if(ok)$('datSummary').textContent='DAT import finished. '+(art.length?'Choose another outfit here to load more.':'Palette and critter list processed.');
};
async function routeImport(files,forceArt=false){
 const dat=files.filter(f=>/\.dat$/i.test(f.name)),rest=files.filter(f=>!/\.dat$/i.test(f.name));
 if(rest.length)await ingest(rest,{forceArt});
 if(dat.length)await scanDat(dat);
}
$('generalArt').onclick=()=>$('generalFiles').click();$('folder').onclick=()=>$('folderFiles').click();$('zip').onclick=()=>$('zipFiles').click();$('palette').onclick=()=>$('palFile').click();
$('openDat').onclick=()=>$('datFiles').click();
for(const id of ['folderFiles','zipFiles','datFiles','generalFiles'])$(id).onchange=async e=>{const input=e.target,f=[...input.files];try{if(f.length)await routeImport(f,id==='generalFiles')}finally{input.value=''}};
$('palFile').onchange=async e=>{try{if(e.target.files[0]){setPalette(new Uint8Array(await e.target.files[0].arrayBuffer()));$('importStatus').textContent='Custom palette loaded.';refresh()}}catch(e){$('importStatus').textContent=e.message}e.target.value=''};
$('standard').onclick=()=>{state.fitted=false;state.metalLoad=null;stopPlay();loadModels($('base').value);syncMode();setView('mix');$('exportStatus').textContent='';};
$('clear').onclick=()=>{stopPlay();datRecords=[];datPanel.hidden=true;state.fitted=false;state.metalSample=false;state.assets=[];autoMaskPrefix=null;autoMaskModel=null;customHF=false;HF.clear();builtinHF=null;NM.clear();builtinNM=null;$('hfImportStatus').textContent='Fitted masks are included. Import your own sprites to use them.';state.registered.clear();state.notes=[];writeMaskReferences();state.edits.clear();restoreSavedMasks();alignments.clear();state.history=[];reindex();$('importStatus').textContent='Imports and unsaved mask edits cleared.';$('importDetails').hidden=true;syncMode();};
$('operation').onchange=()=>{
 stopPlay();state.metalLoad=null;if(recolorMode())$('subject').value='base';else if($('maskMode').value==='none')$('maskMode').value='classic';syncMode();setView('mix');refresh();
};
$('protectPaste').onchange=refresh;
$('hfMaskOpen').onclick=()=>$('hfMaskFile').click();
$('hfMaskFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||state.busy)return;
 stopPlay();setBusy(true);$('hfImportStatus').textContent='Reading native Hero Female masks in this browser…';
 try{
  if(builtinHF)await builtinHF.catch(()=>{});
  const c=await HF.load(new Uint8Array(await f.arrayBuffer()),C);customHF=true;hfRuns.clear();
  $('maskMode').value='hf';state.fitted=false;state.metalSample=false;
  if(state.assets.some(a=>a.prefix==='HF')){$('prefix').value='HF';autoMaskPrefix='HF';loadModels($('base').value);}
  $('hfImportStatus').textContent=c.clips+' HF clips · '+c.poses+' poses · '+c.reviewed+' fully reviewed · '+c.scoped+' scoped · '+c.draft+' drafts. Open original HF sprites separately; reviewed only by default.';
 }catch(err){$('hfImportStatus').textContent=err.message;}finally{setBusy(false);syncMode();refresh();}
};
$('maskMode').onchange=()=>{stopPlay();failedMaskLoads.clear();metalFailures.clear();state.learnedLoad=null;state.metalLoad=null;state.metalSample=false;if(state.assets.length)loadModels($('base').value);syncMode();refresh()};
$('prefix').onchange=()=>{stopPlay();loadModels()};$('base').onchange=()=>{stopPlay();loadModels($('base').value)};$('action').onchange=()=>{stopPlay();onAction(0,0)};$('direction').onchange=()=>{stopPlay();onDirection(0)};$('frame').onchange=()=>{stopPlay();refresh()};
$('part').onchange=()=>{toggleFitPick(false);$('fitColor').value='near';if(recolorMode())recolorSummary();refresh()};
$('sampleFit').onclick=()=>{toggleFitPick(!state.fitPicking);$('pixel').textContent=state.fitPicking?'Tap a sprite pixel to sample its indexed color.':'Color picking cancelled.'};
$('showMarks').onclick=()=>{state.showMarks=!state.showMarks;$('showMarks').setAttribute('aria-pressed',String(state.showMarks));draw()};$('subject').onchange=()=>setView($('subject').value==='donor'?'donor':'base');
for(const e of document.querySelectorAll('[data-view]'))e.onclick=()=>{if(e.dataset.view==='donor')$('subject').value='donor';else $('subject').value='base';setView(e.dataset.view)};
for(const e of document.querySelectorAll('[data-brush]'))e.onclick=()=>{toggleFitPick(false);state.brush=Number(e.dataset.brush);for(const b of document.querySelectorAll('[data-brush]'))b.setAttribute('aria-pressed',String(b===e))};
for(const id of ['grid','outline','uncertain'])$(id).onclick=()=>{state[id]=!state[id];$(id).setAttribute('aria-pressed',String(state[id]));draw()};
$('undo').onclick=()=>{if(state.history.length){const [k,v,prior]=state.history.pop();state.edits.set(k,v);if(prior)alignments.set(k,prior);else alignments.delete(k);refresh();$('maskUpdateStatus').textContent='Last mask edit undone.'}};
for(const b of document.querySelectorAll('[data-mask-nudge]'))b.onclick=()=>nudgeMask(...b.dataset.maskNudge.split(',').map(Number));
$('resetMaskAlignment').onclick=()=>nudgeMask(0,0,true);
$('updateMask').onclick=()=>{
 if(!paintable()||state.busy)return;
 const data=JSON.stringify(project());
 if(data.length>2e6||[...state.edits.values()].reduce((n,e)=>n+e.size,0)>160000){$('maskUpdateStatus').textContent='Too many edits for one recipe. Export your current sprites or save smaller sets of edits.';return;}
 try{localStorage.setItem(localMaskKey,data);$('maskUpdateStatus').textContent='Mask changes saved in this browser. Save recipe to use them on another device.';}
 catch{save(data,'critter-mixer-mask-edits.json','application/json');$('maskUpdateStatus').textContent='Browser storage is unavailable. Saved a recipe you can reopen with Load recipe.';}
};
$('playPair').onclick=()=>{
 if(state.timer){stopPlay();return;}
 const pair=PAIR[$('action').value],d=Number($('direction').value);if(!state.fitted||!pair)return;
 $('playPair').textContent='Pause pair';$('playPair').setAttribute('aria-pressed','true');
 let clip=0,i=0;
 function step(){
  const action=pair[clip],a=state.index.get(key(walkModels.base,action,d));
  if($('action').value!==action){$('action').value=action;onAction(d,i);}
  else{$('frame').value=String(i);refresh();}
  const seq=a.frm.dirs[d],fps=a.frm.fps||10;
  if(++i>=seq.length){clip=(clip+1)%pair.length;i=0;}
  state.timer=setTimeout(step,1000/fps);
 }
 step();
};
$('play').onclick=()=>{
 if(state.timer){stopPlay();return}
 const q=active(),n=$('frame').options.length;if(!q||n<2)return;
 const runwayKey=key(q.a.model,q.a.action,q.d);
 if(preview.run!==runwayKey){preview.run=runwayKey;preview.cycle=0;}
 $('play').textContent='Pause';$('play').setAttribute('aria-pressed','true');
 state.timer=setInterval(()=>{
  const next=($('frame').selectedIndex+1)%n;
  if(preview.travel&&MixerPreview.isTravel(q.a.action)&&!next)preview.cycle=(preview.cycle+1)%MixerPreview.cycles;
  $('frame').selectedIndex=next;refresh();
 },1000/Math.max(1,q.a.frm.fps||10));
};
$('includeOriginals').onchange=syncMode;$('export').onclick=exportAll;$('saveProject').onclick=()=>save(JSON.stringify(project()),'critter-mixer-recipe.json','application/json');$('restoreProject').onclick=()=>$('projectFile').click();$('projectFile').onchange=e=>{if(e.target.files[0])restore(e.target.files[0]);e.target.value=''};

restoreSavedMasks();
initRecolor();
