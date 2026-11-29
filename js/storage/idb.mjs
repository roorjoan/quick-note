import {StorageUnavailableError as SE} from '../errors.mjs';
export function b({indexedDB: db=globalThis.indexedDB}={}){
function open(){return new Promise((resolve,reject)=>{if(!db) return reject(new SE());const req=db.open('quicknote',1);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains('state')) d.createObjectStore('state');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(new SE());req.onblocked=()=>reject(new SE());});}
function tx(mode,fn){return open().then((d)=>new Promise((resolve,reject)=>{const t=d.transaction('state',mode),req=fn(t.objectStore('state'));t.oncomplete=()=>{d.close();resolve(req&&req.result!==undefined?req.result:undefined);};t.onerror=()=>{d.close();reject(new SE());};t.onabort=()=>{d.close();reject(new SE());};}));}
return {read:(k)=>tx('readonly',(s)=>s.get(k)).then((v)=>typeof v==='string'?v:null),write:(k,v)=>tx('readwrite',(s)=>s.put(v,k)),remove:(k)=>tx('readwrite',(s)=>s.delete(k)),async isAvailable(){try{const d=await open();d.close();return true;}catch{return false;}}};
}
