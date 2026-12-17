// Offline, pre-release design studies. All screens are from the v3 iOS preview.
const params = new URLSearchParams(location.search)
const v = ['1','2','3'].includes(params.get('b')) ? +params.get('b') : 1
const lang = params.get('lang') === 'en' ? 'en' : 'tr'
const tr = lang === 'tr'
const t = (a,b) => tr ? a : b
document.documentElement.lang = lang
document.body.className = 'b'+v
document.title += ' · B'+v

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
const language = code => '<a lang="'+code+'" href="?b='+v+'&lang='+code+'" '+(code===lang?'aria-current="true"':'')+'>'+code.toUpperCase()+'</a>'
const support = '<a href="#support">'+help+'</a>'
const brand = '<a class="brand" href="#top">'+(v===3?'<img src="assets/wordmark.png" alt="Solitaire Friends">':art('pair')+'Solitaire Friends')+'</a>'
const header = '<header class="wrap">'+brand+'<nav><a href="#modes">'+nav+'</a><a href="#friends">'+friends+'</a>'+support+'</nav><div class="lang">'+language('tr')+language('en')+'</div></header>'
const cta = '<a class="action" href="#modes">'+t('Modları keşfet','Explore the modes')+arrow+'</a>'
function card(suit,value,face=false) {
  const shape = suit==='heart' ? 'M50 92C39 81 4 57 4 32 4 6 34 -2 50 20 66 -2 96 6 96 32 96 57 61 81 50 92Z' :
  'M50 4C43 16 4 39 4 60 4 82 30 92 45 73 44 84 40 89 33 96H67C60 89 56 84 55 73 70 92 96 82 96 60 96 39 57 16 50 4Z'
  const pip = '<svg viewBox="0 0 100 100"><path d="'+shape+'" fill="currentColor"/></svg>'
  const corner = '<b>'+value+pip+'</b>'
  return '<div aria-hidden="true" class="card '+suit+' '+(face?'face':'')+'">'+corner+(face?art(suit,'portrait'):pip)+corner+'</div>'
}
const shine = '<span class="shine" aria-hidden="true">✦</span>'
const sparks = '<div class="sparks">'+shine.repeat(6)+'</div>'
let seed = 19
function rand(){seed = seed*16807%2147483647; return seed/2147483647}
function sky(){
  let dots=''
  for(let i=0;i<155;i++){
    const r = rand()**3*3+1
    dots+='<i style="left:'+rand()*100+'%;top:'+rand()*94+'%;width:'+r+'px;opacity:'+(rand()*.7+.22)+'"></i>'
  }
  return '<div aria-hidden="true" class="sky">'+dots+'<b></b><b></b><b></b></div>'
}
function hills(){
  // Layered mountain ridges with evergreen silhouettes along the lower edge.
  const tree = 'M-1 0V-8L-21 -6 -10 -19 -16 -17 -8 -30 -14 -27 -6 -42 -10 -40 0 -63 10 -40 6 -42 14 -27 8 -30 16 -17 10 -19 21 -6 1 -8 1 0Z'
  const layers = ['#776ed5','#4a47ad','#272978','#121752','#090e34']
  let svg='<svg class="hills" viewBox="0 0 1440 330" preserveAspectRatio="none" aria-hidden="true"><defs><path id="pine" d="'+tree+'"/></defs>'
  layers.forEach((fill,l)=>{
    let path='M-30 360',forest=''
    let height=x=> 210+30*l - (0.75+rand()*.38)*Math.pow(Math.abs(x-720)/720,2)*[138,144,134,124,102][l] + 22*Math.sin(x/114+l*4)+18*Math.sin(x/65+l*2)+rand()*9
    for(let x=-30;x<1490;x+=l<2?45:11) {
      const y=height(x)
      path+=' L'+x+' '+y
      if(l>=2) forest+='<use href="#pine" transform="translate('+x+' '+(y+12)+') scale('+((l-1)*(.2+rand()**3*.54)*(.4+Math.abs(x-720)/720))+')"/>'
    }
    svg+='<g fill="'+fill+'"><path d="'+path+' L1500 360Z"/>'+forest+'</g>'
  })
  return svg+'</svg>'
}
const night = sky()+hills()+header+`
  <div class="stage wrap">
    <div class="story">${logo}
      <h1>${t('Aynı deste. <em>İki arkadaş.</em>','One deck. <em>Two friends.</em>')}</h1>
      <p>${t('Klasik Solitaire’i kendi hızında oyna ya da bir arkadaşına üç dakikalık bir maçta meydan oku.','Play classic solitaire at your own pace or challenge a friend to a three-minute match.')}</p>
      ${cta}${storeLink}
    </div>
    <div class="scene">${sparks}${card('spade','A')}${phone('challenge')}${card('heart','A')}</div>
  </div>`
