{
let acik=null,geri=null; /* açık olan kayıtlı grafik ve ondan önceki durum */
/* HO: "Oktay Hoca" görünümü. Çizgileri hesap servisi gönderir, kendi indikatör ayarları ayrı saklanır */
let HO=false;
const PANE=+new URLSearchParams(location.search).get('p')||0,$=i=>document.getElementById(i),pk=k=>'ta.'+(PANE&&/^(sym|tf|log|ind)$/.test(k)?'p'+PANE+'.':'')+(k==='ind'&&HO?'indh':k),store={get(k,d){try{return JSON.parse(localStorage.getItem(pk(k)))??d}catch{return d}},set(k,v){if(acik&&/^(sym|tf|log|ind|bar)$/.test(k)){if(k==='bar')acik.bar=v;return}try{localStorage.setItem(pk(k),JSON.stringify(v))}catch{}}};
/* ---------- veri ---------- */
const TF=[['5dk','5m','5',3e5],['15dk','15m','15',9e5],['30dk','30m','30',18e5],['1sa','1h','60',36e5],['4sa','4h','240',144e5],['Günlük','1d','D',864e5],['Haftalık','1w','W',6048e5],['Aylık','1M','M',2592e6],['Yıllık','1Y','Y',315576e5]];
const FAIZ={US10Y:'^TNX',US5Y:'^FVX',US30Y:'^TYX',US3AY:'^IRX'},ENDEKS={SP500:'^GSPC',NASDAQ100:'^NDX',DOW:'^DJI',VIX:'^VIX',DXY:'DX-Y.NYB',USDTRY:'USDTRY=X',EURUSD:'EURUSD=X',USDJPY:'JPY=X',IXIC:'^IXIC',GRAM:'',BRENT:'BZ=F'};
const ABD={AAPL:'Apple',MSFT:'Microsoft',NVDA:'Nvidia',AMZN:'Amazon',GOOGL:'Alphabet (Google)',META:'Meta',TSLA:'Tesla',AVGO:'Broadcom','BRK-B':'Berkshire Hathaway',JPM:'JPMorgan',V:'Visa',MA:'Mastercard',LLY:'Eli Lilly',WMT:'Walmart',XOM:'Exxon Mobil',ORCL:'Oracle',NFLX:'Netflix',COST:'Costco',AMD:'AMD',INTC:'Intel',KO:'Coca-Cola',PEP:'PepsiCo',MCD:'McDonald’s',DIS:'Disney',BA:'Boeing',NKE:'Nike',BAC:'Bank of America',GS:'Goldman Sachs',PLTR:'Palantir',COIN:'Coinbase',MSTR:'Strategy',UBER:'Uber',NEM:'Newmont',B:'Barrick',SPY:'S&P 500 fonu (SPY)',QQQ:'Nasdaq 100 fonu (QQQ)',GLD:'Altın fonu (GLD)',SLV:'Gümüş fonu (SLV)',TLT:'20+ yıl ABD tahvil fonu (TLT)',GDX:'Altın madencileri fonu (GDX)'};
const NAMES={US10Y:'ABD 10 yıllık',US5Y:'ABD 5 yıllık',US30Y:'ABD 30 yıllık',US3AY:'ABD 3 aylık',SP500:'S&P 500',NASDAQ100:'Nasdaq 100',DOW:'Dow Jones',VIX:'VIX',DXY:'Dolar endeksi (DXY)',USDTRY:'Dolar/TL',EURUSD:'Euro/Dolar',USDJPY:'Dolar/Yen',IXIC:'Nasdaq bileşik',GRAM:'Gram altın',BRENT:'Brent petrol',PHLX:'Philadelphia XAU',BTCUSDT:'Bitcoin',ETHUSDT:'Ethereum',XAUUSDT:'Altın (ons)',XAGUSDT:'Gümüş (ons)'};
for(const k in ABD)NAMES[k+'.US']=ABD[k];
const isY=s=>s==='PHLX'||s in FAIZ||s in ENDEKS||/\.(IS|US)$/.test(s),CODE={PHLX:'XAU',XAUUSDT:'ONS',XAGUSDT:'GÜMÜŞ'};
const isFut=s=>s==='XAUUSDT'||s==='XAGUSDT';
const legs=s=>s.split('/'),nice=s=>s.includes('/')?legs(s).map(l=>nice(l).replace(' (ons)','')).join(' / '):NAMES[s]||s.replace(/USDT$|\.IS$|\.US$/,''),code=s=>s.includes('/')?legs(s).map(l=>CODE[l]||l.replace(/USDT$|\.IS$|\.US$/,'')).join('/'):s==='PHLX'?'Endeks, XAU':s in FAIZ?'Faiz, %':s==='USDTRY'?'Kur, TL':s==='GRAM'?'Ons ve kurdan hesap, TL':s==='EURUSD'||s==='USDJPY'?'Kur':s==='BRENT'?'Emtia, USD':s in ENDEKS?'Endeks':/\.US$/.test(s)?s.slice(0,-3)+', USD':isY(s)?'BIST, TL':(CODE[s]||s.replace(/USDT$/,''))+'/USDT';
const getJ1=async u=>{const a=new AbortController,t=setTimeout(()=>a.abort(),8000);try{const r=await fetch(u,{signal:a.signal});if(!r.ok){const e=Error('HTTP '+r.status);e.bizim=!!r.headers.get('x-terminal');throw e}return await r.json()}finally{clearTimeout(t)}};
/* sunucu uyuyorsa uyanmasını bekler, sonra isteği yineler */
let uy=null,uyT=0;const uyan=()=>uy??=(async()=>{const k=$('uyan'),son=Date.now()+12e4;try{while(Date.now()<son){try{if((await getJ1('/saglik')).ok){k.hidden=true;return true}}catch{}if(!PANE){k.textContent='Sunucu uyanıyor, BIST ve ABD fiyatları birazdan gelecek. Kripto şimdiden çalışır.';k.hidden=false}await new Promise(z=>setTimeout(z,2000))}k.textContent='Sunucuya ulaşılamıyor. İnternetini kontrol et, kendiliğinden yeniden denenecek.';uyT=Date.now()+15e3;return false}finally{uy=null}})();
const getJ=async u=>{if(!u.startsWith('/veri/'))return getJ1(u);if(uy)await uy;try{return await getJ1(u)}catch(e){if(e.bizim||Date.now()<uyT||!await uyan())throw e;return getJ1(u)}};
if('serviceWorker'in navigator&&!/[?&]p=/.test(location.search))navigator.serviceWorker.register('/sw.js').catch(()=>{});
/* çubuğun ağırlıklı ortalaması: w işlem tutarı/miktar (wr: gerçek), yoksa (yüksek+düşük+kapanış)/3 */
const awp=b=>b.w??(b.h+b.l+b.c)/3,agr=(o,tutar)=>{const w=tutar/o.v;if(o.v>0&&w>=o.l*.999&&w<=o.h*1.001){o.w=Math.max(o.l,Math.min(o.h,w));o.wr=true}return o};
const bin=base=>({name:'Binance',
  async k(s,tf,n,end){return(await getJ(`${base}/klines?symbol=${s}&interval=${tf[1]}&limit=${n}${end?'&endTime='+end:''}`)).map(r=>agr({t:+r[0],o:+r[1],h:+r[2],l:+r[3],c:+r[4],v:+r[5]},+r[7]))},
  async q(s){const r=await getJ(`${base}/ticker/24hr?symbol=${s}`);return{p:+r.lastPrice,d:+r.priceChangePercent,o:+r.openPrice,h:+r.highPrice,l:+r.lowPrice,v:+r.volume}}});
const byb=cat=>({name:'Bybit',
  async k(s,tf,n,end){const r=await getJ(`https://api.bybit.com/v5/market/kline?category=${cat}&symbol=${s}&interval=${tf[2]}&limit=${n}${end?'&end='+end:''}`);if(r.retCode)throw Error(r.retMsg);return r.result.list.map(r=>agr({t:+r[0],o:+r[1],h:+r[2],l:+r[3],c:+r[4],v:+r[5]},+r[6])).reverse()},
  async q(s){const r=await getJ(`https://api.bybit.com/v5/market/tickers?category=${cat}&symbol=${s}`);const x=r.result?.list?.[0];if(r.retCode||!x)throw Error('yok');return{p:+x.lastPrice,d:+x.price24hPcnt*100,o:+x.prevPrice24h,h:+x.highPrice24h,l:+x.lowPrice24h,v:+x.volume24h}}});
/* Yahoo Finance: günlük mumlar tarihe, gün içi mumlar saate hizalanır; haftalık ve aylık günlükten kurulur */
const YS={PHLX:'^XAU',XAUUSDT:'GC=F',XAGUSDT:'SI=F',...FAIZ,...ENDEKS},ysym=s=>YS[s]||s.replace(/\.US$/,''),yc={},DAY=864e5;
const fold=(B,key)=>{const R=[];for(const b of B){const t=key(b.t),l=R.at(-1);if(l&&l.t===t){const V=l.v+b.v;if(V>0){l.w=(awp(l)*l.v+awp(b)*b.v)/V;l.wr=!!(l.wr&&b.wr)}else delete l.w;l.h=Math.max(l.h,b.h);l.l=Math.min(l.l,b.l);l.c=b.c;l.v+=b.v}else if(!l||t>l.t)R.push({...b,t})}return R};
const yraw=async(s,iv,p1,adim)=>{const j=await getJ(`/veri/${encodeURIComponent(ysym(s))}?interval=${iv}&period1=${Math.floor(p1/1e3)}&period2=${Math.floor(Date.now()/1e3)+60}`),x=j.chart?.result?.[0];if(!x)throw Error('veri yok');const q=x.indicators.quote[0],off=(x.meta.gmtoffset||0)*1e3,fut=/=F$/.test(YS[s]||''),R=[];
  (x.timestamp||[]).forEach((t,i,T)=>{let c=q.close[i];if(!(c>0)&&i===T.length-1&&x.meta.regularMarketTime>=t)c=x.meta.regularMarketPrice; /* son mumun kapanışı bazen boş gelir */if(!(c>0))return;const o=q.open[i]>0?q.open[i]:c;R.push({t:t*1e3,o,c,h:Math.max(q.high[i]||c,o,c),l:q.low[i]>0?Math.min(q.low[i],o,c):Math.min(o,c),v:q.volume[i]||0})});
  const adj=x.indicators.adjclose?.[0]?.adjclose;if(adj&&/\.(IS|US)$/.test(s)){const m=new Map(x.timestamp.map((t,i)=>[t*1e3,adj[i]>0&&q.close[i]>0?adj[i]/q.close[i]:1]));for(const b of R){const f=m.get(b.t);b.o*=f;b.h*=f;b.l*=f;b.c*=f}}
  const st=adim||{'5m':3e5,'15m':9e5,'30m':18e5,'1h':36e5}[iv];return fold(R,iv==='1d'?t=>Math.floor((t+off+(fut?6:2)*36e5)/DAY)*DAY:t=>Math.floor(t/st)*st)};
/* Yahoo'nun günlük gümüş (ve eski altın) mumları eksik: çoğu gün yalnızca birkaç işlemi gösteriyor.
   Gümüşte son iki yıl saatlik veriden kurulur; daha eskide dar kalan günler aynı günün SLV/GLD fon hareketiyle tamamlanır. */
const FON={XAGUSDT:'SLV.US',XAUUSDT:'GLD.US'};
const fonla=(N,F)=>{const M=new Map(N.map(b=>[b.t,b])),K=F.filter(f=>M.has(f.t)),R=K.map(f=>M.get(f.t).c/f.c);let j=0;
  for(const f of F){while(j<K.length-1&&K[j].t<f.t)j++;const w=R.slice(Math.max(0,j-10),j+11).sort((a,b)=>a-b),k=w[w.length>>1];if(!k)continue;const o=f.o*k,h=f.h*k,l=f.l*k,c=f.c*k,b=M.get(f.t);
    if(!b){if(K.length&&f.t>K[0].t&&f.t<K.at(-1).t)M.set(f.t,{t:f.t,o,h,l,c,v:0});continue}
    if(b.h-b.l<(h-l)*.6){b.o=o;b.h=Math.max(b.h,h,b.c);b.l=Math.min(b.l,l,b.c)}}
  return[...M.values()].sort((a,b)=>a.t-b.t)};
const onar=async(s,N,tam)=>{if(tam)try{N=fonla(N,await yraw(FON[s],'1d',0))}catch{}if(s!=='XAGUSDT')return N;
  try{let H=fold(await yraw(s,'1h',Date.now()-(tam?728:9)*DAY),t=>Math.floor((t+72e5)/DAY)*DAY).slice(1).filter(b=>new Date(b.t).getUTCDay()%6);return H.length?N.filter(b=>b.t<H[0].t).concat(H):N}catch(e){if(tam)return N;return[]}};
/* Kaynak 30 dakikalıkta yalnızca 58 gün veriyor. Daha eskisi saatlik mumlar ikiye bölünerek kurulur: saatin en yükseği ve en düşüğü aynen korunur, saat ortasındaki fiyat tahmindir.
   Hisse ve endekste seansın son mumu zaten yarım saatliktir, bölünmez. */
const YARIM=18e5,ikiye=(H,seans)=>H.flatMap((b,i)=>{const n=H[i+1];if(seans&&(!n||n.t-b.t>54e5))return[{...b,y:1}];const m=(b.o+b.h+b.l+b.c)/4,art=b.c>=b.o,v=b.v/2;return art?[{t:b.t,o:b.o,h:Math.max(b.o,m),l:b.l,c:m,v,y:1},{t:b.t+YARIM,o:m,h:b.h,l:Math.min(m,b.c),c:b.c,v,y:1}]:[{t:b.t,o:b.o,h:b.h,l:Math.min(b.o,m),c:m,v,y:1},{t:b.t+YARIM,o:m,h:Math.max(m,b.c),l:b.l,c:b.c,v,y:1}]});
const otuz=async(s,N)=>{try{const H=await yraw(s,'1h',Date.now()-728*DAY,YARIM);if(!H.length)return N;const ilk=N.length?(Math.floor(N[0].t/DAY)+1)*DAY:1/0;N=N.filter(b=>b.t>=ilk);return ikiye(H,!/=[FX]$/.test(ysym(s))).filter(b=>b.t<ilk).concat(N)}catch{return N}};
const yahoo={name:'Yahoo Finance',
  async k(s,tf,n,end){const iv={'4h':'1h','1w':'1d','1M':'1d'}[tf[1]]||tf[1],id=s+iv,now=Date.now();let e=yc[id];
    if(!e)e=yc[id]={at:0,b:[]};
    if(!end&&now-e.at>15e3){const first=iv==='1d'?0:now-(iv==='1h'?728:58)*DAY,back=iv==='1d'?6*DAY:DAY,N0=await yraw(s,iv,e.b.length?e.b.at(-1).t-back:first),N=iv==='1d'&&FON[s]?await onar(s,N0,!e.b.length):iv==='30m'&&!e.b.length?await otuz(s,N0):N0;if(N.length)e.b=e.b.filter(b=>b.t<N[0].t).concat(N);e.at=now}
    let B=e.b;if(tf[1]==='4h')B=fold(B,t=>Math.floor(t/144e5)*144e5);if(tf[1]==='1w')B=fold(B,t=>Math.floor((t/DAY+3)/7)*7*DAY-3*DAY);if(tf[1]==='1M')B=fold(B,t=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)});
    if(end)B=B.filter(b=>b.t<=end);return B.slice(-n)},
  async q(s){const id='q'+s,e=yc[id];if(e&&Date.now()-e.at<3e4)return e.q;const R=(await getJ(`/veri/${encodeURIComponent(ysym(s))}?interval=1d&range=1d`)).chart?.result?.[0],m=R?.meta;if(!m?.regularMarketPrice)throw Error('veri yok');const p=m.regularMarketPrice,o=m.chartPreviousClose||m.previousClose||p,q={p,d:(p/o-1)*100,n:m.longName||m.shortName||'',o:R.indicators?.quote?.[0]?.open?.at(-1)||0,h:m.regularMarketDayHigh||0,l:m.regularMarketDayLow||0,v:m.regularMarketVolume||0,y:o};yc[id]={at:Date.now(),q};return q}};
/* gram altın (TL): ons × dolar/TL ÷ 31,1034768; kurun o gün mumu yoksa son bilineni kullanılır */
const OZ=31.1034768,gram={name:'Yahoo Finance',
  async k(s,tf,n,end){const[A,B]=await Promise.all([yahoo.k('XAUUSDT',tf,n,end),yahoo.k('USDTRY',tf,n+50,end)]),R=[];let j=-1;for(const a of A){while(j+1<B.length&&B[j+1].t<=a.t)j++;if(j<0||a.t-B[j].t>Math.max(6*DAY,tf[3]))continue;const b=B[j],ay=b.t===a.t,o=a.o*(ay?b.o:b.c)/OZ,c=a.c*b.c/OZ;R.push({t:a.t,o,c,h:Math.max(o,c,a.h*b.c/OZ),l:Math.min(o,c,a.l*b.c/OZ),v:a.v})}return R},
  async q(){const[a,b]=await Promise.all([yahoo.q('XAUUSDT'),yahoo.q('USDTRY')]),k=b.p/OZ;return{p:a.p*k,d:((1+a.d/100)*(1+b.d/100)-1)*100,n:'Gram altın',o:a.o*k,h:a.h*k,l:a.l*k,v:0}}};
const SPOT=[bin('https://data-api.binance.vision/api/v3'),bin('https://api.binance.com/api/v3'),byb('spot')],FUT=[bin('https://fapi.binance.com/fapi/v1'),byb('linear')];
/* altın ve gümüş: günlük ve üstünde ya da endeksle oranda uzun geçmişli kaynak ('@'), gün içinde canlı kontrat */
const keyOf=(l,s,tf)=>isFut(l)&&((tf&&tf[3]>=DAY)||legs(s).some(isY))?l+'@':l;
const srcs=k=>k.endsWith('@')?[yahoo,...FUT]:k==='GRAM'?[gram]:isY(k)?[yahoo]:isFut(k)?[...FUT,yahoo]:SPOT,pref={};
const keys=s=>legs(s).map(l=>keyOf(l,s,TF[ti])),sid=s=>keys(s).map(k=>pref[k]||0).join(),snames=s=>[...new Set(keys(s).map(k=>srcs(k)[pref[k]||0].name))].join(' ve ');
const divq=(a,b)=>({p:a.p/b.p,d:((1+a.d/100)/(1+b.d/100)-1)*100}),qkeys=s=>legs(s).map(l=>keyOf(l,s));
/* oran: üstteki varlığın bütün mumları çizilir; bölen o an kapalıysa son fiyatı geçerlidir . Fitiller yaklaşıktır */
async function call(s,m,...a){if(!s.includes('/'))return one(keyOf(s,s,a[0]),m,...a);const[p,q]=legs(s).map(l=>keyOf(l,s,a[0])),[tf,n,end]=a,A=await one(p,m,...a);if(!A.length){if(end)return[];throw Error('ortak mum yok')}
  const son=A.at(-1).t;let B=await one(q,m,tf,Math.max(n,100),end||(Date.now()-son>2*tf[3]?son:undefined));
  for(let g=0;g<30&&B.length&&B[0].t>A[0].t;g++){const E=(await one(q,m,tf,1000,B[0].t-1)).filter(b=>b.t<B[0].t);if(!E.length)break;B=E.concat(B)}
  const R=[];let j=-1;for(const x of A){while(j+1<B.length&&B[j+1].t<=x.t)j++;if(j<0)continue;const y=B[j],es=y.t===x.t,o=x.o/(es?y.o:y.c),c=x.c/y.c,h=x.h/(es?y.h:y.c),l=x.l/(es?y.l:y.c);R.push({t:x.t,o,c,h:Math.max(o,c,h,l),l:Math.min(o,c,h,l),v:0,w:Math.max(Math.min(o,c,h,l),Math.min(Math.max(o,c,h,l),awp(x)/(es?awp(y):y.c)))})}if(!R.length&&!end)throw Error('ortak mum yok');return R}
