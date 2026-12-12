export const values=Object.freeze({p:1,n:3,b:3,r:5,q:9,k:0});
export function capturedMaterial(history){const result={w:{pieces:[],points:0},b:{pieces:[],points:0}};for(const m of history){if(m.captured&&values[m.captured]!==undefined&&result[m.color]){result[m.color].pieces.push(m.captured);result[m.color].points+=values[m.captured];}}for(const c of ['w','b'])result[c].pieces.sort((a,b)=>values[b]-values[a]);return result;}
export function elo(a,b,score,k=32){return Math.round(k*(score-1/(1+10**((b-a)/400))));}
export const rankTiers=Object.freeze([{min:-Infinity,name:'Aprendiz'},{min:300,name:'Escudeiro'},{min:600,name:'Soldado'},{min:1000,name:'Cavaleiro'},{min:1300,name:'Barão'},{min:1500,name:'Visconde'},{min:1700,name:'Conde'},{min:1900,name:'Marquês'},{min:2100,name:'Duque'},{min:2300,name:'Príncipe'},{min:2500,name:'Rei'},{min:2700,name:'Imperador'}].map(Object.freeze));
export function rankName(r){return Number.isFinite(r)?[...rankTiers].reverse().find(t=>r>=t.min).name:'Não classificado';}
export function resultKind(winner,human){return !winner?'draw':human&&human!==winner?'defeat':'victory';}

export const RESULT_LIMIT=500;
// Fixed UTC transition; historical results retain the original starting rating and K.
export const RATING_CUTOVER=Date.UTC(2026,11,13,0,0,0);
export const INITIAL_ELO=600;
export function ratingK(p){return !p.legacy&&p.games<10?80:!p.legacy&&p.games<30?40:p.elo>=2400?16:32;}
export function ratingTitle(p){return !p?'Não classificado':p.provisional?'Em classificação':rankName(p.elo);}
export function replayRatings(rows){const ratings=Object.create(null);for(const [id,r] of Object.entries(rows||{}).sort((a,b)=>a[1].completedAt-b[1].completedAt||a[0].localeCompare(b[0]))){if(!r.white||!r.black||r.white===r.black||![0,.5,1].includes(r.score)||!Number.isFinite(r.completedAt))continue;const legacy=r.completedAt<RATING_CUTOVER,initial=()=>({elo:legacy?1200:INITIAL_ELO,games:0,wins:0,draws:0,losses:0,legacy,provisional:!legacy});const a=ratings[r.white]??=initial(),b=ratings[r.black]??=initial();const da=elo(a.elo,b.elo,r.score,legacy?32:ratingK(a)),db=legacy?-da:elo(b.elo,a.elo,1-r.score,ratingK(b));for(const [p,score,delta] of [[a,r.score,da],[b,1-r.score,db]]){p.elo=legacy?p.elo+delta:Math.max(100,p.elo+delta);p.games++;p.wins+=Number(score===1);p.draws+=Number(score===.5);p.losses+=Number(score===0);p.provisional=!p.legacy&&p.games<10;}}return ratings;}

export async function resultProof(game,ending=null){if((!game.isGameOver()&&!ending)||!game.history().length)return null;const moves=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(moves.join(' ')+(ending?' | '+ending.kind+' '+ending.by+' '+ending.ply:'')))),b=>b.toString(16).padStart(2,'0')).join('');return {score:ending?ending.score:game.isCheckmate()?(game.turn()==='w'?0:1):.5,ply:moves.length,digest};}
