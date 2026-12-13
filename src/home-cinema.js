import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const shots=[
 {t:0,p:[7.2,9.8,11.8],look:[0,.15,0]},
 {t:3,p:[-5.8,7.4,10.2],look:[0,.25,0]},
 {t:6,p:[-5,2.5,6.2],look:[.1,.6,.3]},
 {t:9,p:[-2.8,1.7,4.5],look:[.5,.95,.5]},
 {t:12,p:[2.0,2.0,4.8],look:[.5,1,.5]},
 {t:15,p:[2.9,2.0,4.2],look:[.5,1,.5]},
 {t:18,p:[2.9,2.0,4.2],look:[.5,1,.5]}
];
export const HOME_LOOP=18;
const smooth=x=>x*x*(3-2*x);
export function homeShot(time){const t=Math.max(0,Math.min(HOME_LOOP,time));let i=0;while(i<shots.length-2&&t>shots[i+1].t)i++;const a=shots[i],b=shots[i+1],u=smooth((t-a.t)/(b.t-a.t));return {p:a.p.map((v,j)=>v+(b.p[j]-v)*u),look:a.look.map((v,j)=>v+(b.look[j]-v)*u),fade:t<.65?smooth(t/.65):t>17?smooth(18-t):1};}
// Fit the actual king mesh, including the cross, in a safe upper-screen area.
export function fitKing(camera,bounds,aspect,weight=1){
 camera.zoom=1;camera.clearViewOffset();camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const corners=[];for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])corners.push(new T.Vector3(x,y,z).project(camera));
 const loX=Math.min(...corners.map(p=>p.x)),hiX=Math.max(...corners.map(p=>p.x)),loY=Math.min(...corners.map(p=>p.y)),hiY=Math.max(...corners.map(p=>p.y));
 const portrait=aspect<.8,cx=portrait?.38:.42,cy=portrait?.36:.20;
 const zoom=Math.min(1, (portrait?.74:.70)/Math.max(.001,hiX-loX),(portrait?.65:.95)/Math.max(.001,hiY-loY));
 camera.zoom=1+(zoom-1)*weight;camera.updateProjectionMatrix();
 const shiftX=(cx-(loX+hiX)/2*camera.zoom)*weight,shiftY=(cy-(loY+hiY)/2*camera.zoom)*weight;
 camera.projectionMatrix.elements[8]-=shiftX;camera.projectionMatrix.elements[9]-=shiftY;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
