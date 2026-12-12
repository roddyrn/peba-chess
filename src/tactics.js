import {Chess} from 'chess.js';
const values={p:1,n:3,b:3,r:5,q:9,k:100};
const names={p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'};
const squares=Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(8-Math.floor(i/8)));
const other=c=>c==='w'?'b':'w';
const xy=s=>['abcdefgh'.indexOf(s[0]),Number(s[1])-1];
const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?'abcdefgh'[x]+(y+1):null;
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const kingSquare=(g,c)=>squares.find(s=>g.get(s)?.color===c&&g.get(s)?.type==='k');
const adjacent=s=>{const [x,y]=xy(s);return directions.map(([dx,dy])=>at(x+dx,y+dy)).filter(Boolean);};
function rays(g,color){const found=[];for(const s of squares){const p=g.get(s);if(p?.color!==color||!['b','r','q'].includes(p.type))continue;const [x,y]=xy(s);for(const [dx,dy] of directions){if(p.type==='b'&&(!dx||!dy)||p.type==='r'&&dx&&dy)continue;const hit=[];for(let n=1;n<8;n++){const t=at(x+dx*n,y+dy*n);if(!t)break;const q=g.get(t);if(q)hit.push([t,q]);if(hit.length===2)break;}if(hit.length===2&&hit.every(([,q])=>q.color===other(color)))found.push({source:s,front:hit[0][0],back:hit[1][0],a:hit[0][1].type,b:hit[1][1].type});}}return found;}
export function attackMap(fen){const g=new Chess(fen);return Object.fromEntries(squares.map(s=>[s,{w:g.attackers(s,'w'),b:g.attackers(s,'b')} ]));}
export function matePattern(g,color){if(!g.isCheckmate())return null;const enemy=other(color),k=kingSquare(g,enemy),[x,y]=xy(k),checkers=g.attackers(k,color),near=adjacent(k),own=near.filter(s=>g.get(s)?.color===enemy),types=checkers.map(s=>g.get(s).type),corner=(x===0||x===7)&&(y===0||y===7);
 if(types.includes('n')&&own.length===near.length)return 'Mate sufocado';
 if(types.includes('r')&&corner&&near.some(s=>g.attackers(s,color).some(a=>g.get(a).type==='n')))return 'Possível mate árabe';
 if(types.some(t=>t==='r'||t==='q')&&y===(enemy==='w'?0:7)&&checkers.some(s=>xy(s)[1]===y)&&near.filter(s=>xy(s)[1]!==y).every(s=>g.get(s)?.color===enemy))return 'Mate do corredor';
 if(types.includes('b')&&near.some(s=>g.attackers(s,color).some(a=>g.get(a).type==='b'&&!checkers.includes(a))))return 'Mate com coordenação de bispos';
 if(types.some(t=>t==='r'||t==='q')&&near.some(s=>g.attackers(s,color).some(a=>['r','q'].includes(g.get(a).type)&&!checkers.includes(a))))return 'Mate com peças pesadas coordenadas';
 return 'Xeque-mate';
}
export function detectMove(fen,move,{strategic=true}={}){
 const g=new Chess(fen),next=new Chess(fen);let m;try{m=next.move(move);}catch{return [];}if(!m)return [];
 const color=m.color,enemy=other(color),out=[],king=kingSquare(next,enemy);
 const base={move:{from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})},san:m.san,marks:[m.from],targets:[],arrows:[[m.from,m.to]],priority:0};
 const add=(title,description,priority,extra={})=>out.push({...base,title,description,priority,...extra});
 if(m.flags.includes('k')||m.flags.includes('q')){const rank=m.from[1],short=m.flags.includes('k');add('Roque '+(short?'pequeno':'grande'),'Proteja o rei e desenvolva a torre.',70,{arrows:[[m.from,m.to],[(short?'h':'a')+rank,(short?'f':'d')+rank]],marks:[m.from,(short?'h':'a')+rank]});}
 if(m.flags.includes('e'))add('En passant','Capture o peão que avançou duas casas; a oportunidade expira neste turno.',85,{targets:[m.to[0]+m.from[1]]});
 if(m.promotion)add(m.promotion==='q'?'Promoção':'Subpromoção','Transforme o peão ao alcançar a última fileira.',80);
 if(next.isCheckmate())add(matePattern(next,color),'Não existe resposta legal ao xeque.',100,{targets:[king]});
 const attacked=squares.filter(s=>{const p=next.get(s);return p?.color===enemy&&values[p.type]>=3&&next.attackers(s,color).includes(m.to)&&!g.attackers(s,color).includes(m.from);});
 if(attacked.length>=2)add(m.piece==='n'?'Garfo de cavalo':'Ataque duplo','Novas ameaças simultâneas contra '+attacked.map(s=>names[next.get(s).type]+' em '+s).join(' e ')+'. A defesa adversária ainda deve ser considerada.',65,{targets:attacked,arrows:[...base.arrows,...attacked.map(s=>[m.to,s])]});
 const discovered=[];for(const s of squares){const p=next.get(s);if(p?.color!==enemy||values[p.type]<5)continue;for(const a of next.attackers(s,color)){if(a===m.to||g.attackers(s,color).includes(a))continue;if(['b','r','q'].includes(next.get(a)?.type))discovered.push([a,s]);}}
 if(discovered.length){const check=discovered.some(a=>a[1]===king);add(check?'Xeque descoberto':'Ataque descoberto','O lance libera a linha de outra peça.',75,{targets:[...new Set(discovered.map(x=>x[1]))],marks:[m.from,...discovered.map(x=>x[0])],arrows:[...base.arrows,...discovered]});}
 const checkers=next.attackers(king,color);if(checkers.length>=2)add('Xeque duplo','Duas peças atacam simultaneamente o rei.',90,{targets:[king],marks:checkers,arrows:checkers.map(s=>[s,king])});
 const prior=new Set(rays(g,color).map(r=>r.source+':'+r.front+':'+r.back));for(const r of rays(next,color)){if(prior.has(r.source+':'+r.front+':'+r.back))continue;const title=r.b==='k'?'Cravada absoluta':r.a==='k'?'Espeto contra o rei':values[r.b]>values[r.a]?'Cravada relativa':values[r.a]>values[r.b]?'Espeto potencial':null;if(title)add(title,'A linha de '+names[next.get(r.source).type]+' conecta '+r.front+' e '+r.back+'. A vantagem material depende da defesa.',72,{marks:[m.from,r.source],targets:[r.front,r.back],arrows:[...base.arrows,[r.source,r.back]]});}
 if(m.captured){const defenders=g.attackers(m.to,enemy);const covered=squares.filter(s=>g.get(s)?.color===enemy&&s!==m.to&&g.attackers(s,enemy).includes(m.to)&&next.attackers(s,color).length&&next.attackers(s,enemy).length===0);if(covered.length)add('Eliminação do defensor','A captura deixa alvos adversários sem defesa geométrica.',64,{targets:covered,arrows:[...base.arrows,...covered.map(s=>[m.to,s])]});if(defenders.length&&values[m.captured]<values[m.piece])add('Captura com risco de sacrifício','Uma peça de maior valor entra numa casa defendida; a compensação precisa ser calculada.',35);}
 const oldZone=adjacent(king).filter(s=>g.attackers(s,color).length),newZone=adjacent(king).filter(s=>next.attackers(s,color).length);if(newZone.length>=3&&newZone.length>oldZone.length&&!next.isCheckmate())add('Restrição do rei','O lance aumenta o controle geométrico das casas vizinhas ao rei; não comprova mate forçado.',52,{targets:newZone});
 if(strategic){
 const center=['d4','e4','d5','e5'];const gained=center.filter(s=>next.attackers(s,color).length>g.attackers(s,color).length);if(gained.length>=2)add('Controle do centro','O movimento amplia o controle das casas centrais.',22,{targets:gained});
 const home=color==='w'?'1':'8';if(['n','b'].includes(m.piece)&&m.from[1]===home&&m.to[1]!==home&&Number(fen.split(' ')[5])<=15)add('Desenvolvimento','Mobilize uma peça menor para aumentar sua atividade.',20);
 if(m.piece==='r'){const file=m.to[0];if(!squares.some(s=>s[0]===file&&next.get(s)?.type==='p'))add('Torre em coluna aberta','A torre ocupa uma coluna sem peões.',32);if(m.to[1]===(color==='w'?'7':'2'))add('Torre na sétima fileira','A torre invade a retaguarda adversária.',38);const partner=squares.find(s=>s!==m.to&&s[0]===file&&next.get(s)?.color===color&&next.get(s)?.type==='r'&&next.attackers(s,color).includes(m.to));if(partner)add('Torres dobradas','As torres se apoiam na mesma coluna.',43,{marks:[m.from,partner],arrows:[...base.arrows,[m.to,partner]]});}
 if(m.piece==='p'&&!m.promotion){const [x,y]=xy(m.to);const passed=!squares.some(s=>{const p=next.get(s),[a,b]=xy(s);return p?.color===enemy&&p.type==='p'&&Math.abs(a-x)<=1&&(color==='w'?b>y:b<y);});if(passed)add('Avanço de peão passado','Não há peão adversário à frente na mesma coluna ou nas adjacentes.',40);}
 }
 return out.sort((a,b)=>b.priority-a.priority);
}
export function tacticalOpportunities(fen){const g=new Chess(fen);const all=g.moves({verbose:true}).flatMap(m=>detectMove(fen,m));const sorted=all.sort((a,b)=>b.priority-a.priority);const seen=new Set();return sorted.filter(o=>{const key=o.title;if(seen.has(key))return false;seen.add(key);return true;}).slice(0,10);}
export function matchTechniques(moves){return moves.flatMap((m,i)=>detectMove(m.before,m).map(t=>({...t,ply:i+1,color:m.color,moveNumber:Number(m.before.split(' ')[5])})));}
export function previewLine(fen,moves){const g=new Chess(fen),frames=[{fen:g.fen(),san:''}];for(const move of moves){try{const m=g.move(move);frames.push({fen:g.fen(),san:m.san,from:m.from,to:m.to});}catch{break;}}return frames;}
