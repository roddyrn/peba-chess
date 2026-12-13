// Serverless, non-trickle ICE signaling. No STUN/TURN or Firebase dependency.
export function encodeSignal(description){const type=description?.type;if(!['offer','answer'].includes(type)||typeof description.sdp!=='string')throw Error('Sinal inválido');return 'PEBA1:'+btoa(JSON.stringify({type,sdp:description.sdp}));}
export function decodeSignal(code,expected){if(typeof code!=='string'||code.length>100000||!code.trim().startsWith('PEBA1:'))throw Error('Código de pareamento inválido.');let d;try{d=JSON.parse(atob(code.trim().slice(6)));}catch{throw Error('Código de pareamento inválido.');}if(d.type!==expected||typeof d.sdp!=='string'||!d.sdp.startsWith('v=0')||d.sdp.length>70000)throw Error('Código incompatível com esta etapa.');return {type:d.type,sdp:d.sdp};}
export function gather(pc,ms=20000){if(pc.iceGatheringState==='complete')return Promise.resolve();return new Promise((resolve,reject)=>{const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);};const check=()=>{if(pc.iceGatheringState==='complete'){done();resolve();}};const timer=setTimeout(()=>{done();reject(Error('Não foi possível concluir a coleta de endereços locais. Tente novamente na mesma rede Wi-Fi.'));},ms);pc.addEventListener('icegatheringstatechange',check);check();});}
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const digest=x=>typeof x==='string'&&x.length>0&&x.length<=150000;
const square=x=>typeof x==='string'&&/^[a-h][1-8]$/.test(x);
const ply=x=>Number.isInteger(x)&&x>=0&&x<=1000;
const state=x=>record(x)&&typeof x.id==='string'&&Array.isArray(x.moves)&&x.moves.length<=1000&&typeof x.fen==='string'&&record(x.white)&&record(x.black);
export function validOfflineMessage(m){
 if(!record(m)||m.v!==1||typeof m.id!=='string'||!m.id.length||m.id.length>80)return false;
 const p=m.payload;
 switch(m.kind){
 case 'ping':case 'pong':return p===undefined;
 case 'hello':return record(p)&&typeof p.name==='string'&&p.name.length<=24&&(p.uid===null||typeof p.uid==='string'&&p.uid.length<=128)&&typeof p.protected==='boolean'&&(p.elo===null||Number.isFinite(p.elo));
 case 'start':case 'resume':return record(p)&&state(p.state)&&['w','b'].includes(p.hostColor);
 case 'move':return record(p)&&ply(p.ply)&&record(p.move)&&square(p.move.from)&&square(p.move.to)&&p.move.from!==p.move.to&&(p.move.promotion===undefined||['q','r','b','n'].includes(p.move.promotion))&&Number.isInteger(p.spent)&&p.spent>=0&&p.spent<=86400000&&digest(p.digest);
 case 'action':return record(p)&&ply(p.ply)&&['draw','decline','accept','resign','flag'].includes(p.kind)&&digest(p.digest);
 case 'ack':return record(p)&&digest(p.digest);
 case 'sync':return record(p)&&digest(p.digest)&&(p.state===undefined||state(p.state));
 case 'rematch':return record(p)&&(p.offer===true&&p.accept===undefined||p.accept===true&&p.offer===undefined&&state(p.state));
 default:return false;
 }
}
export class OfflinePeer{
 constructor({onState=()=>{},onMessage=()=>{},factory=()=>new RTCPeerConnection({iceServers:[]})}={}){this.pc=factory();this.onState=onState;this.onMessage=onMessage;this.channel=null;this.closed=false;this.pc.onconnectionstatechange=()=>{if(!this.closed)onState(this.pc.connectionState);};this.pc.ondatachannel=e=>this.attach(e.channel);}
 attach(channel){if(this.closed||this.channel){channel.close();return;}this.channel=channel;let announced=false;const ready=()=>{if(!this.closed&&!announced&&channel.readyState==='open'){announced=true;this.onState('ready');}};channel.onopen=ready;channel.onclose=()=>{if(!this.closed)this.onState('closed');};channel.onerror=()=>this.onState('failed');channel.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>180000)return;try{const message=JSON.parse(e.data);if(validOfflineMessage(message))this.onMessage(message);}catch{}};if(channel.readyState==='open')queueMicrotask(ready);}
 async offer(){this.attach(this.pc.createDataChannel('peba-offline-v1',{ordered:true}));await this.pc.setLocalDescription(await this.pc.createOffer());await gather(this.pc);return encodeSignal(this.pc.localDescription);}
 async answer(code){await this.pc.setRemoteDescription(decodeSignal(code,'offer'));await this.pc.setLocalDescription(await this.pc.createAnswer());await gather(this.pc);return encodeSignal(this.pc.localDescription);}
 async accept(code){await this.pc.setRemoteDescription(decodeSignal(code,'answer'));}
 send(kind,id,payload){if(this.closed||this.channel?.readyState!=='open')throw Error('Canal ainda não conectado.');const message={v:1,kind,id,...(payload===undefined?{}:{payload})};if(!validOfflineMessage(message))throw Error('Mensagem offline inválida.');this.channel.send(JSON.stringify(message));}
 close(){if(this.closed)return;this.closed=true;this.channel?.close();this.pc.close();}
}
