import defaults from './firebase-config.js';
import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth,signInAnonymously} from 'firebase/auth';
import {getDatabase,ref,get,set,onValue,runTransaction,onDisconnect,serverTimestamp} from 'firebase/database';
const config={...defaults,...Object.fromEntries(Object.entries({apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,databaseURL:import.meta.env.VITE_FIREBASE_DATABASE_URL,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID}).filter(([,v])=>v))};
export const configured=Object.values(config).every(Boolean);
export async function connect(){
 if(!configured)throw Error('Firebase ainda não configurado. Os modos locais continuam disponíveis.');
 const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app);const user=(await signInAnonymously(auth)).user;const db=getDatabase(app);
 const roomRef=id=>ref(db,'rooms/'+id);
 return {uid:user.uid,
 async create(name){const id=globalThis.crypto.randomUUID();await set(roomRef(id),{white:user.uid,whiteName:name,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),ply:0,turn:'w'});return id},
 async join(id,name){const existing=(await get(roomRef(id))).val();if(existing&&(existing.white===user.uid||existing.black===user.uid))return existing;const result=await runTransaction(roomRef(id),r=>{if(!r)return;if(r.white===user.uid||r.black===user.uid)return;if(r.black)return;return {...r,black:user.uid,blackName:name,updatedAt:serverTimestamp()}});if(!result.committed)throw Error('Sala inexistente ou ocupada.');return result.snapshot.val()},
 watch(id,fn,err){return onValue(roomRef(id),s=>fn(s.val()),err)},
 async play(id,expected,m){const result=await runTransaction(roomRef(id),r=>{if(!r||!r.black||r.ply!==expected||(r.turn==='w'?r.white:r.black)!==user.uid)return;return {...r,ply:r.ply+1,turn:r.turn==='w'?'b':'w',moves:{...(r.moves||{}),[String(r.ply+1)]:{from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})}},updatedAt:serverTimestamp()}});if(!result.committed)throw Error('Jogada não sincronizada. Aguarde a atualização.');},
 async presence(id){const p=ref(db,'presence/'+id+'/'+user.uid);await onDisconnect(p).remove();await set(p,true);return async()=>{await onDisconnect(p).cancel();await set(p,null)}}
 };
}
