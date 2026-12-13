import {expansion} from './achievement-expansion.js';
import {Chess} from 'chess.js';
import {identifyOpening} from './openings.js';
import {detectMove} from './tactics.js';
export const medals=Object.freeze({
 checkmate:['Xeque-mate','Checkmate','Jaque mate'],
 backrank:['Mate do corredor','Back-rank mate','Mate del pasillo'],
 smothered:['Mate sufocado','Smothered mate','Mate de la coz'],
 arabian:['Mate árabe','Arabian mate','Mate árabe'],
 kingqueen:['Mate de rei e dama','King and queen mate','Mate de rey y dama'],
 kingrook:['Mate de rei e torre','King and rook mate','Mate de rey y torre'],
 doublecheck:['Xeque duplo no mate','Double-check mate','Mate con jaque doble'],
 discovered:['Mate com xeque descoberto','Discovered-check mate','Mate con jaque descubierto'],
 promotion:['Mate por promoção','Promotion mate','Mate por promoción'],
 underpromotion:['Mate por subpromoção','Underpromotion mate','Mate por subpromoción'],
 castle:['Mate por roque','Castling mate','Mate por enroque'],
 enpassant:['Mate en passant','En passant mate','Mate al paso'],
 firstwin:['Primeira vitória','First victory','Primera victoria'],
 strategist:['Estrategista','Strategist','Estratega'],
 royaloffer:['Dama sacrificada','Queen offered','Dama entregada'],
 comeback:['Virada material','Material comeback','Remontada material'],
 guardian:['Guardião do Elo','Elo Guardian','Guardián del Elo'],
 archivist:['Cronista Real','Royal Chronicler','Cronista Real'],
 blindmaster:['Mestre da Memória','Memory Master','Maestro de la Memoria'],
 resilience:['Espírito Inabalável','Unbroken Spirit','Espíritu Inquebrantable'],
 triplecrown:['Tríplice Coroa','Triple Crown','Triple Corona'],
 invincible:['Marcha Imperial','Imperial March','Marcha Imperial'],
 ...Object.fromEntries(Object.entries(expansion).map(([id,item])=>[id,item.names]))
});
const named={'Mate do corredor':'backrank','Mate sufocado':'smothered','Mate árabe':'arabian','Mate de rei e dama':'kingqueen','Mate de rei e torre':'kingrook','Xeque duplo':'doublecheck','Xeque descoberto':'discovered','Promoção':'promotion','Subpromoção':'underpromotion','Roque pequeno':'castle','Roque grande':'castle','En passant':'enpassant'};
export function earnedMedals(moves,color){if(!moves.length||!['w','b'].includes(color))return [];const g=new Chess();try{for(const m of moves)g.move({from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})});}catch{return [];}const last=g.history({verbose:true}).at(-1);if(!g.isCheckmate()||last.color!==color)return [];const history=g.history({verbose:true}),extra=['firstwin'];if(identifyOpening(history))extra.push('strategist');if(history.some(m=>m.color!==color&&m.captured==='q'))extra.push('royaloffer');let balance=0,low=0;const v={p:1,n:3,b:3,r:5,q:9};for(const m of history){if(m.captured)balance+=(m.color===color?1:-1)*(v[m.captured]||0);low=Math.min(low,balance);}if(low<=-5&&balance>=0)extra.push('comeback');return [...new Set(['checkmate',...extra,...detectMove(last.before,last).map(t=>named[t.title]).filter(Boolean)])];}
const key=uid=>'peba-medals-v1:'+uid;
export function readMedals(uid='device'){try{const a=JSON.parse(localStorage.getItem(key(uid))||'[]');return Array.isArray(a)?a.filter(id=>Object.hasOwn(medals,id)):[];}catch{return [];}}
export function storeMedals(uid,ids){const old=readMedals(uid),fresh=[...new Set(ids)].filter(id=>Object.hasOwn(medals,id)&&!old.includes(id));try{localStorage.setItem(key(uid),JSON.stringify([...new Set([...old,...fresh])]));}catch{}return fresh;}

export function memoryMaster(s){return s?.kind==='memory'&&s.attempted>0&&s.correct===s.attempted&&s.errors===0&&s.hints===0&&s.assisted===0;}
export function advanceStreak(previous,id,outcome){const p=previous||{},seen=Array.isArray(p.seen)?p.seen:[];if(typeof id!=='string'||!id||!['victory','defeat','draw'].includes(outcome)||seen.includes(id))return {state:previous,ids:[]};const wins=outcome==='victory'?(Number(p.wins)||0)+1:0,losses=outcome==='defeat'?(Number(p.losses)||0)+1:0;return {state:{wins,losses,seen:[...seen,id]},ids:[...(wins>=3?['triplecrown']:[]),...(wins>=10?['invincible']:[]),...(losses>=3?['resilience']:[])]};}
export function recordStreak(uid,id,outcome){try{const k='peba-streak-v1:'+uid,p=JSON.parse(localStorage.getItem(k)||'null'),next=advanceStreak(p,id,outcome);if(next.state!==p)localStorage.setItem(k,JSON.stringify(next.state));return next.ids;}catch{return [];}}

// Recover only evidence attributable to the current identity. No inferred historical wins.
export function recoverableMedals(identity,streak){const ids=[];if(identity?.uid&&!identity.anonymous&&identity.email)ids.push('guardian');if(streak?.wins>=3)ids.push('triplecrown');if(streak?.wins>=10)ids.push('invincible');if(streak?.losses>=3)ids.push('resilience');return ids;}
export function readStreak(uid){try{return JSON.parse(localStorage.getItem('peba-streak-v1:'+uid)||'null');}catch{return null;}}
