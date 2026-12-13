import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const shots=[
 {t:0,p:[8,12,13],look:[0,0,0]}, {t:5,p:[-6,8,11],look:[0,.1,0]},
 {t:10,p:[-5,3.4,6.5],look:[.5,.65,0]}, {t:16,p:[3.4,2.2,5.1],look:[.5,.95,.5]},
 {t:22,p:[2.6,1.75,4.1],look:[.5,1,.5]}, {t:26,p:[2.6,1.75,4.1],look:[.5,1,.5]}
];
const smooth=x=>x*x*(3-2*x);
export function homeShot(time){const t=Math.max(0,Math.min(26,time));let i=0;while(i<shots.length-2&&t>shots[i+1].t)i++;const a=shots[i],b=shots[i+1],u=smooth((t-a.t)/(b.t-a.t));return {p:a.p.map((v,j)=>v+(b.p[j]-v)*u),look:a.look.map((v,j)=>v+(b.look[j]-v)*u),fade:t<1?smooth(t):t>24?smooth((26-t)/2):1};}
export async function createHomeCinema(host,active){
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});const scene=new T.Scene();let disposed=false,raf=0,env=null,gltf=null;const resources=new Set(),track=x=>(resources.add(x),x);
 const dispose=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(raf);for(const x of resources)x.dispose?.();env?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 try{
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color(0x10140f);scene.fog=new T.FogExp2(0x10140f,.045);
 const camera=new T.PerspectiveCamera(42,1,.1,100);
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();env=pmrem.fromScene(room,.06);room.dispose();pmrem.dispose();scene.environment=env.texture;scene.environmentIntensity=.55;
 scene.add(new T.HemisphereLight(0xe8dfc8,0x25271e,.65));
 const key=new T.DirectionalLight(0xffddb0,3);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});key.shadow.bias=-.0005;key.shadow.normalBias=.025;scene.add(key);
 const rim=new T.DirectionalLight(0xc1d5ba,1.2);rim.position.set(4,3,-5);scene.add(rim);
 const mat=(color,roughness,metalness=0)=>track(new T.MeshStandardMaterial({color,roughness,metalness}));
 const wood=mat(0x413326,.62),pale=mat(0x77705e,.63),dark=mat(0x383e35,.62),brass=mat(0x92744b,.4,.65),gold=mat(0xc6a363,.28,.72);
 const tile=track(new T.BoxGeometry(.994,.12,.994));for(let z=0;z<8;z++)for(let x=0;x<8;x++){const m=new T.Mesh(tile,(x+z)%2?pale:dark);m.position.set(x-3.5,-.06,z-3.5);m.receiveShadow=true;scene.add(m);}
 const base=new T.Mesh(track(new T.BoxGeometry(8.65,.38,8.65)),wood);base.position.y=-.28;base.receiveShadow=true;scene.add(base);
 const trim=new T.Mesh(track(new T.BoxGeometry(8.76,.055,8.76)),brass);trim.position.y=-.49;scene.add(trim);
 const floor=new T.Mesh(track(new T.PlaneGeometry(200,200)),mat(0x171c16,.92));floor.rotation.x=-Math.PI/2;floor.position.y=-.55;floor.receiveShadow=true;scene.add(floor);
 gltf=await new GLTFLoader().loadAsync(new URL('models/chess_set.gltf',document.baseURI).href);
 gltf.scene.traverse(n=>{if(n.geometry)track(n.geometry);for(const m of (Array.isArray(n.material)?n.material:n.material?[n.material]:[])){track(m);for(const v of Object.values(m))if(v?.isTexture)track(v);}});
 if(!active()){dispose();return null;}
 const king=gltf.scene.getObjectByName('piece_king_white');if(!king)throw Error('Modelo do rei ausente');king.position.set(0,0,0);king.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(king),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());if(size.y<=0)throw Error('Modelo inválido');const holder=new T.Group();king.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));holder.add(king);holder.scale.setScalar(Math.min(1.9/size.y,.85/Math.max(size.x,size.z)));king.traverse(n=>{if(n.isMesh){n.material=gold;n.castShadow=true;n.receiveShadow=true;}});holder.position.set(.5,.005,.5);scene.add(holder);
 host.append(renderer.domElement);host.dataset.ready='true';host.dataset.pieces='1';renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dataset.ready='false';dispose();});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let elapsed=0,prev=0,w=0,h=0,last=0;
 function draw(now){if(disposed)return;if(!active()){dispose();return;}raf=requestAnimationFrame(draw);if(document.hidden){prev=0;return;}if(prev)elapsed+=Math.min(.1,(now-prev)/1000);prev=now;if(now-last<40&&w===host.clientWidth&&h===host.clientHeight)return;last=now;
 if(w!==host.clientWidth||h!==host.clientHeight){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.8?48:40;camera.updateProjectionMatrix();}
 const t=reduced.matches?22:elapsed%26,s=homeShot(t);camera.position.set(...s.p);camera.lookAt(...s.look);renderer.domElement.style.opacity=String(reduced.matches?1:s.fade);host.dataset.phase=t>=16?'king':t>=5?'approach':'wide';renderer.render(scene,camera);}
 renderer.shadowMap.needsUpdate=true;raf=requestAnimationFrame(draw);return {dispose};
 }catch(e){dispose();throw e;}
}
