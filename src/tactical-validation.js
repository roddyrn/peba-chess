import {Chess} from 'chess.js';
const uci=m=>m.from+m.to+(m.promotion||'');
const opposite=c=>c==='w'?'b':'w';
export function proveMate(fen,first,{maxPlies=5,maxNodes=6000,maxMs=180,history=[]}={}){
 const g=new Chess(history[0]?.before||fen);for(const m of history)g.move(m);if(g.fen()!==fen)return {status:'unknown',reason:'history mismatch',nodes:0};
 const attacker=g.turn();let nodes=0;const start=Date.now();
 function visit(depth){if(++nodes>maxNodes||Date.now()-start>maxMs)return null;if(g.isCheckmate())return g.turn()!==attacker;if(g.isDraw()||depth<=0)return false;const attack=g.turn()===attacker;let unknown=false;const moves=g.moves({verbose:true}).sort((a,b)=>Number(b.san.includes('#'))-Number(a.san.includes('#'))||Number(b.san.includes('+'))-Number(a.san.includes('+')));for(const m of moves){g.move(m);const result=visit(depth-1);g.undo();if(result===null)unknown=true;else if(attack&&result)return true;else if(!attack&&!result)return false;if(nodes>maxNodes||Date.now()-start>maxMs)return null;}return unknown?null:!attack;}
 let move;try{move=g.move(first);}catch{return {status:'illegal',nodes};}if(!move)return {status:'illegal',nodes};
 const result=visit(maxPlies-1);return {status:result===true?'proven':result===false?'not-proven':'unknown',nodes,maxPlies};
}
export function scoreValue(s){if(!s||!Number.isFinite(s.value))return null;return s.type==='mate'?Math.sign(s.value)*(100000-Math.min(999,Math.abs(s.value))):s.value;}
export function assessCandidate(best,candidate){const a=scoreValue(best?.score),b=scoreValue(candidate?.score);if(a===null||b===null)return {label:'Sem avaliação suficiente',kind:'unknown'};const depth=Math.min(best.depth||0,candidate.depth||0);if(depth<8)return {label:'Busca superficial · resultado inconclusivo',kind:'unknown',depth};const loss=Math.max(0,a-b);if(loss>=150)return {label:'Alternativa inferior na busca',kind:'inferior',loss,depth};if(loss<=40&&b>=50)return {label:'Favorável na busca limitada',kind:'favorable',loss,depth};return {label:'Variante condicional · sem vantagem comprovada',kind:'conditional',loss,depth};}
export function legalCaptureTargets(fen,first){const g=new Chess(fen);const m=g.move(first);if(!m)return [];const attacker=m.color;const answers=g.moves({verbose:true});return answers.map(reply=>{g.move(reply);const targets=g.moves({verbose:true}).filter(x=>x.captured&&x.from===m.to&&x.color===attacker).map(x=>x.to);g.undo();return {reply:uci(reply),targets};});}
