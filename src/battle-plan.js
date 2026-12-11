import {Chess} from 'chess.js';
export const initial='6rk/8/3N2K1/8/8/8/8/8 w - - 0 1';
export function createMate(){const game=new Chess(initial);const move=game.move({from:'d6',to:'f7'});if(!game.isCheckmate())throw Error('Invalid rehearsal mate');return {game,move};}
export const squarePosition=s=>[s.charCodeAt(0)-97-3.5,0,4.5-Number(s[1])];
