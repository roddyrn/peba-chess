// Original heraldic vector artwork for the expanded achievement catalog.
// Compact silhouettes and chess motifs remain legible at mobile gallery sizes.
const frames={
 round:'M60 5A55 55 0 1 1 59.9 5Z',
 shield:'M60 5L108 22V66Q105 96 60 115Q15 96 12 66V22Z',
 tower:'M13 13H36V25H48V13H72V25H84V13H107V49L97 61V108H23V61L13 49Z',
 diamond:'M60 4L116 60 60 116 4 60Z',
 hex:'M29 8H91L116 60 91 112H29L4 60Z',
 oct:'M35 6H85L114 35V85L85 114H35L6 85V35Z',
 crown:'M9 33L30 43 43 12 60 30 77 12 90 43 111 33 98 104H22Z',
 arch:'M12 108V46Q12 7 60 7Q108 7 108 46V108Z',
 book:'M8 16Q36 7 60 21Q84 7 112 16V103Q84 94 60 110Q36 94 8 103Z',
 star:'M60 4L74 18 95 15 101 36 116 60 101 84 95 105 74 102 60 116 46 102 25 105 19 84 4 60 19 36 25 15 46 18Z',
 banner:'M13 8H107V87L60 115 13 87Z',
 gear:'M48 5H72L77 17 91 13 107 29 103 43 115 48V72L103 77 107 91 91 107 77 103 72 115H48L43 103 29 107 13 91 17 77 5 72V48L17 43 13 29 29 13 43 17Z',
 kite:'M60 5L112 34 92 95 60 116 28 95 8 34Z',
 gate:'M10 108V20H32V9H49V20H71V9H88V20H110V108Z',
 oval:'M60 5C92 5 111 27 111 60S92 115 60 115 9 93 9 60 28 5 60 5Z'
};
const palettes={
 gold:['#674519','#f6d88a'], bronze:['#65391f','#f0b77c'], ruby:['#641d30','#ffb5bb'], violet:['#382452','#d9b8ff'], blue:['#193e68','#a9d5ff'], teal:['#174b4e','#98eee3'], green:['#20553b','#b0efbd'], silver:['#354654','#dcebf4'], wine:['#592843','#f2b6d9'], indigo:['#29356a','#bfcaff'], copper:['#663d2d','#ffc49b'], jade:['#20554f','#a8e3cc']
};
const P={
 p:'<circle cx="0" cy="-10" r="6"/><path d="M-4-4L-9 10H9L4-4ZM-11 13H11"/>',
 r:'<path d="M-12-14H-6V-7H-3V-14H3V-7H6V-14H12V-2L7 3V11H-7V3L-12-2ZM-12 14H12"/>',
 n:'<path d="M-12 13Q-13 2 0-5L-5-4-10 0-15-5-5-17-2-23 3-16Q15-13 14 0L10 13Z"/><circle cx="0" cy="-10" r="1.5" fill="#1b2020" stroke="none"/>',
 b:'<path d="M0-20Q-15-8-9 0Q-6 4-4 4L-10 11H10L4 4Q17-2 0-20ZM-12 15H12"/><path d="M4-15L-3-6" stroke="#24212a" stroke-width="2.6"/>',
 q:'<path d="M-15-12L-8-4 0-17 8-4 15-12 10 10H-10ZM-13 14H13"/><circle cx="-15" cy="-15" r="2"/><circle cx="0" cy="-21" r="2"/><circle cx="15" cy="-15" r="2"/>',
 k:'<path d="M0-23V-10M-6-17H6M-12 13H12L7 3Q18-10 0-7Q-18-10-7 3Z"/>'
};
const piece=(kind,x,y,s=1,foe=false)=>'<g transform="translate('+x+' '+y+') scale('+s+')"'+(foe?' fill="#273138" stroke="#e3dcc4" stroke-width="1.8"':'')+'>'+P[kind]+'</g>';
const path=(d,w=3,more='')=>'<path d="'+d+'" fill="none" stroke-width="'+w+'" '+more+'/>';
const dot=(x,y,r=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const arrow=(x,y,X,Y,w=3)=>{const a=Math.atan2(Y-y,X-x),b=8;return path('M'+x+' '+y+'L'+X+' '+Y+'M'+(X-b*Math.cos(a-.55)).toFixed(1)+' '+(Y-b*Math.sin(a-.55)).toFixed(1)+'L'+X+' '+Y+' '+(X-b*Math.cos(a+.55)).toFixed(1)+' '+(Y-b*Math.sin(a+.55)).toFixed(1),w);};
const cross=(x,y)=>path('M'+(x-6)+' '+(y-6)+'l12 12m0 -12l-12 12',3);
const spark=(x,y,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0-10L2-2 10 0 2 2 0 10-2 2-10 0-2-2Z"/>';
const squares=(x,y,n=3,m=3,size=10)=>Array.from({length:n*m},(_,i)=>'<rect x="'+(x+i%n*size)+'" y="'+(y+Math.floor(i/n)*size)+'" width="'+size+'" height="'+size+'" fill-opacity="'+((i%n+Math.floor(i/n))%2?.09:.26)+'" stroke-opacity=".25" stroke-width=".8"/>').join('');
const chain=(x,y,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect x="-5" y="-12" width="10" height="18" rx="5" fill="none" stroke-width="3"/><rect x="-5" y="2" width="10" height="18" rx="5" fill="none" stroke-width="3"/></g>';
const wall=(x,y,w=70)=>path('M'+x+' '+y+'v-10h9v7h9v-7h9v7h9v-7h9v7h9v-7h9v7h'+(w-63)+'v10Z',2);
const promotion=(kind)=>piece('p',31,84,.82)+arrow(45,72,66,49,3.5)+piece(kind,82,45,1.1)+spark(82,79,.6);
const recipes={
 shortcastle:['blue','tower',piece('k',31,51,.9)+piece('r',88,51,.9)+arrow(31,76,78,76)+arrow(85,91,45,91)+path('M21 26H99',2)],
 longcastle:['indigo','gate',piece('r',28,51,.95)+piece('k',88,51,.9)+arrow(89,76,39,76)+arrow(29,90,73,90)+dot(60,24)],
 passantmove:['copper','kite',piece('p',32,77,1)+piece('p',78,81,.9,true)+piece('p',78,32,.68)+arrow(43,62,70,39)+cross(82,85)],
 queenpromotion:['gold','crown',promotion('q')+spark(47,29,.7)],
 knightpromotion:['violet','star',promotion('n')+path('M18 98H103',2)],
 bishoppromotion:['teal','diamond',promotion('b')+path('M27 98L97 28',1.3,'stroke-opacity=".45"')],
 rookpromotion:['silver','tower',promotion('r')+path('M18 100H102',3)],
 knightfork:['violet','hex',piece('n',60,78,1.15)+piece('k',28,36,.8,true)+piece('q',92,36,.78,true)+arrow(49,57,33,49)+arrow(71,57,87,49)],
 doubleattack:['ruby','oct',piece('q',60,75,1.1)+piece('r',28,34,.75,true)+piece('b',92,34,.75,true)+arrow(47,57,32,46)+arrow(74,57,88,46)],
 discoveredattack:['bronze','shield',piece('r',24,79,.9)+piece('q',91,27,.72,true)+piece('n',70,79,.8)+arrow(37,66,78,35)+arrow(58,60,76,76)],
 discoveredcheck:['indigo','diamond',piece('b',25,86,.85)+piece('k',91,29,.8,true)+piece('n',75,76,.72)+arrow(35,72,79,36)+spark(94,60,.8)],
 doublecheckmove:['ruby','star',piece('k',60,33,.9,true)+piece('b',28,83,.9)+piece('r',91,83,.9)+arrow(37,64,49,45)+arrow(82,64,70,45)+spark(60,65,.6)],
 absolutepin:['silver','arch',piece('k',60,29,.78,true)+piece('n',60,57,.74,true)+piece('r',60,91,.82)+chain(28,55)+chain(92,55)+path('M60 72V67',4)],
 relativepin:['wine','oct',piece('q',60,26,.78,true)+piece('n',60,57,.7,true)+piece('r',60,92,.8)+chain(25,55,-24)+path('M87 30V91',2,'stroke-dasharray="4 5"')],
 kingskewer:['gold','kite',piece('r',24,84,.85)+piece('k',58,58,.8,true)+piece('q',90,28,.68,true)+arrow(36,74,98,15,2)+path('M49 92L89 52',2)],
 potentialskewer:['copper','diamond',piece('b',25,89,.75)+piece('q',58,57,.8,true)+piece('r',90,28,.7,true)+arrow(36,75,98,17,2)+spark(82,85,.65)],
 defenderremoval:['ruby','shield',piece('n',30,78,1)+piece('b',81,39,.85,true)+cross(81,71)+arrow(42,60,68,40)+path('M70 84l9 5 10-5',3)],
 kingrestriction:['wine','gate',piece('k',60,54,1,true)+wall(23,31,74)+path('M24 37V91H96V37M34 91V65M86 91V65',4)+cross(36,49)+cross(85,49)],
 centercontrol:['green','oct',squares(30,30,4,4,15)+piece('p',51,69,.78)+piece('n',72,49,.8)+path('M19 60H29M91 60H101M60 19V29M60 91V101',3)],
 development:['blue','banner',piece('n',29,75,.85)+piece('b',90,75,.9)+arrow(29,55,45,32)+arrow(90,55,75,32)+path('M24 92H96',3)+spark(60,23,.6)],
 openfile:['silver','arch',squares(46,22,2,5,14)+piece('r',60,87,1)+arrow(60,65,60,25,4)+path('M36 19V96M84 19V96',2)],
 seventhrank:['ruby','tower',squares(22,33,6,2,12)+piece('r',32,56,.82)+arrow(45,56,92,56,4)+piece('k',84,86,.78,true)],
 doubledrooks:['indigo','gate',piece('r',60,32,1)+piece('r',60,82,1)+path('M34 26V92M86 26V92',3)+dot(24,59)+dot(96,59)],
 passedpawn:['green','kite',piece('p',60,77,1.3)+arrow(60,55,60,24,4)+path('M23 91L42 65M97 91L78 65',2)+spark(60,19,.5)],
 fianchetto:['teal','diamond',piece('b',35,82,1)+piece('p',25,42,.65)+piece('p',58,94,.65)+arrow(44,66,89,21,3)+spark(89,29,.6)],
 halfopenfile:['bronze','arch',squares(38,23,3,5,14)+piece('r',59,88,.9)+piece('p',59,30,.8,true)+arrow(59,65,59,45,3)],
 opposition:['gold','round',piece('k',28,61,1)+piece('k',92,61,1,true)+squares(53,54,1,1,14)+path('M40 82H80',2)+dot(60,30)],
 sacmate:['wine','star',piece('q',30,74,.85)+path('M15 95L46 50',4)+piece('k',83,55,.88,true)+spark(80,26,1)+arrow(47,78,71,63)],
 materialrecovered:['jade','gear',piece('q',40,54,.85)+piece('r',81,66,.85)+path('M23 74Q24 99 60 99Q94 99 99 72',4)+arrow(94,86,99,72)+path('M97 45Q91 17 60 17Q31 17 22 40',3)+arrow(27,28,22,40)],
 deflection:['copper','hex',piece('b',27,80,.9)+piece('r',65,49,.8,true)+piece('q',91,26,.7,true)+arrow(65,62,91,79)+arrow(38,68,79,33)+cross(65,49)],
 zwischenzug:['violet','gear',piece('r',27,81,.8)+piece('n',60,51,1)+piece('k',91,28,.7,true)+arrow(40,75,49,61)+arrow(72,42,83,32)+spark(82,76,.9)],
 damiano:['ruby','kite',piece('q',79,46,1)+piece('p',50,72,.9)+piece('k',95,21,.65,true)+arrow(59,62,73,50)+spark(88,77,.55)],
 epaulettes:['gold','crown',piece('k',60,37,.82,true)+piece('r',30,41,.78,true)+piece('r',90,41,.78,true)+piece('q',60,87,1)+arrow(60,65,60,50)],
 anastasia:['indigo','tower',piece('r',26,64,.9)+piece('k',96,32,.7,true)+piece('n',62,65,1)+piece('p',84,58,.55,true)+path('M28 42V20H95',3)],
 hookmate:['copper','hex',piece('r',70,31,.88)+piece('n',48,65,1)+piece('p',27,87,.75)+piece('k',96,49,.7,true)+path('M44 24Q18 24 18 51Q18 69 37 72',3)],
 boden:['wine','diamond',piece('b',31,88,.95)+piece('b',89,88,.95)+piece('k',60,27,.75,true)+path('M39 71L83 27M81 71L37 27',3)+cross(60,51)],
 balestra:['violet','star',piece('b',31,84,.9)+piece('q',85,70,.85)+piece('k',70,24,.7,true)+arrow(41,65,61,35)+path('M87 52L87 26H77',3)],
 rookbishopmate:['silver','gate',piece('r',25,78,1)+piece('b',75,79,1)+piece('k',91,28,.7,true)+path('M25 58V28H78M75 60L91 44',3)],
 bishopknightmate:['teal','shield',piece('b',28,81,1)+piece('n',83,73,1)+piece('k',65,24,.75,true)+arrow(36,64,55,35)+path('M86 51L86 36H75',3)],
 knightbishopmate:['indigo','oct',piece('n',30,74,1)+piece('b',91,85,.9)+piece('k',62,23,.72,true)+path('M41 60V43H57M82 66L68 37',3)+spark(62,50,.5)],
 bishopsmate:['jade','diamond',piece('b',29,67,1)+piece('b',90,67,1)+piece('k',60,23,.72,true)+path('M38 51L55 32M81 51L65 32M40 83L60 101 80 83',3)],
 laddermate:['bronze','arch',piece('r',29,81,.85)+piece('r',63,48,.85)+piece('k',95,23,.66,true)+path('M19 104H99V78H48V51H83V24',3)]
};
// Openings: distinct emblems based on the actual introductory book lines,
// rather than ECO numbers. The same family may share a visual vocabulary,
// but its variant has its own composition.
const O={
 carokann:['teal','shield',piece('p',38,45,.9,true)+piece('p',64,65,1,true)+piece('p',84,86,.85)+path('M38 57L58 64',4)+wall(23,96,74)],
 caroadvance:['jade','kite',piece('p',33,75,.8,true)+piece('p',57,56,.9)+piece('b',86,32,1,true)+arrow(57,40,57,23)+path('M24 96L80 96',3)],
 caroexchange:['silver','oct',piece('p',32,43,.9)+piece('p',88,43,.9,true)+arrow(40,63,76,83)+arrow(80,63,44,83)+piece('p',60,86,.65)],
 italian:['green','arch',piece('b',36,75,1.3)+piece('n',81,83,.85)+arrow(46,55,89,22)+spark(91,30,.65)],
 pianissimo:['wine','oval',piece('b',33,42,.9)+piece('b',87,42,.9,true)+piece('k',60,85,.95)+path('M22 64Q60 48 98 64M30 99H90',2)],
 twoknights:['violet','hex',piece('n',34,44,1,true)+piece('n',86,44,1,true)+piece('b',60,88,1)+path('M44 56L54 71M76 56L66 71',3)],
 ruylopez:['ruby','banner',piece('b',29,79,1.15)+piece('n',83,35,1,true)+arrow(42,59,69,40)+path('M23 98H97',3)],
 berlin:['silver','gate',piece('n',31,52,.94,true)+piece('k',83,52,.9)+wall(23,93,74)+path('M55 24V71',3)],
 morphy:['copper','kite',piece('p',29,76,.9,true)+piece('b',85,40,1)+arrow(45,67,70,48)+arrow(82,57,92,80)+spark(30,29,.55)],
 dutch:['bronze','star',piece('p',72,58,1.2,true)+arrow(72,82,72,26,4)+piece('p',37,84,.8)+path('M23 34H47',4)],
 leningrad:['teal','diamond',piece('p',40,73,.8,true)+piece('b',77,72,1,true)+piece('k',89,34,.7,true)+arrow(66,57,29,23)+path('M19 90H98',2)],
 sicilian:['ruby','round',piece('p',36,74,1,true)+piece('p',83,42,1)+arrow(43,57,70,42)+path('M20 31L34 44M86 77L101 90',3)],
 najdorf:['gold','hex',piece('p',25,84,.8,true)+piece('n',64,69,1,true)+piece('p',90,37,.8)+arrow(25,68,25,38)+path('M44 92L94 92',3)],
 dragon:['jade','star',path('M21 92Q15 45 48 32Q77 11 96 39L82 47 100 58 77 65Q48 55 49 83L81 94',5)+dot(79,37)+piece('b',60,76,.65)+spark(36,21,.6)],
 french:['indigo','shield',piece('p',34,35,.9,true)+piece('p',60,61,.9,true)+piece('p',86,86,.9)+path('M34 47L60 61M60 73L86 86',3)],
 frenchadvance:['blue','banner',piece('p',36,80,.8,true)+piece('p',59,57,.9)+piece('p',82,34,.85)+arrow(29,50,48,59)+path('M59 68L82 45',3)],
 scandinavian:['silver','kite',piece('q',29,44,1,true)+piece('n',83,77,1)+arrow(49,40,83,25)+arrow(69,61,49,51)],
 alekhine:['violet','round',piece('n',60,35,1,true)+piece('p',30,78,.9)+piece('p',90,78,.9)+arrow(30,61,45,46)+arrow(90,61,75,46)],
 pirc:['teal','arch',piece('n',28,54,.85,true)+piece('p',60,86,1)+piece('p',85,72,.85)+piece('p',87,31,.7,true)+path('M25 98Q60 66 99 52',3)],
 petrov:['silver','oct',piece('n',31,47,1)+piece('n',89,73,1,true)+arrow(46,45,72,45)+arrow(74,76,48,76)+dot(60,60)],
 philidor:['bronze','shield',piece('p',60,33,.8,true)+piece('p',60,63,1,true)+piece('n',25,86,.8)+piece('p',92,88,.8)+path('M33 93H87',3)],
 scotch:['ruby','diamond',piece('n',60,65,1.2)+piece('p',31,30,.75,true)+piece('p',90,92,.75)+arrow(40,45,53,55)+arrow(78,78,69,70)],
 fourknights:['violet','gear',piece('n',33,35,.83)+piece('n',87,35,.83,true)+piece('n',33,87,.83,true)+piece('n',87,87,.83)+dot(60,60,5)],
 vienna:['wine','oval',piece('n',36,65,1.1)+piece('n',84,65,1,true)+piece('p',60,91,.72)+path('M25 30Q60 12 95 30',3)+spark(60,29,.5)],
 kingsgambit:['gold','crown',piece('k',33,40,.9)+piece('p',55,86,.92)+piece('p',88,53,.85,true)+arrow(64,72,79,57)+spark(78,25,.6)],
 queensgambit:['wine','crown',piece('q',60,36,.95)+piece('p',31,84,.85)+piece('p',86,83,.85,true)+arrow(43,77,73,77)],
 qgaccepted:['ruby','hex',piece('q',60,31,.85)+piece('p',31,82,.8)+piece('p',83,73,.95,true)+arrow(44,73,70,73)+cross(31,49)],
 qgdeclined:['indigo','shield',piece('q',60,30,.85)+piece('p',31,75,.75)+piece('p',89,75,.75,true)+wall(23,53,74)+path('M24 94H96',3)],
 slav:['blue','gate',piece('p',31,79,.88,true)+piece('p',59,55,.88,true)+piece('b',89,34,.9,true)+path('M39 64L51 56M69 45L79 38',3)],
 london:['blue','tower',piece('b',60,32,1)+piece('p',34,77,.85)+piece('p',86,77,.85)+path('M25 95H95M34 62L60 51 86 62',3)],
 kingsindian:['jade','arch',piece('k',84,35,.8,true)+piece('b',80,76,1,true)+piece('p',30,78,.8)+piece('p',49,52,.8)+arrow(66,62,28,24)],
 grunfeld:['green','hex',piece('n',29,38,.85,true)+piece('p',61,60,1,true)+piece('p',91,83,.85)+arrow(31,61,53,65)+arrow(90,63,70,63)],
 nimzoindian:['violet','kite',piece('b',31,78,1.1,true)+piece('n',65,47,.9)+piece('k',94,23,.65)+path('M40 62L88 28',3)+chain(72,71,-45)],
 queensindian:['teal','diamond',piece('b',30,77,1.05,true)+piece('q',83,77,.8,true)+piece('p',30,36,.72,true)+arrow(43,62,87,18,3)],
 benko:['copper','banner',piece('p',28,78,.85,true)+piece('p',58,53,.9,true)+piece('p',88,78,.85)+arrow(40,66,51,56)+path('M27 96H93',3)+spark(87,32,.7)],
 english:['green','round',piece('p',33,75,1)+piece('n',83,73,.95)+arrow(43,58,67,32)+path('M22 94Q60 108 98 94',2)],
 reti:['silver','hex',piece('n',34,78,1.05)+piece('p',87,78,.9)+piece('p',59,34,.8,true)+arrow(45,57,57,44)+arrow(79,61,65,45)],
 bird:['gold','star',path('M15 40Q37 36 60 58Q83 36 105 40L84 60 70 67 60 90 50 67 36 60Z',3)+piece('p',60,32,.75)+path('M27 79L39 88M93 79L81 88',3)],
 nimzolarsen:['wine','diamond',piece('b',31,84,1.15)+piece('p',31,40,.78)+piece('p',88,79,.72,true)+arrow(42,65,88,22)+spark(85,36,.75)]
};
for(const [id,recipe] of Object.entries(O))recipes['opening_'+id]=recipe;
Object.assign(recipes,{
 multiplayerfirst:['gold','round',piece('k',31,65,1.05)+piece('k',89,65,1.05,true)+path('M35 92Q60 105 85 92',3)+spark(60,31,.8)],
 multiplayerpublic:['blue','gate',piece('r',28,52,.9)+piece('r',92,52,.9)+path('M23 98V73Q60 26 97 73V98M41 98V76M79 98V76',3)+piece('k',60,84,.67)],
 multiplayerprivate:['violet','shield',piece('q',33,50,.85)+piece('k',87,50,.85,true)+'<rect x="43" y="68" width="34" height="26" rx="4"/>'+path('M50 68V61A10 10 0 0 1 70 61V68',4)+'<circle cx="60" cy="80" r="3" fill="#342348" stroke="none"/>'],
 multiplayerwebrtc:['jade','hex','<rect x="17" y="26" width="31" height="65" rx="6" fill="none" stroke-width="3"/><rect x="72" y="26" width="31" height="65" rx="6" fill="none" stroke-width="3"/>'+piece('n',32,57,.61)+piece('r',88,57,.6,true)+arrow(49,43,70,43,2.5)+arrow(71,73,50,73,2.5)+dot(32,82,2)+dot(88,82,2)],
 multiplayerlocal:['wine','oct',squares(28,28,4,4,16)+piece('b',43,75,1)+piece('n',79,47,.9,true)+path('M18 92H102',3)],
 multiplayervictory:['gold','crown',piece('q',60,43,1.05)+path('M34 69H86V82Q60 105 34 82ZM34 73H22V80Q22 90 39 90M86 73H98V80Q98 90 81 90',3)+spark(25,50,.55)+spark(95,50,.55)],
 multiplayerdraw:['silver','oval',piece('k',31,45,.9)+piece('k',89,45,.9,true)+path('M27 72H93M27 84H93',5)+dot(60,25,3)],
 multiplayerall:['gold','star',piece('k',60,60,1.05)+piece('r',30,32,.65)+piece('q',90,32,.65)+piece('n',30,91,.65)+piece('b',90,91,.65)+spark(60,92,.7)]
});
Object.assign(recipes,{
 flawlessvictory:['jade','shield',piece('k',60,33,.9)+piece('p',30,76,.8)+piece('p',60,76,.8)+piece('p',90,76,.8)+path('M22 96H98M20 52Q60 65 100 52',3)],
 enginevictory1:['green','round',piece('p',60,58,1.5)+spark(60,22,.75)+path('M32 91H88',3)],
 enginevictory2:['bronze','kite',piece('n',60,59,1.25)+piece('p',30,84,.6)+piece('p',90,84,.6)+path('M22 33L34 20M98 33L86 20',3)],
 enginevictory3:['blue','hex',piece('n',60,53,1.45)+path('M27 88L60 104 93 88M35 78L60 90 85 78',4)+spark(60,20,.5)],
 enginevictory4:['ruby','tower',piece('r',60,55,1.35)+piece('n',29,83,.65)+piece('n',91,83,.65)+wall(23,99,74)],
 enginevictory5:['violet','book',piece('b',60,47,1.2)+path('M23 68Q40 62 60 78Q80 62 97 68V91Q80 85 60 101Q40 85 23 91ZM60 78V101',3)+spark(31,38,.5)+spark(89,38,.5)],
 enginevictory6:['gold','crown',piece('q',60,51,1.25)+path('M24 73Q24 96 60 104Q96 96 96 73',4)+spark(26,58,.6)+spark(94,58,.6)],
 enginevictory7:['silver','gear',piece('k',60,59,1.2)+path('M22 36H35L43 45M98 36H85L77 45M22 83H35L43 74M98 83H85L77 74',3)+dot(22,36)+dot(98,36)+dot(22,83)+dot(98,83)],
 allenginelevels:['gold','star',piece('k',60,58,1.25)+[0,1,2,3,4,5,6].map(i=>spark(60+39*Math.sin(i*2*Math.PI/7),60-39*Math.cos(i*2*Math.PI/7),.49)).join('')]
});
export const expandedArtIds=()=>Object.keys(recipes);
export function expandedArt(id){const d=recipes[id];if(!d)return null;const [palette,frame,emblem]=d;return [...palettes[palette],frames[frame],emblem];}
