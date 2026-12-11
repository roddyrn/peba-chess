import * as T from 'three';
// Conservative heuristic: only animate explicitly recognized humanoid upper-arm bones.
// No guessed bone is modified; ambiguous rigs retain root-only rehearsal.
const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
export function identifyArms(root){
 const found={left:[],right:[]};root.traverse(o=>{if(!o.isBone)return;const n=clean(o.name);if(/forearm|lowerarm|hand|finger|twist|roll/.test(n))return;
 if(/(?:leftupperarm|upperarmleft|leftarm|upperarml)$/.test(n))found.left.push(o);
 if(/(?:rightupperarm|upperarmright|rightarm|upperarmr)$/.test(n))found.right.push(o);
 });return Object.fromEntries(Object.entries(found).map(([k,v])=>[k,v.length===1?v[0]:null]));
}
export function createProceduralStrike(root,style){
 const arms=identifyArms(root),rest=new Map(Object.values(arms).filter(Boolean).map(b=>[b,b.quaternion.clone()])),axis=new T.Vector3(1,0,0),q=new T.Quaternion();
 return {mapped:[...rest.keys()].map(b=>b.name),update(wind,strike){for(const [bone,base] of rest){const right=bone===arms.right,weight=right?1:style==='heavy'||style==='sweep'?.65:.2;const angle=weight*(-.6*wind+1.1*strike);bone.quaternion.copy(base).multiply(q.setFromAxisAngle(axis,angle));}},restore(){for(const [bone,base] of rest)bone.quaternion.copy(base);}};
}