async function one(k,m,...a){const r=await raw(k,m,...a);return m==='k'?withFile(k.replace('@',''),r,...a):r}
/* yıllık mum hiçbir kaynakta yok, aylıklardan kurulur; istenen sınırda kesilen ilk yıl yarım olacağından atılır */
async function yillik(src,s,n,end){const N=Math.min(1000,(n+1)*12),A=await src.k(s,TF.find(t=>t[1]==='1M'),N,end),Y=fold(A,t=>Date.UTC(new Date(t).getUTCFullYear(),0,1));if(A.length>=N&&new Date(A[0].t).getUTCMonth()>0)Y.shift();return Y.slice(-n)}
async function raw(k,m,...a){const s=k.replace('@','');const L=srcs(k),st=pref[k]||0;let e;for(let i=0;i<L.length;i++){const j=(st+i)%L.length;try{const r=m==='k'&&a[0][1]==='1Y'?await yillik(L[j],s,a[1],a[2]):await L[j][m](s,...a);if(m==='k'&&!r.length&&!a[2])throw Error('boş');pref[k]=j;return r}catch(x){e=x}}throw e}
/* yüklenen dosyalar: yalnızca bu tarayıcıda (IndexedDB) durur, kaynağın verdiği ilk mumdan öncesini tamamlar */
const imp={},impDb=()=>new Promise((ok,no)=>{const q=indexedDB.open('ta',2);q.onupgradeneeded=()=>{for(const n of['imp','graf'])if(!q.result.objectStoreNames.contains(n))q.result.createObjectStore(n)};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const impTx=async(mode,fn,ad='imp')=>{const d=await impDb();try{return await new Promise((ok,no)=>{const t=d.transaction(ad,mode),q=fn(t.objectStore(ad));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
const impLoad=async()=>{try{const K=await impTx('readonly',s=>s.getAllKeys()),D=await impTx('readonly',s=>s.getAll());K.forEach((k,i)=>imp[k]=D[i])}catch{}};
const tkey=tf=>({'1w':t=>Math.floor((t/DAY+3)/7)*7*DAY-3*DAY,'1M':t=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)},'1Y':t=>Date.UTC(new Date(t).getUTCFullYear(),0,1)})[tf[1]]||(t=>Math.floor(t/tf[3])*tf[3]);
/* öncelikli dosya, kapsadığı aralıkta kaynağın mumlarının yerine geçer; öncelikli değilse yalnızca eskiyi tamamlar.
   Gün içi dosyadan kurulan günlük mum kaynağınkinin yerine geçmez (dosyanın ilk günü yarım olabilir). */
function withFile(s,r,tf,n,end){const F=Object.values(imp).filter(f=>f.s===s&&f.step<=tf[3]).sort((a,b)=>b.step-a.step);
  for(const f of F){let B=fold(f.b,tkey(tf));if(f.step<tf[3])B=B.slice(1,-1);if(!B.length)continue;const lo=B[0].t,hi=B.at(-1).t;if(end)B=B.filter(b=>b.t<=end);
    if(f.pri!==false&&(tf[3]<DAY||f.step>=DAY))r=r.filter(b=>b.t<lo).concat(B,r.filter(b=>b.t>hi));else{const first=r[0]?.t??1/0;r=B.filter(b=>b.t<first).concat(r)}}
  return F.length?r.slice(-n):r}
function parseFile(txt){const L=txt.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()),sep=['\t',';',','].find(c=>L[0]?.includes(c)),H=(L[0]||'').toLocaleLowerCase('tr').split(sep).map(h=>h.trim().replace(/"/g,'')),col=x=>H.findIndex(h=>x.test(h));
  const D=col(/^(date|tarih)/),T=col(/^(time|tıme|saat|zaman)/),O=col(/^(open|açılış|acilis)/),Y=col(/^(high|hıgh|yüksek|yuksek)/),W=col(/^(low|düşük|dusuk)/),K=col(/^(close|kapanış|kapanis)/),Q=col(/^(vol|hacim|lot)/),G=col(/^(weight|wclose|vwap|ağır|agir|aof|ort)/);
  /* tek zaman sütunlu dosyalar (time: Unix saniyesi ya da ISO tarih) */
  const tek=D<0&&T>=0,an=v=>{v=(v||'').replace(/"/g,'').trim();if(/^\d{8,13}$/.test(v))return+v*(v.length>11?1:1e3);if(/^\d{4}-\d\d-\d\d$/.test(v))return Date.parse(v+'T00:00:00Z');return/^\d{4}-\d\d-\d\dT/.test(v)?Date.parse(v):NaN};
  if(!sep||Math.min(tek?T:D,O,Y,W,K)<0)throw Error('Dosyada Date (ya da time), Open, High, Low ve Close sütunları bulunamadı.');
  const num=v=>{v=(v||'').replace(/[" ]/g,'');if(v.includes(','))v=v.lastIndexOf(',')>v.lastIndexOf('.')?v.replace(/\./g,'').replace(',','.'):v.replace(/,/g,'');return v?+v:NaN};
  const M=new Map;for(const l of L.slice(1)){const c=l.split(sep),d=(c[D]||'').replace(/"/g,'').trim().split(/[ T]/),a=d[0].split(/[./-]/).map(Number);if(!tek&&a.length<3)continue;const[y,m,g]=a[0]>31?a:[a[2],a[1],a[0]],w=(T>=0?c[T]:d[1]||'').replace(/"/g,'').trim().split(':').map(Number),hs=(T>=0?c[T]:d[1])?.trim();
    const t=tek?an(c[T]):Date.UTC(y,m-1,g)+(hs?(w[0]*60+(w[1]||0)-180)*6e4:0),o=num(c[O]),h=num(c[Y]),lo=num(c[W]),k=num(c[K]);if(!(t>0)||!(Math.min(o,h,lo,k)>0))continue;M.set(t,{t,o,h:Math.max(o,h,lo,k),l:Math.min(o,h,lo,k),c:k,v:Q<0?0:num(c[Q])||0});const z=G<0?0:num(c[G]);if(z>=lo&&z<=h)Object.assign(M.get(t),{w:z,wr:true})}
  const b=[...M.values()].sort((a,b)=>a.t-b.t);if(b.length<2)throw Error('Dosyada okunabilir mum yok.');
  const N={};b.forEach((x,i)=>{if(i){const d=x.t-b[i-1].t;N[d]=(N[d]||0)+1}});const step=+Object.entries(N).sort((a,b)=>b[1]-a[1])[0][0];if(tek&&step>=DAY*.9)for(const x of b)x.t=Math.floor((x.t+72e5)/DAY)*DAY; /* günlük mum açılış saatini taşır, tarihe çevrilir */return{b,step:Math.round(step/DAY)?Math.round(step/DAY)*DAY:step}}

/* ---------- durum ---------- */
/* hazır liste: Bitcoin, Ethereum ve ABD hisseleri. Listesini kendi düzenlemiş olanınkine dokunulmaz */
const LISTE=['BTCUSDT','ETHUSDT',...['AAPL','MSFT','NVDA','AMZN','GOOGL','META','TSLA','AVGO','NFLX','AMD','PLTR','COIN','JPM','KO'].map(k=>k+'.US')];
if(!store.get('lisv')){if(store.get('watch',['BTCUSDT']).join()==='BTCUSDT')store.set('watch',LISTE);store.set('lisv',1)}
let watch=store.get('watch',LISTE),S=store.get('sym','BTCUSDT').split('/')[0],ti=store.get('tf',5),log=store.get('log',false);
if(!PANE&&!watch.includes(S)&&!isY(S)&&!/^[A-Z0-9]{2,20}USDT$/.test(S))S=watch[0]||'BTCUSDT'; /* listede olmasa da son bakılan varlık kalır */
/* varsayılan grafik: uygulama yeni açıldığında kurulur, yenilemede bakılan grafik kalır */
const VSAY=10,varsOku=()=>{const L=store.get('vars',[]);return Array.from({length:VSAY},(_,i)=>L?.[i]?.s?L[i]:null)};
const vNo=()=>store.get('varsNo','h');
HO=!!store.get('hoca',vNo()==='h');
let vAcilis=null;if(!PANE)try{const ilk=!sessionStorage.getItem('ta.acildi'),v=varsOku()[vNo()];if(ilk&&vNo()==='h'){HO=true;store.set('hoca',true);store.set('izac',0)}if(ilk&&vNo()==='c'){HO=false;store.set('hoca',false);store.set('izac',0)}if(v&&ilk){vAcilis=v;HO=!!v.ho;store.set('hoca',HO);S=v.s;ti=Math.max(0,TF.findIndex(t=>t[1]===v.tf));log=!!v.log;for(const[k,q]of[['sym',S],['tf',ti],['log',log],['bar',v.bar||'cubuk'],['ind',v.ind||{}],['lay',1],['izac',0],['barv',1],['mostv',1]])store.set(k,q);if(v.tema)store.set('theme',v.tema)}sessionStorage.setItem('ta.acildi','1')}catch{}
const DEF={ma1:{on:true,k:'EMA',n:20,c:'#f2a33a'},ma2:{on:true,k:'SMA',n:50,c:'#62b8f5'},ma3:{on:false,k:'SMA',n:200,c:'#d97be0'},bb:{on:false,n:20,m:2,c:'#8fa8ff'},most:{on:false,k:'EMA',n:3,m:2,lo:true},ich:{on:true,t:9,k:26,b:52,d:26,lt:true,lk:true,lb:true,lc:true},t3:{on:false,n:8,a:.7,c:'#22d30f'},vol:{on:true},ao:{on:false},rsi:{on:false,n:14},sto:{on:false,n:14,k:3,d:3},macd:{on:false,f:12,s:26,g:9}};
const DEFH={...DEF,ma1:{...DEF.ma1,on:false},ma2:{...DEF.ma2,on:false},vol:{on:false},ao:{on:true},most:{on:true,lo:true},t3:{on:true,c:DEF.t3.c},ich:{on:true,lt:false,lk:false,lb:true,lc:false}},D0=()=>HO?DEFH:DEF;
const I=store.get('ind',null)||(PANE&&JSON.parse(localStorage.getItem(HO?'ta.indh':'ta.ind')||'null'))||{};let alarms=store.get('al',[]),multi=false,act1=1;for(const k in DEF)I[k]={...D0()[k],...I[k]};
let bars=[],gen=0,older=false,noMore=false,quotes={},V={r:0,bw:8,y:null},ind={},mouse=null,chartSrc;
/* ---------- indikatör hesapları ---------- */
const sma=(a,n)=>{let s=0,c=0;return a.map((x,i)=>{if(x==null)return null;s+=x;c++;if(c>n)s-=a[i-n];return c>=n?s/n:null})};
const ema=(a,n)=>{let e=null,s=0,c=0;const k=2/(n+1);return a.map(x=>{if(x==null)return null;c++;if(c<n){s+=x;return null}e=c===n?(s+x)/n:x*k+e*(1-k);return e})};
const rsi=(a,n)=>{let g=0,l=0;return a.map((x,i)=>{if(!i)return null;const d=x-a[i-1],u=Math.max(d,0),w=Math.max(-d,0);if(i<=n){g+=u/n;l+=w/n;if(i<n)return null}else{g=(g*(n-1)+u)/n;l=(l*(n-1)+w)/n}return l===0?(g===0?50:100):100-100/(1+g/l)})};
const boll=(a,n,m)=>{const M=sma(a,n),u=[],d=[];M.forEach((x,i)=>{if(x==null){u.push(null);d.push(null);return}let s=0;for(let j=i-n+1;j<=i;j++)s+=(a[j]-x)**2;s=Math.sqrt(s/n)*m;u.push(x+s);d.push(x-s)});return{M,u,d}};
const macd=(a,f,s,g)=>{const x=ema(a,f),y=ema(a,s),m=a.map((_,i)=>x[i]==null||y[i]==null?null:x[i]-y[i]),q=ema(m,g);return{m,q,h:m.map((v,i)=>v==null||q[i]==null?null:v-q[i])}};
/* ichimoku: bulut d-1 mum ileri, gecikmeli çizgi d-1 mum geri (son mum dahil sayılır) */
const ICH={t:'#ff7ab6',k:'#b9895b',c:'#9aa7a3'};
const ichi=(B,t,k,b,d)=>{const mid=n=>B.map((_,i)=>{if(i<n-1)return null;let h=-1/0,l=1/0;for(let j=i-n+1;j<=i;j++){h=Math.max(h,B[j].h);l=Math.min(l,B[j].l)}return(h+l)/2}),T=mid(t),K=mid(k),Z=mid(b),s=d-1,pad=Array(s).fill(null);return{T,K,A:pad.concat(T.map((x,i)=>x==null||K[i]==null?null:(x+K[i])/2)),B:pad.concat(Z),C:B.map((_,i)=>B[i+s]?.c??null)}};
const stoch=(B,n,ks,d)=>{const raw=B.map((b,i)=>{if(i<n-1)return null;let h=-1/0,l=1/0;for(let j=i-n+1;j<=i;j++){h=Math.max(h,B[j].h);l=Math.min(l,B[j].l)}return h===l?50:(b.c-l)/(h-l)*100}),k=sma(raw,ks);return{k,d:sma(k,d)}};
/* MOST (Anıl Özekşi): ortalamanın yüzde kadar uzağından izleyen stop. y: 1 yükseliş, -1 düşüş */
const MO={m:'#ff3b30',o:'#2aa7d6'},wma=(a,n)=>a.map((_,i)=>{if(i<n-1)return null;let s=0;for(let j=0;j<n;j++)s+=a[i-j]*(n-j);return s/(n*(n+1)/2)});
const ORT={EMA:ema,SMA:sma,WMA:wma,
  VAR:(a,n)=>{const k=2/(n+1);let e=null;return a.map((x,i)=>{if(i<9)return null;let u=0,d=0;for(let j=i-8;j<=i;j++){const f=a[j]-a[j-1];f>0?u+=f:d-=f}const c=u+d?Math.abs((u-d)/(u+d)):0;return e=e==null?x:e+k*c*(x-e)})},
  TMA:(a,n)=>sma(sma(a,Math.ceil(n/2)),Math.floor(n/2)+1),
  WWMA:(a,n)=>{let e=null,s=0;return a.map((x,i)=>{if(i<n-1){s+=x;return null}return e=i===n-1?(s+x)/n:e+(x-e)/n})},
  ZLEMA:(a,n)=>{const g=Math.floor(n/2);return ema(a.map((x,i)=>i<g?null:2*x-a[i-g]),n)},
  TSF:(a,n)=>n<2?a.slice():a.map((_,i)=>{if(i<n-1)return null;let sy=0,sxy=0;for(let j=0;j<n;j++){const v=a[i-n+1+j];sy+=v;sxy+=j*v}const sx=n*(n-1)/2,b=(n*sxy-sx*sy)/(n*n*(n*n-1)/12);return(sy-b*sx)/n+b*n})};
const ORTAD={EMA:'Üssel (EMA)',SMA:'Basit (SMA)',WMA:'Ağırlıklı (WMA)',VAR:'Değişken (VAR)',TMA:'Üçgen (TMA)',WWMA:'Wilder (WWMA)',ZLEMA:'Gecikmesiz (ZLEMA)',TSF:'Zaman serisi (TSF)'};
const most=(a,k,n,m)=>{const o=ORT[k](a,n);let v=null,y=1;const M=[],Y=[];o.forEach((e,i)=>{if(e==null){M.push(null);Y.push(0);return}const f=Math.abs(e)*m/100;if(v==null)v=e-f;else if(y>0){if(e<v){y=-1;v=e+f}else v=Math.max(v,e-f)}else if(e>v){y=1;v=e-f}else v=Math.min(v,e+f);M.push(v);Y.push(y)});return{o,m:M,y:Y}};
/* Tillson T3: art arda altı üssel ortalama; ilk kapanıştan başlar, n mumdan önce gösterilmez */
const till=(a,n,v)=>{const k=2/(n+1),E=Array(6).fill(null),q=v*v,z=q*v,c1=-z,c2=3*q+3*z,c3=-6*q-3*v-3*z,c4=1+3*v+z+3*q;return a.map((x,i)=>{for(let j=0;j<6;j++)x=E[j]=E[j]==null?x:E[j]+k*(x-E[j]);return i<n-1?null:c1*E[5]+c2*E[4]+c3*E[3]+c4*E[2]})};
window.TA={hocaKoy:on=>hocaKoy(on),vac:(v,t)=>vac(v,t),guncelle:()=>guncelle(),cek:()=>cekHep(),birakti:f=>birakti(f),till,most,anlik:()=>anlik(),ac:q=>ac(q),get acik(){return acik},stoch,get sym(){return S},go:s=>go(s),sync:n=>{if(n)act1=n;frames1();list()},reload:()=>{for(const k in imp)delete imp[k];return impLoad().then(load)},get bars(){return bars},parseFile,ichi,sma,ema,rsi,boll,macd};
const barT=()=>acik?acik.bar:store.get('bar','cubuk');
if(!store.get('barv')){store.set('bar','cubuk');store.set('barv',1)} /* hazır görünüm çubuk */
/* Oktay Hoca çizgileri: mumlar servise gider, hazır çizgiler döner. Mumlara zamanla eşlenir, eski mumlar eklenince kaymaz */
const HADR='https://oktay-hoca-hesap.onrender.com';let hs=null,hT=0,hG=0,hSon=0,hDur='';
const hVar=()=>I.most.on||I.t3.on||I.ich.on;
function hoca(){if(!hVar()||!bars.length)return;let k=-1;if(hs?.g===gen&&(k=bars.findIndex(b=>b.t===hs.ilk))>=0){const al=a=>Array(k).fill(null).concat(a);if(I.t3.on)ind.t3=al(hs.t);if(I.most.on)ind.most={m:al(hs.m),o:al(hs.o)};if(I.ich.on)ind.ich={T:[],K:[],C:[],A:al(hs.a),B:al(hs.b)}}
  if(k||bars.at(-1).t>hs.sonT||Date.now()-hs.at>12e5)hIste()}
function hIste(){if(hT||hG===gen||document.hidden)return;hT=setTimeout(async()=>{hT=0;if(!HO||!bars.length||hG===gen)return;const g=gen,B=bars.slice(-20000),bek=hSon-Date.now();if(bek>0&&hDur){hT=setTimeout(()=>{hT=0;hIste()},bek);return}hG=g;let k={};try{k=JSON.parse(localStorage.getItem('ta.kod'))||{}}catch{}
  const a=new AbortController,z=setTimeout(()=>a.abort(),9e4);if(hs?.g!==g&&!hDur)hDur='yükleniyor…';draw();
  try{const r=await fetch(HADR+'/hesap',{method:'POST',body:JSON.stringify({kod:k.kod,cihaz:k.cihaz,b:B.map(b=>[b.h,b.l,b.c])}),signal:a.signal});if(r.status===403){hDur='kodun geçerli değil, Oktay Hoca’ya yaz';hSon=Date.now()+6e5;return}if(!r.ok)throw 0;const j=await r.json();hDur='';if(g===gen){const ilkKez=hs?.g!==g;hs={...j,g,ilk:B[0].t,sonT:B.at(-1).t,at:Date.now()};calc();if(ilkKez&&V.r>=bars.length-1)V.r=bars.length+room()}}
  catch{hDur='şu an gelmiyor, yeniden denenecek';hSon=Date.now()+15e3}finally{clearTimeout(z);if(hG===g)hG=0;draw();if(HO&&bars.length&&(hs?.g!==gen||bars[0].t<hs.ilk))hIste()}},400)}
const kay=()=>HO?(ind.ich?ind.ich.A.length-hsN()+1:1):I.ich.d,hsN=()=>{const k=bars.findIndex(b=>b.t===hs.ilk);return k+hs.t.length};
/* görünümü değiştirir: öğrencinin kendi ayarları olduğu gibi durur */
function hocaKoy(on){if(!PANE)store.set('hoca',on);if(multi){HO=on;for(const f of $('grid').children)f.contentWindow?.TA?.hocaKoy(on);const n=store.get('ind',null)||{};for(const k in DEF)I[k]={...D0()[k],...n[k]};indUi();return}if(acik)birak();HO=on;const n=store.get('ind',null)||{};for(const k in DEF)I[k]={...D0()[k],...n[k]};uiYenile();if(!bars.length)load();else{calc();V.r=Math.max(V.r,bars.length-1)===bars.length-1||V.r>=bars.length-1?bars.length+room():V.r;draw()}}
function calc(){const c=bars.map(b=>b.c);ind={};for(const k of['ma1','ma2','ma3'])if(I[k].on)ind[k]=(I[k].k==='EMA'?ema:sma)(c,I[k].n);if(I.bb.on)ind.bb=boll(c,I.bb.n,I.bb.m);if(HO)hoca();else{if(I.t3.on)ind.t3=till(c,I.t3.n,I.t3.a);if(I.most.on)ind.most=most(c,I.most.k,I.most.n,I.most.m);if(I.ich.on)ind.ich=ichi(bars,I.ich.t,I.ich.k,I.ich.b,I.ich.d)}if(I.rsi.on)ind.rsi=rsi(c,I.rsi.n);if(I.sto.on)ind.sto=stoch(bars,I.sto.n,I.sto.k,I.sto.d);if(I.macd.on)ind.macd=macd(c,I.macd.f,I.macd.s,I.macd.g)}
/* ---------- yükleme ---------- */
function msg(t,retry){const m=$('msg');m.hidden=!t;m.replaceChildren();if(!t)return;const p=document.createElement('p');p.textContent=t;m.append(p);if(retry){const b=document.createElement('button');b.textContent='Tekrar dene';b.onclick=load;m.append(b)}}
const kopya=x=>JSON.parse(JSON.stringify(x));
async function load(){if(multi){for(const f of $('grid').children)f.contentWindow?.TA?.reload();msg('');return}const g=++gen;bars=[];older=false;noMore=false;V.y=null;draft=null;sel=-1;gz=[];chartSrc=null;draws=acik?kopya(acik.draws):store.get('d.'+S,[]);undo=[];redo=[];bar();head();msg('Fiyatlar yükleniyor…');draw();
  try{const r=await call(S,'k',TF[ti],1000);if(g!==gen)return;bars=r;chartSrc=sid(S);noMore=r.length<200;calc();fit();msg('');head()}
  catch{if(g===gen)msg('Fiyat verisi alınamadı. İnternet bağlantını kontrol et. Bağlantın çalışıyorsa '+(keys(S).some(k=>srcs(k)[0].name===yahoo.name)?'Yahoo Finance':'Binance ve Bybit')+' şu an yanıt vermiyor olabilir; biraz sonra tekrar dene.',true)}}
async function poll(){const g=gen;if(bars.length&&!document.hidden&&!multi){try{
  const need=Math.min(1000,Math.ceil((Date.now()-bars.at(-1).t)/TF[ti][3])+2),r=await call(S,'k',TF[ti],need);if(!r.length)throw 0;
  if(g===gen){if(sid(S)!==chartSrc||r[0].t>bars.at(-1).t)load();else{const atEnd=V.r>=bars.length-1,n0=bars.length;for(const b of r){const l=bars.at(-1);if(b.t===l.t)bars[bars.length-1]=b;else if(b.t>l.t)bars.push(b);else if(bars.length>1&&bars.at(-2).t===b.t)bars[bars.length-2]=b}if(atEnd)V.r+=bars.length-n0;calc();live=true}}}catch{live=false}head();draw()}
  setTimeout(poll,3000)}
let live=true;
async function more(){if(older||noMore||!bars.length)return;older=true;const g=gen;try{const r=(await call(S,'k',TF[ti],1000,bars[0].t-1)).filter(b=>b.t<bars[0].t);if(g!==gen)return;if(sid(S)!==chartSrc){load();return}if(!r.length)noMore=true;else{bars=r.concat(bars);V.r+=r.length;calc();draw()}}catch{noMore=true}finally{if(g===gen)older=false}}
const live1=()=>alarms.filter(a=>!a.f).map(a=>a.s),ratios=()=>{for(const s of[...watch,S,...live1()])if(s.includes('/')){const[a,b]=qkeys(s).map(l=>quotes[l]);if(a&&b)quotes[s]=divq(a,b)}};
async function ticks(){const L=PANE?(document.hidden?[]:[S]):document.hidden?live1():[...watch,S,...live1()];if(L.length){const seen=new Set;await Promise.all([...new Set(L.flatMap(qkeys))].map(async s=>{try{quotes[s]=await one(s,'q');seen.add(s)}catch{}}));ratios();if(!PANE)checkAlarms(seen);list()}setTimeout(ticks,5000)}
/* ---------- biçim ---------- */
const dec=p=>{p=Math.abs(p);return p>=20?2:p>=1?3:p>=.01?5:8};
const fmt=(p,d=dec(p))=>p.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=d=>(d>=0?'+':'−')+'%'+fmt(Math.abs(d),2);
const short=v=>v>=1e9?fmt(v/1e9,2)+' Mr':v>=1e6?fmt(v/1e6,2)+' Mn':v>=1e3?fmt(v/1e3,1)+' B':fmt(v,1);
const p2=n=>String(n).padStart(2,'0'),AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const when=(t,full)=>{const d=new Date(t);if(TF[ti][1]==='1Y')return String(d.getUTCFullYear());if(ti>=5)return `${d.getUTCDate()} ${AY[d.getUTCMonth()]} ${d.getUTCFullYear()}`;return full?`${d.getDate()} ${AY[d.getMonth()]} ${p2(d.getHours())}:${p2(d.getMinutes())}`:`${p2(d.getHours())}:${p2(d.getMinutes())}`};
function head(){$('sym').textContent=nice(S);const b=bars.at(-1),q=quotes[S],p=b?b.c:q?.p;$('px').textContent=p?fmt(p):'';$('chg').textContent=q?pct(q.d)+(legs(S).some(isY)?' (gün)':' (24 sa)'):'';$('chg').className=q?(q.d>=0?'up':'down'):'';$('srcn').textContent=chartSrc==null?'':live?`Kaynak: ${snames(S)}${snames(S).includes('Yahoo')?', gecikmeli olabilir.':', 3 saniyede bir yenilenir.'}`:'Bağlantı kesildi, yeniden deneniyor.';document.title=p?`${fmt(p)} ${nice(S)}`:'Teknik analiz terminali'}
function list(){const u=$('wl'),f=document.activeElement?.dataset?.k;u.replaceChildren(...watch.map(s=>{const q=quotes[s],li=document.createElement('li'),b=document.createElement('button'),x=document.createElement('button');li.className=s===(multi?$('grid').children[act1-1]?.contentWindow?.TA?.sym:S)?'on':'';b.className='pick';b.dataset.k=s;const mk=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;b.append(e)};mk('b',nice(s));mk('b',q?fmt(q.p):'–');mk('small',code(s));mk('small',q?pct(q.d):'',q?(q.d>=0?'up':'down'):'');b.onclick=()=>go(s);x.className='x';x.dataset.k='x'+s;x.textContent='×';x.ariaLabel=nice(s)+' listeden çıkar';x.disabled=watch.length<2;x.onclick=()=>{watch=watch.filter(w=>w!==s);store.set('watch',watch);if(S===s)go(watch[0]);else{divs();list()}};li.append(b,x);return li}));if(f)u.querySelector(`[data-k="${f}"]`)?.focus();
  const a=quotes.XAUUSDT,t=quotes.USDTTRY;$('gramv').textContent=a&&t?fmt(a.p*t.p/31.1034768,2)+' TL':'–';head()}
function go(s){if(window.TAiz?.acik)TAiz.kapat();if(multi){$('grid').children[act1-1]?.contentWindow?.TA?.go(s);return}if(acik)birak();S=s;store.set('sym',S);ratios();divs();list();load();if(PANE)parent.TA?.sync(PANE)}
const ALIAS={'10Y':'US10Y',ABD10:'US10Y',ABD10Y:'US10Y',ABD10YILLIK:'US10Y',TNX:'US10Y',US10YT:'US10Y','5Y':'US5Y',ABD5Y:'US5Y','30Y':'US30Y',ABD30Y:'US30Y',SPX:'SP500',NDX:'NASDAQ100',NASDAQ:'NASDAQ100',DOWJONES:'DOW',DOLARENDEKSI:'DXY',DOLAR:'USDTRY',DOLARTL:'USDTRY',GRAMALTIN:'GRAM',GRAMTL:'GRAM',EURODOLAR:'EURUSD',DOLARYEN:'USDJPY',NASDAQBILESIK:'IXIC',USDTL:'USDTRY',PETROL:'BRENT',BRENTPETROL:'BRENT',APPLE:'AAPL.US',MICROSOFT:'MSFT.US',NVIDIA:'NVDA.US',AMAZON:'AMZN.US',GOOGLE:'GOOGL.US',GOOG:'GOOG.US',TESLA:'TSLA.US',NETFLIX:'NFLX.US','BRK.B':'BRK-B.US',XAU:'PHLX',PHILADELPHIA:'PHLX',XAUUSD:'XAUUSDT',XAGUSD:'XAGUSDT',ALTIN:'XAU',ONS:'XAU',GOLD:'XAU',GUMUS:'XAG',SILVER:'XAG',BITCOIN:'BTC',ETHEREUM:'ETH'};
const norm=t=>{let s=t.toLocaleUpperCase('tr').replace(/Ü/g,'U').replace(/Ş/g,'S').replace(/İ/g,'I').replace(/[^A-Z0-9.-]/g,'');s=ALIAS[s]||(s in ABD?s+'.US':s);return s&&!isY(s)&&(!/USDT$/.test(s)||s==='USDT')?s+'USDT':s};
$('addf').onsubmit=async e=>{e.preventDefault();const L=$('addi').value.split(/[/:÷]/).map(norm),m=t=>$('addmsg').textContent=t;if(L.length>2||L.some(l=>!l)){m('SOL, THYAO, AAPL ya da THYAO/USDTRY gibi yaz.');return}if(L[0]===L[1]){m('Bir varlık kendisine bölünürse sonuç hep 1 olur.');return}m('Aranıyor…');const typed=$('addi').value.toUpperCase().split(/[/:÷]/);for(let i=0;i<L.length;i++)if(/USDT$/.test(L[i])&&!isFut(L[i])&&!/USDT/.test(typed[i])&&!watch.includes(L[i])){try{quotes[L[i]]=await one(L[i],'q')}catch{for(const e of['.IS','.US']){const y=L[i].replace(/USDT$/,e);try{quotes[y]=await one(y,'q');L[i]=y;break}catch{}}}}
  const s=L.join('/');if(L[0]===L[1]){m('Bir varlık kendisine bölünürse sonuç hep 1 olur.');return}if(watch.includes(s)){m('Zaten listede.');return}for(const l of L)try{const k=keyOf(l,s);quotes[k]=await one(k,'q')}catch{m(code(l).replace(/\/USDT$/,'')+' bulunamadı ya da bağlantı yok.');return}watch.push(s);store.set('watch',watch);$('addi').value='';m('');go(s)};
$('oner').replaceChildren(...[...(window.BIST||[]).map(([k,n])=>[k,n||'BIST']),...[...Object.keys(FAIZ),...Object.keys(ENDEKS)].map(k=>[k,NAMES[k]])].concat(Object.entries(ABD)).map(([k,t])=>{const o=document.createElement('option');o.value=k;o.label=t;return o}));
/* BIST sekmesi: bütün hisseler, fiyatlar yalnızca ekranda görünen satırlar için istenir */
{const BL=window.BIST||[],adlar=store.get('badlar',{}),ul=$('bl'),el=new Map,gor=new Set,Q=[];let calis=0,kur=false,yazT;
const duz=t=>t.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const satir=s=>{const e=el.get(s),q=quotes[s+'.IS'];if(!e)return;if(q){e.p.textContent=fmt(q.p);e.d.textContent=pct(q.d);e.d.className=q.d>=0?'up':'down'}if(!e.ad.textContent&&(adlar[s]||q?.n)){adlar[s]=adlar[s]||q.n;e.ad.textContent=adlar[s];e.t=duz(s+' '+adlar[s]);clearTimeout(yazT);yazT=setTimeout(()=>store.set('badlar',adlar),2000)}};
const is=async()=>{if(calis>=4)return;const s=Q.shift();if(!s)return;calis++;const e=el.get(s);if(gor.has(s)&&Date.now()-e.at>55e3){e.at=Date.now();try{quotes[s+'.IS']=await one(s+'.IS','q')}catch{if(!quotes[s+'.IS'])e.p.textContent='–'}satir(s)}calis--;is()};
const iste=s=>{if(!Q.includes(s))Q.push(s);is()};
const IO=new IntersectionObserver(L=>{for(const x of L){const s=x.target.dataset.s;if(x.isIntersecting){gor.add(s);satir(s);iste(s)}else gor.delete(s)}},{root:null,rootMargin:'120px'});
const sec=()=>{const a=multi?$('grid').children[act1-1]?.contentWindow?.TA?.sym:S;for(const[s,e]of el)e.li.classList.toggle('on',legs(a||'')[0]===s+'.IS')};
const suz=()=>{const f=duz($('blA').value).trim().split(/\s+/).filter(Boolean);let n=0;for(const e of el.values()){const v=f.every(k=>e.t.includes(k));e.li.hidden=!v;n+=v}$('blM').textContent=n?`${n} hisse ve endeks, fiyatlar gecikmeli`:'Aramana uyan hisse yok.'};
const kurul=()=>{kur=true;ul.append(...BL.map(([s,n])=>{const li=document.createElement('li'),b=document.createElement('button'),a=document.createElement('button'),mk=t=>{const e=document.createElement(t);b.append(e);return e},k=mk('b'),p=mk('b'),ad=mk('small'),d=mk('small');li.dataset.s=s;k.textContent=s;ad.textContent=n||adlar[s]||'';b.className='pick';b.onclick=()=>{go(s+'.IS');setTimeout(sec)};a.className='x';a.title=a.ariaLabel=s+' izleme listesine ekle';const art=()=>{const v=window.TAiz?.acik?TAiz.var(s+'.IS'):watch.includes(s+'.IS');a.title=a.ariaLabel=s+(window.TAiz?.acik?' izleme sayfasına ekle':' kendi listeme ekle');a.textContent=v?'✓':'+';a.disabled=v};art();a.addEventListener('art',art);a.onclick=()=>{if(window.TAiz?.acik){TAiz.ekle(s+'.IS');art();return}watch.push(s+'.IS');store.set('watch',watch);art();divs();list();toast(s+' izleme listene eklendi.')};li.append(b,a);el.set(s,{li,p,d,ad,at:0,art,t:duz(s+' '+ad.textContent)});IO.observe(li);return li}));suz()};
const ac1=v=>{$('sIz').ariaSelected=String(!v);$('sBi').ariaSelected=String(v);document.querySelector('aside').classList.toggle('bist',v);if(v){if(!kur)kurul();for(const e of el.values())e.art();sec()}store.set('sek',v?1:0)};
if(!PANE&&BL.length){$('sIz').onclick=()=>ac1(false);$('sBi').onclick=()=>{ac1(true)};$('blA').oninput=suz;$('sBi').textContent=`BIST (${BL.filter(b=>b[0][0]!=='X').length})`;if(store.get('sek',0))setTimeout(()=>ac1(true));setInterval(()=>{if(!document.hidden&&$('sBi').ariaSelected==='true'){for(const s of gor)iste(s);sec()}},15e3)}else $('sek').hidden=true}
/* izleme sayfası: grafik alanını kaplayan, kullanıcının doldurduğu fiyat tablosu */
if(!PANE){let L=store.get('izle',[]),sir=null,yon=1,sur=null,T0=0;const el=new Map,k=$('izl'),tb=$('izT'),B=new Map(window.BIST||[]),adi=s=>s.includes('/')?nice(s):s.endsWith('.IS')?B.get(s.slice(0,-3))||store.get('badlar',{})[s.slice(0,-3)]||quotes[s]?.n||'BIST':NAMES[s]&&nice(s)!==NAMES[s]?NAMES[s]:code(s);
const kod=s=>s.includes('/')?code(s):s.endsWith('.IS')||s.endsWith('.US')?s.slice(0,-3):nice(s);
const F={ad:s=>kod(s),p:s=>quotes[s]?.p,d:s=>quotes[s]?.d,o:s=>quotes[s]?.o,h:s=>quotes[s]?.h,l:s=>quotes[s]?.l,v:s=>quotes[s]?.v};
const doldur=s=>{const e=el.get(s),q=quotes[s];if(!e||!q)return;const ex=e.son;e.son=q.p;e.c.p.textContent=fmt(q.p);e.c.d.textContent=pct(q.d);e.c.d.className=q.d>=0?'up':'down';for(const a of['o','h','l'])e.c[a].textContent=q[a]>0?fmt(q[a]):'–';e.c.v.textContent=q.v>0?short(q.v):'–';const g=q.h>q.l;e.bar.hidden=!g;if(g)e.nok.style.left=Math.max(0,Math.min(100,(q.p-q.l)/(q.h-q.l)*100))+'%';e.ad.textContent=adi(s);if(ex&&ex!==q.p){e.c.p.classList.remove('yan-up','yan-down');void e.c.p.offsetWidth;e.c.p.classList.add(q.p>ex?'yan-up':'yan-down')}};
const sirala=()=>{let A=[...L];if(sir){const f=F[sir];A.sort((a,b)=>{const x=f(a),y=f(b);if(x==null)return 1;if(y==null)return-1;return(typeof x==='string'?x.localeCompare(y,'tr'):x-y)*yon})}for(const s of A)tb.append(el.get(s).tr);for(const t of document.querySelectorAll('#izl th[data-k]'))t.ariaSort=t.dataset.k===sir?(yon>0?'ascending':'descending'):'none'};
const yaz=()=>{store.set('izle',L);$('izBos').hidden=!!L.length;$('izTab').hidden=!L.length;$('izS').textContent=L.length?L.length+' varlık':'';document.querySelector('#bIzl').textContent='İzleme'+(L.length?` (${L.length})`:'')};
const satir=s=>{const tr=document.createElement('tr'),c={},td=k=>{const t=document.createElement('td');tr.append(t);if(k)c[k]=t;return t};tr.draggable=true;tr.dataset.s=s;const t=td(),b=document.createElement('button'),kk=document.createElement('b'),ad=document.createElement('small');b.className='izk';kk.textContent=kod(s);ad.textContent=adi(s);b.title='Grafiğini aç';b.append(kk,ad);b.onclick=()=>go(s);t.append(b);for(const a of['p','d','o','h','l'])td(a).textContent='–';const g=td(),bar=document.createElement('i'),nok=document.createElement('i');bar.className='izb';bar.hidden=true;bar.append(nok);g.append(bar);td('v').textContent='–';const x=document.createElement('button');x.className='x';x.textContent='×';x.ariaLabel=kod(s)+' izlemeden çıkar';x.onclick=()=>{L=L.filter(q=>q!==s);el.get(s).tr.remove();el.delete(s);yaz();tazele()};td().append(x);
  tr.ondragstart=e=>{sur=s;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',s);tr.classList.add('sur')};tr.ondragend=()=>{sur=null;tr.classList.remove('sur')};tr.ondragover=e=>{if(!sur||sur===s)return;e.preventDefault();const r=tr.getBoundingClientRect(),q=el.get(sur)?.tr;if(q)e.clientY<r.top+r.height/2?tr.before(q):tr.after(q)};tr.ondrop=e=>{if(!sur)return;e.preventDefault();e.stopPropagation();sir=null;L=[...tb.children].map(q=>q.dataset.s);yaz();sirala()};
  el.set(s,{tr,c,ad,bar,nok});doldur(s);return tr};
const tazele=()=>{for(const e of document.querySelectorAll('#bl .x'))e.dispatchEvent(new Event('art'))};
const cek=async()=>{if(!TAiz.acik||document.hidden||Date.now()-T0<4000)return;T0=Date.now();const Q=[...new Set(L.flatMap(qkeys))];await Promise.all([1,2,3,4].map(async()=>{while(Q.length){const q=Q.shift();try{quotes[q]=await one(q,'q')}catch{}}}));for(const s of L){if(s.includes('/')){const[a,b]=qkeys(s).map(l=>quotes[l]);if(a&&b)quotes[s]=divq(a,b)}else{const a=qkeys(s)[0];if(a!==s&&quotes[a])quotes[s]=quotes[a]}doldur(s)}if(sir&&sir!=='ad')sirala();$('izZ').textContent='Son yenileme '+new Date().toLocaleTimeString('tr-TR')};
const ekle=s=>{if(L.includes(s))return false;L.push(s);tb.append(satir(s));yaz();T0=0;cek();return true};
/* yazılanı bulur: önce BIST, sonra bilinen adlar, kripto ve ABD */
const coz=async t=>{const P=t.split(/[/:÷]/).filter(x=>x.trim());if(!P.length||P.length>2)return null;const R=[];for(const p of P){const u=p.toLocaleUpperCase('tr').replace(/Ü/g,'U').replace(/Ş/g,'S').replace(/İ/g,'I').replace(/Ğ/g,'G').replace(/Ç/g,'C').replace(/Ö/g,'O').replace(/[^A-Z0-9.-]/g,'');if(B.has(u)){R.push(u+'.IS');continue}const n=norm(p);if(!n)return null;let ok=null;for(const y of/USDT$/.test(n)&&!isFut(n)&&!/USDT/.test(u)?[n,n.replace(/USDT$/,'.IS'),n.replace(/USDT$/,'.US')]:[n])try{quotes[y]=await one(y,'q');ok=y;break}catch{}if(!ok)return null;R.push(ok)}return R[0]===R[1]?null:R.join('/')};
window.TAiz={acik:false,yenile:()=>{T0=0;cek()},ekle:s=>{const y=ekle(s);toast(kod(s)+(y?' izleme sayfasına eklendi.':' zaten izleme sayfasında.'))},var:s=>L.includes(s),ac(){TAiz.acik=true;k.hidden=false;$('bIzl').ariaPressed='true';store.set('izac',1);tazele();T0=0;cek()},kapat(){TAiz.acik=false;k.hidden=true;$('bIzl').ariaPressed='false';store.set('izac',0);tazele()}};
$('bIzl').onclick=()=>TAiz.acik?TAiz.kapat():TAiz.ac();$('izK').onclick=TAiz.kapat;
$('izF').onsubmit=async e=>{e.preventDefault();const m=t=>$('izM').textContent=t,P=$('izI').value.split(/[,;\s]+/).filter(Boolean),yok=[];if(!P.length)return;m('Aranıyor…');let n=0,v=0;for(const p of P){const s=await coz(p);if(!s)yok.push(p);else ekle(s)?n++:v++}$('izI').value=yok.join(' ');m([n?n+' varlık eklendi.':'',v?v+' tanesi zaten vardı.':'',yok.length?'Bulunamadı: '+yok.join(', '):''].filter(Boolean).join(' '))};
$('izL').onclick=()=>watch.forEach(ekle);$('izX').onclick=()=>['XU100','XU030','THYAO','ISCTR','GARAN','AKBNK','EREGL','ASELS','TUPRS','KCHOL'].forEach(s=>ekle(s+'.IS'));
for(const t of document.querySelectorAll('#izl th[data-k]')){const f=()=>{const a=t.dataset.k;if(sir===a){if((yon>0)===(a==='ad'))yon=-yon;else{sir=null;yon=1}}else{sir=a;yon=a==='ad'?1:-1}sirala()};t.firstChild.onclick=f}
tb.append(...L.map(satir));yaz();if(store.get('izac',0))TAiz.ac();setInterval(cek,5000)}
/* bölme seçici */
function divs(){const[a,b]=legs(S),d=$('div');d.replaceChildren(...['',...new Set([...store.get('bol',[]),...(b?[b]:[])]),'+'].filter(l=>l!==a).map(l=>{const o=new Option(l==='+'?'Bölen yaz ya da sil…':l?'÷ '+nice(l):'Böl: yok',l);o.selected=l===(b||'');return o}));$('bAdd').hidden=watch.includes(S)}
$('div').onchange=e=>{if(e.target.value==='+'){divs();bolUi();$('bolM').textContent='';$('bolI').value='';$('bdlg').showModal();return}go(legs(S)[0]+(e.target.value?'/'+e.target.value:''))};
/* bölenler: liste boş gelir, kullanıcı kodu yazar; fiyatı bulunamayan eklenmez */
const bolBul=async t=>{const u=t.toLocaleUpperCase('tr').replace(/Ü/g,'U').replace(/Ş/g,'S').replace(/İ/g,'I').replace(/Ğ/g,'G').replace(/Ç/g,'C').replace(/Ö/g,'O').replace(/[^A-Z0-9.-]/g,'');if((window.BIST||[]).some(x=>x[0]===u))return u+'.IS';const n=norm(t);if(!n)return null;for(const y of/USDT$/.test(n)&&!isFut(n)&&!/USDT/.test(u)?[n,n.replace(/USDT$/,'.IS'),n.replace(/USDT$/,'.US')]:[n])try{quotes[y]=await one(y,'q');return y}catch{}return null};
function bolUi(){const L=store.get('bol',[]);$('bolL').replaceChildren(...L.map(l=>{const li=document.createElement('li'),b=document.createElement('button'),x=document.createElement('button');b.textContent='÷ '+nice(l);b.onclick=()=>{$('bdlg').close();if(l!==legs(S)[0])go(legs(S)[0]+'/'+l)};x.textContent='Sil';x.ariaLabel=nice(l)+' bölenini sil';x.onclick=()=>{store.set('bol',L.filter(q=>q!==l));bolUi();divs()};li.append(b,x);return li}))}
$('bolF').onsubmit=async e=>{e.preventDefault();const t=$('bolI').value.trim();if(!t)return;$('bolM').textContent='Aranıyor…';const y=await bolBul(t);if(!y){$('bolM').textContent=t+' bulunamadı. THYAO, USDTRY, ONS, BTC, VIX gibi yaz.';return}const L=store.get('bol',[]);if(L.includes(y))$('bolM').textContent=nice(y)+' zaten listende.';else{store.set('bol',[...L,y]);$('bolM').textContent=nice(y)+' eklendi.'}$('bolI').value='';bolUi();divs()};$('bolK').onclick=()=>$('bdlg').close();
$('bAdd').onclick=()=>{watch.push(S);store.set('watch',watch);divs();list()};
/* ---------- grafik ---------- */
const cv=$('c'),x=cv.getContext('2d'),AX=88,TH=26;let W=0,H=0,P={},C={};
const f=p=>log?Math.log(Math.max(p,1e-12)):p,fi=v=>log?Math.exp(v):v;
const X=i=>W-AX-(V.r-i)*V.bw,iX=px=>V.r-(W-AX-px)/V.bw;
const Y=p=>P.main.y+(P.max-f(p))/(P.max-P.min)*P.main.h,iY=y=>fi(P.max-(y-P.main.y)/P.main.h*(P.max-P.min));
const t2i=t=>{const n=bars.length;if(!n)return 0;if(t>=bars[n-1].t)return n-1+(t-bars[n-1].t)/TF[ti][3];if(t<=bars[0].t)return(t-bars[0].t)/TF[ti][3];let a=0,b=n-1;while(b-a>1){const m=a+b>>1;bars[m].t<=t?a=m:b=m}return a+(t-bars[a].t)/(bars[b].t-bars[a].t)};
const i2t=i=>{const n=bars.length;if(i>=n-1)return bars[n-1].t+(i-n+1)*TF[ti][3];if(i<0)return bars[0].t+i*TF[ti][3];const a=Math.floor(i);return bars[a].t+(i-a)*(bars[a+1].t-bars[a].t)};
const room=()=>Math.max(4,(W-AX)*.1/V.bw,I.ich.on&&I.ich.lb?Math.min(kay()+1,(W-AX)*.4/V.bw):0);
function fit(){V.bw=TF[ti][1]==='1Y'?Math.max(14,Math.min(34,(W-AX)*.7/Math.max(12,bars.length))):W<600?6:8;V.r=bars.length+room();V.y=null;draw()}
const step=(r,n)=>{const s=r/n,m=10**Math.floor(Math.log10(s)),k=s/m;return(k<1.5?1:k<3.5?2:k<7.5?5:10)*m};
let q=false;function draw(){if(!q){q=true;requestAnimationFrame(()=>{q=false;paint()})}}
function line(a,i0,i1,y,c,w=1.5){x.strokeStyle=c;x.lineWidth=w;x.beginPath();let on=false;for(let i=i0;i<=i1;i++){if(a[i]==null){on=false;continue}const px=X(i),py=y(a[i]);on?x.lineTo(px,py):x.moveTo(px,py);on=true}x.stroke()}
function tag(y,t,bg,t2){const h=t2?34:20;x.fillStyle=bg;x.fillRect(W-AX,y-10,AX,h);x.fillStyle=C.bg;x.textAlign='left';x.fillText(t,W-AX+6,y);if(t2)x.fillText(t2,W-AX+6,y+14)}
function left(){const b=bars.at(-1);let e=b.t+TF[ti][3];if(ti===7){const d=new Date(b.t);e=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)}else if(TF[ti][1]==='1Y')e=Date.UTC(new Date(b.t).getUTCFullYear()+1,0,1);let s=Math.max(0,Math.floor((e-Date.now())/1e3));if(!s)return'';const g=Math.floor(s/86400);return g?`${g}g ${Math.floor(s%86400/3600)}sa`:(s>=3600?Math.floor(s/3600)+':':'')+p2(Math.floor(s%3600/60))+':'+p2(s%60)}
function paint(){
  const cs=getComputedStyle(document.documentElement);{const g=k=>{const v=cs.getPropertyValue('--'+k).trim();const m=/^var\(--(\w+)\)$/.exec(v);return m?g(m[1]):v};for(const k of['bg','line','ink','dim','up','down','acc','bu','bd','cr'])C[k]=g(k)}const KL=document.documentElement.dataset.theme==='klasik',CB=barT()==='cubuk';
  const r=devicePixelRatio||1;x.setTransform(r,0,0,r,0,0);x.fillStyle=C.bg;x.fillRect(0,0,W,H);if(!bars.length||W<100)return;
  x.font='13px "IBM Plex Sans",system-ui,sans-serif';x.textBaseline='middle';
  const subs=['rsi','sto','macd'].filter(k=>I[k].on),sh=Math.round(Math.min(130,(H-TH)*(subs.length>2?.16:subs.length>1?.2:.24))),mh=H-TH-sh*subs.length;
  P.main={y:0,h:mh};subs.forEach((k,j)=>P[k]={y:mh+j*sh,h:sh});
  const pw=W-AX,i0=Math.max(0,Math.floor(iX(0))-1),i1=Math.min(bars.length-1,Math.ceil(iX(pw))+1);
  if(i0<60||(I.t3.on&&bars.length<(HO?2000:Math.min(3000,I.t3.n*8))))more(); /* Tillson uzun geçmiş ister */
  let lo=1/0,hi=-1/0,vm=0;for(let i=i0;i<=i1;i++){const b=bars[i];lo=Math.min(lo,b.l);hi=Math.max(hi,b.h);vm=Math.max(vm,b.v);if(ind.bb&&ind.bb.u[i]!=null){lo=Math.min(lo,ind.bb.d[i]);hi=Math.max(hi,ind.bb.u[i])}if(ind.t3&&ind.t3[i]!=null){lo=Math.min(lo,ind.t3[i]);hi=Math.max(hi,ind.t3[i])}if(ind.most&&ind.most.m[i]!=null){lo=Math.min(lo,ind.most.m[i]);hi=Math.max(hi,ind.most.m[i])}}
  const ic=ind.ich,o=I.ich,ie=Math.min(bars.length+kay()-2,Math.ceil(iX(pw))+1);
  if(ic)for(const[a,on]of[[ic.T,o.lt],[ic.K,o.lk],[ic.A,o.lb],[ic.B,o.lb]])if(on)for(let i=i0;i<=ie;i++)if(a[i]!=null){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}
  if(V.y)[P.min,P.max]=V.y;else if(hi>=lo){if(log&&lo<=0)lo=hi/1e3;const a=f(lo),b=f(hi),d=(b-a)||Math.abs(b)*.01||1;P.min=a-d*(I.vol.on?.22:.08);P.max=b+d*.14}else if(P.max==null)return;
  /* ızgara */
  x.lineWidth=1;x.strokeStyle=C.line;x.fillStyle=C.dim;x.textAlign='left';const n=Math.max(2,mh/60),pr=[];
  if(log)for(let j=0;j<=n;j++)pr.push(iY(mh*(j+.5)/(n+1)));else{const s=step(P.max-P.min,n);for(let p=Math.ceil(P.min/s)*s;p<P.max;p+=s)pr.push(p)}
  const D=dec(bars.at(-1).c);
  for(const p of pr){const y=Math.round(Y(p))+.5;if(y<8||y>mh-8)continue;x.beginPath();x.moveTo(0,y);x.lineTo(pw,y);x.stroke();x.fillText(fmt(p,D),pw+6,y)}
  const every=Math.max(1,Math.ceil(105/V.bw));x.textAlign='center';
  const T=[];for(let i=Math.ceil(iX(0)/every)*every;X(i)<pw-30;i+=every){const px=Math.round(X(i))+.5;if(px<40)continue;x.beginPath();x.moveTo(px,0);x.lineTo(px,H-TH);x.stroke();T.push([px,i])}
  let pd='';for(const[px,i]of T){const t=i2t(i),d=new Date(t),dd=d.toDateString();x.fillText(ti<5&&(dd!==pd)?`${d.getDate()} ${AY[d.getMonth()]}`:when(t),px,H-TH/2);pd=dd}
  /* fiyat alanı */
  x.save();x.beginPath();x.rect(0,0,pw,mh);x.clip();
  const w=Math.max(1,Math.floor(V.bw*.7));
  if(I.vol.on&&vm){x.globalAlpha=.3;for(let i=i0;i<=i1;i++){const b=bars[i],h=b.v/vm*mh*.16;x.fillStyle=b.c>=b.o?C.up:C.down;x.fillRect(X(i)-w/2,mh-h,w,h)}x.globalAlpha=1}
  if(ind.bb){const{M,u,d}=ind.bb;x.fillStyle=I.bb.c;x.globalAlpha=.07;x.beginPath();let st=false;for(let i=i0;i<=i1;i++)if(u[i]!=null){st?x.lineTo(X(i),Y(u[i])):x.moveTo(X(i),Y(u[i]));st=true}for(let i=i1;i>=i0;i--)if(d[i]!=null)x.lineTo(X(i),Y(d[i]));x.fill();x.globalAlpha=1;line(u,i0,i1,Y,I.bb.c,1);line(d,i0,i1,Y,I.bb.c,1);line(M,i0,i1,Y,I.bb.c,1)}
  if(ic&&o.lb){const U=new Path2D,N=new Path2D,quad=(q,x1,a1,b1,x2,a2,b2)=>{q.moveTo(x1,a1);q.lineTo(x2,a2);q.lineTo(x2,b2);q.lineTo(x1,b1);q.closePath()};
    for(let i=i0;i<ie;i++){if(ic.A[i]==null||ic.B[i]==null||ic.A[i+1]==null||ic.B[i+1]==null)continue;const x1=X(i),x2=X(i+1),a1=Y(ic.A[i]),b1=Y(ic.B[i]),a2=Y(ic.A[i+1]),b2=Y(ic.B[i+1]),d1=b1-a1,d2=b2-a2;
      if(d1*d2<0){const t=d1/(d1-d2),xm=x1+t*(x2-x1),m=a1+t*(a2-a1);quad(d1>0?U:N,x1,a1,b1,xm,m,m);quad(d2>0?U:N,xm,m,m,x2,a2,b2)}else quad(d1+d2>=0?U:N,x1,a1,b1,x2,a2,b2)}
    if(KL){x.fillStyle='#067806';U.addPath(N);x.fill(U);line(ic.A,i0,ie,Y,'#5ff0c0',1);line(ic.B,i0,ie,Y,'#59ee3c',1)}else{x.globalAlpha=.16;x.fillStyle=C.up;x.fill(U);x.fillStyle=C.down;x.fill(N);x.globalAlpha=1;line(ic.A,i0,ie,Y,C.up,1);line(ic.B,i0,ie,Y,C.down,1)}}
  for(let i=i0;i<=i1;i++){const b=bars[i],c=b.c>=b.o?C.bu:C.bd,px=Math.round(X(i));x.fillStyle=c;const a=Y(b.h),z=Y(b.l),o=Y(Math.max(b.o,b.c)),k=Y(Math.min(b.o,b.c));if(CB){const e=Math.max(1,Math.round(V.bw*.36)),t=V.bw>7?2:1;x.fillRect(px-t/2,a,t,Math.max(1,z-a));if(V.bw>2){x.fillRect(px-e,Y(b.o)-t/2,e,t);x.fillRect(px,Y(b.c)-t/2,e,t);if(I.ao?.on){x.fillStyle=KL?'#ff2a2a':'#ffb020';x.fillRect(px-Math.max(1,e*.7),Y(awp(b))-t/2,Math.max(1,e*.7)*2,t)}}continue}x.fillRect(px-.5,a,1,Math.max(1,z-a));if(w>1)x.fillRect(px-w/2,o,w,Math.max(1,k-o))}
  for(const k of['ma1','ma2','ma3'])if(ind[k])line(ind[k],i0,i1,Y,I[k].c);
  if(ind.t3)line(ind.t3,i0,i1,Y,I.t3.c);
  if(ind.most){const q=ind.most;if(I.most.lo)line(q.o,i0,i1,Y,MO.o,1.2);line(q.m,i0,i1,Y,MO.m,2);}
  if(ic){if(o.lt)line(ic.T,i0,i1,Y,ICH.t);if(o.lk)line(ic.K,i0,i1,Y,ICH.k);if(o.lc)line(ic.C,i0,i1,Y,ICH.c,1.2)}
  x.textAlign='right';for(const a of alarms)if(a.s===S&&!a.f){const y=Y(a.p);x.strokeStyle=x.fillStyle=C.acc;x.lineWidth=1;x.setLineDash([8,5]);x.beginPath();x.moveTo(0,y);x.lineTo(pw,y);x.stroke();x.setLineDash([]);x.fillText('Alarm '+fmt(a.p),pw-8,y-9)}
  if(acik&&bars.length){const px=Math.round(X(t2i(acik.at)))+.5;if(px>0&&px<pw){x.strokeStyle=x.fillStyle=C.acc;x.lineWidth=1;x.setLineDash([2,4]);x.beginPath();x.moveTo(px,0);x.lineTo(px,mh);x.stroke();x.setLineDash([]);x.textAlign=px>pw-110?'right':'left';x.fillText('Kayıt anı',px+(px>pw-110?-6:6),mh-12)}}
  draws.forEach((d,j)=>shape(d,j===sel||ciftMi(d)));if(draft)shape(draft,true);
  const lb=bars.at(-1),ly=Y(lb.c),lc=lb.c>=lb.o?C.up:C.down;x.strokeStyle=lc;x.setLineDash([3,3]);x.beginPath();x.moveTo(0,ly);x.lineTo(pw,ly);x.stroke();x.setLineDash([]);x.restore();
  /* alt paneller */
  x.strokeStyle=C.line;for(const k of subs){x.strokeStyle=C.line;x.beginPath();x.moveTo(0,P[k].y+.5);x.lineTo(W,P[k].y+.5);x.stroke()}
  if(ind.rsi){const p=P.rsi,y=v=>p.y+8+(100-v)/100*(p.h-16);x.setLineDash([3,3]);x.strokeStyle=C.dim;x.textAlign='left';for(const v of[70,30]){x.globalAlpha=.6;x.beginPath();x.moveTo(0,y(v));x.lineTo(pw,y(v));x.stroke();x.globalAlpha=1;x.fillStyle=C.dim;x.fillText(v,pw+6,y(v))}x.setLineDash([]);x.save();x.beginPath();x.rect(0,p.y,pw,p.h);x.clip();line(ind.rsi,i0,i1,y,C.acc);x.restore()}
  if(ind.sto){const p=P.sto,y=v=>p.y+8+(100-v)/100*(p.h-16);x.setLineDash([3,3]);x.strokeStyle=C.dim;x.textAlign='left';for(const v of[80,20]){x.globalAlpha=.6;x.beginPath();x.moveTo(0,y(v));x.lineTo(pw,y(v));x.stroke();x.globalAlpha=1;x.fillStyle=C.dim;x.fillText(v,pw+6,y(v))}x.setLineDash([]);x.save();x.beginPath();x.rect(0,p.y,pw,p.h);x.clip();line(ind.sto.k,i0,i1,y,C.acc);line(ind.sto.d,i0,i1,y,'#f2a33a');x.restore()}
  if(ind.macd){const p=P.macd,{m,q:g,h}=ind.macd;let a=0;for(let i=i0;i<=i1;i++)for(const s of[m,g,h])if(s[i]!=null)a=Math.max(a,Math.abs(s[i]));a=a||1;const y=v=>p.y+p.h/2-v/a*(p.h/2-10);x.save();x.beginPath();x.rect(0,p.y,pw,p.h);x.clip();x.globalAlpha=.5;for(let i=i0;i<=i1;i++)if(h[i]!=null){x.fillStyle=h[i]>=0?C.up:C.down;x.fillRect(X(i)-w/2,Math.min(y(0),y(h[i])),w,Math.abs(y(h[i])-y(0)))}x.globalAlpha=1;line(m,i0,i1,y,C.acc);line(g,i0,i1,y,'#f2a33a');x.restore();x.fillStyle=C.dim;x.textAlign='left';x.fillText('0',pw+6,p.y+p.h/2)}
  for(const d of draws.concat(draft||[]))if((d.k==='isin'||d.k==='hiz')&&d.pts[1])for(const y of edge(d))if(y>0&&y<mh)tag(Math.max(10,y),fmt(iY(y),D),d.k==='isin'?'#ff4d4d':d.c);
  if(ly>-10&&ly<mh+10)tag(Math.max(10,Math.min(mh-26,ly)),fmt(lb.c,D),lc,left());
  /* bilgi satırları */
  const hv=mouse&&mouse.x<pw?Math.max(0,Math.min(bars.length-1,Math.round(iX(mouse.x)))):bars.length-1,b=bars[hv];
  const put=(y,parts)=>{let px=12;x.textAlign='left';for(const[t,c]of parts){const tw=x.measureText(t).width;if(px>12&&px+tw>pw-8){px=12;y+=19}x.fillStyle=c;x.fillText(t,px,y);px+=tw+12}return y+19};
  const cc=b.c>=b.o?C.up:C.down,prev=bars[hv-1];
  const y2=put(16,[[`${nice(S)}, ${TF[ti][0]}`,C.ink],...(PANE?[]:[['A '+fmt(b.o,D),cc],['Y '+fmt(b.h,D),cc],['D '+fmt(b.l,D),cc]]),['K '+fmt(b.c,D),cc],...(prev?[[pct((b.c/prev.c-1)*100),b.c>=prev.c?C.up:C.down]]:[])]);
  if(HO&&hVar())put(y2,[['Oktay Hoca'+(hDur?': '+hDur:''),hDur?C.dim:C.acc]]);
  if(ind.rsi)put(P.rsi.y+13,[[`RSI ${I.rsi.n}`,C.acc]]);
  if(ind.sto)put(P.sto.y+13,[[`Stokastik ${I.sto.n}`,C.acc]]);
  if(ind.macd)put(P.macd.y+13,[['MACD',C.acc]]);
  /* imleç */
  if(mouse&&mouse.x<pw&&mouse.y<H-TH&&!hideCross){const px=Math.round(X(Math.round(iX(mouse.x))))+.5;x.strokeStyle=C.cr;x.setLineDash(KL?[]:[4,4]);x.beginPath();x.moveTo(px,0);x.lineTo(px,H-TH);x.moveTo(0,mouse.y+.5);x.lineTo(pw,mouse.y+.5);x.stroke();x.setLineDash([]);if(mouse.y<mh)tag(Math.max(10,mouse.y),fmt(iY(mouse.y),D),C.ink);const t=when(i2t(Math.round(iX(mouse.x))),1),tw=x.measureText(t).width+14,tx=Math.max(tw/2,Math.min(pw-tw/2,px));x.fillStyle=C.ink;x.fillRect(tx-tw/2,H-TH+2,tw,TH-4);x.fillStyle=C.bg;x.textAlign='center';x.fillText(t,tx,H-TH/2)}
}
let hideCross=false;
/* ---------- çizimler ---------- */
let draws=[],undo=[],redo=[],sel=-1,draft=null,tool='cur',magnet=store.get('mag',true),color=store.get('col','#62b8f5');
const NEED={yatay:1,yisin:1,dikey:1,metin:1,kanal:3,catal:3,ucgen:3,fuz:3,fkan:3,form:5},need=k=>NEED[k]||2,FIB=[0,.236,.382,.5,.618,.786,1,1.618],FIBX=[...FIB,2.618,4.236]; /* FIBX: yedekten gelen fibo, başlangıçtan sağa uzar */
const XY=p=>[X(t2i(p.t)),Y(p.p)],virg=v=>String(v).replace('.',',');
const FE=[0,.382,.618,1,1.272,1.618,2,2.618],FK=[0,.382,.618,1,1.618,2.618],FF=[.382,.5,.618],FZ=[0,1,2,3,5,8,13,21,34,55],GA=[[1/8,'1x8'],[1/4,'1x4'],[1/3,'1x3'],[1/2,'1x2'],[1,'1x1'],[2,'2x1'],[3,'3x1'],[4,'4x1'],[8,'8x1']];
let kilit=store.get('kilit',false);
/* bir noktadan geçen ışın: ekran dışına kadar uzar */
const ray=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,s=(W+H)*3/m;return[a,[a[0]+dx*s,a[1]+dy*s]]};
/* iki tarih arasındaki mumlar */
const span=d=>{let a=Math.round(t2i(d.pts[0].t)),b=Math.round(t2i(d.pts[1].t));if(a>b)[a,b]=[b,a];a=Math.max(0,a);b=Math.min(bars.length-1,b);return b>=a?[a,b]:null};
const hilo=d=>{const s=span(d);if(!s)return null;let h=-1/0,l=1/0;for(let i=s[0];i<=s[1];i++){h=Math.max(h,bars[i].h);l=Math.min(l,bars[i].l)}return{a:X(s[0]),b:X(s[1]),h,l}};
/* kapanışlara doğrusal regresyon ve iki standart sapma */
const regr=d=>{const s=span(d);if(!s||s[1]-s[0]<2)return null;const n=s[1]-s[0]+1;let sx=0,sy=0,xx=0,xy=0;for(let j=0;j<n;j++){const y=f(bars[s[0]+j].c);sx+=j;sy+=y;xx+=j*j;xy+=j*y}const m=(n*xy-sx*sy)/(n*xx-sx*sx),c=(sy-m*sx)/n;let e=0;for(let j=0;j<n;j++)e+=(f(bars[s[0]+j].c)-c-m*j)**2;return{a:s[0],b:s[1],u:c,v:c+m*(n-1),e:2*Math.sqrt(e/n)}};
const textW=d=>{x.font='13px "IBM Plex Sans",system-ui,sans-serif';return x.measureText(d.s||'').width};
function chan(d){const a=XY(d.pts[0]),b=XY(d.pts[1]),c=d.pts[2]&&XY(d.pts[2]);const o=c?c[1]-(a[1]+(b[0]===a[0]?0:(b[1]-a[1])*(c[0]-a[0])/(b[0]-a[0]))):0;return[a,b,o]}
const poly=(q,n=40)=>Array.from({length:n},(_,j)=>[q(j/n),q((j+1)/n)]);
/* sağa uzatma: trend ve ok ışına döner, kanal türleri iki kenarıyla birlikte uzar */
const UZ=/^(trend|isin|ok|kanal|fkan|regr)$/,uzun=d=>d.k==='isin'||!!d.uz,uzat=d=>{if(d.k==='isin'){d.k=d.o||'trend';delete d.o}else if(d.k==='trend'||d.k==='ok'){if(d.k==='ok')d.o='ok';d.k='isin'}else if(d.uz)delete d.uz;else d.uz=1};
function segs(d){const S=segs0(d);return d.uz&&/^(kanal|fkan|regr)$/.test(d.k)?S.map(([a,b])=>a[0]<=b[0]?ray(a,b):ray(b,a)):S}
/* iki trend seçip aralarındaki kanal boyunu üste ya da alta paralel atma. Trendler içerikleriyle tutulur; değişen ya da silinen çizgi seçimden düşer */
let cift=null;const TR=/^(trend|isin|ok)$/,ciftMi=d=>!!cift&&!hideCross&&TR.test(d.k)&&(q=>q===cift.a||q===cift.b)(JSON.stringify(d)),ciftBul=()=>{const L=[cift?.a,cift?.b].map(q=>q&&draws.find(d=>JSON.stringify(d)===q));return L[0]&&L[1]?L:null};
const trendAt=(m,r)=>{for(let j=draws.length-1;j>=0;j--){const d=draws[j];if(TR.test(d.k)&&JSON.stringify(d)!==cift?.a&&segs(d).some(([a,b])=>dist([m.x,m.y],a,b)<r))return j}return-1};
const ciftBas=()=>{const d=draws[sel];if(!d||!TR.test(d.k))return;cift={a:JSON.stringify(d)};sel=-1;tool='cur';bar();draw();hint()};
const ciftBit=()=>{if(!cift)return;cift=null;bar();draw();hint()};
const ciftMenu=e=>menuAc([['Kanal boyunu üste at',()=>kanalAt(true)],['Kanal boyunu alta at',()=>kanalAt(false)],['Seçimi bırak',ciftBit]],e);
function ciftTamam(j){cift.b=JSON.stringify(draws[j]);sel=j;const L=ciftBul(),g=L&&kanalBoy(L);if(!g){ciftBit();toast(g===0?'İki trend aynı yerde, arada kanal yok.':'Dik çizgiyle kanal ölçülemez.');return false}bar();draw();hint();return true}
/* boy: iki çizginin ortak zaman aralığının ortasındaki dik mesafe (ekran ölçüsü, Log'da da doğru) */
const yAt=(d,v)=>{const[a,b]=d.pts.map(XY);return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])},kanalOrt=L=>{const R=L.map(d=>d.pts.map(p=>XY(p)[0]).sort((a,b)=>a-b));return(Math.max(R[0][0],R[1][0])+Math.min(R[0][1],R[1][1]))/2};
function kanalBoy(L){if(L.some(d=>Math.abs(XY(d.pts[0])[0]-XY(d.pts[1])[0])<1e-6))return null;const v=kanalOrt(L),g=Math.abs(yAt(L[0],v)-yAt(L[1],v));return g<1?0:g}
function kanalAt(ust){const L=ciftBul(),g=L&&kanalBoy(L);if(!g){ciftBit();return}const v=kanalOrt(L),d=(yAt(L[0],v)<yAt(L[1],v))===ust?L[0]:L[1],yon=ust?-1:1,Q=d.pts.map(XY);let n=1;
  const dolu=k=>draws.some(q=>TR.test(q.k)&&q.pts[1]&&Math.abs(XY(q.pts[0])[0]-XY(q.pts[1])[0])>1e-6&&Q.every(([X0,Y0])=>Math.abs(yAt(q,X0)-Y0-yon*g*k)<1));while(n<60&&dolu(n))n++; /* dolu kademe atlanır */
  const c=kopya(d);c.pts=d.pts.map((p,j)=>({t:p.t,p:iY(Q[j][1]+yon*g*n)}));if(c.pts.some(p=>!(p.p>0))&&d.pts.every(p=>p.p>0)){toast('Bir kademe daha alta atınca fiyat sıfırın altına iniyor.');return}snap();draws.push(c);sel=draws.length-1;keep()}
/* üst üste Speed: kx dik ölçüyü çarpar. Yeni Speed eskiyle aynı noktalara bağlı kalır, bu yüzden Log açılıp kapanınca da çizgiler ayrılmaz */
const XYn=(d,j)=>{const q=XY(d.pts[j]);if(j===1&&d.kx){const a=XY(d.pts[0]);return[q[0],a[1]+(q[1]-a[1])*d.kx]}return q};
/* üstüne: yeninin alt çizgisi eskinin üstüne, altına: yeninin üst çizgisi eskinin altına oturur; düşen Speed'de tersi */
function speedEk(ust){const d=draws[sel];if(d?.k!=='hiz'||!d.pts[1])return;const m=ust===(XYn(d,1)[1]<=XY(d.pts[0])[1])?3:1/3,P2=JSON.stringify(d.pts),dolu=k=>draws.some(q=>q.k==='hiz'&&JSON.stringify(q.pts)===P2&&Math.abs(Math.log((q.kx||1)/k))<1e-6);let kx=(d.kx||1)*m;while(dolu(kx))kx*=m; /* o kademe doluysa dizinin ucuna eklenir */
  snap();const c=kopya(d);if(Math.abs(kx-1)<1e-9)delete c.kx;else c.kx=kx;draws.push(c);sel=draws.length-1;keep()}
function segs0(d){if(!d.pts[1]&&need(d.k)>1)return[];const a=XY(d.pts[0]),b=d.pts[1]&&XYn(d,1),R=W-AX;switch(d.k){
  case'serb':{const q=d.pts.map(XY);return q.slice(1).map((v,j)=>[q[j],v])}
  case'yatay':return[[[0,a[1]],[R,a[1]]]];
  case'isin':{const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,s=(W+H)*3/m;return[[a,[a[0]+dx*s,a[1]+dy*s],1]]}
  case'yisin':return[[a,[Math.max(R,a[0]),a[1]]]];
  case'dikey':return[[[a[0],0],[a[0],P.main.h]]];
  case'metin':return[[a,[a[0]+textW(d),a[1]]]];
  case'ok':{const t=Math.atan2(b[1]-a[1],b[0]-a[0]);return[[a,b],...[2.6,-2.6].map(k=>[b,[b[0]+12*Math.cos(t+k),b[1]+12*Math.sin(t+k)]])]}
  case'ucgen':{const c=d.pts[2]&&XY(d.pts[2]);return c?[[a,b],[b,c],[c,a]]:[[a,b]]}
  case'form':{const q=d.pts.map(XY);return[...q.slice(1).map((v,j)=>[q[j],v]),...(q[2]?[[q[0],q[2]]]:[]),...(q[4]?[[q[2],q[4]]]:[])]}
  case'elips':{const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,rx=(b[0]-a[0])/2,ry=(b[1]-a[1])/2;return poly(j=>[cx+rx*Math.cos(j*2*Math.PI),cy+ry*Math.sin(j*2*Math.PI)])}
  case'catal':{const c=d.pts[2]&&XY(d.pts[2]);if(!c)return[[a,b]];const m=[(b[0]+c[0])/2,(b[1]+c[1])/2],dx=m[0]-a[0],dy=m[1]-a[1];return[ray(a,m),[b,c],...[b,c].map(q=>ray(q,[q[0]+dx,q[1]+dy]))]}
  case'regr':{const g=regr(d);if(!g)return[];const e=v=>P.main.y+(P.max-v)/(P.max-P.min)*P.main.h;return[0,g.e,-g.e].map(k=>[[X(g.a),e(g.u+k)],[X(g.b),e(g.v+k)]])}
  case'fuz':{if(!d.pts[2])return[[a,b]];const c=XY(d.pts[2]),L=Math.max(80,Math.abs(b[0]-a[0]));return[...FE.map(l=>{const y=Y(d.pts[2].p+(d.pts[1].p-d.pts[0].p)*l);return[[c[0],y],[c[0]+L,y]]}),[a,b],[b,c]]}
  case'ffan':return[...FF.map(l=>ray(a,[b[0],b[1]+(a[1]-b[1])*l])),[a,b]];
  case'gfan':return GA.map(([k])=>ray(a,[b[0],a[1]+(b[1]-a[1])*k]));
  case'gkut':{const L=[0,.25,.375,.5,.625,.75,1];return[...L.map(l=>{const v=a[0]+(b[0]-a[0])*l;return[[v,a[1]],[v,b[1]]]}),...L.map(l=>{const v=a[1]+(b[1]-a[1])*l;return[[a[0],v],[b[0],v]]}),[a,b],[[a[0],b[1]],[b[0],a[1]]]]}
  case'fzam':return FZ.map(l=>{const v=a[0]+(b[0]-a[0])*l;return[[v,0],[v,P.main.h]]});
  case'fyay':{const w=Math.hypot(b[0]-a[0],b[1]-a[1]),up=a[1]<b[1]?-1:1;return[[a,b],...FF.flatMap(l=>poly(j=>[b[0]+w*l*Math.cos(j*Math.PI),b[1]+up*w*l*Math.sin(j*Math.PI)],24))]}
  case'fkan':{const[a,b,o]=chan(d);return d.pts[2]?FK.map(l=>[[a[0],a[1]+o*l],[b[0],b[1]+o*l]]):[[a,b]]}
  case'dort':case'tiro':{const g=hilo(d);return g?(d.k==='dort'?[0,.25,.5,.75,1]:[0,1/3,.5,2/3,1]).map(l=>{const y=Y(g.l+(g.h-g.l)*l);return[[g.a,y],[g.b,y]]}):[]}
  case'hiz':{const dx=b[0]-a[0],h=b[1]-a[1],L=(W+H)*3;const ray=f=>{const v=h*f,m=Math.hypot(dx,v)||1;return[a,[a[0]+dx*L/m,a[1]+v*L/m],1]};return[...(d.x?[[a,[a[0]+dx*d.x,a[1]+h*d.x]]]:[[a,b],[[b[0],a[1]],b]]),ray(2/3),ray(1/3)]}
  case'kutu':case'olc':return[[a,[b[0],a[1]]],[[b[0],a[1]],b],[b,[a[0],b[1]]],[[a[0],b[1]],a]];
  case'fibo':if(d.x){const L=Math.min(a[0],b[0]);return[...FIBX.map(l=>{const y=Y(d.pts[1].p+(d.pts[0].p-d.pts[1].p)*l);return[[L,y],[Math.max(R,L),y]]}),[a,b]]}return FIB.map(l=>{const y=Y(d.pts[1].p+(d.pts[0].p-d.pts[1].p)*l);return[[Math.min(a[0],b[0]),y],[Math.max(a[0],b[0]),y]]});
  case'kanal':{const[a,b,o]=chan(d);return[[a,b],...(d.pts[2]?[[[a[0],a[1]+o],[b[0],b[1]+o]]]:[])]}
  default:return[[a,b]]}}
function shape(d,on){if(d.k==='serb'||d.k==='byak'){const q=d.pts.map(XY);x.save();x.strokeStyle=x.fillStyle=d.k==='byak'?C.acc:d.c;x.lineWidth=d.k==='byak'?1.6:on?3.6:2.6;x.lineJoin=x.lineCap='round';if(d.k==='byak')x.setLineDash([5,4]);x.beginPath();x.moveTo(...q[0]);for(let j=1;j<q.length-1;j++)x.quadraticCurveTo(...q[j],(q[j][0]+q[j+1][0])/2,(q[j][1]+q[j+1][1])/2);if(q.length>1)x.lineTo(...q.at(-1));if(d.k==='byak'){x.globalAlpha=.12;x.fill();x.globalAlpha=1}x.stroke();x.restore();return}
  const s=segs(d);x.strokeStyle=x.fillStyle=d.c;x.lineWidth=on?2.4:1.6;
  if(s.length&&(d.k==='kutu'||d.k==='olc'||d.k==='gkut')){const[a,b]=[XY(d.pts[0]),XY(d.pts[1])];x.globalAlpha=.13;x.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);x.globalAlpha=1}
  if(d.k==='kanal'&&d.pts[2]){const[a,b,o]=chan(d);x.globalAlpha=.1;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(b[0],b[1]+o);x.lineTo(a[0],a[1]+o);x.fill();x.globalAlpha=1}
  if((d.k==='ucgen'&&d.pts[2])||d.k==='elips'){x.globalAlpha=.12;x.beginPath();s.forEach(([a])=>x.lineTo(...a));x.fill();x.globalAlpha=1}
  if(d.k==='form')for(const j of[0,2]){const q=d.pts.slice(j,j+3).map(XY);if(q.length===3){x.globalAlpha=.12;x.beginPath();q.forEach(v=>x.lineTo(...v));x.fill();x.globalAlpha=1}}
  if(d.k==='metin'){x.textAlign='left';x.font='13px "IBM Plex Sans",system-ui,sans-serif';x.fillText(d.s||'',...XY(d.pts[0]))}
  else{x.beginPath();for(const[a,b]of s){x.moveTo(...a);x.lineTo(...b)}x.stroke()}
  const D=dec(bars.at(-1).c);x.textAlign='left';
  if(d.k==='fibo')(d.x?s.slice(0,-1):s).forEach(([a],j)=>x.fillText(`${String(FIBX[j]).replace('.',',')} (${fmt(d.pts[1].p+(d.pts[0].p-d.pts[1].p)*FIBX[j],D)})`,Math.max(0,a[0])+4,a[1]-8));
  if(d.k==='yatay')x.fillText(fmt(d.pts[0].p,D),12,s[0][0][1]-9);
  const yaz=(t,p)=>x.fillText(t,p[0]+4,p[1]-8),pr=p=>fmt(p,D);
  if(d.k==='yisin')yaz(pr(d.pts[0].p),s[0][0]);
  if(d.k==='dikey')yaz(when(d.pts[0].t,1),[s[0][0][0],P.main.h-6]);
  if(d.k==='fuz'&&d.pts[2])FE.forEach((l,j)=>yaz(`${virg(l)} (${pr(d.pts[2].p+(d.pts[1].p-d.pts[0].p)*l)})`,s[j][0]));
  if(d.k==='fkan'&&d.pts[2])FK.forEach((l,j)=>yaz(virg(l),s[j][0]));
  if(d.k==='fzam'&&s.length)FZ.forEach((l,j)=>{if(j)x.fillText(l,s[j][0][0]+4,P.main.h-14)});
  if((d.k==='dort'||d.k==='tiro')&&s.length){const g=hilo(d);(d.k==='dort'?[0,.25,.5,.75,1]:[0,1/3,.5,2/3,1]).forEach((l,j)=>yaz(pr(g.l+(g.h-g.l)*l),s[j][0]))}
  if(d.pts[1]&&/^(ffan|gfan)$/.test(d.k)){const b=XY(d.pts[1]),a=XY(d.pts[0]);(d.k==='ffan'?FF.map(l=>[virg(l),b[1]+(a[1]-b[1])*l]):GA.map(([k,n])=>[n,a[1]+(b[1]-a[1])*k])).forEach(([t,y])=>yaz(t,[b[0],y+8]))}
  if(d.k==='form'){const q=d.pts.map(XY),o=(a,b,c)=>virg(Math.abs((d.pts[c].p-d.pts[b].p)/((d.pts[b].p-d.pts[a].p)||1)).toFixed(3));x.textAlign='center';q.forEach((v,j)=>{const u=q[j-1]||q[j+1];x.fillText('XABCD'[j],v[0],v[1]+(u&&u[1]<v[1]?16:-14))});const mid=(i,j,t)=>x.fillText(t,(q[i][0]+q[j][0])/2,(q[i][1]+q[j][1])/2-8);if(q[2])mid(0,2,o(0,1,2));if(q[3])mid(1,3,o(1,2,3));if(q[4])mid(2,4,o(2,3,4));x.textAlign='left'}
  if(d.k==='olc'&&d.pts[1]){const[a,b]=d.pts,A=XY(a),B=XY(b),up=B[1]<A[1];x.textAlign='center';x.fillText(`${pct((b.p/a.p-1)*100)}  (${fmt(b.p-a.p,D)}), ${Math.abs(Math.round(t2i(b.t)-t2i(a.t)))} mum`,Math.max(95,Math.min(W-AX-95,(A[0]+B[0])/2)),B[1]+(up?-12:12))}
  if(on)for(let j=0;j<d.pts.length;j++){const[a,b]=XYn(d,j);x.fillStyle=C.bg;x.lineWidth=2;x.beginPath();x.arc(a,b,5,0,7);x.fill();x.stroke()}}
const edge=d=>segs(d).filter(q=>q[2]).map(([a,b])=>b[0]>W-AX&&a[0]<W-AX?a[1]+(b[1]-a[1])*(W-AX-a[0])/(b[0]-a[0]):-1);
const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
function hit(m,r){if(kilit)return null;for(let j=draws.length-1;j>=0;j--){const d=draws[j],h=d.k==='serb'?-1:d.pts.findIndex((p,n)=>{const[a,b]=XYn(d,n);return Math.hypot(a-m.x,b-m.y)<r+4});if(h>=0&&j===sel)return{j,h};if(segs(d).some(([a,b])=>dist([m.x,m.y],a,b)<r))return{j,h:-1}}return null}
const snap=()=>{undo.push(JSON.stringify(draws));if(undo.length>100)undo.shift();redo=[]};
const keep=()=>{if(acik){acik.draws=kopya(draws);grKoy(acik)}else store.set('d.'+S,draws);bar();draw()};
function pt(m){let i=iX(m.x),p=iY(m.y);if(magnet){const j=Math.round(i),b=bars[j];if(b){i=j;let best=12;for(const v of[b.h,b.l,b.o,b.c]){const d=Math.abs(Y(v)-m.y);if(d<best){best=d;p=v}}}}return{t:i2t(i),p}}
/* yakınlaştırma geçmişi: halka içine alınan alana gider, iptal edince önceki görünüme döner */
let gz=[];const ham=m=>({t:i2t(iX(m.x)),p:iY(Math.max(0,Math.min(P.main.h,m.y)))});
function halka(L){draft=null;const X0=L.map(p=>p.x),Y0=L.map(p=>Math.max(0,Math.min(P.main.h,p.y))),x0=Math.min(...X0),x1=Math.min(W-AX,Math.max(...X0)),y0=Math.min(...Y0),y1=Math.max(...Y0);if(x1-x0<12||y1-y0<12){draw();return}
  const a=iX(x0),b=iX(x1),v=[f(iY(y1)),f(iY(y0))];gz.push({tr:i2t(V.r),bw:V.bw,y:V.y&&[...V.y]});tool='cur';V.bw=Math.max(.6,Math.min(60,(W-AX)/Math.max(3,b-a)));V.r=(a+b)/2+(W-AX)/V.bw/2;if(v[1]-v[0]>1e-9)V.y=v;clamp();bar();draw();hint()}
function geriYak(){const g=gz.pop();if(!g)return;V.bw=g.bw;V.r=t2i(g.tr);V.y=g.y;clamp();bar();draw()}
function finish(){
  if(draft.k==='metin'){const d=draft;draft=null;tool='cur';bar();draw();hint();yazi(d);return}
  snap();draws.push(draft);sel=draws.length-1;draft=null;tool='cur';keep();hint()}
const HINT={silgi:'Silmek istediğin çizime tıkla. Bitince Esc’ye bas',trend:'İki noktaya tıkla',isin:'Başlangıç ve yön için iki noktaya tıkla',hiz:'Hareketin dibine, sonra tepesine tıkla (düşüşte tersi)',yatay:'Seviyeye tıkla',kanal:'İki noktayla çizgiyi, üçüncüyle genişliği belirle',kutu:'İki köşeye tıkla',fibo:'Hareketin başına, sonra sonuna tıkla',olc:'Başlangıca, sonra bitişe tıkla',
  ok:'Okun başına, sonra ucuna tıkla',yisin:'Seviyenin başladığı yere tıkla',dikey:'Tarihe tıkla',catal:'Üç dönüş noktasına sırayla tıkla',regr:'Başlangıç ve bitiş tarihine tıkla',ucgen:'Üç köşeye tıkla',elips:'İki köşeye tıkla',metin:'Notun yerine tıkla',form:'X, A, B, C ve D noktalarına sırayla tıkla',
  fuz:'Hareketin başına, sonuna, sonra düzeltmenin bittiği yere tıkla',ffan:'Hareketin başına, sonra sonuna tıkla',fzam:'İki dönüş tarihine tıkla',fyay:'Hareketin başına, sonra sonuna tıkla',fkan:'İki noktayla çizgiyi, üçüncüyle genişliği belirle',
  gfan:'Başlangıca, sonra 1x1 çizgisinin geçeceği yere tıkla',gkut:'İki köşeye tıkla',dort:'Başlangıç ve bitiş tarihine tıkla',tiro:'Başlangıç ve bitiş tarihine tıkla',byak:'Fareyle basılı tutup yakınlaşacağın yeri daire içine al',serb:'Basılı tutup serbestçe çiz. Bitince Esc’ye bas'};
/* not yazma penceresi: yeni not ya da var olanı düzeltme */
function yazi(d){const g=$('tdlg'),i=$('tdT'),j=draws.indexOf(d);i.value=d.s||'';g.returnValue='';g.onclose=()=>{const t=i.value.trim();if(g.returnValue!=='tamam'||!t)return;snap();if(j<0){draws.push({...d,s:t});sel=draws.length-1}else draws[j].s=t;keep()};g.showModal();i.focus()}
function hint(){const t=$('tip'),y=cift&&!cift.b?'Şimdi ikinci trende tıkla. Vazgeçmek için Esc’ye bas':HINT[tool];t.hidden=!y;t.textContent=y||''}
/* ---------- fare ve dokunma ---------- */
const at=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
const ptr=new Map;let drag=null,pinch=null;
const zoom=(k,px)=>{const i=iX(px),n=Math.max(.6,Math.min(60,V.bw*k));V.bw=n;V.r=i+(W-AX-px)/n;clamp();draw()};
const clamp=()=>{const vis=(W-AX)/V.bw;V.r=Math.max(Math.min(5,vis),Math.min(bars.length+vis*.8,V.r))};
cv.onpointerdown=e=>{if(!bars.length||e.button)return;cv.setPointerCapture(e.pointerId);const m=at(e);ptr.set(e.pointerId,m);mouse=m;
  if(ptr.size===2){const[a,b]=[...ptr.values()];pinch={d:Math.abs(a.x-b.x)||1};if(drag?.k==='serb')draft=null;drag=null;return}
  if(m.x>W-AX){drag={k:'axis',m,y:[P.min,P.max]};return}
  if(m.y>H-TH){drag={k:'alt',m,bw:V.bw};return}
  if(m.y>P.main.h){drag={k:'pan',m,r:V.r};return}
  if(tool==='silgi'){const q=hitIn(m,e.pointerType==='touch'?16:10);if(q){snap();draws.splice(q.j,1);sel=-1;if(!draws.length){tool='cur';hint()}keep()}return}
  if(tool==='serb'||tool==='byak'){sel=-1;draft={k:tool,c:color,pts:[ham(m)],yol:[m]};drag={k:'serb',m};draw();return}
  if(tool!=='cur'){const p=pt(m);if(!draft)draft={k:tool,c:color,pts:[p]};else draft.pts[draft.pts.length-1]=p;
    if(draft.pts.length>=need(tool))finish();else{draft.pts.push({...p});drag={k:'place',m}}draw();return}
  if(cift&&!cift.b&&!draws.some(d=>JSON.stringify(d)===cift.a)){cift=null;hint()}
  if(cift&&!cift.b){const j=trendAt(m,e.pointerType==='touch'?20:12);if(j>=0){if(ciftTamam(j))drag={k:'sec'};return}drag={k:'pan',m,r:V.r,y:V.y&&[...V.y]};return}
  const h=hit(m,e.pointerType==='touch'?14:7);if(cift&&!(h&&(h.j===sel||ciftMi(draws[h.j])))){cift=null;hint()}if(h){sel=h.j;drag={k:'move',m,h:h.h,o:JSON.stringify(draws),moved:false,i:iX(m.x),y0:m.y};bar()}else{if(sel>=0){sel=-1;bar()}drag={k:'pan',m,r:V.r,y:V.y&&[...V.y]}}draw()};
cv.onpointermove=e=>{const m=at(e);mouse=m;if(ptr.has(e.pointerId))ptr.set(e.pointerId,m);if(!bars.length)return;
  if(pinch&&ptr.size===2){const[a,b]=[...ptr.values()],d=Math.abs(a.x-b.x)||1;zoom(d/pinch.d,(a.x+b.x)/2);pinch.d=d;return}
  if(drag?.k==='serb'&&draft){for(const q of e.getCoalescedEvents?.()||[]){const n=at(q),l=draft.yol.at(-1);if(Math.hypot(n.x-l.x,n.y-l.y)>=2)draft.yol.push(n),draft.pts.push(ham(n))}const l=draft.yol.at(-1);if(Math.hypot(m.x-l.x,m.y-l.y)>=2)draft.yol.push(m),draft.pts.push(ham(m));cv.style.cursor='crosshair';draw();return}
  if(draft)draft.pts[draft.pts.length-1]=pt(m);
  if(drag){const dx=m.x-drag.m.x,dy=m.y-drag.m.y;
    if(drag.k==='pan'){V.r=drag.r-dx/V.bw;if(drag.y){const s=dy/P.main.h*(drag.y[1]-drag.y[0]);V.y=[drag.y[0]+s,drag.y[1]+s]}clamp()}
    else if(drag.k==='alt'){zoom(drag.bw*Math.exp(dx/250)/V.bw,W-AX);cv.style.cursor='ew-resize';return}
    else if(drag.k==='axis'){const c=(drag.y[0]+drag.y[1])/2,h=(drag.y[1]-drag.y[0])/2*Math.exp(dy/200);V.y=[c-h,c+h]}
    else if(drag.k==='move'&&(drag.moved||Math.hypot(dx,dy)>3)){drag.moved=true;const o=JSON.parse(drag.o)[sel],d=draws[sel];if(drag.h>=0){const q=pt(m);if(drag.h===1&&d.kx){const y=Y(d.pts[0].p);q.p=iY(y+(Y(q.p)-y)/d.kx)}d.pts[drag.h]=q}else d.pts=o.pts.map(p=>({t:i2t(t2i(p.t)+dx/V.bw),p:iY(Y(p.p)+dy)}))}}
  cv.style.cursor=m.x>W-AX?'ns-resize':m.y>H-TH?'ew-resize':tool!=='cur'?'crosshair':drag?.k==='pan'?'grabbing':hit(m,7)?'pointer':'crosshair';draw()};
const up=e=>{const m=at(e);ptr.delete(e.pointerId);if(ptr.size<2)pinch=null;if(drag?.k==='sec'){drag=null;if(e.pointerType==='touch')mouse=null;draw();setTimeout(()=>ciftMenu({clientX:e.clientX+8,clientY:e.clientY+8}));return}
  if(drag?.k==='serb'){const d=draft;drag=null;draft=null;if(d?.k==='byak')halka(d.yol);else if(d&&d.pts.length>1){snap();draws.push({k:'serb',c:d.c,pts:d.pts});keep()}if(e.pointerType==='touch')mouse=null;draw();return}
  if(drag?.k==='place'&&draft&&Math.hypot(m.x-drag.m.x,m.y-drag.m.y)>8){draft.pts[draft.pts.length-1]=pt(m);if(draft.pts.length>=need(draft.k))finish();else draft.pts.push(pt(m))}
  if(drag?.k==='move'&&drag.moved){undo.push(drag.o);redo=[];keep()}drag=null;if(e.pointerType==='touch'&&!draft)mouse=null;draw()};
cv.onpointerup=up;cv.onpointercancel=e=>{ptr.delete(e.pointerId);if(drag?.k==='serb')draft=null;pinch=drag=null};
cv.onpointerleave=()=>{if(!drag){mouse=null;draw()}};
cv.addEventListener('wheel',e=>{e.preventDefault();if(!bars.length)return;const m=at(e);if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){V.r+=e.deltaX/V.bw;clamp();draw()}else zoom(Math.exp(-e.deltaY*.0015),Math.min(m.x,W-AX))},{passive:false});
cv.ondblclick=e=>{const m=at(e);if(m.x>W-AX){V.y=null;draw()}else if(m.y>H-TH)fit();else if(tool==='cur'&&draws[sel]?.k==='metin'&&hit(m,8)?.j===sel)yazi(draws[sel])};
/* ---------- araç çubuğu ---------- */
const ICON={cur:['Seç ve kaydır','M12 3v18M3 12h18'],
  trend:['Trend çizgisi','M5 19 19 5'],
  isin:['Işın','M4 18 20 7M15 6l5 1-2 5'],
  ok:['Ok','M5 19 19 5M11 5h8v8'],
  yatay:['Yatay seviye','M3 12h18M12 10v4'],
  yisin:['Yatay ışın','M5 12h16M5 9v6M17 8l4 4-4 4'],
  dikey:['Dikey çizgi','M12 3v18M10 12h4'],
  kanal:['Paralel kanal','M3 15 17 4M7 20 21 9'],
  catal:['Andrews çatalı','M3 12h18M8 5h13M8 19h13M8 5v14'],
  regr:['Regresyon kanalı','M4 17 20 7M4 12 20 2M4 22 20 12M8 11v.1M12 13v.1M16 6v.1'],
  serb:['Serbest çizim (kalem)','M3 18c2-9 5-11 6-6s2 6 5 1 3-7 7-7'],
  ssil:['Serbest çizimleri sil','M3 15c2-8 5-9 6-4s1 4 3 3M15 14l6 6M21 14l-6 6'],
  kutu:['Dikdörtgen bölge','M4 6h16v12H4z'],
  elips:['Elips','M3 12a9 6 0 1 0 18 0a9 6 0 1 0-18 0'],
  ucgen:['Üçgen','M12 4 21 19H3z'],
  metin:['Not yaz','M5 6V4h14v2M12 4v16M9 20h6'],
  form:['XABCD formasyonu','M3 19 8 5l4 9 4-7 5 12M3 19l9-5 9 5'],
  olc:['Yüzde ölç','M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4'],
  fibo:['Fibonacci düzeltmesi','M3 5h18M3 10h18M3 14h18M3 19h18'],
  fuz:['Fibonacci uzantısı','M3 20 8 9l3 5M12 14h9M12 9h9M12 4h9'],
  ffan:['Fibonacci yelpazesi','M3 20 21 4M3 20 21 10M3 20l18-5'],
  fzam:['Fibonacci zaman çizgileri','M3 4v16M6 4v16M11 4v16M20 4v16'],
  fyay:['Fibonacci yayları','M3 6a9 9 0 0 0 18 0M7 6a5 5 0 0 0 10 0M12 6v.1'],
  fkan:['Fibonacci kanalı','M3 12 15 3M3 16 18 5M4 21 21 9'],
  gfan:['Gann yelpazesi','M3 20 8 3M3 20 15 4M3 20 21 9M3 20l18-5'],
  gkut:['Gann kutusu','M4 4h16v16H4zM4 12h16M12 4v16M4 20 20 4'],
  hiz:['Speed: hız çizgileri (1/3 ve 2/3)','M4 20 20 4M4 20 20 10M4 20 20 15M20 4v16'],
  dort:['Dörde bölme: aralığın çeyrekleri','M3 4h18M3 9h12M3 14.500h12M3 20h18'],
  tiro:['Tirone seviyeleri: üçte bir ve orta','M3 4h18M3 9.500h18M3 12h8M3 14.500h18M3 20h18'],
  mag:['Mıknatıs: mumun ucuna yapış','M6 4v8a6 6 0 0 0 12 0V4M6 8h3M15 8h3M9 4v8a3 3 0 0 0 6 0V4M6 4h3M15 4h3'],
  kilit:['Çizimleri kilitle','M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3'],
  un:['Geri al','M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3'],
  re:['Yinele','m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h3'],
  ext:['Seçili trendi sağa uzat ya da kısalt','M4 12h16M15 7l5 5-5 5M4 8v8'],
  copy:['Seçili çizimi paralel kopyala','M3 15 13 5M8 18 18 8M13 21 21 13'],
  del:['Çizim sil: seçiliyi siler, seçili yoksa silgi açılır','M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'],
  clr:['Tüm çizimleri temizle','M4 20h16M6 15 15 5l5 5-7 7H8z'],
  byak:['Daire içine alıp yakınlaştır','M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14M15 15l6 6M10 7v6M7 10h6'],
  bipt:['Yakınlaştırmayı iptal et','M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14M15 15l6 6M7.500 7.500l5 5M12.500 7.500l-5 5'],
  zin:['Mumları genişlet','M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4'],
  zout:['Mumları daralt','M3 12h7M14 12h7M6 8l4 4-4 4M18 8l-4 4 4 4'],
  dac:['Dikey genişlet','M7 8l5-5 5 5M7 16l5 5 5-5M12 3v18'],
  dsik:['Dikey sıkıştır','M7 4l5 5 5-5M7 20l5-5 5 5'],
  yuk:['Görünümü yukarı kaydır','M12 20V4M6 10l6-6 6 6'],
  sol:['Eskiye kaydır','M20 12H4M10 6l-6 6 6 6'],
  asa:['Görünümü aşağı kaydır','M12 4v16M6 14l6 6 6-6'],
  sag:['Yeniye kaydır','M4 12h16M14 6l6 6-6 6'],
  sif:['Görünümü sıfırla','M4 12a8 8 0 1 0 3-6.200M4 4v5h5']};
/* sıra: iki sütun, kullanıcının alışık olduğu araç çubuğu düzeni (sol, sağ, sol, sağ…); sonda bizdeki ek araçlar */
Object.assign(ICON,{isin:['Yükselen trend (ışın)','M4 16 18 4M12 20v-4M16 17v-4M20 14v-4'],isin2:['Düşen trend (ışın)','M4 8 18 20M10 4v4M14 7v4M18 10v4'],trend:['İki uçlu trend çizgisi','M6 12h12M4 9v6M20 9v6'],yatay:['Yatay seviye','M4 12h16'],yisin:['Yatay ışın','M3 12h17M15 7l5 5-5 5'],dikey:['Dikey çizgi','M12 4v16'],cur:['Seç ve kaydır','M5 4l5 15 3-6 6-3z'],
  gkut:['Gann kutusu','M4 4h13M4 4v13M4 4l13 6M4 4l10 10M4 4l6 13'],serb:['Serbest çizim (kalem)','M4 20l1-5L16 4l4 4L9 19zM13 7l4 4'],catal:['Andrews çatalı','M4 17 15 5M7 20 19 7M11 21l9-10'],copy:['Seçili çizimi paralel kopyala','M4 14 14 4M10 20 20 10M4 19v.1M8 15v.1'],
  un:['Geri al','M9 5 4 9l5 4M4 9h16M5 18h15'],re:['Yinele','M15 5l5 4-5 4M20 9H4M4 18h15'],del:['Çizim sil: seçiliyi siler, seçili yoksa silgi açılır','M4 12 12 4l8 6-7 8H8zM8 21h11'],clr:['Tüm çizimleri temizle','M4 10l8-7 8 6-7 7H8zM8 18.500h11M8 21.500h11'],
  alarm:['Fiyat alarmı','M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4'],indi:['İndikatörler ve ayarları','M5 19 16 8M14 5a4 4 0 0 1 5 5M5 6l4 4M15 15l4 4M4 4l3 1'],sigd:['Bütün grafiği sığdır','M4 4h16v16H4zM8 15l3-4 2 2 4-5'],
  zin:['Mumları genişlet','M3 12h18M8 7l-5 5 5 5M16 7l5 5-5 5'],zout:['Mumları daralt','M4 7l6 5-6 5zM20 7l-6 5 6 5z'],dsik:['Dikey sıkıştır','M7 4l5 6 5-6zM7 20l5-6 5 6z'],dac:['Dikey genişlet','M7 9l5-6 5 6zM7 15l5 6 5-6z'],sif:['Görünümü sıfırla','M12 3v18M3 12h18M6 6l12 12M18 6 6 18'],
  byak:['Daire içine alıp yakınlaştır','M9 3a6 6 0 1 1 0 12A6 6 0 0 1 9 3M7 14l-3 6M14 18h7M17.500 14.500v7'],bipt:['Yakınlaştırmayı iptal et','M9 3a6 6 0 1 1 0 12A6 6 0 0 1 9 3M7 14l-3 6M14 18h7']});
const SIRA='gkut kilit hiz cur dort olc tiro serb catal indi regr isin kutu isin2 del un clr re alarm yatay zout yisin zin dikey dsik trend dac kanal sif ext sol copy sag metin yuk fibo asa fuz byak ffan bipt fzam sigd fyay form fkan mag gfan - elips ucgen ok ssil'.split(' ');
const HARF={gkut:'G',hiz:'S',dort:'Q',tiro:'T',fibo:'F',fuz:'F',ffan:'F',fzam:'F',fyay:'F',fkan:'F',gfan:'G'},RENK={kirmizi:'gkut hiz dort tiro regr kutu form mag fibo fuz ffan fzam fyay fkan gfan',sari:'alarm del clr',kalin:'cur yatay yisin dikey trend kanal un re zout zin dsik dac sif sol sag yuk asa isin isin2 kilit'},DUGME={alarm:()=>$('bAl').click(),indi:()=>$('bInd').click(),sigd:()=>$('bFit').click(),isin2:()=>act('isin')};
/* kullanıcının kendi sırası: bilinmeyenler atılır, sonradan eklenen araçlar boş kalan yerlere gelir */
const ARAC=SIRA.filter(k=>k!=='-'),siraOku=()=>{const K=[...new Set(store.get('sira',[]))].filter(k=>ARAC.includes(k));return K.length?K.concat(ARAC.filter(k=>!K.includes(k))):[...ARAC]};let siram=siraOku(),siNo=0;
const nav=$('tools');for(const q of SIRA){const k=q==='-'?q:siram[siNo++];if(k==='-'){nav.append(document.createElement('hr'));const c=document.createElement('input');c.type='color';c.id='col';c.value=color;c.title=c.ariaLabel='Çizim rengi';c.onchange=()=>{color=c.value;store.set('col',color);if(sel>=0){snap();draws[sel].c=color;keep()}};nav.append(c);continue}
  const b=document.createElement('button');b.id='t-'+k;b.title=b.ariaLabel=ICON[k][0];b.className=Object.keys(RENK).filter(c=>RENK[c].split(' ').includes(k)).join(' ');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k][1]}"/>${HARF[k]?`<text x="23.500" y="21.500" text-anchor="end">${HARF[k]}</text>`:''}</svg>`;b.onclick=()=>DUGME[k]?DUGME[k]():act(k);nav.append(b)}
if(Object.keys(ICON).some(k=>!$('t-'+k)))console.error('araç eksik');
/* yerleştirme: açıkken araçlar çalışmaz, tutulan araç bırakıldığı araçla yer değiştirir; dokunmatikte iki araca sırayla dokunulur */
const yerB=document.createElement('button');yerB.id='tYer';yerB.textContent='Yerleştir';yerB.title='Araçların yerini değiştir';if(!PANE)nav.append(yerB);
let duz=false,tut=null,secili=null;const ARA=()=>[...nav.querySelectorAll('button[id^="t-"]')],bul=e=>ARA().find(b=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}),
yerYaz=t=>$('ybM').textContent=t||'Aracı tut, gideceği yere bırak. Ya da ikisine sırayla dokun.',isaret=()=>{for(const b of ARA())b.classList.toggle('sec',b===secili||b===tut?.b)},
takas=(a,b)=>{if(!a||!b||a===b)return;const x=document.createComment('');a.before(x);b.before(a);x.replaceWith(b);siram=ARA().map(q=>q.id.slice(2));store.set('sira',siram);yerYaz(ICON[a.id.slice(2)][0].split(':')[0]+' taşındı.')},
yerlestir=v=>{duz=v;tut=secili=null;isaret();nav.classList.toggle('duz',v);$('yb').hidden=!v;yerB.textContent=v?'Kilitle':'Yerleştir';yerB.title=v?'Yerleri kilitle':'Araçların yerini değiştir';if(v){act('cur');yerYaz()}};
yerB.onclick=()=>{const v=!duz;yerlestir(v);if(!v)toast('Araçların yeri kilitlendi.')};$('ybK').onclick=()=>{yerlestir(false);toast('Araçların yeri kilitlendi.')};
$('ybV').onclick=()=>{const E=new Map(ARA().map(b=>[b.id.slice(2),b])),Y=ARA().map(b=>{const x=document.createComment('');b.replaceWith(x);return x});siram=[...ARAC];Y.forEach((x,i)=>x.replaceWith(E.get(siram[i])));store.set('sira',null);secili=null;isaret();yerYaz('Baştaki sıraya dönüldü.')};
nav.addEventListener('pointerdown',e=>{if(!duz||e.target===yerB||e.button)return;const b=bul(e);if(!b)return;tut={b,x:e.clientX,y:e.clientY,s:false,d:e.pointerType==='mouse'};if(tut.d){e.preventDefault();nav.setPointerCapture(e.pointerId)}isaret()});
nav.addEventListener('pointermove',e=>{if(!duz)return;const b=bul(e);if(!tut){if(b)yerYaz(b.ariaLabel);return}if(!tut.d)return;if(!tut.s&&Math.hypot(e.clientX-tut.x,e.clientY-tut.y)>5)tut.s=true;if(tut.s){for(const q of ARA())q.classList.toggle('hedef',q===b&&b!==tut.b);tut.b.style.translate=`${e.clientX-tut.x}px ${e.clientY-tut.y}px`;tut.b.style.zIndex=3}});
const aracBirak=e=>{if(!tut)return;const{b,s,d}=tut,h=bul({clientX:e.clientX,clientY:e.clientY});b.style.translate=b.style.zIndex='';tut=null;for(const q of ARA())q.classList.remove('hedef');if(e.type!=='pointercancel'){if(s){takas(b,hedefi(e,b));secili=null}else if(h===b){if(secili&&secili!==b){takas(secili,b);secili=null}else if(secili===b){secili=null;yerYaz()}else{secili=b;yerYaz(b.ariaLabel+' seçildi. Şimdi gideceği yere bas.')}}}isaret()},
hedefi=(e,b)=>{b.style.visibility='hidden';const r=ARA().filter(q=>q!==b).find(q=>{const k=q.getBoundingClientRect();return e.clientX>=k.left&&e.clientX<=k.right&&e.clientY>=k.top&&e.clientY<=k.bottom});b.style.visibility='';return r};
nav.addEventListener('pointerup',aracBirak);nav.addEventListener('pointercancel',aracBirak);
addEventListener('keydown',e=>{if(duz&&e.key==='Escape'){e.stopImmediatePropagation();yerlestir(false)}},true);
if(!PANE)nav.addEventListener('contextmenu',e=>{e.preventDefault();menuAc([[duz?'Yerleri kilitle':'Araçların yerini değiştir',()=>yerB.click()],...genel()],e)});
$('gzb').onclick=geriYak;$('bKalem').onclick=()=>act(tool==='serb'?'cur':'serb');
function bar(){for(const k in ICON)if(k in HINT||k==='cur')$('t-'+k).ariaPressed=String(tool===k);$('t-isin2').ariaPressed=String(tool==='isin');$('t-mag').ariaPressed=String(magnet);$('bKalem').ariaPressed=String(tool==='serb');$('t-kilit').ariaPressed=String(kilit);$('t-kilit').querySelector('path').setAttribute('d',kilit?ICON.kilit[1]:'M6 11h12v9H6zM8 11V7a4 4 0 0 1 7.500-1.500');$('t-kilit').title=kilit?'Çizimler kilitli, açmak için bas':ICON.kilit[0];$('t-bipt').disabled=$('gzb').hidden=!gz.length;$('t-ssil').disabled=!draws.some(d=>d.k==='serb');$('t-un').disabled=!undo.length;$('t-re').disabled=!redo.length;$('t-copy').disabled=sel<0;$('t-del').disabled=!draws.length;$('t-del').ariaPressed=String(tool==='silgi');$('selbar').hidden=sel<0||!!draft;if(sel>=0){$('sbExt').hidden=!UZ.test(draws[sel]?.k);$('sbNot').hidden=draws[sel]?.k!=='metin';$('sbUst').hidden=$('sbAlt').hidden=draws[sel]?.k!=='hiz'&&!cift?.b;$('sbSec').hidden=!!cift||!TR.test(draws[sel]?.k)}$('t-ext').disabled=sel<0||!UZ.test(draws[sel]?.k);$('t-clr').disabled=!draws.length}
const dikey=(m,o)=>{if(P.max==null)return;const a=P.min,b=P.max,c=(a+b)/2+(b-a)*o,h=(b-a)/2*m;V.y=[c-h,c+h]};
const GOR={dac:()=>dikey(.8,0),dsik:()=>dikey(1.25,0),yuk:()=>dikey(1,.12),asa:()=>dikey(1,-.12),sol:()=>{V.r-=(W-AX)/V.bw*.2;clamp()},sag:()=>{V.r+=(W-AX)/V.bw*.2;clamp()},sif:fit};
/* çizgiye denk gelmezse, dolgulu şekillerin içi de sayılır */
const hitIn=(m,r)=>{const q=hit(m,r);if(q||kilit)return q;for(let j=draws.length-1;j>=0;j--){const d=draws[j];if(!/^(kutu|elips|ucgen|olc|gkut|kanal|metin)$/.test(d.k)||!(d.pts[1]||d.k==='metin'))continue;const q=d.pts.map(XY);if(d.k==='metin')q.push([q[0][0]+textW(d),q[0][1]-16],[q[0][0],q[0][1]+10]);const X=q.map(p=>p[0]),Z=q.map(p=>p[1]);if(m.x>=Math.min(...X)&&m.x<=Math.max(...X)&&m.y>=Math.min(...Z)&&m.y<=Math.max(...Z))return{j,h:-1}}return null};
const kilitli=()=>toast('Çizimler kilitli. Silmek için soldaki kilit düğmesine basıp kilidi aç.');
/* sağ tık menüsü ve seçili çizim çubuğu */
const menu=$('menu'),menuOff=()=>{menu.hidden=true};
/* fiyatları baştan çeker; çizim, yakınlaştırma ve geri alma geçmişi yerinde kalır */
let gunc=false;const guncelle=async()=>{if(PANE){parent.TA?.guncelle();return}if(gunc)return;gunc=true;toast('Veri güncelleniyor…',1);uyT=0;try{let ok=true;if(multi)ok=(await Promise.all([...$('grid').children].map(f=>f.contentWindow?.TA?.cek()))).every(Boolean);else ok=await cekHep();
  for(const k in yc)if(k[0]==='q')delete yc[k];const Q=[...new Set([...watch,S].flatMap(qkeys))];await Promise.all(Q.map(async q=>{try{quotes[q]=await one(q,'q')}catch{}}));ratios();list();head();window.TAiz?.yenile();toast(ok?'Veri güncellendi, '+new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})+'.':'Veri güncellenemedi, eski fiyatlar duruyor. Biraz sonra yeniden dene.')}finally{gunc=false}};
