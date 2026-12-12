import {pieceSVG} from './pieces.js';
// Original independent vector sets, no third-party artwork.
export const pieceThemes=Object.freeze({original:'Royal Original',classic:'Royal Classic',soft:'Royal Soft',staunton:'Royal Staunton',school:'Royal Escolar',contrast:'Royal Contrast'});
const sets={
classic:{
p:'<circle cx="50" cy="25" r="12"/><path d="M42 37h16q-3 23 13 36H29q16-13 13-36Z"/><path d="M25 74h50v12H25Z"/>',
r:'<path d="M23 18h13v12h8V18h12v12h8V18h13v22l-12 7v24H35V47l-12-7Z"/><path d="M25 72h50v14H25Z"/>',
n:'<path d="M26 72q1-20 24-31l-12 5-12 8-10-9 20-24 6-12 9 12q27 2 29 31l-4 20Z"/><path d="M25 73h52v13H25Z"/><circle cx="43" cy="32" r="3" fill="var(--detail)"/>',
b:'<path d="M50 12q26 23 15 38-5 7-15 7T35 50Q24 35 50 12Z"/><path d="M57 21 44 39" fill="none"/><path d="M44 57h12l10 16H34Z"/><path d="M25 74h50v12H25Z"/>',
q:'<path d="m19 30 16 19 3-28 12 26 12-26 3 28 16-19-11 43H30Z"/><circle cx="19" cy="27" r="5"/><circle cx="38" cy="18" r="5"/><circle cx="62" cy="18" r="5"/><circle cx="81" cy="27" r="5"/><path d="M25 74h50v12H25Z"/>',
k:'<path d="M46 8h8v10h12v8H54v12h-8V26H34v-8h12Z"/><path d="M50 42Q30 24 22 45q-5 17 18 24h20q23-7 18-24Q70 24 50 42Z"/><path d="M31 69h38l6 17H25Z"/>'
},
soft:{
p:'<circle cx="50" cy="25" r="15"/><path d="M50 43q15 0 18 17 17 6 17 22H15q0-16 17-22 3-17 18-17Z"/>',
r:'<path d="M24 17q0-4 6-4h7v12h8V13h10v12h8V13h7q6 0 6 4v22q0 6-10 10l4 24q12 0 12 12H18q0-12 12-12l4-24q-10-4-10-10Z"/>',
n:'<path d="M26 76q0-19 22-33-13 12-26 4-8-5-2-13l17-15 2-12 12 10q35 1 35 40l-5 19Z"/><ellipse cx="51" cy="80" rx="34" ry="8"/><circle cx="43" cy="30" r="3.5" fill="var(--detail)"/>',
b:'<path d="M50 12Q77 35 68 48q-7 10-18 10T32 48Q23 35 50 12Z"/><path d="M58 22 48 39" fill="none" stroke-width="5"/><path d="M43 59h14q5 13 22 14l5 12H16l5-12q17-1 22-14Z"/>',
q:'<path d="M18 33 36 50 50 18 64 50 82 33 69 73H31Z"/><circle cx="18" cy="30" r="6"/><circle cx="50" cy="16" r="7"/><circle cx="82" cy="30" r="6"/><rect x="23" y="73" width="54" height="14" rx="7"/>',
k:'<path d="M50 8v23M39 19h22" fill="none" stroke-width="8"/><path d="M50 42C30 18 7 42 26 59l15 13h18l15-13C93 42 70 18 50 42Z"/><rect x="25" y="71" width="50" height="16" rx="8"/>'
},
staunton:{
p:'<circle cx="50" cy="23" r="14"/><ellipse cx="50" cy="41" rx="19" ry="6"/><path d="M42 46h16q0 19 19 28H23q19-9 19-28Z"/><path d="M22 75h56v12H22Z"/>',
r:'<path d="M20 15h13v10h10V15h14v10h10V15h13v24H20Z"/><ellipse cx="50" cy="41" rx="25" ry="5"/><path d="M36 46h28l4 21H32Z"/><path d="M29 68h42l8 9H21Zm-10 10h62v9H19Z"/>',
n:'<path d="M24 78q1-21 23-35L35 46 20 52 12 43l17-18 8-15 9 11 11-8 3 13q27 13 22 52Z"/><path d="M59 31q14 17 10 37M22 43l6-3" fill="none"/><circle cx="40" cy="32" r="2.6" fill="var(--detail)"/><path d="M19 79h63v9H19Z"/>',
b:'<circle cx="50" cy="12" r="5"/><path d="M50 18Q72 34 66 47Q61 56 50 56T34 47Q28 34 50 18Z"/><path d="M59 25 46 42" fill="none"/><ellipse cx="50" cy="59" rx="18" ry="5"/><path d="M43 64h14l13 11H30Z"/><path d="M22 76h56v11H22Z"/>',
q:'<circle cx="50" cy="12" r="5"/><path d="M22 26 34 43 40 20 50 43 60 20 66 43 78 26 65 53H35Z"/><path d="M31 54h38v9H31Z"/><path d="M40 63h20l14 13H26Z"/><path d="M21 77h58v10H21Z"/>',
k:'<path d="M50 7v24M39 18h22" fill="none" stroke-width="6"/><path d="M50 38Q29 23 23 41q-4 15 20 19h14q24-4 20-19Q71 23 50 38Z"/><ellipse cx="50" cy="62" rx="23" ry="6"/><path d="M39 67h22l14 10H25Z"/><path d="M21 78h58v9H21Z"/>'
},
school:{
p:'<circle cx="50" cy="28" r="17"/><path d="M50 47Q22 47 21 84h58q-1-37-29-37Z"/>',
r:'<path d="M19 15h18v15h6V15h14v15h6V15h18v30H69v38H31V45H19Z"/><path d="M43 83V62q7-10 14 0v21" fill="var(--detail)"/>',
n:'<path d="M26 83q0-23 25-41L34 54 15 44 35 19 38 7l13 13 12-8 5 14q18 18 17 57Z"/><circle cx="43" cy="32" r="5" fill="var(--detail)"/><path d="m20 43 10-4" fill="none"/>',
b:'<path d="M50 9Q79 33 70 53L50 66 30 53Q21 33 50 9Z"/><path d="M50 29v22M39 40h22" stroke-width="6" fill="none"/><path d="M33 67h34l12 17H21Z"/>',
q:'<path d="M13 32 32 51 50 23 68 51 87 32 73 83H27Z"/><circle cx="13" cy="28" r="6"/><circle cx="50" cy="19" r="6"/><circle cx="87" cy="28" r="6"/><path d="M29 69h42" stroke-width="5" fill="none"/>',
k:'<path d="M50 8v32M34 24h32" stroke-width="9" fill="none"/><path d="M50 45Q27 22 17 47q-4 17 23 25h20q27-8 23-25Q73 22 50 45Z"/><path d="M27 72h46v13H27Z"/>'
},
contrast:{
p:'<circle cx="50" cy="26" r="16"/><path d="M40 46h20l17 38H23Z"/>',
r:'<path d="M16 15h18v14h8V15h16v14h8V15h18v32H70v37H30V47H16Z"/><path d="M30 67h40" fill="none"/>',
n:'<path d="M17 84 25 62 48 43 30 53 12 42 34 18 40 7l13 12Q86 27 86 56v28Z"/><circle cx="43" cy="31" r="5" fill="var(--detail)"/>',
b:'<path d="M50 8 77 39 65 57H35L23 39Z"/><path d="m60 20-20 25" stroke-width="7" fill="none"/><path d="M40 59h20l18 25H22Z"/>',
q:'<path d="m12 26 22 24 16-34 16 34 22-24-13 58H25Z"/><circle cx="12" cy="23" r="5"/><circle cx="50" cy="13" r="5"/><circle cx="88" cy="23" r="5"/>',
k:'<path d="M50 7v35M33 24h34" stroke-width="10" fill="none"/><path d="M18 44h64L68 65l9 19H23l9-19Z"/><path d="M50 45v19" fill="none"/>'
}};
export function themedPiece(type,color,finish,id,theme='original'){if(!sets[theme]||!sets[theme][type])return pieceSVG(type,color,finish,id);const white=color==='w',fill=white?'#fff8e7':'#252b31',outline=white?'#423a30':'#c4cbd0',detail=white?'#423a30':'#e4e8eb';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" data-piece-theme="'+theme+'" style="--detail:'+detail+'"><g fill="'+fill+'" stroke="'+outline+'" stroke-width="'+(theme==='contrast'?4:2.6)+'" stroke-linejoin="round" stroke-linecap="round">'+sets[theme][type]+'</g></svg>';}
