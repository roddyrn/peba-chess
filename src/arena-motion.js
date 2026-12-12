import {combatProfiles,combatPose,defenderPose} from './combat-profiles.js';
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
export function arenaMotion(type,t,distance,reach){
 if(!combatProfiles[type])throw Error('Unknown attacker');
 const p=combatPose(type,t);
 const d=Math.max(2.5,Math.min(5,distance)),r=Math.max(.6,Math.min(d-.25,reach));
 const initial=-d/2,defender=d/2,end=defender-r;
 const reaction=defenderPose(type,t),fall=reaction.fall;
 return {...p,attackerX:initial+(end-initial)*p.advance+Math.min(r*.88,p.offset),defenderX:defender+reaction.offset,defenderPitch:reaction.pitch,defenderY:reaction.lift,fall,zoom:smooth(3,6.3,t)*(1-smooth(7.6,9.5,t))};
}
