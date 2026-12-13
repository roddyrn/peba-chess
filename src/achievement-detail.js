import {Chess} from 'chess.js';
import {detectMove,retrospectiveTechniques} from './tactics.js';
import {expansion} from './achievement-expansion.js';
// Detailed explanations are separate from the short celebration copy.
const pt={
shortcastle:'Faça o roque pelo lado do rei (O-O): rei duas casas em direção à torre e torre ao lado do rei. O rei e a torre não podem ter se movido; o caminho deve estar livre e o rei não pode estar, passar ou terminar em xeque.',
longcastle:'Faça o roque pelo lado da dama (O-O-O), respeitando as mesmas condições de segurança do rei e de primeiro movimento das duas peças.',
passantmove:'Capture imediatamente um peão adversário que avançou duas casas e ficou ao lado do seu peão. Seu peão avança na diagonal para a casa pela qual o adversário passou.',
queenpromotion:'Leve um peão até a última fileira e escolha uma dama.',knightpromotion:'Leve um peão até a última fileira e escolha um cavalo em vez da dama.',bishoppromotion:'Leve um peão até a última fileira e escolha um bispo em vez da dama.',rookpromotion:'Leve um peão até a última fileira e escolha uma torre em vez da dama.',
knightfork:'Mova um cavalo de modo que ele passe a ameaçar simultaneamente pelo menos duas peças adversárias de valor igual ou superior a um cavalo (cavalo, bispo, torre, dama ou rei). Não é necessário capturá-las.',
doubleattack:'Mova uma peça que não seja cavalo e crie duas ou mais novas ameaças simultâneas contra peças adversárias de valor igual ou superior a três pontos.',
discoveredattack:'Retire uma peça que bloqueia a linha de um bispo, torre ou dama, revelando um ataque dessa outra peça contra uma torre ou dama adversária, sem que o ataque descoberto seja ao rei.',
discoveredcheck:'Retire a peça que bloqueia a linha de um bispo, torre ou dama, fazendo com que a outra peça dê xeque ao rei adversário.',
doublecheckmove:'Faça um lance que deixe o rei adversário em xeque simultaneamente por duas peças suas.',
absolutepin:'Crie uma linha de ataque com bispo, torre ou dama contra uma peça adversária atrás da qual está o rei. A peça da frente não pode sair da linha expondo o rei ao xeque.',
relativepin:'Crie uma linha de ataque com bispo, torre ou dama atravessando uma peça adversária e apontando para outra peça de maior valor, que não seja o rei.',
kingskewer:'Ataque o rei com bispo, torre ou dama em uma linha que também contenha outra peça adversária atrás dele. Ao sair do xeque, o rei pode deixar essa peça exposta.',
potentialskewer:'Crie uma linha de ataque com bispo, torre ou dama contra duas peças adversárias alinhadas, com a mais valiosa à frente e a menos valiosa atrás. A captura posterior não é obrigatória.',
defenderremoval:'Capture uma peça que defendia outra peça adversária. Após a captura, pelo menos uma das peças anteriormente protegidas precisa estar sob ataque seu e sem nenhum defensor adversário no tabuleiro. Não é necessário capturar a segunda peça.',
kingrestriction:'Faça um lance que aumente o número de casas vizinhas ao rei adversário sob ataque das suas peças, passando a controlar pelo menos três dessas casas, sem dar mate nesse lance.',
centercontrol:'Faça um lance que aumente o número de atacantes seus sobre pelo menos duas das quatro casas centrais: d4, e4, d5 e e5.',
development:'Nos primeiros 15 lances completos, retire um cavalo ou bispo da sua fileira inicial para outra fileira.',
openfile:'Mova uma torre para uma coluna que não contenha nenhum peão de qualquer cor.',
seventhrank:'Mova uma torre para a sétima fileira a partir do seu lado: fileira 7 para brancas ou 2 para pretas.',
doubledrooks:'Mova uma torre para a mesma coluna de outra torre sua, sem peças entre elas, fazendo com que se protejam.',
passedpawn:'Avance um peão que, após o lance, não tenha peões adversários à sua frente na mesma coluna nem nas duas colunas vizinhas. Uma promoção não conta para esta medalha.',
fianchetto:'Desenvolva um bispo da primeira fileira para b2 ou g2 (brancas), ou b7 ou g7 (pretas), ocupando uma diagonal longa.',
halfopenfile:'Mova uma torre para uma coluna sem peões seus, mas com pelo menos um peão adversário.',
opposition:'Em um final com apenas reis e peões, mova seu rei de modo que os dois reis fiquem na mesma coluna ou fileira, separados por exatamente uma casa.',
sacmate:'Entregue uma peça que seja capturada pelo adversário na casa em que você acabou de movê-la; em seguida, dê mate com seu próximo lance. A troca deve representar perda de material segundo o detector.',
materialrecovered:'Entregue material em uma troca e, imediatamente após a captura adversária, capture material suficiente para compensar a perda líquida. A sequência não precisa ser forçada e o lance de recuperação não pode ser mate.',
deflection:'Faça um lance após o qual o adversário mova um defensor de uma casa. No seu lance seguinte, capture uma peça nessa casa, diferente da casa de destino do defensor, que ficou sem defesa adversária.',
zwischenzug:'Durante uma troca de capturas, insira uma captura com xeque em outra casa, antes que o adversário retome a captura na casa original. A sequência de três lances precisa ocorrer na partida.',
damiano:'Dê mate com a dama na diagonal imediatamente vizinha ao rei adversário, protegida por um peão seu.',
epaulettes:'Dê mate com a dama na mesma fileira ou coluna de um rei na borda do tabuleiro, cujas próprias peças bloqueiam pelo menos duas casas alinhadas ao redor dele.',
anastasia:'Dê mate com uma torre alinhada ao rei na borda, enquanto uma peça adversária bloqueia uma casa vizinha e seu cavalo controla outra casa de fuga.',
hookmate:'Dê mate com uma torre junto ao rei adversário, protegida por um cavalo, enquanto um peão seu controla outra casa vizinha disponível.',
boden:'Dê mate com um bispo, enquanto outro bispo seu controla uma casa de fuga e pelo menos duas casas vizinhas ao rei estão ocupadas por peças adversárias.',
balestra:'Dê mate com um bispo enquanto sua dama controla uma casa vizinha ao rei que não está ocupada por uma peça adversária.',
rookbishopmate:'Dê mate com uma torre contra um rei na borda, com um bispo seu controlando pelo menos uma casa de fuga.',
bishopknightmate:'Dê mate com um bispo enquanto um cavalo seu controla uma casa de fuga do rei.',
knightbishopmate:'Dê mate com um cavalo enquanto um bispo seu controla uma casa de fuga do rei.',
bishopsmate:'Dê mate com um bispo enquanto outro bispo seu controla uma casa de fuga.',
laddermate:'Dê mate com torre ou dama contra um rei na borda, enquanto outra torre ou dama sua controla uma casa de fuga.',
strategist:'Vença por xeque-mate depois de jogar uma abertura reconhecida pelo catálogo do jogo.',
comeback:'Vença por xeque-mate após ficar pelo menos cinco pontos abaixo em material capturado e recuperar a diferença até ficar igual ou à frente. Valores: peão 1, cavalo e bispo 3, torre 5, dama 9.',
royaloffer:'Perca sua dama por captura adversária durante a partida e depois vença por xeque-mate.',
backrank:'Dê mate com torre ou dama na fileira inicial do rei adversário, quando as casas à frente dele estão bloqueadas por suas próprias peças.',
smothered:'Dê mate com um cavalo quando todas as casas vizinhas ao rei adversário estão ocupadas pelas próprias peças dele.',
arabian:'Dê mate com uma torre junto ao rei adversário em um canto, protegida por um cavalo que também controle uma casa de fuga.',
kingqueen:'Dê mate com a dama quando suas únicas peças restantes forem rei e dama.',kingrook:'Dê mate com a torre quando suas únicas peças restantes forem rei e torre.',
resilience:'Conclua três partidas consecutivas com derrota. Uma vitória ou empate interrompe a sequência.',
triplecrown:'Vença três partidas consecutivas. Uma derrota ou empate interrompe a sequência.',
invincible:'Vença dez partidas consecutivas. Uma derrota ou empate interrompe a sequência.'
};
export function detailRequirement(id,language,fallback){return language==='pt'?(pt[id]||fallback):fallback;}
const names={p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'};
export function relevantEvidence(id,record){if(!record||!record.line||!['computer','online','offline','local'].includes(record.mode))return null;if(record.source==='recent')return {sequence:record.line,explanation:'Últimos lances registrados; a causa exata não pôde ser reconstruída.'};const g=new Chess();try{for(const san of record.line.trim().split(/\s+/))g.move(san);}catch{return null;}const h=g.history({verbose:true});if(h.length!==record.ply||record.fen&&g.fen()!==record.fen)return null;const extra=expansion[id],last=h.at(-1);if(!last)return null;
 const format=m=>{const n=Number(m.before.split(' ')[5]);return n+(m.color==='w'?'. ':'... ')+m.san;};
 if(extra?.category==='opening')return {sequence:h.map(format).join(' · '),explanation:'A sequência teórica foi concluída.'};
 if(extra?.pattern){const slice=h.slice(-3),retro=retrospectiveTechniques(slice).filter(t=>t.title===extra.pattern&&t.color===record.color).at(-1);const direct=last.color===record.color?detectMove(last.before,last).find(t=>t.title===extra.pattern):null;
 if(direct){let explanation=direct.description;if(id==='defenderremoval'){const pos=new Chess(last.after);explanation='Você capturou '+(names[last.captured]||'uma peça')+' em '+last.to+', deixando '+direct.targets.map(s=>(names[pos.get(s)?.type]||'uma peça')+' em '+s).join(' e ')+' sob ataque e sem defesa adversária.';}return {sequence:format(last),explanation};}
 if(retro)return {sequence:slice.slice(Math.max(0,retro.ply-1-(id==='zwischenzug'?1:0))).map(format).join(' · '),explanation:retro.description};
 return null;}
 return {sequence:h.slice(-3).map(format).join(' · '),explanation:''};
}
