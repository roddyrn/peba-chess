import {Chess} from 'chess.js';
export const scenarios={
 n:{fen:'6nk/8/3N2K1/8/8/8/8/8 w - - 0 1',from:'d6',to:'f7'},
 q:{fen:'7k/8/5KQ1/8/8/8/8/8 w - - 0 1',from:'g6',to:'g7'},
 r:{fen:'7k/R7/6K1/8/8/8/8/8 w - - 0 1',from:'a7',to:'a8'},
 b:{fen:'R4Brk/7p/5K2/8/8/8/8/8 w - - 0 1',from:'f8',to:'g7'},
 p:{fen:'R5rk/7p/5KP1/8/8/8/8/8 w - - 0 1',from:'g6',to:'g7'}
};
export function scenario(type='n'){const s=scenarios[type];if(!s)throw Error('Unknown mate scenario');const game=new Chess(s.fen);if(game.isCheck()||game.isGameOver())throw Error('Invalid initial position');const move=game.move({from:s.from,to:s.to});if(!game.isCheckmate()||game.get(s.to)?.type!==type)throw Error('Invalid mate scenario '+type);const king=game.board().flat().find(p=>p?.type==='k'&&p.color===game.turn());if(!game.attackers(king.square,'w').includes(s.to))throw Error('Not actual checking actor');return {fen:s.fen,move};}
