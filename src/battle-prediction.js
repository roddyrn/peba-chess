import {Chess} from 'chess.js';
export function checkingActors(game){
 if(!game.isCheck())return [];
 const king=game.board().flat().find(p=>p?.type==='k'&&p.color===game.turn());
 if(!king)return [];
 return game.attackers(king.square,game.turn()==='w'?'b':'w').map(square=>({square,type:game.get(square)?.type})).filter(p=>p.type);
}
export function predictBattle(game){
 const current=checkingActors(game),urgent=[],possible=[];
 if(!game.isGameOver()){
  const probe=new Chess(game.fen());
  for(const move of game.moves({verbose:true})){
   if(!/[+#]$/.test(move.san))continue;
   probe.move({from:move.from,to:move.to,...(move.promotion?{promotion:move.promotion}:{})});
   const list=probe.isCheckmate()?urgent:possible;
   for(const actor of checkingActors(probe))if(!list.includes(actor.type))list.push(actor.type);
   probe.undo();
  }
 }
 return {current,urgent,possible,types:[...new Set(['k',...current.map(p=>p.type),...urgent,...possible])]};
}
