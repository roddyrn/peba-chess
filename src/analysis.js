export function whiteScore(score,turn){if(!score)return null;return {type:score.type,value:score.value*(turn==='w'?1:-1)};}
export function evaluation(score){if(!score)return {percent:50,label:'—'};if(score.type==='mate')return {percent:score.value>0?100:0,label:(score.value>0?'+':'−')+'M'+Math.abs(score.value)};return {percent:Math.max(2,Math.min(98,50+50*Math.tanh(score.value/500))),label:(score.value>0?'+':'')+(score.value/100).toFixed(2)};}
export function loss(before,after,color){if(!before||!after)return null;const cp=s=>s.type==='mate'?Math.sign(s.value)*10000:s.value;return Math.max(0,(cp(before)-cp(after))*(color==='w'?1:-1));}
export function classify(v){return v===null?'Indeterminado':v>=250?'Erro grave':v>=120?'Erro':v>=60?'Imprecisão':'Bom lance';}
