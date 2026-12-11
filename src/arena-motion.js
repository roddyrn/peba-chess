import {combatProfiles,combatPose} from './combat-profiles.js';
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
export function arenaMotion(type,t,distance,reach){
 if(!combatProfiles[type])throw Error('Unknown attacker');
 const p=combatPose(type,t);
 const d=Math.max(2.5,Math.min(5,distance)),r=Math.max(.6,Math.min(d-.25,reach));
 const initial=-d/2,defender=d/2,end=defender-r;
 const recoil=smooth(6.5,6.9,t),fall=smooth(8,9.5,t);
 return {...p,attackerX:initial+(end-initial)*p.advance+p.offset,defenderX:defender+.32*recoil,defenderPitch:-.32*recoil*(1-fall)-Math.PI/2*fall,defenderY:.12*Math.sin(Math.PI*fall),fall,zoom:smooth(3,6.3,t)*(1-smooth(7.6,9.5,t))};
}
