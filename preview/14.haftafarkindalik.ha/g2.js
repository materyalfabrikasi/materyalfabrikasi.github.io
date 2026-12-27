(()=>{
const P=n=>n*1280/2576,A={},st=$('st');
const ses=n=>A[n]||(A[n]=new Audio('g2/'+n+'.mp3'));
const bekle=t=>new Promise(r=>setTimeout(r,t));
let tur=0,soruldu=false;
const g=document.createElement('div');g.id='g2';g.innerHTML=['s0','s1','s2','s3','s4','s5'].map(n=>'<img class="gr" id="'+n+'" src="g2/'+n+'.jpg" alt="">').join('')+'<div id="gb"></div><div id="gs"></div><div id="go"></div>';
st.insertBefore(g,$('yil'));
const kare=n=>[...g.querySelectorAll('.gr')].forEach(e=>e.classList.toggle('gor',e.id===n));
const cal=(n,t)=>new Promise(r=>{const a=ses(n);let bitti=false;const son=()=>{if(!bitti&&t===tur){bitti=true;r()}};a.currentTime=0;a.onended=son;a.play().catch(()=>setTimeout(son,900));setTimeout(son,5000)});
const sus=()=>Object.values(A).forEach(a=>a.pause());
async function de(kim,n,yazi,t){const s=$('gs');s.innerHTML='<em>Dinle.</em>';s.className='on';const b=$('gb');b.textContent=yazi.replace(', lütfen',',\nlütfen');b.className='on '+kim;await cal(n,t);await bekle(500);b.className='';if(t===tur)s.className=''}
function soru(n,yazi,sessiz){const s=$('gs');s.innerHTML='<span></span><button aria-label="Tekrar dinle">🔊</button>';s.firstChild.textContent=yazi;s.className='on';s.lastChild.onclick=()=>{ses(n).currentTime=0;ses(n).play()};if(sessiz)return;ses(n).currentTime=0;ses(n).play().catch(()=>{})}
const YON={cocuk:'Doğru çocuğu seç.',kart:'Doğru resmi seç.',soz:'Doğru sözü seç.'};
function secim(sinif,liste,dogru){const e=document.createElement('em');e.textContent=YON[sinif];$('gs').prepend(e);return new Promise(r=>{const o=$('go');o.className=sinif;o.innerHTML='';let bitti=false;
  liste.forEach(x=>{const b=document.createElement('button');b.dataset.x=x.id;b.setAttribute('aria-label',x.ad);if(x.img)b.innerHTML='<img alt="" src="'+x.img+'">';if(x.yazi)b.textContent=x.yazi;
    b.onclick=async()=>{if(bitti)return;sus();if(x.ses){ses(x.ses).currentTime=0;ses(x.ses).play()}
      if(x.id===dogru){bitti=true;b.classList.add('ok');yildiz();await bekle(x.ses?1600:800);o.innerHTML='';$('gs').className='';r()}else{b.classList.remove('yok');void b.offsetWidth;b.classList.add('yok')}};
    o.appendChild(b)})})}
const yildiz=()=>{const y=[...$('yil').children].find(y=>!y.classList.contains('d'));y&&y.classList.add('d')};
const AD={'Tabi.':'tabi','Teşekkür ederim.':'tesekkur','Affedersin.':'affedersin','Önemli değil.':'onemli'};
// cevabı oyuncu seçer; doğru söz seçilince o çocuk söyler
async function cevap(kim,dogru,yanlis,t){const b=$('gb');b.textContent='?';b.className='on sira '+kim;soru('diyecek','Şimdi ne diyecek?',soruldu);soruldu=true;
  await secim('soz',[dogru,yanlis].map(y=>({id:AD[y],ad:y,yazi:y})).sort(()=>Math.random()-.5),AD[dogru]);if(t!==tur)return false;
  await de(kim,kim+'-'+AD[dogru],dogru,t);return t===tur}
window.oyun2=async()=>{const t=++tur,ok=()=>t===tur;soruldu=false;
  kare('s0');$('gb').className=$('gs').className='';$('go').innerHTML='';g.className='on';
  await bekle(900);
  await de('kiz','kiz-kalemi-ver','Kalemi verir misin, lütfen?',t);
  soru('kim','Kalemi kim istedi?');
  await secim('cocuk',[{id:'erkek',ad:'Erkek çocuk'},{id:'kiz',ad:'Kız çocuk'}],'kiz');if(!ok())return;
  kare('s1');await bekle(700);
  if(!await cevap('erkek','Tabi.','Teşekkür ederim.',t))return;
  if(!await cevap('kiz','Teşekkür ederim.','Affedersin.',t))return;
  kare('s2');await bekle(1200);
  await de('erkek','erkek-defteri-ver','Defteri verir misin, lütfen?',t);
  soru('ne','Ne istedi?');
  await secim('kart',[{id:'silgi',ad:'Silgi',img:'g2/k-silgi.jpg'},{id:'defter',ad:'Defter',img:'g2/k-defter.jpg'}],'defter');if(!ok())return;
  kare('s3');await bekle(700);
  if(!await cevap('kiz','Tabi.','Teşekkür ederim.',t))return;
  if(!await cevap('erkek','Teşekkür ederim.','Önemli değil.',t))return;
  kare('s4');await bekle(1800);if(!ok())return;
  kare('s5');g.classList.add('dustu');ses('pat').currentTime=0;ses('pat').play().catch(()=>{});await bekle(1500);if(!ok())return;
  if(!await cevap('kiz','Affedersin.','Teşekkür ederim.',t))return;
  if(!await cevap('erkek','Önemli değil.','Tabi.',t))return;
  await bekle(900);if(!ok())return;
  g.className='';g2bitti=true;adSor()};
window.oyun2dur=()=>{tur++;sus();g.className=''};
['s1','s3','s5'].forEach(n=>new Image().src='g2/'+n+'.jpg');
})();
