// Provisional choreography, independent of model licensing and rig naming.
export const combatProfiles=Object.freeze({
 n:{label:'Cavaleiro',height:1.65,forward:0,idle:'Idle',run:'Run',attack:'Attack',style:'slash',reach:1.05,windup:.22,lunge:.60,pitch:.20,yaw:.30,impact:1},
 k:{label:'Rei',height:1.85,forward:Math.PI,idle:'FIGHTIDLE_Root',run:'run_player_Root',style:'guard',reach:1.05,windup:.16,lunge:.24,pitch:.12,yaw:.18,impact:.7},
 q:{label:'Rainha',height:1.85,forward:0,run:'run',walk:'walk',style:'sweep',reach:1.25,windup:.18,lunge:.48,pitch:.12,yaw:.70,impact:1.2},
 r:{label:'Torre',height:2.05,forward:Math.PI,idle:'Idle',style:'heavy',reach:1.0,windup:.32,lunge:.75,pitch:.36,yaw:.23,impact:1.4},
 b:{label:'Bispo',height:1.85,forward:0,style:'ceremonial',reach:1.35,windup:.16,lunge:.32,pitch:.10,yaw:.46,impact:.9},
 p:{label:'Peão',height:1.60,forward:0,style:'thrust',reach:.95,windup:.20,lunge:.68,pitch:.25,yaw:.12,impact:.8}
});
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
export function combatPose(type,t){
 const p=combatProfiles[type];if(!p)throw Error('Unknown combat profile '+type);
 const wind=smooth(5,5.9,t)*(1-smooth(5.9,6.5,t)),strike=smooth(5.9,6.5,t)*(1-smooth(6.65,7.5,t));
 return {phase:t<1?'reveal':t<3?'transform':t<5?'charge':t<6.5?'attack':t<8?'hit':'defeat',advance:smooth(3,5,t),offset:p.lunge*strike-p.windup*wind,pitch:p.pitch*strike-.13*wind,yaw:-p.yaw*wind+.12*strike,impact:p.impact*Math.max(0,1-(t-6.5)*4)*(t>=6.5?1:0),wind,strike};
}
export function resolveClips(type,clips){
 const p=combatProfiles[type];if(!p)throw Error('Unknown combat profile '+type);
 const names=new Map(clips.map(c=>[c.name.toLowerCase(),c.name]));
 const get=n=>n?names.get(n.toLowerCase())||null:null;
 return {idle:get(p.idle),run:get(p.run)||get(p.walk),attack:get(p.attack),mode:get(p.attack)?'native':'procedural'};
}

// Heading is measured from +Z; forward corrects the GLB's authored facing axis.
export function facingYaw(type,from,to,offset=0){const p=combatProfiles[type];if(!p)throw Error('Unknown character '+type);return Math.atan2(to.x-from.x,to.z-from.z)+p.forward+offset;}

// Canonical choreography stays shared by game and arena; compress only the reveal/approach.
export const cinematicDuration=8.4;
export function cinematicTime(elapsed){const t=Math.max(0,elapsed);return t<=1.2?t*2.5:t<=2.5?3+(t-1.2)*2/1.3:t+2.5;}

// Shared defender response: intensity scales recoil, not the final grounded fall.
export function defenderPose(type,t){const power=combatProfiles[type].impact;const recoil=smooth(6.5,6.82,t)*(1-.35*smooth(6.82,7.8,t)),fall=smooth(8,9.5,t);return {recoil,fall,pitch:-.43*power*recoil*(1-fall)-Math.PI/2*fall,roll:.19*power*recoil*(1-fall),offset:(.22+.13*power)*smooth(6.5,7.35,t),lift:.10*Math.sin(Math.PI*fall),flash:power*Math.max(0,1-(t-6.5)*4)*(t>=6.5?1:0)};}

// Portrait framing angles favor depth rather than pushing characters off narrow screens.
export function cinematicCamera(t,aspect){const narrow=Math.max(0,Math.min(1,(1.1-aspect)/.65)),approach=smooth(0,2.8,t),action=smooth(3.5,6,t),out=smooth(8.1,10.2,t);return {angle:.72*(1-approach)-.24*action+.30*out+narrow*.50*approach*(1-out),center:.5+.05*action*(1-out),height:.98-.26*out,margin:1.13+narrow*.06};}
