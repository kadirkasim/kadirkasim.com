// Hand-drawn night landscape. Keep the horizon and the reflections aligned at every width.
function lake(){
  let state=9407
  const r=()=>(state=state*16807%2147483647)/2147483647
  let pines='',ripples='',dust=''
  for (let layer=0;layer<4;layer++){
    const far=layer<2
    const color=['#46408d','#29266c','#11134b','#080e33'][layer]
    let row='',trees=''
    for(let x=-5;x<=1610;x+=far?6:12){
      const edge=Math.abs(x-800)/800
      const y=[206,230,270,330][layer] - Math.pow(edge,2.8)*[110,116,135,204][layer] + Math.cos(x/89+layer*4)*13 + Math.sin(x/45+layer*3)*5
      const scale=(.09+r()**2*.30+layer*.14)*(.3+edge**2*1.34)
      if(far && (y>201 || edge<.46)) continue
      row+='L'+x+' '+y.toFixed(1)
      trees+='<use href="#fir" transform="translate('+x+' '+(y+(far?5:9))+') scale('+scale.toFixed(2)+')"/>'
    }
    const base=far?210:395
    if (far){
      // Two wooded headlands, with an open gap between them.
      const pts=row.split('L').slice(1)
      row=pts.filter(a=>parseFloat(a)<800).map(a=>'L'+a).join('')+' L441 '+base+' L1159 '+base+pts.filter(a=>parseFloat(a)>800).map(a=>'L'+a).join('')
    }
    pines+='<g fill="'+color+'"><path d="M-10 '+base+row+'L1610 '+base+'Z"/>'+trees+'</g>'
  }
  for(let i=0;i<135;i++) {
    const y=r()**2*115,x=(r()-.5)*1430
    ripples+='<rect x="'+(800+x)+'" y="'+(208+y)+'" width="'+(6+r()*55)+'" height="'+(1+y/62)+'" fill="'+(Math.abs(x)<130?'#ffe5c0':'#bd9ffc')+'" opacity="'+(.06+r()*.5)+'" rx="2"/>'
  }
  for(let i=0;i<60;i++){
    const x=r()*1600
    dust+='<circle cx="'+x+'" cy="'+(170+r()*150)+'" r="'+(.6+r()*1.75)+'" fill="#ffdc8a" opacity="'+(.22+.78*r())+'"/>'
  }
  return `<svg class="lake" aria-hidden="true" viewBox="0 0 1600 370" preserveAspectRatio="none">
  <defs>
    <linearGradient id="water" x2="0" y2="1">
      <stop stop-color="#ffbfad"/><stop offset=".17" stop-color="#ae85e6"/><stop offset=".6" stop-color="#4849bc"/><stop offset="1" stop-color="#20246c"/>
    </linearGradient>
    <linearGradient id="range" x2="0" y2="1"><stop stop-color="#645ace"/><stop offset="1" stop-color="#be8ddc"/></linearGradient>
    <radialGradient id="lamp"><stop stop-color="#ffbf5e" stop-opacity=".6"/><stop offset="1" stop-color="#ffb350" stop-opacity="0"/></radialGradient>
    <path id="fir" d="M-2 0V-9L-28 -4 -17 -14 -24 -13 -11 -29 -20 -25 -10 -38 -18 -36 -8 -48 -13 -45 -6 -61 -10 -59 -3 -74 -6 -71 0 -94 6 -71 3 -74 10 -59 6 -61 13 -45 8 -48 18 -36 10 -38 20 -25 11 -29 24 -13 17 -14 28 -4 2 -9 2 0Z"/>
  </defs>
  <path fill="url(#range)" d="M0 4 146 115 321 74 467 140 527 105 674 171 730 150 785 181 936 126 977 146 1090 81 1197 108 1382 47 1600 96V219H0Z"/>
  <path fill="#ffdbf7" opacity=".28" d="M316 75 467 140 343 100 359 114 313 89 262 103ZM527 105l147 66-101-31-27-18-4 13-23-17-42 21ZM1090 81l107 27-98-13-9 13-12-12-101 50Z"/>
  <path fill="#6555b7" d="M0 44 247 138 338 109 508 170 615 160 789 206 853 175 913 183 1011 130 1100 165 1230 95 1320 134 1600 15V211H0Z"/>
  <path fill="url(#water)" d="M0 207h1600v149H0z"/>${ripples}${pines}
  <g transform="translate(184 199)">
    <path d="M0 32V1l26-20h55l27 20v31Z" fill="#141442"/>
    <path d="M-7 2l33-28h59l30 28H49L24-16 1 4Z" fill="#343075"/>
    <path d="M-5 1l29-24 26 24M80-25v-11h8v14" stroke="#131340" stroke-width="5" fill="none"/>
    <circle cx="31" cy="12" r="60" fill="url(#lamp)"/>
    <path d="M15 5h7v7h-7zm10 0h7v7h-7zM15 14h7v7h-7zm10 0h7v7h-7zm33-7h6v12h-6zm9 0h6v12h-6zm18 0h9v12h-9z" fill="#ffd07e"/>
  </g>${dust}</svg>`
}
function arc(){
  return `<svg class="orbit" viewBox="0 0 700 640" fill="none" aria-hidden="true">
  <defs><linearGradient id="comet"><stop stop-color="#eff8ff" stop-opacity="0"/><stop offset=".6" stop-color="#ffe293"/><stop offset="1" stop-color="#ffe9da" stop-opacity=".3"/></linearGradient></defs>
  <g transform="rotate(-28 350 320)" stroke="url(#comet)">
  <ellipse cx="350" cy="320" rx="358" ry="150" stroke-width="2"/>
  <ellipse cx="350" cy="320" rx="374" ry="142" stroke-dasharray="3 9"/>
  <circle cx="669" cy="250" r="5" fill="#fff8ce"/><circle cx="166" cy="449" r="4" fill="#ffedbd"/>
  </g></svg>`
}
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