const cekHep=async()=>{for(const k in yc)delete yc[k];for(const k of keys(S))delete pref[k];if(!bars.length){await load();return!!bars.length}const g=gen;try{const y=keys(S).some(k=>srcs(k)[0].name===yahoo.name),r=await call(S,'k',TF[ti],y?Math.max(1000,bars.length):1000);if(g!==gen)return true;if(!r.length)return false;const n0=bars.length;bars=bars.filter(b=>b.t<r[0].t).concat(r);V.r+=bars.length-n0;chartSrc=sid(S);live=true;calc();head();draw();return true}catch{return false}};
const genel=()=>[['Veriyi güncelle',guncelle],['Uygulamayı yenile',()=>(PANE?parent:window).location.reload()]];
const menuAc=(L,e)=>{menu.replaceChildren(...L.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.role='menuitem';b.onclick=()=>{menuOff();f()};return b}));menu.hidden=false;const w=menu.offsetWidth,h=menu.offsetHeight;menu.style.left=Math.max(4,Math.min(innerWidth-w-4,e.clientX))+'px';menu.style.top=Math.max(4,Math.min(innerHeight-h-4,e.clientY))+'px';menu.firstChild.focus()};
/* listelerde, izleme sayfasında ve boş ekranda da aynı menü; yazı kutularında tarayıcının kendi menüsü kalır */
for(const q of['main','aside'])document.querySelector(q)?.addEventListener('contextmenu',e=>{if(e.target===cv||e.target.closest('input,textarea'))return;e.preventDefault();menuAc(genel(),e)});
const OAD={ma1:()=>I.ma1.k+' '+I.ma1.n,ma2:()=>I.ma2.k+' '+I.ma2.n,ma3:()=>I.ma3.k+' '+I.ma3.n,t3:()=>HO?'Tillson':'Tillson '+I.t3.n,most:()=>HO?'MOST':'MOST '+I.most.n,bb:()=>'Bollinger '+I.bb.n,ich:()=>'Ichimoku'},ortVar=()=>Object.keys(OAD).filter(k=>I[k].on);let silinen=[];
const ortKoy=(L,on)=>{for(const k of L)I[k].on=on;store.set('ind',I);indUi();calc();draw()},ortSil=L=>{const ad=L.map(k=>OAD[k]()).join(', ');silinen=L;ortKoy(L,false);toast(ad+' silindi. Geri getirmek için yine sağ tıkla.')};
/* imlecin altındaki ortalama: en yakın çizgi, yoksa Ichimoku bulutunun içi */
const ortBul=m=>{const i=Math.max(0,Math.round(iX(m.x)));let en=9,b=null;const bak=(k,a)=>{for(const j of[i-1,i,i+1])if(a?.[j]!=null&&Math.abs(X(j)-m.x)<Math.max(6,V.bw)){const d=Math.abs(Y(a[j])-m.y);if(d<en){en=d;b=k}}};for(const k of['ma1','ma2','ma3','t3'])if(I[k].on)bak(k,ind[k]);if(I.most.on&&ind.most){if(I.most.ls!==false)bak('most',ind.most.m);if(I.most.lo)bak('most',ind.most.o)}if(I.bb.on&&ind.bb)for(const q of'uMd')bak('bb',ind.bb[q]);const c=ind.ich,o=I.ich;if(o.on&&c){if(o.lt)bak('ich',c.T);if(o.lk)bak('ich',c.K);if(o.lb){bak('ich',c.A);bak('ich',c.B);if(!b&&c.A[i]!=null&&c.B[i]!=null){const a=Y(c.A[i]),z=Y(c.B[i]);if(m.y>=Math.min(a,z)&&m.y<=Math.max(a,z))b='ich'}}}return b};
const ortMenu=(e,k)=>{const L=ortVar(),R=[];if(k)R.push([OAD[k]()+' sil',()=>ortSil([k])]);if(L.length>(k?1:0))R.push([k?'Diğer ortalamaları sil…':'Ortalamaları sil…',()=>menuAc([...ortVar().map(q=>[OAD[q]()+' sil',()=>ortSil([q])]),...(ortVar().length>1?[['Hepsini sil',()=>ortSil(ortVar())]]:[])],e)]);const G=silinen.filter(q=>!I[q].on);if(G.length)R.push(['Geri getir: '+G.map(q=>OAD[q]()).join(', '),()=>{silinen=[];ortKoy(G,true)}]);return R};
const d0=(j,es)=>j>=0&&(j===es||ciftMi(draws[j]));
function menuAt(e){const m=at(e);if(!bars.length||m.x>W-AX||m.y>P.main.h){menuAc(genel(),e);return}draft=null;if(tool!=='cur'){tool='cur';hint()}drag=null;if(cift&&!cift.b){const j=trendAt(m,16);if(j>=0){if(ciftTamam(j))ciftMenu(e);return}}const q=hitIn(m,16),es=kilit?-1:sel,ok=q?null:ortBul(m);sel=q?q.j:!ok&&draws[es]?es:-1; /* çizgi ıskalanırsa seçili çizim geçerli sayılır */if(cift&&!(cift.b&&d0(sel,es)))cift=null;hint();bar();draw();
  const d=draws[sel],L=d?[...(cift?.b?[['Kanal boyunu üste at',()=>kanalAt(true)],['Kanal boyunu alta at',()=>kanalAt(false)]]:TR.test(d.k)&&d.pts[1]?[['Seç (ikinci trendle kanal boyu)',ciftBas]]:[]),...(d.k==='hiz'?[['Üstüne at',()=>speedEk(true)],['Altına at',()=>speedEk(false)]]:[]),...(UZ.test(d.k)?[[uzun(d)?'Uzatmayı kaldır':'Sağa uzat',()=>act('ext')]]:[]),['Sil',()=>act('del')],...(d.k==='metin'?[['Notu düzelt',()=>yazi(d)]]:[]),['Paralel kopyala',()=>act('copy')],['Seçili renge boya',()=>{snap();d.c=color;keep()}]]:kilit?[['Çizimlerin kilidini aç',()=>act('kilit')]]:[];
  if(draws.length&&!kilit)L.push([`Tüm çizimleri sil (${draws.length})`,()=>act('clr')]);if(undo.length)L.push(['Geri al',()=>act('un')]);const O=ortMenu(e,ok);menuAc(d?[...L,...genel()]:ok?[...O,...genel(),...L]:[...genel(),...O,...L],e)}
