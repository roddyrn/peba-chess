import {currentLanguage} from './i18n.js';
import {replayRatings,RESULT_LIMIT} from './ranking.js';
import defaults from './firebase-config.js';
import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth,signInAnonymously,setPersistence,browserLocalPersistence,EmailAuthProvider,linkWithCredential,signInWithEmailAndPassword,sendPasswordResetEmail,sendEmailVerification,signOut,connectAuthEmulator,reload} from 'firebase/auth';
import {getDatabase,connectDatabaseEmulator,ref,get,set,onValue,onDisconnect,serverTimestamp,push,remove,query,orderByChild,startAt,endBefore,limitToLast} from 'firebase/database';
const emulator=location.hostname==='127.0.0.1'&&location.port==='4173';
const config=emulator?{apiKey:'demo-peba-key',authDomain:'demo-peba-chess.firebaseapp.com',databaseURL:'https://demo-peba-chess-default-rtdb.firebaseio.com',projectId:'demo-peba-chess',appId:'demo-peba-app'}:{...defaults,...Object.fromEntries(Object.entries({apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,databaseURL:import.meta.env.VITE_FIREBASE_DATABASE_URL,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID}).filter(([,v])=>v))};
export const configured=Boolean(config.apiKey&&config.authDomain&&config.databaseURL&&config.projectId&&config.appId);
let pending,guestPending;
export function connect(){if(!pending)pending=init().catch(e=>{pending=null;throw e});return pending}
export async function connectGuest(){const client=await connect();if(client.uid)return client;if(!guestPending)guestPending=client.startGuest().finally(()=>{guestPending=null});return guestPending;}
async function init(){
 if(!configured)throw Error('Firebase não configurado. Verifique VITE_FIREBASE_API_KEY no ambiente de compilação.');
 const app=getApps().length?getApp():initializeApp(config),auth=getAuth(app);
 const db=getDatabase(app);if(emulator&&!auth.emulatorConfig){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectDatabaseEmulator(db,'127.0.0.1',9000);}auth.languageCode=currentLanguage()==='pt'?'pt-BR':currentLanguage();
 await auth.authStateReady();try{await setPersistence(auth,browserLocalPersistence);}catch(e){console.warn('Persistent authentication unavailable',e);}
 const user=auth.currentUser;const requireUser=()=>{if(!user||auth.currentUser?.uid!==user.uid)throw Error('Entre em uma conta ou inicie uma partida online.');return user.uid;};
 const rr=id=>ref(db,'gamesV2/'+id);const lobbyQuery=()=>query(ref(db,'lobbyV2'),orderByChild('expiresAt'),limitToLast(50));
 const normalize=r=>{if(!r)return null;const moves=r.moves||{};const ply=Object.keys(moves).filter(k=>moves[k]).length;return {...r,moves,ply,turn:ply%2?'b':'w'}};
 async function allResults(){const rows=Object.create(null);let cursor=null;for(;;){const q=query(ref(db,'clubResultsV1'),orderByChild('completedAt'),...(cursor?[endBefore(cursor.time,cursor.id)]:[]),limitToLast(RESULT_LIMIT));const snap=await get(q);let first=null,count=0;snap.forEach(child=>{const row=child.val();first??={time:row.completedAt,id:child.key};rows[child.key]=row;count++;});if(count<RESULT_LIMIT)break;if(!first||first.id===cursor?.id)throw Error('Paginação do ranking inválida');cursor=first;}return rows;}let ratingCache=null;const rankings=async(force=false)=>{if(force||!ratingCache||Date.now()-ratingCache.time>15000){const rows=await allResults();ratingCache={time:Date.now(),ratings:replayRatings(rows)};}return ratingCache.ratings;};
 return {uid:user?.uid||null,
 async startGuest(){if(!auth.currentUser)await signInAnonymously(auth);pending=null;return connect();},
 async refreshIdentity(){if(user&&auth.currentUser?.uid===requireUser())await reload(auth.currentUser);return this.identity();},
 identity(){const current=auth.currentUser;return {uid:current?.uid||null,anonymous:current?.isAnonymous||false,email:current?.email||'',verified:current?.emailVerified||false};},
 async protect(email,password){if(auth.currentUser?.uid!==requireUser()||!auth.currentUser.isAnonymous)throw Error('Conta já protegida ou sessão alterada.');const uid=requireUser(),current=auth.currentUser;try{const result=await linkWithCredential(current,EmailAuthProvider.credential(email,password));if(result.user.uid!==uid||auth.currentUser?.uid!==uid||result.user.isAnonymous)throw Error('Identidade divergente');return uid;}catch(e){/* A response can be lost after a successful link; reconcile without signing out or creating a second account. */if(e?.code==='auth/network-request-failed'||e?.code==='auth/provider-already-linked'){try{await reload(current);}catch{}if(auth.currentUser?.uid===uid&&!auth.currentUser.isAnonymous&&auth.currentUser.email?.toLowerCase()===email.toLowerCase())return uid;}throw e;}},
 async verifyEmail(){if(auth.currentUser?.uid!==requireUser())throw Error('Sessão alterada');auth.languageCode=currentLanguage()==='pt'?'pt-BR':currentLanguage();await sendEmailVerification(auth.currentUser);},
 async recover(email,password){await signInWithEmailAndPassword(auth,email,password);pending=null;return connect();},
 async resetPassword(email){auth.languageCode=currentLanguage()==='pt'?'pt-BR':currentLanguage();await sendPasswordResetEmail(auth,email);},
 async guest(){await signOut(auth);pending=null;return connect();},
 async profile(uid=user?.uid){if(!uid)return null;return (await get(ref(db,'profilesV1/'+uid))).val()||null;},
 async achievementDetails(){const uid=requireUser();return (await get(ref(db,'achievementDetailsV1/'+uid))).val()||{};},
 async saveAchievementDetails(details){const uid=requireUser();await Promise.all(Object.entries(details).map(async ([id,value])=>{const p=ref(db,'achievementDetailsV1/'+uid+'/'+id);if((await get(p)).exists())return;try{await set(p,value);}catch(e){if(!(await get(p)).exists())throw e;}}));},
 async achievements(){const uid=requireUser();return Object.keys((await get(ref(db,'achievementsV1/'+uid))).val()||{});},
 async saveAchievements(ids){const uid=requireUser();await Promise.all(ids.map(async id=>{const p=ref(db,'achievementsV1/'+uid+'/'+id);if((await get(p)).exists())return;try{await set(p,true);}catch(e){if(!(await get(p)).exists())throw e;}}));},
 async saveProfile(name){await set(ref(db,'profilesV1/'+requireUser()),{name});},
 async rating(uid=user?.uid){if(!uid)return null;return (await rankings())[uid]||null;},
 async leaderboard(){return Object.fromEntries(Object.entries(await rankings(true)).sort((a,b)=>b[1].elo-a[1].elo||a[0].localeCompare(b[0])).slice(0,50));},
 async publishOfflineReceipt(id,receipt){
  const uid=requireUser();if(!auth.currentUser?.email||auth.currentUser.isAnonymous)throw Error('Entre na conta protegida utilizada na partida.');
  const color=receipt.white===uid?'white':receipt.black===uid?'black':null;
  if(!color||receipt.white===receipt.black||!/^offline-[0-9a-f-]{36}$/.test(id))throw Error('Identidade offline divergente.');
  const same=(a,b)=>!!a&&['white','black','score','ply','digest'].every(k=>a[k]===b[k]);
  const p=ref(db,'offlineReceiptsV1/'+id+'/'+color),group=ref(db,'offlineReceiptsV1/'+id);
  const existing=(await get(group)).val();
  if(existing?.[color]&&!same(existing[color],receipt))throw Error('Confirmação offline anterior divergente.');
  if(!existing?.[color])try{await set(p,receipt);}catch(e){if(!same((await get(p)).val(),receipt))throw e;}
  const both=(await get(group)).val();if(!both?.white||!both?.black)return false;
  if(!same(both.white,receipt)||!same(both.black,receipt))throw Error('Confirmações offline divergentes.');
  const ledger=ref(db,'clubResultsV1/'+id);let saved=(await get(ledger)).val();
  if(!saved){try{await set(ledger,{...receipt,completedAt:serverTimestamp()});}catch(e){saved=(await get(ledger)).val();if(!same(saved,receipt))throw e;}}
  else if(!same(saved,receipt))throw Error('Resultado offline anterior divergente.');
  ratingCache=null;return true;
 },
 async confirmResult(id,proof){const p=ref(db,'gamesV2/'+id+'/confirmations/'+requireUser()),existing=(await get(p)).val();if(existing){if(existing.digest!==proof.digest||existing.ply!==proof.ply||existing.score!==proof.score)throw Error('Confirmação anterior divergente');return;}try{await set(p,proof);}catch(e){const saved=(await get(p)).val();if(!saved||saved.digest!==proof.digest||saved.ply!==proof.ply||saved.score!==proof.score)throw e;}},
 async publishResult(id,r,proof){const a=r.confirmations?.[r.white],b=r.confirmations?.[r.black];if(!a||!b||[a,b].some(x=>x.digest!==proof.digest||x.ply!==proof.ply||x.score!==proof.score))return false;const p=ref(db,'clubResultsV1/'+id);if(!(await get(p)).exists())try{await set(p,{white:r.white,black:r.black,...proof,completedAt:serverTimestamp()});}catch(e){if(!(await get(p)).exists())throw e;}ratingCache=null;return true;},
 async create(name,control='0',visibility='private'){const id=crypto.randomUUID();await set(rr(id),{white:requireUser(),whiteName:name,createdAt:serverTimestamp(),visibility:visibility==='public'?'public':'private',...(control!=='0'?{control}:{})});return id},
 async join(id){const r=(await get(rr(id))).val();if(!r)throw Error('Sala inexistente.');if(r.white===requireUser()||r.black===requireUser()){if(r.black&&r.control&&!r.startedAt){try{await set(ref(db,'gamesV2/'+id+'/startedAt'),serverTimestamp());}catch(e){if(!(await get(ref(db,'gamesV2/'+id+'/startedAt'))).exists())throw e;}return normalize((await get(rr(id))).val());}return normalize(r);}if(r.black)throw Error('Sala ocupada.');await set(ref(db,'gamesV2/'+id+'/black'),requireUser());if(r.control)await set(ref(db,'gamesV2/'+id+'/startedAt'),serverTimestamp());return normalize((await get(rr(id))).val())},
 watchLobby(fn,err){return onValue(lobbyQuery(),s=>fn(s.val()||{}),err)},
 async checkLobby(){return (await get(lobbyQuery())).val()||{}},
 async advertise(id,name){const p=ref(db,'lobbyV2/'+id);let active=true,queue=Promise.resolve();const refresh=()=>{queue=queue.then(async()=>{if(!active)return;await onDisconnect(p).remove();if(active)await set(p,{name,expiresAt:Date.now()+120000})}).catch(console.warn)};const unsub=onValue(ref(db,'.info/connected'),s=>{if(s.val())refresh()});const timer=setInterval(refresh,45000);return async()=>{active=false;clearInterval(timer);unsub();await queue;await remove(p);await onDisconnect(p).cancel()}},
 watch(id,fn,err){return onValue(rr(id),s=>fn(normalize(s.val())),err)},
 connection(fn){return onValue(ref(db,'.info/connected'),s=>fn(s.val()===true))},
 async offerRematch(id){await set(ref(db,'gamesV2/'+id+'/rematchOffer'),requireUser());},
 async acceptRematch(id){await set(ref(db,'gamesV2/'+id+'/rematchAccept'),requireUser());},
 async linkRematch(id,next){await set(ref(db,'gamesV2/'+id+'/rematch'),next);},
 async action(id,kind,ply){const uid=requireUser();await set(ref(db,'gamesV2/'+id+'/actions/'+uid),{kind,ply});},
 async end(id,kind,ply){await set(ref(db,'gamesV2/'+id+'/ending'),{kind,ply,by:requireUser()});},
 watchTime(fn){return onValue(ref(db,'.info/serverTimeOffset'),s=>fn(Number(s.val())||0));},
 async play(id,expected,m,clock=null){const n=expected+1;await set(ref(db,'gamesV2/'+id+'/moves/'+n),{number:n,previous:String(expected),by:requireUser(),from:m.from,to:m.to,...(clock?{at:clock.at,wms:clock.w,bms:clock.b}:{}),...(m.promotion?{promotion:m.promotion}:{})})},
 async presence(id){const p=push(ref(db,'presenceV2/'+id+'/'+requireUser()));let active=true,queue=Promise.resolve();const unsub=onValue(ref(db,'.info/connected'),s=>{if(!s.val())return;queue=queue.then(async()=>{if(!active)return;await onDisconnect(p).remove();if(active)await set(p,true)}).catch(console.warn)});return async()=>{active=false;unsub();await queue;await remove(p);await onDisconnect(p).cancel()}},
 watchPresence(id,fn,err){return onValue(ref(db,'presenceV2/'+id),s=>fn(s.val()||{}),err)}
 };
}
