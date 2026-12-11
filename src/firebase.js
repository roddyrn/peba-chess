import defaults from './firebase-config.js';
import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth,signInAnonymously,setPersistence,browserLocalPersistence} from 'firebase/auth';
import {getDatabase,ref,get,set,onValue,onDisconnect,serverTimestamp,push,remove,query,orderByChild,startAt,limitToLast} from 'firebase/database';
const config={...defaults,...Object.fromEntries(Object.entries({apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,databaseURL:import.meta.env.VITE_FIREBASE_DATABASE_URL,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID}).filter(([,v])=>v))};
export const configured=Object.values(config).every(Boolean);
let pending;
export function connect(){if(!pending)pending=init().catch(e=>{pending=null;throw e});return pending}
async function init(){
 if(!configured)throw Error('Firebase não configurado.');
 const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app);
 await auth.authStateReady();try{await setPersistence(auth,browserLocalPersistence);}catch(e){console.warn('Persistent authentication unavailable',e);}
 const user=auth.currentUser||(await signInAnonymously(auth)).user,db=getDatabase(app);
 const rr=id=>ref(db,'gamesV2/'+id);const lobbyQuery=()=>query(ref(db,'lobbyV2'),orderByChild('expiresAt'),limitToLast(50));
 const normalize=r=>{if(!r)return null;const moves=r.moves||{};const ply=Object.keys(moves).filter(k=>moves[k]).length;return {...r,moves,ply,turn:ply%2?'b':'w'}};
 return {uid:user.uid,
 async profile(uid=user.uid){return (await get(ref(db,'profilesV1/'+uid))).val()||null;},
 async saveProfile(name){await set(ref(db,'profilesV1/'+user.uid),{name});},
 async rating(uid=user.uid){return (await get(ref(db,'ratingsV1/'+uid))).val()||null;},
 async leaderboard(){return (await get(query(ref(db,'ratingsV1'),orderByChild('elo'),limitToLast(50)))).val()||{};},
 async create(name){const id=crypto.randomUUID();await set(rr(id),{white:user.uid,whiteName:name,createdAt:serverTimestamp()});return id},
 async join(id){const r=(await get(rr(id))).val();if(!r)throw Error('Sala inexistente.');if(r.white===user.uid||r.black===user.uid)return normalize(r);if(r.black)throw Error('Sala ocupada.');await set(ref(db,'gamesV2/'+id+'/black'),user.uid);return normalize((await get(rr(id))).val())},
 watchLobby(fn,err){return onValue(lobbyQuery(),s=>fn(s.val()||{}),err)},
 async checkLobby(){return (await get(lobbyQuery())).val()||{}},
 async advertise(id,name){const p=ref(db,'lobbyV2/'+id);let active=true,queue=Promise.resolve();const refresh=()=>{queue=queue.then(async()=>{if(!active)return;await onDisconnect(p).remove();if(active)await set(p,{name,expiresAt:Date.now()+120000})}).catch(console.warn)};const unsub=onValue(ref(db,'.info/connected'),s=>{if(s.val())refresh()});const timer=setInterval(refresh,45000);return async()=>{active=false;clearInterval(timer);unsub();await queue;await remove(p);await onDisconnect(p).cancel()}},
 watch(id,fn,err){return onValue(rr(id),s=>fn(normalize(s.val())),err)},
 connection(fn){return onValue(ref(db,'.info/connected'),s=>fn(s.val()===true))},
 async play(id,expected,m){const n=expected+1;await set(ref(db,'gamesV2/'+id+'/moves/'+n),{number:n,previous:String(expected),by:user.uid,from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})})},
 async presence(id){const p=push(ref(db,'presenceV2/'+id+'/'+user.uid));let active=true,queue=Promise.resolve();const unsub=onValue(ref(db,'.info/connected'),s=>{if(!s.val())return;queue=queue.then(async()=>{if(!active)return;await onDisconnect(p).remove();if(active)await set(p,true)}).catch(console.warn)});return async()=>{active=false;unsub();await queue;await remove(p);await onDisconnect(p).cancel()}},
 watchPresence(id,fn,err){return onValue(ref(db,'presenceV2/'+id),s=>fn(s.val()||{}),err)}
 };
}
