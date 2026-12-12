import {Chess} from 'chess.js';
const values={p:1,n:3,b:3,r:5,q:9,k:100};
const names={p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'};
const squares=Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(8-Math.floor(i/8)));
const other=c=>c==='w'?'b':'w';
export function tacticalOpportunities(fen){
 const g=new Chess(fen),color=g.turn(),enemy=other(color),out=[];
 for(const m of g.moves({verbose:true})){
  const next=new Chess(fen);next.move(m);
  const base={move:{from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})},san:m.san,marks:[m.from,m.to],targets:[],arrows:[[m.from,m.to]],priority:0};
  const add=(title,description,priority,extra={})=>out.push({...base,title,description,priority,...extra});
  if(m.flags.includes('k')||m.flags.includes('q')){const rank=m.from[1],king=m.flags.includes('k');add('Roque '+(king?'pequeno':'grande'),'Proteja o rei e desenvolva a torre em um único lance.',70,{arrows:[[m.from,m.to],[(king?'h':'a')+rank,(king?'f':'d')+rank]],marks:[m.from,(king?'h':'a')+rank]});}
  if(m.flags.includes('e'))add('En passant','Capture o peão que acabou de avançar duas casas. A oportunidade expira neste turno.',85,{targets:[m.to[0]+m.from[1]]});
  if(m.promotion)add('Promoção','Transforme o peão ao alcançar a última fileira.',80);
  if(next.isCheckmate()){add('Xeque-mate imediato','O adversário não tem nenhuma resposta legal.',100,{targets:squares.filter(s=>next.get(s)?.type==='k'&&next.get(s)?.color===enemy)});continue;}
  const attacked=squares.filter(s=>{const p=next.get(s);return p?.color===enemy&&values[p.type]>=3&&next.attackers(s,color).includes(m.to);});
  if(attacked.length>=2)add(m.piece==='n'?'Garfo de cavalo':'Ataque duplo','A peça ameaça '+attacked.map(s=>names[next.get(s).type]+' em '+s).join(' e ')+'. O adversário pode defender ou capturar a peça; avalie a resposta.',60,{targets:attacked,arrows:[...base.arrows,...attacked.map(s=>[m.to,s])]});
  const discovered=[];
  for(const s of squares){const p=next.get(s);if(p?.color!==enemy||values[p.type]<5)continue;for(const a of next.attackers(s,color)){if(a===m.to||g.attackers(s,color).includes(a))continue;const attacker=next.get(a);if(attacker&&['b','r','q'].includes(attacker.type))discovered.push([a,s]);}}
  if(discovered.length)add('Ataque descoberto','O movimento libera uma linha de ataque de outra peça. A vantagem depende da resposta adversária.',65,{targets:[...new Set(discovered.map(x=>x[1]))],marks:[m.from,...discovered.map(x=>x[0])],arrows:[...base.arrows,...discovered]});
 }
 return out.sort((a,b)=>b.priority-a.priority).slice(0,8);
}
export function previewLine(fen,moves){const g=new Chess(fen),frames=[{fen:g.fen(),san:''}];for(const move of moves){try{const m=g.move(move);frames.push({fen:g.fen(),san:m.san,from:m.from,to:m.to});}catch{break;}}return frames;}
