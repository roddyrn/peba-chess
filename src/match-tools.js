import {Chess} from 'chess.js';
export const timeControls={'0':null,'1+0':[60,0],'3+2':[180,2],'5+0':[300,0],'10+5':[600,5],'30+0':[1800,0]};
export function newClock(control,now=Date.now()){const v=timeControls[control];return v?{w:v[0]*1000,b:v[0]*1000,inc:v[1]*1000,at:now,turn:'w'}:null;}
export function remaining(clock,now=Date.now()){if(!clock)return null;return {...clock,[clock.turn]:Math.max(0,clock[clock.turn]-Math.max(0,now-clock.at))};}
export function advanceClock(clock,color,now=Date.now()){if(!clock)return null;if(clock.turn!==color)throw Error('Clock turn mismatch');const c=remaining(clock,now);if(c[color]===0)return c;return {...c,[color]:c[color]+c.inc,turn:color==='w'?'b':'w',at:now};}
export function clockLabel(ms){const s=Math.ceil(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
export function replaySnapshot(s){if(!s||!['local','computer'].includes(s.mode)||!['w','b'].includes(s.color)||!Array.isArray(s.moves)||s.moves.length>1000)throw Error('Invalid saved game');const g=new Chess();for(const m of s.moves)g.move(m);return g;}
export function importPGN(text){if(typeof text!=='string'||text.length>150000)throw Error('Invalid PGN');const g=new Chess();g.loadPgn(text,{strict:false});if(!g.history().length)throw Error('Empty PGN');return g;}
export function quality(loss){return loss===null?'Indeterminado':loss>=250?'Erro grave':loss>=120?'Erro':loss>=60?'Imprecisão':loss<=15?'Excelente lance':'Bom lance';}
export function accuracy(losses){const valid=losses.filter(v=>Number.isFinite(v)&&v>=0);return valid.length?Math.round(valid.reduce((a,v)=>a+100*Math.exp(-v/180),0)/valid.length):null;}

// Reconstruct a synchronized clock exclusively from committed server timestamps.
export function onlineClock(room){if(!room?.black||!room.startedAt||!timeControls[room.control])return null;let c=newClock(room.control,room.startedAt);for(let i=1;i<=room.ply;i++){const m=room.moves[i];if(!Number.isFinite(m.at)||m.at<c.at)return null;const next=advanceClock(c,c.turn,m.at);if(next.turn===c.turn||next.w!==m.wms||next.b!==m.bms)return null;c=next;}return c;}
export function onlineOutcome(room){const end=room?.ending;if(!end)return null;if(end.kind==='resign')return {reason:'Desistência',winner:end.by===room.white?'b':'w'};if(end.kind==='draw')return {reason:'Empate por acordo',winner:null};if(end.kind==='flag')return {reason:'Tempo esgotado',winner:room.turn==='w'?'b':'w'};return null;}
