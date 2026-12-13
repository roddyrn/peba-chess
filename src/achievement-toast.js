import {expansion} from './achievement-expansion.js';
import {medals} from './achievements.js';
import {medalSVG} from './medal-art.js';
import {pieceSVG} from './pieces.js';
// Original chess portraits built from the game's own metallic piece artwork.
const art={
checkmate:['k','q','#78551d','Finalize uma partida com xeque-mate.','Finish a game by checkmate.','Finaliza una partida con jaque mate.'],
backrank:['r','k','#633b25','Aplique mate do corredor na última fileira.','Deliver a back-rank mate.','Da mate del pasillo.'],
smothered:['n','k','#523477','Aplique mate sufocado com o cavalo.','Deliver a smothered mate.','Da mate de la coz.'],
arabian:['n','r','#176273','Finalize com o mate árabe de torre e cavalo.','Deliver an Arabian mate with rook and knight.','Da mate árabe con torre y caballo.'],
kingqueen:['q','k','#7a294b','Finalize com o padrão de mate de rei e dama.','Finish with a king and queen mate.','Finaliza con mate de rey y dama.'],
kingrook:['r','k','#435963','Finalize com o padrão de mate de rei e torre.','Finish with a king and rook mate.','Finaliza con mate de rey y torre.'],
doublecheck:['b','n','#8a3032','Dê xeque duplo no lance de mate.','Deliver double check on the mating move.','Da jaque doble en el mate.'],
discovered:['b','r','#88601f','Dê mate com um xeque descoberto.','Deliver a discovered-check mate.','Da mate con jaque descubierto.'],
promotion:['q','p','#286a49','Promova um peão no lance de mate.','Promote a pawn on the mating move.','Corona un peón en el mate.'],
underpromotion:['n','p','#26767a','Dê mate promovendo um peão a peça que não seja dama.','Mate by promoting to a piece other than a queen.','Da mate con una subpromoción.'],
castle:['k','r','#354d8c','Dê mate executando um roque.','Deliver mate by castling.','Da mate mediante enroque.'],
enpassant:['p','p','#975b31','Dê mate com uma captura en passant.','Deliver mate with an en passant capture.','Da mate con captura al paso.'],
firstwin:['k','r','#98702a','Conquiste sua primeira vitória por xeque-mate.','Earn your first checkmate victory.','Consigue tu primera victoria por mate.'],
strategist:['b','q','#275976','Vença por mate em uma partida com abertura identificada.','Win by mate in a game with a recognized opening.','Gana por mate en una partida con apertura reconocida.'],
royaloffer:['q','k','#873c56','Vença por mate após perder sua dama.','Win by mate after losing your queen.','Gana por mate tras perder tu dama.'],
comeback:['k','p','#326a51','Vença por mate após recuperar uma desvantagem material de pelo menos cinco pontos.','Win by mate after recovering from a material deficit of at least five points.','Gana por mate tras recuperar una desventaja material de cinco puntos.'],
guardian:['k','r','#28546e','Proteja seu Elo vinculando sua conta a um e-mail e senha.','Protect your Elo by linking an email and password.','Protege tu Elo vinculando correo y contraseña.'],
archivist:['b','p','#80572e','Importe e visualize uma partida PGN válida.','Import and view a valid PGN game.','Importa y visualiza una partida PGN válida.'],
blindmaster:['n','b','#513c83','Conclua um desafio de memorização de abertura sem erros, dicas ou ajuda.','Complete an opening memory challenge without mistakes or hints.','Completa un desafío de memoria sin errores ni ayudas.'],
resilience:['p','k','#854737','Encerre três partidas consecutivas com derrota. Cada partida é uma oportunidade de aprender.','Finish three consecutive games with a loss. Every game is a chance to learn.','Termina tres partidas seguidas con derrota. Cada partida permite aprender.'],
triplecrown:['q','r','#98742b','Vença três partidas consecutivas.','Win three consecutive games.','Gana tres partidas consecutivas.'],
invincible:['k','q','#822e4a','Vença dez partidas consecutivas.','Win ten consecutive games.','Gana diez partidas consecutivas.']
};
export function achievementPresentation(id,lang='pt'){const extra=expansion[id];if(!Object.hasOwn(art,id)&&!extra)return null;const [piece,companion,color,...descriptions]=extra?[extra.piece,extra.companion,extra.color,...extra.descriptions]:art[id],i=Math.max(0,['pt','en','es'].indexOf(lang));return {id,piece,companion,color,title:medals[id][i],description:descriptions[i],label:['Conquista desbloqueada','Achievement unlocked','Logro desbloqueado'][i]};}
export const ACHIEVEMENT_DURATION=3000;
let serial=0,timer=null,active=null;const queue=[];
function nextCard(){if(active||!queue.length)return;const entry=queue.shift(),{dialog,item,sound}=entry,layer=dialog.querySelector('#achievementToastLayer');if(!layer){nextCard();return;}active=entry;layer.replaceChildren();layer.hidden=false;const card=document.createElement('article');card.className='achievement-toast';card.dataset.medal=item.id;card.dataset.noTranslate='true';card.style.setProperty('--portrait-color',item.color);const portrait=document.createElement('div');portrait.className='achievement-portrait';portrait.setAttribute('aria-hidden','true');const n=++serial;portrait.innerHTML='<div class="achievement-companion">'+pieceSVG(item.companion,'b','metal','achievement-secondary-'+n)+'</div><div class="achievement-piece">'+pieceSVG(item.piece,'w','metal','achievement-primary-'+n)+'</div><div class="achievement-badge">'+medalSVG(item.id)+'</div>';const body=document.createElement('div');body.className='achievement-copy';const label=document.createElement('small');label.textContent=item.label;const title=document.createElement('strong');title.textContent=item.title;const desc=document.createElement('p');desc.textContent=item.description;body.append(label,title,desc);card.append(portrait,body);layer.append(card);
try{if(!layer.matches(':popover-open'))layer.showPopover?.();}catch{}try{sound();}catch{}timer=setTimeout(()=>{timer=null;active=null;layer.replaceChildren();if(queue.length)nextCard();else{try{layer.hidePopover?.();}catch{}layer.hidden=true;}},ACHIEVEMENT_DURATION);}
export function showAchievementCards(dialog,ids,{language='pt',sound=()=>{}}={}){const pending=new Set([active?.item.id,...queue.map(x=>x.item.id)]);for(const id of new Set(ids)){if(pending.has(id))continue;const item=achievementPresentation(id,language);if(item){queue.push({dialog,item,sound});pending.add(id);}}nextCard();}
export function clearAchievementCards(dialog){clearTimeout(timer);timer=null;active=null;queue.length=0;const layer=dialog.querySelector('#achievementToastLayer');if(layer){try{layer.hidePopover?.();}catch{}layer.hidden=true;layer.replaceChildren();}}
