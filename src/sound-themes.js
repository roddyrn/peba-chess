export const soundThemes=Object.freeze({original:'Royal Original',wood:'Madeira clássica',crystal:'Cristal',medieval:'Medieval',minimal:'Minimalista',child:'Infantil',epic:'Épico',digital:'Digital'});
// Synthesized original sound effects; no external samples.
export function themedSound(audio,theme,event,pitch=360){if(!Object.hasOwn(soundThemes,theme)||theme==='original'||!['move','capture'].includes(event))return false;const cap=event==='capture',t=(a,b,d,v,w='sine',delay=0)=>audio.tone(a,b,d,v,w,delay),n=(f,d,v,delay=0)=>audio.noise(f,d,v,delay);switch(theme){
case 'wood':n(850,.065,.10);t(230,100,.09,.11,'triangle');if(cap){n(650,.14,.17,.06);t(170,65,.16,.13,'triangle',.06);}break;
case 'crystal':t(1320,1300,.21,.085);t(1980,1970,.17,.035,'sine',.02);if(cap){t(880,870,.28,.10,'sine',.06);t(2640,2610,.22,.04,'sine',.1);}break;
case 'medieval':n(2400,.075,.075);t(620,420,.13,.09,'triangle');if(cap){n(3300,.18,.15,.035);t(1350,760,.22,.075,'triangle',.03);t(410,190,.18,.10,'triangle',.08);}break;
case 'minimal':t(520,370,.035,.085);if(cap)t(260,160,.065,.10,'triangle',.035);break;
case 'child':t(440,660,.11,.085);if(cap){t(660,880,.12,.085,'sine',.09);t(880,660,.14,.07,'sine',.18);}break;
case 'epic':t(130,65,.16,.14,'triangle');n(480,.09,.08);if(cap){t(90,38,.3,.19,'triangle',.04);n(1400,.24,.14,.04);t(330,110,.27,.075,'triangle',.06);}break;
case 'digital':t(720,480,.075,.075,'square');if(cap){t(960,640,.09,.075,'square',.06);t(480,240,.12,.08,'triangle',.13);}break;
}return true;}
