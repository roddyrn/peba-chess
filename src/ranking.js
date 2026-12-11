export const values=Object.freeze({p:1,n:3,b:3,r:5,q:9,k:0});
export function capturedMaterial(history){const result={w:{pieces:[],points:0},b:{pieces:[],points:0}};for(const m of history){if(m.captured&&values[m.captured]!==undefined&&result[m.color]){result[m.color].pieces.push(m.captured);result[m.color].points+=values[m.captured];}}for(const c of ['w','b'])result[c].pieces.sort((a,b)=>values[b]-values[a]);return result;}
export function elo(a,b,score,k=32){return Math.round(k*(score-1/(1+10**((b-a)/400))));}
export function rankName(r){return r>=2400?'Elite':r>=2000?'Especialista':r>=1600?'Avançado':r>=1200?'Intermediário':'Aprendiz';}
