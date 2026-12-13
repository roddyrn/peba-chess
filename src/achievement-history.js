// Immutable first-unlock evidence, separate from the legacy boolean catalog.
import {medals} from './achievements.js';
const modes=['computer','online','offline','local','account','pgn','school','recovery'];
const fields={matchId:128,opponent:100,level:80,color:1,move:24,opening:120,eco:8,control:24,outcome:16,white:100,black:100,event:120,line:512,fen:120,source:24,visibility:7};
export function cleanEvidence(input){if(!input||!modes.includes(input.mode)||!Number.isSafeInteger(input.at)||input.at<=0)return null;const out={mode:input.mode,at:input.at};for(const [k,max] of Object.entries(fields)){if(typeof input[k]==='string'&&input[k].trim())out[k]=input[k].slice(0,max);}for(const k of ['ply','elo','opponentElo','wins','losses','attempted','correct','errors','hints'])if(Number.isInteger(input[k])&&input[k]>=0&&input[k]<=100000)out[k]=input[k];return out;}
const key=uid=>'peba-medal-details-v1:'+uid;
export function readEvidence(uid){try{const raw=JSON.parse(localStorage.getItem(key(uid))||'{}');return Object.fromEntries(Object.entries(raw||{}).filter(([id])=>Object.hasOwn(medals,id)).map(([id,v])=>[id,cleanEvidence(v)]).filter(([,v])=>v));}catch{return {};}}
export function mergeEvidence(uid,incoming,{remote=false}={}){const old=readEvidence(uid);for(const [id,v] of Object.entries(incoming||{})){if(!Object.hasOwn(medals,id))continue;const clean=cleanEvidence(v);if(clean&&(!old[id]||remote))old[id]=clean;}try{localStorage.setItem(key(uid),JSON.stringify(old));}catch{}return old;}
export function recordEvidence(uid,ids,context){const clean=cleanEvidence(context);if(!clean)return readEvidence(uid);return mergeEvidence(uid,Object.fromEntries(ids.map(id=>[id,clean])));}
