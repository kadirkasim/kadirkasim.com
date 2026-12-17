const params = new URLSearchParams(location.search)
const lang = params.get('lang') === 'en' ? 'en' : 'tr'
const tr = lang === 'tr'
const t = (a,b) => tr ? a : b
document.documentElement.lang = lang
const modes = [
  ['classic','cards',t('Klasik','Classic'),t('Kendi hızında oyna.','Play at your pace.'),
  t('Bir ya da üç kart çek. Süre sınırı olmadan, çevrimdışıyken bile kaldığın yerden devam et.','Draw one card or three. Take your time and pick up where you left off, even offline.')],
  ['challenge','bolt',t('Meydan oku','Challenge'),t('Aynı deste, üç dakika.','Same deck, three minutes.'),
  t('Bir arkadaşınla aynı kartlardan başla. Üç dakika içinde en yüksek puanı kim alacak?','Start with the very same cards as a friend. Who can score more in three minutes?')],
  ['daily','star',t('Günün destesi','Daily deck'),t('Her gün yeni bir el.','A fresh deal every day.'),
  t('Bugün herkes aynı desteyi oynuyor. Tek denemede en iyi puanını al ve sıralamada yerini gör.','One deck for everyone, one attempt each. Give it your best shot and see where you rank.')],
]
const nav = t('Oyun modları','Game modes')
const friends = t('Arkadaşlar','Friends')
const help = t('Destek','Support')
const storeLabel = t('App Store’dan indir','Download on the App Store')
const logo = '<img src="assets/logo.png" class="logo" alt="Solitaire Friends">'
const storeLink = '<a class="store-link" href="https://apps.apple.com/us/app/solitaire-friends-2026/id6754052336" rel="noreferrer">'+storeLabel+' ↗</a>'
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v17m-7-7 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const art = (name,cls=name) => '<img class="'+cls+'" src="assets/'+name+'.png" alt="" draggable="false">'
const icon = name => '<img src="assets/Ic_'+name+'.png" alt="">'
const screen = key => 'assets/'+lang+'-'+key+'.png'
const phone = (k,c='') => '<div class="phone '+c+'"><img src="'+screen(k)+'" alt="'+(modes.find(m=>m[0]===k)?.[2]||friends)+'"><i></i></div>'
const tabs = '<div class="tabs" role="group" aria-label="'+nav+'">'+modes.map(([k,i,name],n)=>'<button data-mode="'+n+'">'+icon(i)+name+'</button>').join('')+'</div>'
const moon = params.get('c') !== '2'
const id = moon ? 1 : 2
document.body.className = 'c'+id
document.title += ' · C'+id
let current=1
const labels = {...Object.fromEntries(modes.map(row=>[row[0],row[2]])),friends,result:t('Maç sonucu','Match result')}
const langLink = code=>'<a lang="'+code+'" href="?c='+id+'&lang='+code+'" '+(lang===code?'aria-current="true"':'')+'>'+code.toUpperCase()+'</a>'
const menu = t('Menü','Menu')
const view = t('Ekranı büyüt','Enlarge screenshot')
const cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round"/></svg>'
const zoom = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" stroke="currentColor" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const brand = '<a class="brand" href="#top">'+(moon?art('pair')+'Solitaire Friends':'<img src="assets/wordmark.png" alt="Solitaire Friends">')+'</a>'
const header = `<header class="wrap">${brand}
  <nav id="links"><a href="#modes">${nav}</a><a href="#friends">${friends}</a><a href="#support">${help}</a></nav>
  <div class="lang">${langLink('tr')+langLink('en')}</div>
  <button class="menu" aria-expanded="false" aria-label="${menu}" aria-controls="links"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>${cross}</button>
</header>`
function device(key,cls=''){
 return '<div class="device '+cls+'">'+phone(key)+'<button class="zoom" aria-label="'+view+'">'+zoom+'</button></div>'
}
const faces=card('heart','A',true)+card('spade','A',true)
const skyHero = `<section id="top" class="hero">
  ${sky()}${lake()}<div class="moon"></div>${header}
  <div class="stage wrap">
    <div class="story">
      ${logo}
      <h1>${t('Aynı deste. <em>İki arkadaş.</em>','One deck. <em>Two friends.</em>')}</h1>
      <p>${t('Tek başına Klondike oyna ya da aynı kartlarla bir arkadaşına meydan oku.','Unwind with a game of Klondike or challenge a friend to play the very same deck.')}</p>
      <a class="action" href="#modes">${t('Modları keşfet','Explore the modes')}${arrow}</a>${storeLink}
    </div>
    <div class="scene">${arc()}${sparks}${device('challenge','main-shot')}${faces}</div>
  </div>
</section>
<section id="modes" class="explore wrap">
 <div><div class="eyebrow">${nav}</div>
   <h2>${t('Bugün nasıl <em>oynayalım?</em>','How shall we <em>play today?</em>')}</h2>
   ${tabs}
   <div class="explain" aria-live="polite"><h3></h3><p></p></div>
 </div>
 <div class="slot">${device('classic','switch-shot')}</div>
</section>`
const tableHero = `<section class="hero" id="top">
 ${header}
 <div class="center wrap" id="modes">
   ${storeLink}
   <h1>${t('Bir el de <em>beraber?</em>','Up for <em>a game?</em>')}</h1>
   ${tabs}
   <div class="explain" aria-live="polite"><p></p></div>
   <div class="scene">
     ${sparks}<div class="back red"></div><div class="back blue"></div>${faces}
     ${device('challenge','switch-shot')}
     <button class="previous" aria-label="${t('Önceki mod','Previous mode')}">${arrow}</button>
     <button class="next" aria-label="${t('Sonraki mod','Next mode')}">${arrow}</button>
   </div>
 </div>
</section>`
const questions=[
 [t('İnternet olmadan oynayabilir miyim?','Can I play offline?'),t('Klasik modu çevrimdışı oynayabilirsin. Meydan oku ve arkadaş özellikleri için bağlantı gerekir. Günün destesine çevrimiçi başlarsan daha sonra çevrimdışı da tamamlayabilirsin.','You can play Classic offline. Challenge and friends need a connection. Once you start the daily deck online, you can finish it offline.')],
 [t('Arkadaşım çevrimdışıysa ne olur?','What if my friend is offline?'),t('Desteyi gönder. Arkadaşın daha sonra aynı kartlarla oynayabilir.','Send the deck. Your friend can play the same cards later.')],
 [t('Günün destesini tekrar oynayabilir miyim?','Can I replay the daily deck?'),t('Her gün tek deneme hakkın var. Ara verirsen aynı ele kaldığın yerden devam edebilirsin.','You get one attempt each day. If you take a break, you can resume the same game.')]
]
const storySteps=[
 ['friends',t('Bir arkadaşını ekle','Add a friend'),t('Kodunu paylaş ya da davet bağlantını gönder.','Share your code or send an invite link.')],
 ['challenge',t('Aynı kartlarla başla','Start with the same cards'),t('Hemen maça başlayın ya da desteyi gönder, arkadaşın daha sonra oynasın.','Play together now or send a deck for later.')],
 ['result',t('Puanları karşılaştır','Compare scores'),t('Sonuç ekranında ikinizin de puanını gör. Rövanş için yeni bir el başlat.','See both scores on the results screen. Deal again for a rematch.')]
]
const tail=`<section class="duo" id="friends"><div class="wrap">
 <div class="guide">
   ${art('pair')}
   <h2>${t('Bir arkadaşına<br><em>meydan oku.</em>','Challenge<br><em>a friend.</em>')}</h2>
   <div class="steps">${storySteps.map(([key,title,info],i)=>'<button data-step="'+i+'"><b>'+(i+1)+'</b><span>'+title+'<small>'+info+'</small></span></button>').join('')}</div>
 </div>
 <div class="slot">${device('friends','how-shot')}</div>
 </div></section>
 <section id="support" class="wrap support">
  <div><h2>${t('Aklına takılanlar','Questions?')}</h2>
  <p>${t('Başka bir sorun varsa bize yaz.','Need more help? Email us.')}</p>
  <a href="mailto:support@kadirkasim.com">support@kadirkasim.com ↗</a></div>
  <div>${questions.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}</div>
 </section>
 <footer class="wrap">${brand}
   <div><a href="https://solitaire.kadirkasim.com/privacy?lang=${lang}">${t('Gizlilik Politikası','Privacy Policy')}</a>
   <a href="https://solitaire.kadirkasim.com/terms?lang=${lang}">${t('Kullanım Koşulları','Terms of Use')}</a></div>
   <a href="#top" aria-label="${t('Başa dön','Back to top')}">${arrow}</a>
 </footer>
 <dialog aria-label="${view}"><button aria-label="${t('Kapat','Close')}">${cross}</button><img alt="" src="${screen('challenge')}"></dialog>`
