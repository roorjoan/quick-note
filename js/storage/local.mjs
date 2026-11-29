import { QuotaError as QE, StorageUnavailableError as SE } from '../errors.mjs';
function mapError(e){const n=e&&e.name?e.name:'';return n==='QuotaExceededError'||n==='NS_ERROR_DOM_QUOTA_REACHED'?new QE('Storage full. Export your notes, then delete some or empty the trash.'):new SE('Storage unavailable. Enable storage for this site and reload.');}
export function a({ storage=globalThis.localStorage }={}){function call(m,...args){try{return storage[m](...args);}catch(e){throw mapError(e);}}return {read:(k)=>call('getItem',k),write:(k,v)=>call('setItem',k,v),remove:(k)=>call('removeItem',k)};}
