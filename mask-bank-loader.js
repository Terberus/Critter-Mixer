/* Fetch small labels-only archives once and decode only the requested clip. */
const maskBankResponse=(()=>{
 const banks=new Set(['metal-reference-v1','leather-fitted-v1','maxx-fitted-v1','vault-fitted-v1','learned-05','backpack-fitted-v1']);
 const bytesByBank=new Map();
 return async function(path){
  const m=/^([a-z0-9-]+)\/([A-Za-z0-9-]+\.json)$/.exec(path);
  if(!m||!banks.has(m[1]))return new Response(null,{status:404});
  const [,bank,name]=m;
  if(!bytesByBank.has(bank)){
   const pending=(async()=>{
    const r=await fetch(bank+'.zip');
    if(!r.ok)throw Error('Could not load '+bank+' mask archive ('+r.status+').');
    return new Uint8Array(await r.arrayBuffer());
   })().catch(e=>{bytesByBank.delete(bank);throw e;});
   bytesByBank.set(bank,pending);
  }
  const bytes=await bytesByBank.get(bank),warnings=[];
  const files=await MixerCore.readZip(bytes,n=>n===name,warnings);
  if(warnings.length)throw Error(warnings[0]);
  return files.length===1 ? new Response(files[0].bytes,{headers:{'Content-Type':'application/json'}}) : new Response(null,{status:404});
 };
})();
