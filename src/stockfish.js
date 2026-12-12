// Dedicated classic worker; single active UCI command stream. No synchronous search on UI thread.
export const levels=Object.freeze({
 '1':{label:'Iniciante',skill:0,ms:180,depth:5},'2':{label:'Fácil',skill:3,ms:280,depth:7},
 '3':{label:'Intermediário',skill:8,ms:550,depth:10},'4':{label:'Difícil',skill:13,ms:850,depth:13},
 '5':{label:'Especialista',skill:17,ms:1200,depth:16},'6':{label:'Grande Mestre',skill:20,ms:1800,depth:19},
 '7':{label:'Stockfish máximo',skill:20,ms:3000,depth:24}
});
export function parseBest(line){const m=/^bestmove ([a-h][1-8])([a-h][1-8])([qrbn])?(?:\s|$)/.exec(line.trim());return m?{from:m[1],to:m[2],...(m[3]?{promotion:m[3]}:{})}:null;}
export function positionCommand(fen,history=[]){if(!history.length)return 'position fen '+fen;const start=history[0].before;return 'position fen '+start+' moves '+history.map(m=>m.from+m.to+(m.promotion||'')).join(' ');}
export class StockfishClient {
 constructor(factory=()=>new Worker(new URL('engine/stockfish-19-lite-single.js',document.baseURI))){this.factory=factory;this.worker=null;this.pending=null;this.ready=false;}
 close(reason='Análise cancelada'){const p=this.pending;this.pending=null;this.ready=false;this.worker?.terminate();this.worker=null;if(p){clearTimeout(p.timer);p.reject(Error(reason));}}
 search(fen,level='3',history=[]){if(this.pending)this.close();const config=levels[level]||levels['3'];return new Promise((resolve,reject)=>{const p={resolve,reject,timer:null,phase:'boot',score:null,depth:0,pv:[]};this.pending=p;const fail=e=>{if(this.pending===p)this.close(e);};const send=s=>this.worker.postMessage(s);const begin=()=>{p.phase='search';send('setoption name Skill Level value '+config.skill);send(positionCommand(fen,history));send('go movetime '+config.ms+' depth '+config.depth);};
 p.timer=setTimeout(()=>fail('Tempo limite do Stockfish'),30000);
 try{if(!this.worker){this.worker=this.factory();this.worker.onerror=e=>fail(e.message||'Falha ao iniciar Stockfish');this.worker.onmessageerror=()=>fail('Resposta inválida do Stockfish');}this.worker.onmessage=e=>{if(this.pending!==p)return;for(const line of String(e.data).split(/\r?\n/)){if(line==='uciok'&&p.phase==='boot'){p.phase='ready';send('setoption name Hash value 16');send('setoption name UCI_LimitStrength value false');send('isready');}else if(line==='readyok'&&p.phase==='ready'){this.ready=true;begin();}else if(p.phase==='search'&&line.startsWith('info ')){const d=/\bdepth (\d+)/.exec(line),score=/\bscore (cp|mate) (-?\d+)/.exec(line);const pv=/\\bpv (.+)$/.exec(line);if(pv)p.pv=pv[1].trim().split(/\\s+/).map(x=>parseBest('bestmove '+x)).filter(Boolean);if(d)p.depth=Number(d[1]);if(score)p.score={type:score[1],value:Number(score[2])};}else if(p.phase==='search'&&line.startsWith('bestmove ')){const move=parseBest(line);clearTimeout(p.timer);this.pending=null;if(move)resolve({move,score:p.score,depth:p.depth,pv:p.pv});else reject(Error('Stockfish não retornou lance legal'));}}};if(this.ready)begin();else send('uci');}catch(e){fail(e.message||String(e));}});}
}
