/* Kullanım kodu: ilk girişte sorulur, süresi dolana kadar bir daha sorulmaz. */
(()=>{'use strict';
const ADRES='https://script.google.com/macros/s/AKfycbwi2cYm7c80Z1Ca6zMHw28RctUU8_zXqPREgj_QqrWdQbkETnjqc7cv2SZZ_u-Hbf_9/exec',A='ta.kod',oku=()=>{try{return JSON.parse(localStorage.getItem(A))||{}}catch{return{}}},yaz=v=>{try{localStorage.setItem(A,JSON.stringify(v))}catch{}};
const gecerli=k=>!!k.kod&&k.bitis>Date.now(),kok=document.documentElement;let k=oku();if(gecerli(k)){const g=(k.bitis-Date.now())/864e5;window.KOD_KALAN=Math.ceil(g);return}
kok.classList.add('kodlu');
if(/[?&]p=/.test(location.search))return;
const HATA={yok:'Bu kod bulunamadı. Harf ve rakamları kontrol et.',kapali:'Bu kod kapatılmış. Kodu aldığın kişiye yaz.',doldu:'Kodunun 1 yıllık süresi doldu. Devam etmek için kodu aldığın kişiye yaz.',cihaz:'Bu kod başka cihazlarda kullanılıyor, yeni cihaz eklenemez. Kodu aldığın kişiye yaz.',ag:'Kod şu an kontrol edilemedi. İnternetini kontrol edip tekrar dene.'};
const dene=async kod=>{const c=k.cihaz||(k.cihaz=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join(''));yaz(k);const a=new AbortController,t=setTimeout(()=>a.abort(),20000);try{const r=await fetch(ADRES+'?kod='+encodeURIComponent(kod)+'&cihaz='+c,{signal:a.signal});const j=await r.json();if(j.ok&&j.bitis>Date.now()){k={kod,bitis:j.bitis,cihaz:c};yaz(k);location.reload();return''}return HATA[j.neden]||HATA.ag}catch{return HATA.ag}finally{clearTimeout(t)}};
const kur=()=>{const d=document.getElementById('kodE'),f=document.getElementById('kodF'),i=document.getElementById('kodI'),m=document.getElementById('kodM'),b=f.querySelector('button');d.hidden=false;
i.oninput=()=>{const v=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);i.value=v.length>5?v.slice(0,5)+'-'+v.slice(5):v};
f.onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(v.length!==11){m.textContent='Kod 10 harf ve rakamdan oluşur, örnek: ABCDE-12345';return}b.disabled=true;m.textContent='Kontrol ediliyor…';m.textContent=await dene(v);b.disabled=false};
if(k.kod){i.value=k.kod;m.textContent='Kodunun süresi kontrol ediliyor…';dene(k.kod).then(t=>m.textContent=t)}else i.focus()};
document.readyState==='loading'?addEventListener('DOMContentLoaded',kur):kur()})();
