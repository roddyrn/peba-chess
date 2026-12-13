import {replayOffline,offlineRecords,markOfflineSynced} from './offline-match.js';
export async function offlineReceipt(record,uid){
 const s=record?.state;if(!s?.ending||!s.white?.protected||!s.black?.protected||!s.white.uid||!s.black.uid||s.white.uid===s.black.uid||s[record.color==='w'?'white':'black']?.uid!==uid||!['w','b'].includes(record.color))return null;
 const g=replayOffline(s);if(!g.history().length)return null;
 const end=s.ending;if(!['mate','draw','resign','flag'].includes(end.kind)||![null,'w','b'].includes(end.winner))throw Error('Resultado offline inválido.');
 if(g.isGameOver()){const winner=g.isCheckmate()?(g.turn()==='w'?'b':'w'):null;if(end.kind!==(g.isCheckmate()?'mate':'draw')||end.winner!==winner)throw Error('Resultado offline divergente.');}
 else if(end.kind==='mate'||end.kind==='draw'&&end.winner!==null||end.kind==='resign'&&end.winner===null)throw Error('Resultado offline divergente.');
 const score=end.winner==='w'?1:end.winner==='b'?0:.5;
 const proof=JSON.stringify([s.id,s.white.uid,s.black.uid,s.control,g.history({verbose:true}).map(x=>x.from+x.to+(x.promotion||'')),s.fen,end.kind,end.winner]);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proof))),x=>x.toString(16).padStart(2,'0')).join('');
 return {id:'offline-'+s.id,receipt:{white:s.white.uid,black:s.black.uid,score,ply:g.history().length,digest}};
}
export async function syncOfflineResults(client){
 const a=client.identity(),report={published:0,waiting:0,failed:0};if(!a.uid||a.anonymous||!a.email)return report;
 for(const record of offlineRecords()){if(record.sync!=='pending')continue;try{if(client.identity().uid!==a.uid)break;const p=await offlineReceipt(record,a.uid);if(!p)continue;if(await client.publishOfflineReceipt(p.id,p.receipt)){if(client.identity().uid===a.uid&&markOfflineSynced(record.state.id,record.state))report.published++;else report.failed++;}else report.waiting++;}catch{report.failed++;}}
 return report;
}
