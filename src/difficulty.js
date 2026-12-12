import {Chess} from 'chess.js';
export const difficultyProfiles=Object.freeze({
'1':{target:'300–500',ms:90,depth:3,noise:440,attention:.12,engineChance:.12},
'2':{target:'600–850',ms:150,depth:5,noise:230,attention:.4,engineChance:.35},
'3':{target:'1000–1300',ms:350,depth:8,noise:90,attention:.8,engineChance:.75},
'4':{target:'1500–1800',ms:650,depth:12,elo:1650},
'5':{target:'2000–2300',ms:1200,depth:16,elo:2150},
'6':{target:'2500–2800',ms:1800,depth:19,elo:2650},
'7':{target:'Máximo',ms:3000,depth:24}
});
const val={p:100,n:320,b:330,r:500,q:900,k:0};
const key=m=>m.from+m.to+(m.promotion||'');
const center=s=>7-Math.abs(s.charCodeAt(0)-100.5)-Math.abs(Number(s[1])-4.5);
export function humanCandidates(fen,level,rng=Math.random){const g=new Chess(fen),p=difficultyProfiles[level],moves=g.moves({verbose:true});return moves.map(m=>{let score=(val[m.captured]||0)*.85+((val[m.promotion]||0)-(m.promotion?100:0))+(center(m.to)-center(m.from))*9; if(['n','b'].includes(m.piece)&&['1','8'].includes(m.from[1]))score+=22;if(m.flags.includes('k')||m.flags.includes('q'))score+=30;g.move(m);if(g.isCheckmate())score+=rng()<p.attention?10000:70;else if(rng()<p.attention){const replies=g.moves({verbose:true});score-=Math.max(0,...replies.map(x=>x.captured?(val[x.captured]||0)*.85:0));}g.undo();score+=(rng()-.5)*p.noise;return {move:m,score};}).sort((a,b)=>b.score-a.score);}
export async function opponentMove(engine,fen,level,history=[],rng=Math.random){const p=difficultyProfiles[level]||difficultyProfiles['3'];const result=await engine.search(fen,level,history,{opponent:true,multiPV:p.noise?4:1});if(!p.noise||rng()<p.engineChance)return {...result,policy:'engine'};const candidates=humanCandidates(fen,level,rng);if(!candidates.length)return result;const g=new Chess(fen),chosen=candidates[0].move;const lines=result.lines||[],same=lines.find(x=>key(x.pv[0])===key(chosen));return {...result,move:{from:chosen.from,to:chosen.to,...(chosen.promotion?{promotion:chosen.promotion}:{})},score:result.score,chosenScore:same?.score||null,policy:'human'};}
export function seededRandom(seed=1){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};}