export async function createHomeCinema(host,active){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});const scene=new T.Scene();let disposed=false,raf=0,env=null,gltf=null;const resources=new Set(),track=x=>(resources.add(x),x);
 const dispose=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(raf);for(const x of resources)x.dispose?.();env?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 try{
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color(0x10140f);scene.fog=new T.FogExp2(0x10140f,.045);
 const camera=new T.PerspectiveCamera(42,1,.1,100);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();env=pmrem.fromScene(room,.06);room.dispose();pmrem.dispose();scene.environment=env.texture;scene.environmentIntensity=.55;
 scene.add(new T.HemisphereLight(0xe8dfc8,0x25271e,.65));
 const key=new T.DirectionalLight(0xffddb0,3);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(512,512);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});key.shadow.bias=-.0005;key.shadow.normalBias=.025;scene.add(key);
 const rim=new T.DirectionalLight(0xc1d5ba,1.2);rim.position.set(4,3,-5);scene.add(rim);
 const mat=(color,roughness,metalness=0)=>track(new T.MeshStandardMaterial({color,roughness,metalness}));
 const wood=mat(0x413326,.62),pale=mat(0x77705e,.63),dark=mat(0x383e35,.62),brass=mat(0x92744b,.4,.65),gold=mat(0xc6a363,.28,.72);
 const tile=track(new T.BoxGeometry(.994,.12,.994));for(let parity=0;parity<2;parity++){const m=new T.InstancedMesh(tile,parity?pale:dark,32),matrix=new T.Matrix4();let i=0;for(let z=0;z<8;z++)for(let x=0;x<8;x++)if((x+z)%2===parity)m.setMatrixAt(i++,matrix.makeTranslation(x-3.5,-.06,z-3.5));m.receiveShadow=true;scene.add(m);}
 const base=new T.Mesh(track(new T.BoxGeometry(8.65,.38,8.65)),wood);base.position.y=-.28;base.receiveShadow=true;scene.add(base);
 const trim=new T.Mesh(track(new T.BoxGeometry(8.76,.055,8.76)),brass);trim.position.y=-.49;scene.add(trim);
 const floor=new T.Mesh(track(new T.PlaneGeometry(200,200)),mat(0x171c16,.92));floor.rotation.x=-Math.PI/2;floor.position.y=-.55;floor.receiveShadow=true;scene.add(floor);
 gltf=await new GLTFLoader().loadAsync(new URL('models/chess_set.gltf',document.baseURI).href);
 gltf.scene.traverse(n=>{if(n.geometry)track(n.geometry);for(const m of (Array.isArray(n.material)?n.material:n.material?[n.material]:[])){track(m);for(const v of Object.values(m))if(v?.isTexture)track(v);}});
 if(!active()){dispose();return null;}
 const king=gltf.scene.getObjectByName('piece_king_white');if(!king)throw Error('Modelo do rei ausente');king.position.set(0,0,0);king.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(king),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());if(size.y<=0)throw Error('Modelo inválido');const holder=new T.Group();king.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));holder.add(king);holder.scale.setScalar(Math.min(1.9/size.y,.85/Math.max(size.x,size.z)));king.traverse(n=>{if(n.isMesh){n.material=gold;n.castShadow=true;n.receiveShadow=true;}});holder.position.set(.5,.005,.5);scene.add(holder);holder.updateMatrixWorld(true);const kingBounds=new T.Box3().setFromObject(holder);
 host.append(renderer.domElement);host.dataset.ready='loading';host.dataset.pieces='1';renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dataset.ready='false';dispose();});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let elapsed=0,prev=0,w=0,h=0,last=0,first=true,quality=1;const toggle=document.getElementById('homeCameraMotion');let override=null;try{const saved=localStorage.getItem('peba-home-motion');if(saved==='on'||saved==='off')override=saved==='on';}catch{}const moving=()=>override??!reduced.matches;const paintMotion=()=>{if(toggle){toggle.textContent=moving()?'Pausar câmera':'Animar câmera';toggle.setAttribute('aria-pressed',String(moving()));}host.dataset.motion=moving()?'on':'off';};const switchMotion=()=>{override=!moving();try{localStorage.setItem('peba-home-motion',override?'on':'off');}catch{}if(override)elapsed=0;prev=0;paintMotion();};toggle?.addEventListener('click',switchMotion);reduced.addEventListener?.('change',paintMotion);resources.add({dispose:()=>{toggle?.removeEventListener('click',switchMotion);reduced.removeEventListener?.('change',paintMotion);}});paintMotion();const resetClock=()=>{prev=0;};document.addEventListener('visibilitychange',resetClock);resources.add({dispose:()=>document.removeEventListener('visibilitychange',resetClock)});
 function draw(now){if(disposed)return;if(!active()){dispose();return;}raf=requestAnimationFrame(draw);if(document.hidden){prev=0;return;}if(prev&&moving())elapsed+=(now-prev)/1000;prev=now;if(!first&&now-last<50&&w===host.clientWidth&&h===host.clientHeight)return;if(!first&&now-last>110&&quality===1){quality=.75;renderer.setPixelRatio(quality);w=0;}last=now;
 if(w!==host.clientWidth||h!==host.clientHeight){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.8?48:40;camera.filmOffset=0;camera.clearViewOffset();camera.updateProjectionMatrix();}
 const animated=moving(),t=animated?elapsed%HOME_LOOP:15,s=homeShot(t);camera.position.set(...s.p);camera.lookAt(...s.look);fitKing(camera,kingBounds,w/h,smooth(Math.max(0,Math.min(1,(t-4)/6))));renderer.domElement.style.opacity=String(animated?s.fade:1);host.dataset.phase=t>=12?'king':t>=3?'approach':'wide';host.dataset.cameraTime=t.toFixed(2);renderer.render(scene,camera);if(first){first=false;host.dataset.ready='true';}}
 renderer.shadowMap.needsUpdate=true;raf=requestAnimationFrame(draw);return {dispose};
 }catch(e){dispose();throw e;}
}