const loop = '<svg class="loop" viewBox="0 0 700 540" aria-hidden="true"><path d="M18 185C-49 301 89 421 161 379S117 253 80 347C35 467 245 566 425 482S734 211 651 125S497 154 562 182S715 108 634 25" stroke="currentColor" stroke-width="3" stroke-dasharray="9 13" stroke-linecap="round" fill="none"/></svg>'
const day = header+`
  <div class="stage wrap">
    <div class="story">
      ${storeLink}
      <h1>${t('Bir el de<br><em>beraber?</em>','Fancy<br><em>a game?</em>')}</h1>
      <p>${t('Arkadaşına meydan oku. Aynı desteyle başlayın. Üç dakikada kim daha çok puan toplayacak?','Invite a friend to a game of Klondike. Start with the same cards and see who can score more.')}</p>
      ${cta}
    </div>
    <div class="scene">${loop}${sparks}${card('heart','A',true)}${card('spade','A',true)}
    <svg class="rays" viewBox="0 0 100 100" aria-hidden="true"><path d="M15 54 8 10 M36 53 64 13 M50 75 94 62" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg></div>
  </div>
  <svg aria-hidden="true" class="wave" viewBox="0 0 1440 90" preserveAspectRatio="none"><path d="M0 32 Q160 74 364 33T737 38T1098 40T1440 29V90H0Z"/></svg>`
const tabs = '<div class="tabs" role="group" aria-label="'+nav+'">'+modes.map(([k,i,name],n)=>'<button data-mode="'+n+'">'+icon(i)+name+'</button>').join('')+'</div>'
const panel = `<section id="modes" class="wrap modes">
   <h2>${t('Üç farklı oyun modu','Three ways to play')}</h2>
   ${tabs}
   <div class="demo">
    ${phone('classic','active')}
    <div aria-live="polite"><h3></h3><p></p></div>
   </div>
  </section>`
const arena = sky()+header+`
  <div id="modes" class="stage wrap">
    ${storeLink}
    <h1>${t('Bugün <em>nasıl</em> oynayalım?', 'How shall we <em>play</em> today?')}</h1>
    ${tabs}
    <p aria-live="polite" class="mode-message"></p>
    <div class="scene">
      ${sparks}${phone('classic','left')}${phone('daily','right')}${phone('challenge','active')}
      ${art('heart')}${art('spade')}
      <button data-dir="-1" aria-label="${t('Önceki mod','Previous mode')}">${arrow}</button>
      <button data-dir="1" aria-label="${t('Sonraki mod','Next mode')}">${arrow}</button>
    </div>
  </div>`
const bottom = `<section id="friends" class="friends wrap">
    <div>${art('pair')}<h2>${t('Sıra sende!','Your turn!')}</h2>
    <p>${t('Bir arkadaşını kodla veya bağlantıyla ekle. İkiniz de buradaysanız hemen maça başlayın. Vakti yoksa desteyi gönder, daha sonra oynasın.','Add a friend by code or link. Play together when you’re both online, or send a deck for your friend to play later.')}</p>
    ${storeLink}</div>
    ${phone('friends')}
  </section>
  <footer class="wrap" id="support">${brand}<div>${help} · <a href="mailto:support@kadirkasim.com">support@kadirkasim.com</a></div>
    <a href="#top" aria-label="${t('Başa dön','Back to top')}">${arrow}</a>
  </footer>`
document.querySelector('#site').innerHTML = '<main><div class="hero" id="top">'+[night,day,arena][v-1]+'</div>'+(v===3?'':panel)+bottom+'</main>'
let current
function show(n) {
  current=(n+3)%3
  const [key,,name,heading,info]=modes[current]
  const image=(selector,index)=>{
    const img=document.querySelector(selector+' img')
    img.src=screen(modes[index][0])
    img.alt=modes[index][2]
  }
  image('.phone.active',current)
  if (v===3) {
    image('.phone.left',(current+2)%3)
    image('.phone.right',(current+1)%3)
    document.querySelector('.mode-message').textContent=[
      t('Süre sınırı yok. Bir ya da üç kart çek, kendi hızında oyna.','No time limit. Draw one or three cards and play at your pace.'),
      t('Aynı deste, üç dakika. Arkadaşınla en yüksek puan için yarış.','One deck, three minutes. Go head to head with a friend.'),
      t('Her gün herkes için aynı deste. Tek denemede kaçıncı olacaksın?','One deck for everyone, one try a day. Where will you rank?')][current]
  } else {
    document.querySelector('.demo h3').textContent=heading
    document.querySelector('.demo p').textContent=info
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===current))
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>show(+b.dataset.mode))
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>show(current+Number(b.dataset.dir)))
show(v===3?1:0)
