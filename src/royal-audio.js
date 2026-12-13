import {themedSound,soundThemes} from './sound-themes.js';
// Original procedural Royal Edition score and effects. No external music assets.
export const piecePitch={p:360,n:470,b:620,r:190,q:780,k:260};
export function moveCue(move,check=false){return move.promotion?'promotion':move.flags?.includes('k')||move.flags?.includes('q')?'castle':move.captured?'capture':check?'check':'move';}
const hz=n=>440*Math.pow(2,(n-69)/12);
export class RoyalAudio{
 constructor(){this.ctx=null;this.effectTheme='original';this.onState=null;this.music=true;this.effects=true;this.musicVolume=.35;this.effectsVolume=.65;this.screen='home';this.timer=null;this.next=0;this.bar=0;this.hidden=false;this.voices=new Set();this.musicVoices=new Set();this.effectVoices=new Set();}
 configure({music,effects,musicVolume,effectsVolume,effectTheme='original'}){this.effectTheme=Object.hasOwn(soundThemes,effectTheme)?effectTheme:'original';this.music=music;this.effects=effects;this.musicVolume=musicVolume;this.effectsVolume=effectsVolume;this.mix();}
 unlock(){try{if(!this.ctx){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;const c=this.ctx=new C();c.onstatechange=()=>{this.mix();this.onState?.(c.state);};this.master=c.createDynamicsCompressor();this.master.connect(c.destination);this.musicBus=c.createGain();this.fxBus=c.createGain();this.musicBus.gain.value=0;this.fxBus.gain.value=0;this.musicBus.connect(this.master);this.fxBus.connect(this.master);const buffer=c.createBuffer(1,Math.floor(c.sampleRate*.4),c.sampleRate),d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1);this.noiseBuffer=buffer;this.mix();}const c=this.ctx;if(c.state!=='running'){const source=c.createBufferSource();source.buffer=c.createBuffer(1,1,c.sampleRate);source.connect(c.destination);source.onended=()=>source.disconnect();source.start(0);const resumed=c.resume();Promise.resolve(resumed).then(()=>{this.mix();this.onState?.(c.state);}).catch(()=>this.onState?.(c.state));}else {this.mix();this.onState?.(c.state);}return c.state==='running';}catch{this.onState?.('blocked');return false;}}
 setScreen(screen){if(screen!==this.screen)this.stopVoices(this.effectVoices);this.screen=screen;this.mix();}
 setHidden(hidden){this.hidden=hidden;if(hidden)this.stopVoices(this.effectVoices);this.mix();}
 stopVoices(voices){for(const v of voices){try{v.stop();}catch{}}voices.clear();}
 mix(){if(!this.ctx)return;const c=this.ctx,t=c.currentTime,active=this.music&&!this.hidden&&this.screen!=='play';this.musicBus.gain.setTargetAtTime(active?this.musicVolume*.75:0,t,.12);this.fxBus.gain.setTargetAtTime(this.effects&&!this.hidden?this.effectsVolume*.9:0,t,.025);if(active&&c.state==='running'){if(!this.timer){this.next=t+.06;this.bar=0;this.timer=setInterval(()=>this.schedule(),180);this.schedule();}}else if(this.timer){clearInterval(this.timer);this.timer=null;this.stopVoices(this.musicVoices);}if(!this.effects)this.stopVoices(this.effectVoices);}
 tone(freq,end,duration,amp,wave='sine',delay=0,bus=this.fxBus,attack=.009){if(!this.ctx||!bus)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(Math.max(20,freq),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(attack,duration*.45));g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(bus);const group=bus===this.musicBus?this.musicVoices:this.effectVoices;group.add(o);this.voices.add(o);o.onended=()=>{group.delete(o);this.voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.01);}
 noise(freq,duration,amp,delay=0,type='bandpass'){if(!this.ctx||!this.noiseBuffer)return;const c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noiseBuffer;f.type=type;f.frequency.value=freq;f.Q.value=.9;g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f).connect(g).connect(this.fxBus);this.effectVoices.add(s);s.onended=()=>{this.effectVoices.delete(s);s.disconnect();f.disconnect();g.disconnect();};s.start(t);s.stop(t+duration);}
 // Eight-bar original minor-mode chamber motif: soft strings, harp and bell.
 schedule(){const c=this.ctx;if(!c||c.state!=='running'||!this.timer)return;const chords=[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59],[45,52,57,64],[41,48,53,60],[38,45,50,57],[40,47,52,59]],melody=[[69,72,76,72],[65,69,72,69],[67,72,76,79],[67,71,74,71],[69,76,81,76],[72,69,65,69],[62,69,74,77],[71,68,64,67]],beat=.64;if(this.next<c.currentTime)this.next=c.currentTime+.05;while(this.next<c.currentTime+.55){const step=this.bar%4,bar=Math.floor(this.bar/4)%8,delay=this.next-c.currentTime,chord=chords[bar],note=melody[bar][step];if(step===0){for(const n of chord)this.tone(hz(n),hz(n),2.45,.045,'sine',delay,this.musicBus,.5);this.tone(hz(chord[0]-12),hz(chord[0]-12),1.8,.035,'triangle',delay,this.musicBus,.15);}this.tone(hz(note),hz(note),.86,.075,'triangle',delay,this.musicBus,.016);this.tone(hz(note+12),hz(note+12),.38,.012,'sine',delay,this.musicBus,.008);this.next+=beat;this.bar++;}}
 play(event,type='p'){if(!this.effects||this.hidden||this.ctx?.state!=='running')return;try{const p=piecePitch[type]||360;if(themedSound(this,this.effectTheme,event,p))return;const t=(a,b,d,v,w='triangle',delay=0)=>this.tone(a,b,d,v,w,delay);const chord=(notes,offset=0,spacing=.095)=>notes.forEach((n,i)=>{t(hz(n),hz(n),.42,.075,'triangle',offset+i*spacing);t(hz(n+12),hz(n+12),.21,.019,'sine',offset+i*spacing);});switch(event){
 case 'ui':t(660,440,.065,.045,'sine');break;
 case 'select':t(p*1.3,p,.085,.055,'sine');break;
 case 'invalid':t(190,120,.12,.055,'triangle');break;
 case 'move':this.noise(type==='r'?680:1450,.07,.055);t(p,p*.48,.12,.065);break;
 case 'capture':this.noise(1050,.18,.15);t(p*.75,55,.23,.12);t(1000,460,.12,.035,'sine',.035);break;
 case 'castle':t(240,100,.12,.07);t(420,180,.14,.075,'triangle',.11);break;
 case 'promotion':chord([60,64,67,72]);break;
 case 'check':t(440,440,.16,.06);t(622,622,.2,.075,'triangle',.13);break;
 case 'victory':chord([60,64,67,72,76],0,.14);[48,55,60].forEach(n=>t(hz(n),hz(n),1.1,.048,'sine',.52));break;
 case 'defeat':chord([64,60,57,52],0,.15);break;
 case 'draw':chord([60,65,67],0,.14);break;
 case 'medal':chord([67,72,76,79,84],.35,.11);[48,55,60,64].forEach(n=>t(hz(n),hz(n),1.15,.035,'triangle',.7));t(1568,1568,.9,.035,'sine',.88);t(2093,2093,.65,.018,'sine',1.02);break;
 case 'reveal':t(p*.5,p*1.8,.4,.08,'sine');break;
 case 'step':this.noise(360,.08,.085);t(100,45,.12,.065);break;
 case 'swing':this.noise(2300,.19,.10);t(p*2,p*.6,.19,.04);break;
 case 'impact':this.noise(1100,.27,.18);t(160,35,.32,.14);break;
 case 'fall':this.noise(420,.25,.12);t(110,36,.33,.10);break;
 case 'battleVictory':t(p,p*2,.27,.055,'sine');break;
 }}catch{}}
}