document.querySelector('#site').innerHTML='<main>'+(moon?skyHero:tableHero)+tail+'</main>'
const $=s=>document.querySelector(s)
const many=s=>document.querySelectorAll(s)
const dialog=$('dialog')
const calm=matchMedia('(prefers-reduced-motion:reduce)')
function swap(el,key){
 const img=el.querySelector('img')
 img.alt=labels[key]
 if(img.getAttribute('src')!==screen(key)){
   img.src=screen(key)
   if(!calm.matches)img.animate([{opacity:.45,scale:'.975'},{opacity:1,scale:1}],{duration:240})
 }
}
function select(i){
 current=(i+3)%3
 const [key,,name,title,desc]=modes[current]
 swap($('.switch-shot'),key)
 if(moon) $('.explain h3').textContent=title
 $('.explain p').textContent=moon?desc:[
   t('Süre sınırı yok. Bir veya üç kart çek, kendi hızında oyna.','No time limit. Draw one or three cards and play at your pace.'),
   t('Aynı deste, üç dakika. Hanginiz daha çok puan toplayacak?','Same deck, three minutes. Who can score more?'),
   t('Herkese aynı deste, günde tek deneme. Bugün kaçıncı olacaksın?','One deck for everyone, one try a day. Where will you rank?')
 ][current]
 many('[data-mode]').forEach((b,n)=>b.setAttribute('aria-pressed',n===current))
 if(!moon&&!calm.matches) many('.face').forEach((el,n)=>el.animate([{translate:(n?'6%':'-6%')+' 7%'},{translate:'0 0'}],{duration:290,easing:'ease-out'}))
}
function step(i){
 many('[data-step]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 swap($('.how-shot'),storySteps[i][0])
}
many('[data-mode]').forEach((b,i)=>b.onclick=()=>select(i))
many('[data-step]').forEach((b,i)=>b.onclick=()=>step(i))
if(!moon){
 $('.previous').onclick=()=>select(current-1)
 $('.next').onclick=()=>select(current+1)
}
select(moon?0:1)
step(0)
many('.zoom').forEach(b=>b.onclick=()=>{
 const thumb=b.parentElement.querySelector('img')
 $('dialog img').src=thumb.src
 $('dialog img').alt=thumb.alt
 dialog.showModal()
})
dialog.onclick=e=>{if(e.target!==$('dialog img'))dialog.close()}
const toggle=open=>{
 $('.menu').setAttribute('aria-expanded',open)
 $('header').classList.toggle('open',open)
}
$('.menu').onclick=()=>toggle(!$('header').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
