// Sayfayı sunar ve yalnızca Yahoo Finance grafik verisini aktarır.
const http=require('http'),fs=require('fs'),path=require('path');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json; charset=utf-8'};
const FILES={'/':'index.html','/index.html':'index.html','/app.js':'app.js','/bist.js':'bist.js','/kod.js':'kod.js','/sw.js':'sw.js','/icon.png':'icon.png','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png','/manifest.webmanifest':'manifest.webmanifest'};
const cache=new Map();
// sayfa dosyalarının parmak izi: açık sayfa eskiyse kullanıcıya "yeni sürüm" çubuğu çıkar
const SURUM=require('crypto').createHash('sha256').update(Buffer.concat(['index.html','app.js','bist.js','kod.js'].map(f=>fs.readFileSync(path.join(__dirname,'public',f))))).digest('hex').slice(0,12);
async function veri(u,res){
  const s=decodeURIComponent(u.pathname.slice(6)),p=u.searchParams,q=new URLSearchParams();
  if(!/^(\^(XAU|TNX|FVX|TYX|IRX|GSPC|NDX|DJI|VIX|IXIC)|DX-Y\.NYB|GC=F|SI=F|BZ=F|USDTRY=X|EURUSD=X|JPY=X|[A-Z0-9]{2,8}\.IS|[A-Z]{1,5}(-[A-Z])?)$/.test(s)||!/^(5m|15m|30m|1h|1d)$/.test(p.get('interval')||''))return end(res,400,'{}');
  q.set('interval',p.get('interval'));
  if(p.get('range')==='1d')q.set('range','1d');
  else{const a=p.get('period1'),b=p.get('period2');if(!/^\d{1,11}$/.test(a)||!/^\d{1,11}$/.test(b))return end(res,400,'{}');q.set('period1',a);q.set('period2',b)}
  const key=s+'|'+q.get('interval')+'|'+(q.get('range')||Math.floor(q.get('period1')/60)),c=cache.get(key);
  if(c&&Date.now()-c.at<(q.get('range')?3e4:15e3))return end(res,200,c.body);
  try{
    const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?'+q,{headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(10e3)});
    const body=await r.text();if(!r.ok){console.log('kaynak',r.status,s);return end(res,502,'{}')}
    if(cache.size>150)cache.delete(cache.keys().next().value);
    cache.set(key,{at:Date.now(),body});end(res,200,body);
  }catch(e){console.log('kaynak hatası',s,e.message);end(res,502,'{}')}
}
function end(res,code,body,type='application/json'){res.writeHead(code,{'content-type':type,'x-terminal':'1','x-content-type-options':'nosniff','x-robots-tag':'noindex','cache-control':'no-cache'});res.end(body)}
http.createServer((req,res)=>{
  let u;try{u=new URL(req.url,'http://x');if(u.pathname.startsWith('/veri/'))return void veri(u,res).catch(()=>end(res,400,'{}'))}catch{return end(res,400,'{}')}
  if(u.pathname==='/saglik')return end(res,200,JSON.stringify({ok:true,s:SURUM}));
  const f=FILES[u.pathname];if(!f)return end(res,404,'Bulunamadı','text/plain; charset=utf-8');
  const b=fs.readFileSync(path.join(__dirname,'public',f));end(res,200,f==='index.html'?b.toString().replace('__SURUM__',SURUM):b,TYPES[path.extname(f)]);
}).listen(process.env.PORT||3000,()=>console.log('hazır'));
