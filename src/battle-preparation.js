// Bounded, serial GPU preparation. Asset loading can run concurrently.
export function createPreparationQueue({load,warm,canWarm=()=>true,delay=()=>new Promise(r=>setTimeout(r,0)),onState=()=>{}}){
 const entries=new Map();let tail=Promise.resolve(),closed=false;
 function prepare(type){
  if(closed)return Promise.reject(Error('Preparation closed'));
  if(entries.has(type))return entries.get(type);
  const started=performance.now(),loaded=Promise.resolve().then(()=>load(type));
  // Attach rejection immediately even while other GPU work is queued.
  loaded.catch(()=>{});
  const task=tail.then(async()=>{const asset=await loaded;const loadMs=Math.round(performance.now()-started);if(closed)throw Error('Preparation closed');
   await delay();if(closed)throw Error('Preparation closed');
   let gpu='deferred',gpuMs=0;
   if(canWarm()){const start=performance.now();try{await warm(asset);gpu='ready';}catch(e){gpu='fallback';console.warn('Battle GPU preparation',e);}gpuMs=Math.round(performance.now()-start);}
   if(closed)throw Error('Preparation closed');onState(type,{gpu,gpuMs,loadMs});return asset;
  });
  tail=task.catch(()=>{});entries.set(type,task);task.catch(()=>{if(entries.get(type)===task)entries.delete(type);});return task;
 }
 return {prepare,close(){closed=true;entries.clear();},size(){return entries.size;}};
}
