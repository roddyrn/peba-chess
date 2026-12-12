import * as T from 'three';
// Exact asset identifiers from audited GLB JSON, not a heuristic over the body.
export function prepareCharacterGeometry(model,type){
 if(type==='p')model.traverse(o=>{if(o.isMesh&&(o.name==='Cylinder001__0'||o.material?.name==='Cylinder001__0'))o.visible=false;});
 model.updateMatrixWorld(true);const box=new T.Box3();
 if(type!=='p')return box.setFromObject(model);
 model.traverseVisible(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh){o.computeBoundingBox();if(o.boundingBox)box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
 return box;
}
// Rook GLB contains only Idle. Drive the real thigh/lower-leg bones during the charge.
// Restore the prior pose before the mixer evaluates each frame to avoid accumulated rotations.
export function createRookGait(model,type){
 if(type!=='r')return null;
 const entries=[];model.traverse(o=>{if(!o.isBone)return;const m=/^(Thigh|LowerLeg)[._]([LR])(?:[_\d]|$)/i.exec(o.name);if(m)entries.push({bone:o,kind:m[1].toLowerCase(),side:m[2].toUpperCase()==='L'?1:-1,base:o.quaternion.clone()});});
 const axis=new T.Vector3(1,0,0),q=new T.Quaternion();let applied=false;
 return {mapped:entries.length,restore(){if(!applied)return;for(const e of entries)e.bone.quaternion.copy(e.base);applied=false;},update(progress,distance=2.4){if(progress<=0||progress>=1)return;const envelope=Math.min(1,progress*8,(1-progress)*8),phase=progress*Math.PI*2*Math.max(1,Math.min(6,distance/.8));for(const e of entries){e.base.copy(e.bone.quaternion);const swing=Math.sin(phase)*e.side;const angle=(e.kind==='thigh'?.40*swing:.48*Math.max(0,-swing))*envelope;e.bone.quaternion.multiply(q.setFromAxisAngle(axis,angle));}applied=true;}};
}