cv.addEventListener('contextmenu',e=>{e.preventDefault();menuAt(e)});
addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menuOff()},true);addEventListener('blur',menuOff);
addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){menuOff();e.stopImmediatePropagation()}else if(cift&&e.key==='Escape')ciftBit()},true);
$('sbUst').onclick=()=>cift?.b?kanalAt(true):speedEk(true);$('sbAlt').onclick=()=>cift?.b?kanalAt(false):speedEk(false);$('sbSec').onclick=ciftBas;$('sbDel').onclick=()=>act('del');$('sbExt').onclick=()=>act('ext');$('sbCopy').onclick=()=>act('copy');$('sbNot').onclick=()=>yazi(draws[sel]);
function act(k){if(k==='mag'){magnet=!magnet;store.set('mag',magnet)}
  else if(GOR[k]){if(bars.length)GOR[k]()}
  else if(k==='bipt'){geriYak();return}
  else if(k==='ssil'){if(kilit){kilitli();return}if(draws.some(d=>d.k==='serb')){snap();draws=draws.filter(d=>d.k!=='serb');sel=-1;keep()}return}
  else if(k==='kilit'){kilit=!kilit;store.set('kilit',kilit);sel=-1}
  else if(k==='un'){if(undo.length){redo.push(JSON.stringify(draws));draws=JSON.parse(undo.pop());sel=-1;keep()}}
  else if(k==='re'){if(redo.length){undo.push(JSON.stringify(draws));draws=JSON.parse(redo.pop());sel=-1;keep()}}
  else if(k==='del'){if(kilit){kilitli();return}if(sel>=0){snap();draws.splice(sel,1);sel=-1;keep()}else if(draws.length){tool=tool==='silgi'?'cur':'silgi';draft=null;hint()}}
  else if(k==='ext'){const d=draws[sel];if(d&&UZ.test(d.k)){snap();uzat(d);keep()}}
  else if(k==='copy'){const d=draws[sel];if(d){snap();const c=JSON.parse(JSON.stringify(d));c.pts=c.pts.map(p=>({t:p.t,p:iY(Y(p.p)-26)}));draws.push(c);sel=draws.length-1;keep()}}
  else if(k==='zin'||k==='zout'){if(bars.length){const a=V.r>=bars.length?X(bars.length-1):(W-AX)/2;zoom(k==='zin'?1.3:1/1.3,a)}return}
  else if(k==='clr'){if(kilit){kilitli();return}if(draws.length){snap();draws=[];sel=-1;keep()}}
  else{tool=k;draft=null;sel=-1;cift=null;hint()}bar();draw()}
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||$('dlg').open||$('idlg').open||$('adlg').open||$('tdlg').open||$('kdlg').open||$('gdlg').open||$('vdlg').open||$('bdlg').open)return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(k==='delete'||k==='backspace'){if(sel>=0)act('del')}else if(k==='escape')act(tool==='cur'&&sel<0&&gz.length?'bipt':'cur');else if(c&&(k==='y'||(k==='z'&&e.shiftKey))){e.preventDefault();act('re')}else if(c&&k==='z'){e.preventDefault();act('un')}else if(k==='+'||k==='-'){act(k==='+'?'zin':'zout')}else if(bars.length&&(k==='arrowleft'||k==='arrowright')&&e.target===document.body){V.r+=(k==='arrowleft'?-1:1)*10;clamp();draw()}});
/* ---------- üst çubuk ---------- */
TF.forEach((t,j)=>{const b=document.createElement('button');b.textContent=t[0];b.onclick=()=>{ti=j;store.set('tf',ti);tfb();load()};$('tfs').append(b)});
const tfb=()=>[...$('tfs').children].forEach((b,j)=>b.ariaPressed=String(j===ti));
$('bFit').onclick=()=>bars.length&&fit();
$('bLog').ariaPressed=String(log);$('bLog').onclick=()=>{log=!log;V.y=null;store.set('log',log);$('bLog').ariaPressed=String(log);draw()};
document.documentElement.dataset.theme=store.get('theme','klasik');
/* masaüstüne kurma: tarayıcı izin verdiğinde düğme görünür */
if(!PANE){let ku=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ku=e;$('bKur').hidden=false});addEventListener('appinstalled',()=>{ku=null;$('bKur').hidden=true;toast('Kuruldu.')});$('bKur').onclick=async()=>{if(!ku)return;const e=ku;ku=null;$('bKur').hidden=true;await e.prompt()}}
/* yeni sürüm denetimi: açılışta, pencereye dönünce ve 5 dakikada bir */
if(!PANE){const b=document.querySelector('meta[name=surum]').content;let son=0,gec='';const bak=async()=>{if(document.hidden||Date.now()-son<6e4)return;son=Date.now();try{const s=(await getJ1('/saglik')).s;if(s&&s!==b&&s!==gec){$('yeniS').hidden=false;$('ysK').onclick=()=>{gec=s;$('yeniS').hidden=true}}}catch{son=Date.now()-5e4}};$('ysG').onclick=()=>{navigator.serviceWorker?.controller?.postMessage('hepsini-yenile');setTimeout(()=>location.reload(),300)};setTimeout(bak,3000);setInterval(bak,3e5);setTimeout(bak,75e3);addEventListener('focus',bak)}
$('bYen').onclick=()=>location.reload();$('bYen').hidden=PANE||!matchMedia('(display-mode: standalone)').matches;
$('bTheme').onclick=()=>{const d=document.documentElement;d.dataset.theme={dark:'light',light:'klasik',klasik:'dark'}[d.dataset.theme]||'dark';store.set('theme',d.dataset.theme);barU();draw()};
const barU=()=>$('bBar').ariaPressed=String(barT()==='cubuk');barU();$('bBar').onclick=()=>{store.set('bar',barT()==='cubuk'?'mum':'cubuk');barU();draw()};
$('bPng').onclick=()=>{if(!bars.length)return;const s=sel;sel=-1;hideCross=true;paint();cv.toBlob(b=>{const a=document.createElement('a'),d=new Date;a.href=URL.createObjectURL(b);a.download=`${code(S).replace(/[^A-ZÜŞ0-9]+/g,'-')}-${TF[ti][0]}-${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});sel=s;hideCross=false;draw()};
const num=(k,p,l,min,max,st=1)=>`<label class="n"><small>${l}</small><input type="number" id="${k}-${p}" data-k="${k}" data-p="${p}" min="${min}" max="${max}" step="${st}" value="${+I[k][p]}" title="${l}"></label>`;
const chk=(k,l)=>`<label><input type="checkbox" id="${k}-on" data-k="${k}" data-p="on" ${I[k].on?'checked':''}>${l}</label>`;
const indUi=()=>$('inds').innerHTML=`<div class="hos" role="group" aria-label="Ayar"><button type="button" id="hoE" aria-pressed="${HO}">Oktay Hoca</button><button type="button" id="hoH" aria-pressed="${!HO}">Çalışma sayfam</button></div>`+(HO?`<p class="vac">Oktay Hoca’nın ayarları sabittir. Çizgileri açıp kapatabilirsin, rakamlar değişmez.</p><div class="row wide">${chk('most','MOST')}</div><div class="row wide">${chk('t3','Tillson')}</div><div class="row wide">${chk('ich','İchimoku bulutu')}</div>`:`<p class="vac">Rakamlar orijinal değerleriyle gelir. Burada istediğin gibi değiştirip çalışabilirsin.</p><button type="button" id="orj">Orijinal rakamlara dön</button>`)+['ma1','ma2','ma3'].map((k,j)=>`<div class="row">${chk(k,'Ortalama '+(j+1))}<select id="${k}-k" data-k="${k}" data-p="k" aria-label="Ortalama türü">${['SMA','EMA'].map(o=>`<option ${o===I[k].k?'selected':''}>${o}</option>`).join('')}</select>${num(k,'n','Periyot',1,500)}</div>`).join('')+
 `<div class="row">${chk('bb','Bollinger')}${num('bb','n','Periyot',2,500)}${num('bb','m','Standart sapma',.5,5,.1)}</div>${HO?'':`<div class="row">${chk('t3','Tillson T3')}${num('t3','n','Periyot',1,500)}${num('t3','a','A',0,2,.1)}</div><div class="row top">${chk('most','MOST')}</div><div class="row sub fields mos"><select id="most-k" data-k="most" data-p="k" aria-label="MOST ortalama türü">${Object.keys(ORT).map(o=>`<option value="${o}" ${o===I.most.k?'selected':''}>${ORTAD[o]}</option>`).join('')}</select>${num('most','n','Periyot',1,500)}${num('most','m','Yüzde',.1,50,.1)}</div><div class="row sub mos2">${[['lo','Ortalama çizgisi']].map(([p,l])=>`<label><input type="checkbox" id="most-${p}" data-k="most" data-p="${p}" ${I.most[p]?'checked':''}>${l}</label>`).join('')}</div><div class="row top">${chk('ich','İchimoku')}</div><div class="row sub fields">${num('ich','t','Tenkan',1,500)}${num('ich','k','Kijun',1,500)}${num('ich','b','Senkou B',1,1000)}${num('ich','d','Kaydırma',1,300)}</div><div class="row sub">${[['lt','Tenkan'],['lk','Kijun'],['lb','Bulut'],['lc','Chikou']].map(([p,l])=>`<label><input type="checkbox" id="ich-${p}" data-k="ich" data-p="${p}" ${I.ich[p]?'checked':''}>${l}</label>`).join('')}</div>`}<div class="row">${chk('rsi','RSI')}${num('rsi','n','Periyot',2,200)}</div><div class="row">${chk('sto','Stokastik')}${num('sto','n','Periyot',1,200)}${num('sto','k','Yavaşlatma',1,50)}${num('sto','d','Sinyal',1,50)}</div><div class="row">${chk('macd','MACD')}${num('macd','f','Hızlı',1,200)}${num('macd','s','Yavaş',2,400)}${num('macd','g','Sinyal',1,200)}</div><div class="row">${chk('vol','Hacim')}</div><div class="row wide">${chk('ao','Çubukta ağırlıklı ortalama (AO)')}</div>`;
indUi();
$('inds').onclick=e=>{const o=e.target.closest('#orj');if(o){if(!o.dataset.e){o.dataset.e=1;o.textContent='Bütün rakamlar orijinale dönsün mü?';o.classList.add('emin');setTimeout(()=>{if(o.isConnected){delete o.dataset.e;o.textContent='Orijinal rakamlara dön';o.classList.remove('emin')}},4000);return}for(const k in DEF)I[k]={...DEF[k]};store.set('ind',I);indUi();calc();draw();$('orj').textContent='Orijinal rakamlar geldi';$('orj').focus();return}const b=e.target.closest('#hoE,#hoH');if(b&&(b.id==='hoE')!==HO){hocaKoy(b.id==='hoE');$(b.id).focus()}};
$('inds').onchange=e=>{const t=e.target,{k,p}=t.dataset;if(t.type==='checkbox')I[k][p]=t.checked;else if(t.tagName==='SELECT')I[k].k=t.value;else{let v=Math.max(+t.min,Math.min(+t.max,+t.value||I[k][p]));if(p!=='m')v=Math.round(v);t.value=I[k][p]=v}store.set('ind',I);calc();if(k==='ich'&&bars.length&&V.r>=bars.length-1)V.r=bars.length+room();draw()};
/* fiyat alarmları */
const saveAl=()=>{store.set('al',alarms);draw();alUi()},hhmm=t=>{const d=new Date(t);return `${d.getDate()} ${AY[d.getMonth()]} ${p2(d.getHours())}:${p2(d.getMinutes())}`};let au;
function beep(){try{au??=new AudioContext;au.resume();[0,.25,.5].forEach(t=>{const o=au.createOscillator(),g=au.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g).connect(au.destination);o.start(au.currentTime+t);o.stop(au.currentTime+t+.15)})}catch{}}
let toT;function toast(t,kal){clearTimeout(toT);if(!kal)toT=setTimeout(()=>$('toast').hidden=true,4500);const e=$('toast'),b=document.createElement('button');b.textContent='Kapat';b.onclick=()=>e.hidden=true;e.replaceChildren(t,b);e.hidden=false}
function checkAlarms(seen){let hit=0;for(const a of alarms){const q=quotes[a.s];if(a.f||!q||!qkeys(a.s).every(k=>seen.has(k)))continue;if(a.up?q.p>=a.p:q.p<=a.p){a.f=Date.now();a.v=q.p;hit=1;const t=`${nice(a.s)} ${fmt(a.p)} seviyesine geldi. Şu an ${fmt(q.p)}`;beep();toast(t,1);try{if(Notification.permission==='granted')new Notification('Fiyat alarmı',{body:t})}catch{}}}if(hit)saveAl()}
function alUi(){$('alL').replaceChildren(...alarms.map((a,i)=>{const li=document.createElement('li'),t=document.createElement('span'),b=document.createElement('button');t.textContent=`${nice(a.s)}: ${fmt(a.p)}, `+(a.f?`çaldı (${hhmm(a.f)})`:a.up?'yükselince':'düşünce');b.textContent='Sil';b.onclick=()=>{alarms.splice(i,1);saveAl()};li.append(t,b);return li}))}
const curS=()=>multi?$('grid').children[act1-1]?.contentWindow?.TA?.sym||S:S,alFill=()=>{const q=quotes[$('alS').value];$('alP').value=q?fmt(q.p).replace(/\./g,''):''};
$('bAl').onclick=()=>{const c=curS();$('alS').replaceChildren(...[...new Set([c,...watch])].map(l=>new Option(nice(l),l)));$('alS').value=c;$('alM').textContent='';alFill();alUi();$('adlg').showModal();$('alP').select()};
$('alS').onchange=alFill;
$('alf').onsubmit=e=>{e.preventDefault();let v=$('alP').value.trim().replace(/\s/g,'');v=+(v.includes(',')||/^[1-9]\d{0,2}(\.\d{3})+$/.test(v)?v.replace(/\./g,'').replace(',','.'):v);const s=$('alS').value,q=quotes[s],m=t=>$('alM').textContent=t;if(!(v>0)){m('Geçerli bir fiyat yaz. Örnek: 3650,50');return}if(!q){m('Bu varlığın fiyatı henüz gelmedi, birazdan tekrar dene.');return}if(v===q.p){m('Bu zaten şu anki fiyat. Farklı bir seviye yaz.');return}alarms.push({s,p:v,up:v>q.p});m(`Kuruldu: ${nice(s)} ${fmt(v)} seviyesine ${v>q.p?'yükselince':'düşünce'} haber vereceğim.`);try{au??=new AudioContext;if(Notification.permission==='default')Notification.requestPermission()}catch{}saveAl()};
/* çoklu ekran: her grafik aynı sayfanın ?p=N hâlidir */
const frames1=()=>[...$('grid').children].forEach((f,i)=>f.classList.toggle('on',i===act1-1));
/* telefon: düğmeler Menü'de, liste kendi penceresinde açılır */
const TEL=matchMedia('(max-width:820px),(max-height:500px)');
const telAc=(k,v)=>{const b=document.body;for(const[c,id]of[['men','bMen'],['lis','bLis']]){const o=c===k&&v;b.classList.toggle(c,o);$(id).ariaExpanded=String(o)}b.style.setProperty('--ust',document.querySelector('header').offsetHeight+'px')};
const telKur=()=>{if(PANE)return;const t=TEL.matches,e=document.querySelector('.end'),d=$('div');document.body.classList.toggle('tel',t);telAc();if(t)e.prepend(d,$('bAdd'));else $('chg').after(d,$('bAdd'));$('bKur').textContent=t?'Telefona kur':'Masaüstüne kur';if(t)document.querySelector('#tfs [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})};
$('bMen').onclick=()=>telAc('men',!document.body.classList.contains('men'));$('bLis').onclick=()=>telAc('lis',!document.body.classList.contains('lis'));
document.querySelector('.end').addEventListener('click',e=>{if(e.target.closest('button'))telAc()});document.querySelector('.end').addEventListener('change',()=>telAc());
document.querySelector('aside').addEventListener('click',e=>{if(TEL.matches&&e.target.closest('.pick'))telAc()});
document.querySelector('main').addEventListener('pointerdown',()=>{if(TEL.matches)telAc()},true);TEL.addEventListener('change',telKur);
function layout(n){const was=multi;multi=!PANE&&n>1&&innerWidth>820&&!TEL.matches;document.body.classList.toggle('multi',multi);const g=$('grid');g.hidden=!multi;if(!multi){g.replaceChildren();if(was)load();return}act1=1;gen++;bars=[];g.style.gridTemplateRows=n>2?'1fr 1fr':'1fr';g.replaceChildren(...Array.from({length:n},(_,i)=>{const f=document.createElement('iframe');f.title=(i+1)+'. grafik';f.src=location.pathname+'?p='+(i+1);return f}));frames1()}
$('lay').onchange=e=>{store.set('lay',+e.target.value);layout(+e.target.value);if(multi!==(+e.target.value>1))toast('Çoklu ekran için pencereyi genişlet.')};
if(PANE){document.body.classList.add('pane');addEventListener('pointerdown',()=>parent.TA?.sync(PANE),true)}
addEventListener('storage',e=>{if(e.key==='ta.theme')document.documentElement.dataset.theme=store.get('theme','klasik');else if(e.key==='ta.d.'+S&&!acik&&!drag&&!draft){draws=store.get('d.'+S,[]);undo=[];redo=[];sel=-1;bar()}else if(e.key==='ta.bar');else if(e.key==='ta.al')alarms=store.get('al',[]);else if(e.key==='ta.watch'){watch=store.get('watch',watch);divs();list()}else return;draw()});
/* veri yükleme penceresi */
const dstr=t=>{const d=new Date(t+108e5);return `${p2(d.getUTCDate())}.${p2(d.getUTCMonth()+1)}.${d.getUTCFullYear()}`},sname=ms=>ms>=DAY?'günlük':ms>=36e5?ms/36e5+' saatlik':ms/6e4+' dakikalık';
function impUi(){const L=$('impS'),v=L.value||legs(S)[0];L.replaceChildren(...[...new Set([...watch,S].flatMap(legs))].map(l=>new Option(nice(l),l)));L.value=v;if(!L.value)L.selectedIndex=0;
  $('impL').replaceChildren(...Object.keys(imp).map(k=>{const f=imp[k],li=document.createElement('li'),t=document.createElement('span'),b=document.createElement('button');t.textContent=`${nice(f.s)}, ${sname(f.step)}: ${dstr(f.b[0].t)} – ${dstr(f.b.at(-1).t)}, ${f.b.length} mum`;b.textContent='Sil';b.onclick=async()=>{delete imp[k];try{await impTx('readwrite',s=>s.delete(k))}catch{}impUi();load()};const c=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=f.pri!==false;i.onchange=async()=>{f.pri=i.checked;try{await impTx('readwrite',o=>o.put(f,k))}catch{}load()};c.append(i,'Önce bu dosya');li.append(t,c,b);return li}))}
$('bImp').onclick=()=>{$('impM').textContent='';$('impS').value='';impUi();$('idlg').showModal()};
$('impF').onchange=async e=>{const file=e.target.files[0],m=t=>$('impM').textContent=t;if(!file)return;try{const u=await file.arrayBuffer();let txt;try{txt=new TextDecoder('utf-8',{fatal:true}).decode(u)}catch{txt=new TextDecoder('windows-1254').decode(u)}
  const s=$('impS').value,{b,step}=parseFile(txt),k=s+'|'+step,M=new Map((imp[k]?.b||[]).concat(b).map(x=>[x.t,x]));imp[k]={s,step,pri:imp[k]?.pri!==false,b:[...M.values()].sort((a,b)=>a.t-b.t)};let saved=true;try{await impTx('readwrite',o=>o.put(imp[k],k))}catch{saved=false}
  const q=quotes[s]?.p,c=b.at(-1).c;m(`${b.length} adet ${sname(step)} mum yüklendi.`+(saved?'':' Tarayıcı kaydetmedi, sayfa kapanınca silinir.')+(q&&(c/q>3||q/c>3)?` Dikkat: dosyanın son fiyatı ${fmt(c)}, ${nice(s)} ise ${fmt(q)}. Yanlış varlık seçtiysen aşağıdan sil.`:''));impUi();load()}catch(x){m(x.message)}e.target.value=''};
$('bInd').onclick=()=>$('dlg').showModal();
new ResizeObserver(()=>{const m=cv.parentElement,r=devicePixelRatio||1,w0=W;W=m.clientWidth;H=m.clientHeight;cv.width=W*r;cv.height=H*r;cv.style.width=W+'px';cv.style.height=H+'px';if(!w0&&bars.length)fit();q=false;paint()}).observe(cv.parentElement);
setInterval(()=>bars.length&&!document.hidden&&draw(),1000);
document.fonts?.ready.then(draw);
/* ---------- kayıtlı grafikler ---------- */
const hedef=()=>multi?$('grid').children[act1-1]?.contentWindow?.TA:TA,tarih=t=>{const d=new Date(t);return `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}, ${p2(d.getHours())}:${p2(d.getMinutes())}`};
const grHep=async()=>(await impTx('readonly',o=>o.getAll(),'graf')).sort((a,b)=>b.at-a.at),grYaz=q=>impTx('readwrite',o=>o.put(kopya(q),q.id),'graf'),grSil=id=>impTx('readwrite',o=>o.delete(id),'graf');
let grT;function grKoy(q){clearTimeout(grT);grT=setTimeout(()=>grYaz(q).catch(()=>toast('Kayıt güncellenemedi.')),300)}
/* ekrandaki grafiğin tam hâli: varlık, zaman, görünüm, indikatörler, çizimler ve küçük resim */
function anlik(){if(!bars.length)return null;const s=sel;sel=-1;hideCross=true;paint();const k=document.createElement('canvas');k.width=360;k.height=200;const g=k.getContext('2d'),o=Math.max(k.width/cv.width,k.height/cv.height);g.drawImage(cv,k.width-cv.width*o,0,cv.width*o,cv.height*o);const img=k.toDataURL('image/jpeg',.72);sel=s;hideCross=false;draw();
  return{s:S,tf:TF[ti][1],log,bar:barT(),ho:HO,ind:kopya(I),draws:kopya(draws),v:{tr:i2t(V.r),bw:V.bw,w:W-AX,y:V.y&&[...V.y]},p:bars.at(-1).c,img}}
function uiYenile(){tfb();$('bLog').ariaPressed=String(log);barU();indUi();ratios();divs();list();$('kbar').hidden=!acik;if(acik){$('kbAd').textContent=acik.ad;$('kbNot').textContent=[tarih(acik.at),acik.not].filter(Boolean).join(' · ')}if(PANE)parent.TA?.sync(PANE)}
const indKoy=q=>{for(const k in DEF)I[k]={...D0()[k],...q[k]}};
/* kayıttan çık: önceki indikatör ve zaman ayarları geri gelir */
function birak(){if(!acik)return;acik=null;ti=geri.ti;log=geri.log;HO=geri.ho;indKoy(geri.ind);geri=null;uiYenile()}
async function ac(q){if(!geri)geri={S,ti,log,ho:HO,ind:kopya(I)};acik=kopya(q);S=acik.s;ti=Math.max(0,TF.findIndex(t=>t[1]===acik.tf));log=!!acik.log;HO=!!acik.ho;indKoy(acik.ind||{});tool='cur';hint();uiYenile();const me=acik;await load();if(acik!==me||!bars.length)return;
  const v=acik.v,bw=v.bw*(W-AX)/v.w,sol=Math.min(v.tr-(W-AX)/bw*TF[ti][3]*(TF[ti][3]<DAY?1:1.5),...(TF[ti][3]<DAY?[]:draws.flatMap(d=>d.pts.map(p=>p.t)))); /* eski çizimlerin başlangıç çubuğu da yüklensin ki eğim doğru çıksın */for(let i=0;i<200&&acik===me&&!noMore&&bars.length&&bars[0].t>sol;i++){if(!older)more();await new Promise(f=>setTimeout(f,60))}
  if(acik!==me)return;V.bw=Math.max(.6,Math.min(60,bw));V.r=t2i(v.tr);V.y=v.y?[...v.y]:null;clamp();bar();draw()}
$('kbKapat').onclick=()=>{const s=geri.S;birak();S=s;uiYenile();load()};
$('kbGun').onclick=async()=>{const a=TA.anlik();if(!a)return;const{id,ad,not,at}=acik;Object.assign(acik,a,{id,ad,not,at});try{await grYaz(acik);toast('Kayıt güncellendi.')}catch{toast('Kayıt güncellenemedi.')}};
/* kaydetme penceresi */
let grDuz=null;
$('bKay').onclick=()=>{const t=hedef();if(!t?.bars.length){toast('Önce grafiğin yüklenmesini bekle.');return}grDuz=null;$('kdB').textContent='Grafiği kaydet';$('kdAd').value=`${nice(t.sym)}, ${TF.find(q=>q[1]===t.anlik().tf)[0]}`;$('kdNot').value='';$('kdM').textContent='';$('kdlg').showModal();$('kdAd').select()};
$('kdF').onsubmit=async e=>{e.preventDefault();const ad=$('kdAd').value.trim()||'Adsız grafik',not=$('kdNot').value.trim();try{if(grDuz){await grYaz({...grDuz,ad,not});$('kdlg').close();grUi();return}const a=hedef()?.anlik();if(!a)throw 0;await grYaz({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),ad,not,at:Date.now(),...a});navigator.storage?.persist?.().catch(()=>{});$('kdlg').close();toast('Kaydedildi. “Grafiklerim” içinde bulabilirsin.');grSay()}catch{$('kdM').textContent='Kaydedilemedi. Tarayıcının depolama izni kapalı ya da dolu olabilir.'}};
$('kdVaz').onclick=()=>$('kdlg').close();
const grSay=async()=>{try{const n=(await impTx('readonly',o=>o.count(),'graf'));$('bGrf').textContent='Grafiklerim'+(n?` (${n})`:'')}catch{}};
/* liste */
/* arama: büyük/küçük harf, ı/i ve Türkçe harf farkı gözetmez */
const sade=t=>t.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
async function grUi(){let L=[];try{L=await grHep()}catch{$('gdM').textContent='Kayıtlar okunamadı.'}grSay();const f=sade($('gdAra').value).trim().split(/\s+/).filter(Boolean),G=L.filter(q=>{const t=sade([q.ad,q.not,nice(q.s),code(q.s)].join(' '));return f.every(k=>t.includes(k))});
  $('gdM').textContent=!L.length?'Henüz kayıtlı grafiğin yok. Bir grafik açıkken üstteki “Kaydet” düğmesine bas.':!G.length?'Aramana uyan kayıt yok.':'';$('gdYed').disabled=!L.length;$('gdAra').hidden=L.length<5&&!f.length;
  $('gdL').replaceChildren(...G.map(q=>{const li=document.createElement('li'),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},a=mk('button','kart'),im=mk('img');/^data:image\/jpeg;base64,/.test(q.img)?im.src=q.img:im.style.visibility='hidden';im.alt='';a.append(im,mk('b','',q.ad),mk('small','',`${nice(q.s)}, ${TF.find(t=>t[1]===q.tf)?.[0]||q.tf}${q.p>0?', '+fmt(q.p):''}`),mk('small','',tarih(q.at)));if(q.not)a.append(mk('span','not',q.not));a.onclick=()=>{$('gdlg').close();hedef()?.ac(q)};
    const d=mk('div','alt'),z=mk('button','','Düzenle'),s=mk('button','','Sil');z.onclick=()=>{grDuz=q;$('kdB').textContent='Kaydı düzenle';$('kdAd').value=q.ad;$('kdNot').value=q.not||'';$('kdM').textContent='';$('kdlg').showModal()};s.onclick=async()=>{if(!s.dataset.e){s.dataset.e=1;s.textContent='Silinsin mi?';s.className='down';setTimeout(()=>{delete s.dataset.e;s.textContent='Sil';s.className=''},3500);return}await grSil(q.id);grUi()};d.append(z,s);li.append(a,d);return li}))}
$('bGrf').onclick=()=>{$('gdAra').value='';$('gdlg').showModal();grUi()};$('gdAra').oninput=grUi;$('gdKap').onclick=$('gdX').onclick=()=>$('gdlg').close();
/* pencerenin dışına tıklamak ve Esc de kapatır */
$('gdlg').addEventListener('mousedown',e=>{if(e.target!==$('gdlg'))return;const q=$('gdlg').getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)$('gdlg').close()});$('gdAra').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('gdlg').close()}});
/* ---------- varsayılanlar: 10 yer, biri açılış grafiği ---------- */
const vac=async(v,tam)=>{if(tam&&v.kayit){const q=(await grHep()).find(q=>q.id===v.kayit);if(q){if(window.TAiz?.acik)TAiz.kapat();await ac(q);return}}if(acik){const s=geri.S;birak();S=s}ti=Math.max(0,TF.findIndex(t=>t[1]===v.tf));log=!!v.log;V.y=null;store.set('tf',ti);store.set('log',log);store.set('bar',v.bar||'cubuk');HO=!!v.ho;if(!PANE)store.set('hoca',HO);indKoy(v.ind||{});store.set('ind',I);if(tam)S=v.s;store.set('sym',S);uiYenile();if(window.TAiz?.acik)TAiz.kapat();await load()};
const vYaz=L=>store.set('vars',L),vTf=v=>TF.find(t=>t[1]===v.tf)?.[0]||'';
/* silen ve üstüne yazan düğmeler ikinci basışta çalışır */
const vEm=(b,t,f)=>b.onclick=()=>{vUi();const y=$('vL').querySelector(`[data-q="${b.dataset.q}"]`);y.textContent=t;y.classList.add('emin');y.onclick=f;y.focus()};
/* ilk iki sıra sabittir: silinmez, adı değişmez */
const sabitLi=(no,id,im,ad,alt,on)=>{const li=document.createElement('li'),b=document.createElement('b'),o=document.createElement('div'),t=document.createElement('strong'),k=document.createElement('small'),lb=document.createElement('label'),r=document.createElement('input'),d=document.createElement('div'),a=document.createElement('button');b.textContent=im;o.className='orta';t.textContent=ad;k.textContent=alt;o.append(t,k);lb.className='acl';r.type='radio';r.name='vno';r.checked=no===id;r.onchange=()=>{store.set('varsNo',id);vUi();$('vM').textContent=`Uygulama “${ad}” ile açılacak.`};lb.append(r,'Açılışta');d.className='dg';a.className='go';a.textContent='Aç';a.onclick=()=>{$('vdlg').close();if(window.TAiz?.acik)TAiz.kapat();hocaKoy(on)};d.append(a);li.append(b,o,lb,d);if(no===id)li.className='sec';return li},
  sabitler=no=>[sabitLi(no,'h','★','Oktay Hoca','MOST, Tillson, İchimoku. Sabit ayar, değiştirilemez',true),sabitLi(no,'c','✎','Çalışma sayfam','Orijinal rakamlarla gelir, istediğin gibi değiştirirsin',false)];
function vUi(){const L=varsOku(),no=vNo();$('vL').replaceChildren(...sabitler(no),...L.map((v,i)=>{const li=document.createElement('li'),mk=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},say=mk('b',i+1);li.append(say);
  const kaydet=()=>{const t=hedef(),a=t?.anlik();if(!a){$('vM').textContent='Önce grafiğin yüklenmesini bekle.';return}const N=varsOku(),k=t.acik;N[i]={ad:N[i]?.ad&&N[i].oz?N[i].ad:k?k.ad:`${nice(a.s)}, ${vTf(a)}`,oz:N[i]?.oz,s:a.s,tf:a.tf,log:a.log,bar:a.bar,ho:a.ho,ind:a.ind,tema:document.documentElement.dataset.theme,...(k?.id?{kayit:k.id}:{})};vYaz(N);if(!/^[hc]$/.test(vNo())&&!N.some((q,j)=>q&&j===vNo()))store.set('varsNo',i);vUi();$('vM').textContent=`${i+1}. yere kaydedildi.`+(vNo()===i?' Uygulama bununla açılacak.':'')};
  if(!v){const b=mk('button','Ekrandaki grafiği buraya kaydet','bos');b.onclick=kaydet;li.append(b);return li}
  const orta=mk('div','','orta'),ad=document.createElement('input');ad.type='text';ad.value=v.ad;ad.maxLength=60;ad.ariaLabel=`${i+1}. varsayılanın adı`;ad.onchange=()=>{const N=varsOku();N[i].ad=ad.value.trim()||`${nice(v.s)}, ${vTf(v)}`;N[i].oz=!!ad.value.trim();vYaz(N);ad.value=N[i].ad};
  orta.append(ad,mk('small',[nice(v.s),vTf(v),v.log?'log':'',v.kayit?'kayıtlı grafik':''].filter(Boolean).join(', ')));
  const dg=mk('div','','dg'),ac1=mk('button','Aç','go'),ay=mk('button','Ayarını uygula'),de=mk('button','Değiştir'),si=mk('button','Sil');ac1.onclick=()=>{$('vdlg').close();if(v.tema){document.documentElement.dataset.theme=v.tema;store.set('theme',v.tema)}hedef()?.vac(v,true)};ay.title='Ekrandaki varlık kalır; zaman dilimi, indikatör ve görünüm bundan alınır';ay.onclick=()=>{$('vdlg').close();if(v.tema){document.documentElement.dataset.theme=v.tema;store.set('theme',v.tema)}hedef()?.vac(v,false)};
  de.dataset.q='d'+i;si.dataset.q='s'+i;de.title='Yerine ekrandaki grafiği kaydeder';vEm(de,'Üstüne yaz?',kaydet);vEm(si,'Silinsin mi?',()=>{const N=varsOku();N[i]=null;vYaz(N);if(no===i)store.set('varsNo','h');vUi();$('vM').textContent=`${i+1}. yer boşaltıldı.`});dg.append(ac1,ay,de,si);
  const lb=mk('label','','acl'),r=document.createElement('input');r.type='radio';r.name='vno';r.checked=no===i;r.onchange=()=>{store.set('varsNo',i);vUi();$('vM').textContent=`Uygulama “${varsOku()[i].ad}” ile açılacak.`};lb.append(r,'Açılışta');li.append(orta,lb,dg);if(no===i)li.className='sec';return li}));$('vYok').hidden=no===-1}
$('bVar').onclick=()=>{$('vM').textContent='';vUi();$('vdlg').showModal()};$('vKap').onclick=()=>$('vdlg').close();$('vYok').onclick=()=>{store.set('varsNo',-1);vUi();$('vM').textContent='Uygulama en son baktığın grafikle açılacak.'};
/* yedek: grafiklerle birlikte listeler, çizimler ve ayarlar. Yüklerken cihazdaki çizimin üstüne yazılmaz; ayarlar yalnızca boş cihaza uygulanır. */
const AYR=/^(bol|vars|varsNo|sira|ind|mostv|barv|bar|col|theme|log|mag)$/,ayarAl=()=>{const A={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('ta.'))continue;const n=k.slice(3);if(/^d\./.test(n)||AYR.test(n)||n==='watch'||n==='izle')try{A[n]=JSON.parse(localStorage.getItem(k))}catch{}}return A};
const ayarKoy=(A,bos)=>{if(!A||typeof A!=='object')return false;const kod=x=>typeof x==='string'&&/^[A-Z0-9.\/-]{2,40}$/.test(x);let d=false;for(const[n,v]of Object.entries(A)){if(n==='watch'||n==='izle'){if(!Array.isArray(v))continue;const e=store.get(n,[]),y=v.filter(kod),B=bos?[...new Set([...y,...e])]:[...new Set([...e,...y])];if(B.join()===e.join())continue;store.set(n,B)}else if(/^d\./.test(n)){if(!kod(n.slice(2))||!Array.isArray(v)||!v.length||store.get(n,[]).length)continue;store.set(n,v)}else if(AYR.test(n)&&bos){if(JSON.stringify(store.get(n,null))===JSON.stringify(v))continue;store.set(n,v)}else continue;d=true}return d};
$('gdYed').onclick=async()=>{const L=await grHep(),a=document.createElement('a'),d=new Date;a.href=URL.createObjectURL(new Blob([JSON.stringify({tur:'teknik-analiz-grafikleri',v:1,grafikler:L,ayar:ayarAl()})],{type:'application/json'}));a.download=`grafiklerim-${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('gdYuk').onclick=()=>$('gdF').click();
const grOku=async f=>{try{const j=JSON.parse(await f.text());if(j.tur!=='teknik-analiz-grafikleri'||!Array.isArray(j.grafikler))throw 0;const bos=!(await grHep()).length;$('gdM').textContent='Yükleniyor…';let n=0;for(const q of j.grafikler)if(q&&typeof q.id==='string'&&/^[A-Z0-9.\/-]{2,40}$/.test(q.s)&&Array.isArray(q.draws)&&q.v?.bw>0&&q.v.w>0&&q.at>0){await grYaz({...q,ad:String(q.ad||'Adsız grafik'),not:String(q.not||'')});n++}await grUi();toast(`${n} grafik yüklendi.`);if(!acik&&ayarKoy(j.ayar,bos))setTimeout(()=>location.reload(),1500)}catch{toast('Bu dosya bir grafik yedeği değil.')}};
$('gdF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await grOku(f)};
/* yedek dosyasını pencereye sürükleyip bırakma (çoklu ekranda ana sayfaya iletilir) */
const dosyali=e=>[...e.dataTransfer?.types||[]].includes('Files');
addEventListener('dragover',e=>{if(dosyali(e)&&e.target.type!=='file'){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
const birakti=async f=>{if(!f)return;if(!$('gdlg').open)$('bGrf').click();await grOku(f)};
addEventListener('drop',e=>{if(!dosyali(e)||e.target.type==='file')return;e.preventDefault();const f=e.dataTransfer.files[0];PANE?parent.TA?.birakti(f):birakti(f)});
grSay();
telKur();$('lay').value=PANE?1:store.get('lay',1);layout(PANE?1:store.get('lay',1));tfb();divs();list();impLoad().then(load).then(async()=>{bar();setTimeout(poll,3000);if(vAcilis?.kayit&&!acik&&S===vAcilis.s){const q=(await grHep()).find(q=>q.id===vAcilis.kayit);if(q)ac(q)}});ticks();
}
