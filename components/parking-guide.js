// Local plan coordinates follow the supplied upper and lower views independently.
// Owner-provided unit assignments, in physical drawing order (independent of RTL).
// Horizontal bands run left to right. Side bands run from top to bottom.
// B12 is a separate reference point from the original lower-level screenshot.
const units = {
  A: {top:['A8','A9','A10','A11'], bottom:['A4','A3','A2','A1'], left:['A7','A6','A5']},
  B: {top:['B8','B9','B10','B11'], bottom:['B4','B3','B2','B1'], left:['B7','B6','B5'], right:['B13']}
}
const sides={top:'أعلى الرسم',bottom:'أسفل الرسم',left:'يسار الرسم',right:'يمين الرسم'}
const place=z=>z.side==='right'?'يمين الرسم، أسفل موقف ١٢ ب':sides[z.side]+'، '+(z.side==='left'?'من الأعلى':'من اليسار')+'، الصف '+arabic(z.index+1)
const plans = {
  A: {
    bounds: [0, 5, 594, 525],
    outer:'M15 22L579 24V291L508 315Q493 321 490 351V497H476V518H461V497L35 495V511H17Z',
    inner:'M107 116L480 118V307L455 349V406L106 405Z',
    bands:[ [82,35,84.4,18,71,5], [80,416,84.5,18,69,5] ],
    side:[27,123,85,69,19], elbow:[ [501,38,20,60],[542,38,20,60],[501,192,20,76],[542,192,20,76] ],
    turn:'M469 516V354Q469 317 505 301L573 278',
    pier:'M474 37H484V107H470V97H478V57H470V37Z',
    ramps:[[26,467,44],[470,468,49]], core:[286,262]
  },
  B: {
    bounds:[48,584,568,487],
    outer:'M57 613H76V607L589 609Q598 609 598 619V856L538 877Q516 884 515 916V1047L73 1045V1035H65V1020H76V627H57Z',
    inner:'M161 694L515 695V872L498 912H484V964L159 961Z',
    bands:[[138,620,78,16,64,5],[136,972,78,16,64,5]],
    side:[87,700,79,64,18], elbow:[[526,636,57,54],[525,764,58,74]],
    turn:'M501 1015V919Q502 878 534 865L596 843',
    pier:'M498 621H516V628H511V677H516V686H498V676H504V634H498Z',
    ramps:[[93,1001,40],[495,1000,38],[98,620,39]], core:[331,827],
    // IMG_0126 and IMG_0127 align by translating the pin tip (-16,+58).
    pin:[555,646]
  }
}
const arabic=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d])
const norm=s=>s.trim().replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\s/g,'').toUpperCase()
const codeText=c=>arabic(c.slice(1))+' '+(c[0]==='B'?'ب':'أ')
const glyphs={
  zoom:'M5 12h14M12 5v14',minus:'M5 12h14',
  fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z',
  max:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',
  close:'M6 6l12 12M6 18L18 6', search:'M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM17 17l5 5',
  layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  wc:'M6 4a1.3 1.3 0 1 1-2.6 0A1.3 1.3 0 1 1 6 4ZM2 14V9q2.7-3 5.4 0v5M4.7 10v11M12 3v18M20.6 4a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 1 1 2.6 0ZM19.3 21v-5h-3l2-8h2l2 8h-3',
  stair:'M2 17h5l10-10h5M2 21h7L19 11h3M8 11V7M9 3a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  car:'M4 10l2-6h12l2 6M3 17H2v-5l2-2h16l2 2v5H3ZM5 17v3M19 17v3M5 13h2M17 13h2',
  pin:'M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  check:'M4 12l5 5L20 6', info:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18ZM12 11v5M12 7v.4'
}
const icon=(key,n=19)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[key]}"/></svg>`
const path=(d,stroke,width,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`
const rect=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function landmark(cx,cy){
  // A decorative elevation marks the void. It does not describe a street-level route.
  const tower=x=>`<g transform="translate(${x} 0)" fill="#fdfbf3" stroke="#62877b" stroke-width="1"><path d="M-4 1L-3-35H-5V-38H-2V-53H-3V-56L0-69L3-56V-53H2V-38H5V-35H3L4 1Z"/><path d="M0-69V-74M-3-30H3M-2-43H2M-2-47H2M0-19V-5"/><circle cy="-74" r="1.4" fill="#bd945c" stroke="none"/></g>`
  return `<g transform="translate(${cx} ${cy})" pointer-events="none">
    <circle cy="-17" r="65" fill="#f4f1e6" stroke="#e8e1ca"/>
    <path d="M-82 1H82" stroke="#c5a46e" stroke-width="1.4"/>
    ${tower(-54)}${tower(54)}${tower(34)}
    <g stroke="#87a59b" fill="#fcfbf4" stroke-width="1">${repeat(7,i=>`<path transform="translate(${i*13-40} 0)" d="M-6-12Q-7-19 0-22Q7-19 6-12Z"/>`)}
    <path d="M-63 0V-13H63V0Z"/>${repeat(17,i=>`<path transform="translate(${i*7.2-58} 0)" d="M-2.4 0V-6Q0-13 2.4-6V0"/>`)}</g>
    <path d="M-32-11V-22Q-35-40-13-49Q9-40 6-22V-11Z" fill="#167565" stroke="#125648"/>
    <path d="M-13-49Q-26-36-25-22M-13-49Q0-36-1-22M-13-49V-22M-32-22H6" stroke="#72ac91" fill="none"/>
    <path d="M-13-49V-56M-33-21H7M-34-11H8" stroke="#b58a44" stroke-width="2"/>
    <circle cx="-13" cy="-56" r="1.8" fill="#b58a44"/>
    <text y="34" font-size="20" font-weight="bold" fill="#123f38" text-anchor="middle">المسجد النبوي</text>
  </g>`
}
function drawPlan(level){
  const p=plans[level], lower=level==='B', wall='#5c746f'
  const zones=[], services=[]
  let drawing=`<defs>
  <pattern id="paving" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M10.5 0L21 10.5 10.5 21 0 10.5Z M0 0H21V21H0Z" fill="none" stroke="#e6ece7" stroke-width=".65"/></pattern>
  <filter id="lift" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#123d34" flood-opacity=".13"/></filter>
  </defs>
  <g filter="url(#lift)">${path(p.outer,wall,3.5,'#fffefa')}</g>
  ${path(p.inner,wall,5,'#f8faf6')}${path(p.inner,'none',0,'url(#paving)')}
  ${landmark(...p.core)}${path(p.pier,wall,1,wall)}
  ${path(p.turn,'#98a8a2',1.6)}`
  const core=(x,y,w,h,kind='regular')=>{
    const wide=w>h
    const wc=kind!=='plain'
    services.push({x:x+w/2,y:y+h/2,w,h,wc})
    const u=wide?h:w,v=wide?w:h
    drawing+=`<g transform="translate(${x} ${y})${wide?' translate('+w+' 0) rotate(90)':''}">
    ${rect(0,0,u,v,'#99bdac',.7)}${rect(0,v*.275,u,v*.45,'#d8e0dd')}
    ${repeat(2,i=>repeat(2,j=>`<g transform="translate(${u*(j?.54:.12)} ${v*(i?.772:.048)})">${rect(0,0,u*.34,v*.18,'#f6f7f3',.35)}${path('M1 '+v*.14+'h1v-2h1v-2h1','#598373',.6)}</g>`))}</g>`
  }
  // The visible dividers and columns are plan details, not individual stall counts.
  const bay=(x,y,w,h,vertical,side,index,rows=3)=>{
    const code=units[level][side][index]
    zones.push({code,side,index,x:x+w/2,y:y+h/2,w,h})
    const u=vertical?h:w,v=vertical?w:h
    drawing+=`<g class="bay" data-code="${code}" aria-hidden="true" transform="translate(${x} ${y})${vertical?' translate('+w+' 0) rotate(90)':''}">
      <rect class="area" width="${u}" height="${v}" rx="1.4"/>
      ${repeat(rows,i=>{
        const a=u*.14,b=u*.86, yy=v*(i+1)/(rows+1)
        return path(`M${a} ${yy-3}v6m0-3H${b}m0-3v6`,wall,1.05)+rect(u/2-1.9,yy-1.45,3.8,2.9,wall)
      })}
      ${path(`M0 1H${u}M0 ${v-1}H${u}`,wall,1.6)}
    </g>`
  }
  p.bands.forEach(([x,y,step,w,h,count],j)=>{
    for(let i=0;i<count;i++){
      const a=x+step*i
      core(a,y,w,h)
      if(i+1<count)bay(a+w,y,step-w,h,false,j?'bottom':'top',i)
    }
  })
  const [x,y,step,w,h]=p.side
  for(let i=0;i<4;i++){
    core(x,y+step*i,w,h)
    if(i!==3)bay(x,y+step*i+h,w,step-h,true,'left',i)
  }
  if(lower){
    drawing+=path('M526 622H584V838H526V622M545 622V636M565 622V636',wall,2)
    bay(526,692,57,71,true,'right',0)
    drawing+=rect(87,619,27,64,'#a2beaf')+rect(95,643,7,29,'#fafbf6')
  }else{
    drawing+=rect(27,35,30,71,'#a2beaf')+rect(34,59,5,32,'#f4fcf5')+rect(45,42,5,49,'#f4fcf5')
      +rect(502,24,19,244,'#a2beaf')+rect(543,24,19,244,'#a2beaf')+rect(502,282,20,10,'#a2beaf')
      +path('M568 26V264M577 53V98M577 160V240','#b2bfb9',1.5)
  }
  p.elbow.forEach(args=>core(...args))
  drawing+=lower?path('M81 965h19v49H85M112 975v35h9v-35M470 978v55h8v-55M503 914v60h-13',wall,2.4):
    path('M26 409h13v58H26M57 419v48h7v-48M442 421h7v55h-7M486 352h-32M470 352v69M460 418v60h-6',wall,2.5)
  for(const [rx,ry,len] of p.ramps){
    const horizontal=lower&&ry===620
    drawing+=`<g transform="translate(${rx} ${ry}) rotate(${horizontal?90:0})">
      ${path(`M0 ${-len/2}v${len}`,wall,1.3)}
      ${repeat(2,i=>`<path d="M-5 7v-10h-2l2.8-5 2.8 5h-2V7Z" fill="#c66845" transform="rotate(${i*180})"/>`)}
    </g>`
  }
  return {drawing,zones,services}
}
const css=`
#copyLinks{color:#fff;background:#105e50;font-size:.9rem;min-height:42px;padding:7px 14px}
#copyResult{padding:12px 3vw;background:#e2f2eb;border-bottom:1px solid #b7d5c7}
#copyResult .line{justify-content:space-between;max-width:1580px;margin:auto}
#linkText{width:100%;margin-top:10px;padding:10px;direction:rtl;font:inherit;border-radius:10px;border:1px solid #9bbeb3}
@media(max-width:600px){.head{flex-wrap:wrap}.head .badge{order:3}#copyLinks{font-size:.86rem;padding:6px 9px}}

:host{display:block;direction:rtl;color:#153d37;font:inherit;--green:#105e50;--ink:#123b34;--line:#dce6e2;--muted:#536e67;--gold:#cfa568}
*{box-sizing:border-box}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer}button{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:white;border:1px solid var(--line);border-radius:10px;font-weight:600;padding:10px 13px;font-size:.9rem;transition:background .15s}
button:hover,.row:hover{background:#ecf5f0}button:disabled{opacity:.45;cursor:default}button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,.stage:focus-visible{outline:3px solid #c59347;outline-offset:2px}
a{color:var(--green);font-weight:600}h1,h2,h3,p{margin:0}svg{display:block;flex:none}
.page{font-size:1rem;line-height:1.6;min-height:100dvh;background:#f3f6f5;padding-bottom:22px}
.page.app{padding-bottom:90px}
.top{background:white;border-bottom:1px solid var(--line)}
.head,.workspace{max-width:1670px;margin:auto;display:flex;align-items:center;gap:15px;padding:16px 3vw}
.head{justify-content:space-between}.brand,.actions,.line,.key,.switch,.tools,.modes,.legend,.listhead{display:flex;align-items:center;gap:10px}
.brand{gap:14px}.brand h1{font-size:1.25rem;line-height:1.4}.city,small,.sub,.hint{color:var(--muted);font-size:.85rem}.city{margin-top:2px}
.badge{background:#f8f1df;color:#75561f;padding:6px 10px;font-size:.82rem;border-radius:8px}.brandmark{width:47px;height:50px}
.workspace{display:grid;grid-template-columns:minmax(285px,335px) minmax(0,1fr);gap:19px;align-items:stretch;padding-top:22px}
.board,.side{background:white;border-radius:20px;border:1px solid var(--line);box-shadow:0 5px 21px #1a473707;min-width:0;overflow:hidden}
.board,.side{display:flex;flex-direction:column}.board{height:clamp(655px,calc(100dvh - 131px),990px)}
.app .board{height:clamp(640px,calc(100dvh - 195px),960px)}
.side{max-height:clamp(655px,calc(100dvh - 131px),990px)}.app .side{max-height:clamp(640px,calc(100dvh - 195px),960px)}
.tools{padding:15px 18px;justify-content:space-between;border-bottom:1px solid var(--line);flex-wrap:wrap}
.switch{background:#edf2f0;border-radius:13px;padding:4px;gap:2px}
.switch button{background:transparent;border:0;min-height:42px;padding:8px 16px;color:#4a675e}
.switch button[aria-pressed=true],.primary{background:var(--green);color:#fff;box-shadow:0 2px 5px #16372d16}.primary:hover{background:#0a4f42}
.actions{gap:7px}.actions button{min-height:42px}.actions button[aria-pressed=true]{color:#12604e;background:#e9f4ef;border-color:#b9d8cb}
.stage{position:relative;isolation:isolate;flex:1;min-height:0;background-color:#eaf0ed;background-image:radial-gradient(#c7d6d0 .75px,transparent .9px);background-size:16px 16px;overflow:hidden;touch-action:none;cursor:grab;user-select:none;direction:ltr}
.stage:active{cursor:grabbing}.plan{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.plan text{font-family:Tahoma,Arial,sans-serif}.bay{cursor:pointer;outline:none}.bay path,.bay>rect:not(.area){pointer-events:none}
.area{fill:#d5eae4;stroke:#b7d2cb;stroke-width:.8}.bay:hover .area,.bay:focus-visible .area,.bay.active .area{fill:#ffe6ae;stroke:#a87324;stroke-width:2}
.floaters{pointer-events:none;position:absolute;inset:0;overflow:hidden}.floaters button{pointer-events:auto;position:absolute;white-space:nowrap;direction:rtl;transform:translate(-50%,-50%);padding:0}
.floaters .facility{color:#185549;background:white;border:1px solid #a0c6b8;width:25px;height:25px;border-radius:7px;box-shadow:0 2px 4px #20352a14}
.floaters .facility[aria-pressed=true]{background:#144e43;color:#fff}
.floaters .pin{border:2px solid white;background:#104e43;color:white;border-radius:10px;padding:4px 10px;box-shadow:0 3px 9px #1a433c46;z-index:2;font-size:1rem;gap:5px;transform:translate(-50%,calc(-100% - 9px))}
.pin:after{content:"";position:absolute;left:calc(50% - 4px);bottom:-6px;width:9px;height:9px;background:inherit;transform:rotate(45deg);border-right:2px solid white;border-bottom:2px solid white}
.pin:before{content:"";position:absolute;left:calc(50% - 4px);bottom:-15px;width:6px;height:6px;background:#124e43;box-shadow:0 0 0 3px #fff;border:1px solid #fff;border-radius:50%}
.floaters .unit{direction:ltr;z-index:1;min-width:var(--label-w);height:var(--label-h);font:bold var(--label-text)/1 Arial,sans-serif;letter-spacing:.01em;background:#124e43;color:white;border:1.5px solid white;border-radius:8px;box-shadow:0 2px 5px #153c322e}
.floaters .unit:hover,.floaters .unit:focus-visible{background:#247664}
.floaters .unit[aria-pressed=true]{background:#ffe0a1;color:#403010;border-color:#a87523}
.floaters .facility{width:var(--service);height:var(--service)}.floaters .facility svg{width:73%;height:73%}
.floaters .pin[aria-pressed=true]{outline:3px solid #d2ad69}
.zoom{position:absolute;bottom:17px;left:15px;display:grid;gap:5px;box-shadow:0 3px 10px #19372c10}.zoom button{width:42px;height:42px;padding:0}
.legend{border-top:1px solid var(--line);padding:13px 18px;gap:18px;flex-wrap:wrap;font-size:.85rem;color:#425f57}
.key{gap:6px}.swatch{height:13px;width:18px;border-radius:3px;border:1px solid #86b0a1;background:#d5eae4}.service{background:#a1bfae;border-color:#8aaf9c}
.legend .note{margin-inline-start:auto;font-size:.78rem}
.details{background:#103f37;color:#fff;padding:20px 21px;position:relative;overflow:auto;flex-shrink:0;max-height:53%}
.details .eyebrow{color:#eed39e;font-size:.87rem;display:flex;gap:7px;align-items:center}.details h2{font-size:1.5rem;margin:6px 0}.details p{font-size:.92rem;line-height:1.75;color:#dfede8}.details .line{justify-content:space-between}.details .dismiss{padding:5px;background:#ffffff16;border:0;color:white}.details a{color:#fff;font-size:.9rem}
.details .measure{display:flex;align-items:baseline;gap:7px;color:#d5e9e3;font-size:.9rem}.measure strong{font-size:1.55rem;color:white}
.panel{padding:18px 17px 12px}.panel h3{font-size:1.07rem}.listhead{justify-content:space-between}
.search{display:flex;gap:8px;align-items:center;padding:9px 12px;border:1px solid #d4e0db;border-radius:11px;margin:12px 0;color:#58736a}
.search input{width:100%;min-width:0;background:none;border:0;outline:none;font-size:.94rem}.search:focus-within{border-color:#125e50}
.modes{gap:5px;flex-wrap:wrap}.modes button{border-radius:20px;padding:6px 11px;font-size:.83rem;font-weight:500}.modes button[aria-pressed=true]{background:#e7f4ef;color:#105e50;border-color:#93bdae;font-weight:700}
.list{overflow:auto;padding:0 12px 10px;scrollbar-width:thin;min-height:90px}
.row{display:flex;justify-content:space-between;text-align:right;width:100%;padding:12px 9px;border:0;border-bottom:1px solid #eaf0ed;border-radius:7px;font-weight:normal;gap:6px;min-height:69px}
.row[aria-pressed=true]{background:#eef7f4;box-shadow:inset -3px 0 #1c7965}
.row b{font-size:1rem;display:block}.row small{display:block;font-size:.78rem}
.row .tag{padding:4px 7px;border-radius:6px;font-size:.8rem;white-space:nowrap}
.tag.good{background:#e3f4ea;color:#0c694b}.tag.mid{background:#fcf0d3;color:#80550e}.tag.busy{background:#fce7e7;color:#a03739}
.hint{border-top:1px solid var(--line);padding:11px 18px;font-size:.79rem}
.empty{padding:18px;color:var(--muted);font-size:.93rem}
.wide{position:fixed;inset:0;z-index:1000;background:#f3f6f5;grid-template-columns:1fr;max-width:none;padding:6px}.wide .board{height:calc(100dvh - 12px)!important}.wide .side{display:none}
.mini{display:none}.wide .mini{display:block;direction:rtl;position:absolute;bottom:12px;right:12px;background:white;border-radius:10px;padding:10px 14px;font-size:.9rem;max-width:72%;pointer-events:none}
@media(max-width:1120px){.workspace{padding:13px;gap:12px;grid-template-columns:290px minmax(0,1fr)}.wide{grid-template-columns:1fr;padding:6px}.tools{padding:11px 12px;gap:7px}.switch button{padding:7px 11px}.actions button{padding:8px}.legend{gap:10px;padding:10px}.legend .note{margin:0}}
@media(max-width:850px){.head{padding:12px 14px;gap:8px}.brand h1{font-size:1.04rem}.brandmark{width:37px;height:41px}.brand{gap:9px}.city{font-size:.75rem}.badge{font-size:.75rem;padding:5px 8px}.workspace{grid-template-columns:1fr;padding:10px;gap:10px}.board{grid-row:1}.board,.side{border-radius:16px}.board,.app .board{height:auto}.stage{flex:none;height:clamp(328px,87vw,68dvh)}.side,.app .side{max-height:none}.details{max-height:none;padding:16px 18px}.details h2{font-size:1.24rem;margin:4px 0}.details p{font-size:.86rem}.list{max-height:370px}.legend{font-size:.77rem;gap:8px 12px}.legend .note{font-size:.74rem}.zoom{bottom:8px;left:8px;display:flex;gap:3px}.zoom button{width:35px;height:35px;border-radius:8px}.wide{padding:6px}.wide .stage{flex:1;height:auto}.wide .mini{bottom:52px}.floaters .facility{border-radius:5px}.floaters .pin{font-size:.83rem;padding:3px 7px}}
@media(max-width:550px){.switch{width:100%}.switch button{flex:1;min-height:37px;font-size:.87rem}.actions{width:100%;justify-content:space-between}.actions button{font-size:.81rem;min-height:36px;padding:6px 9px}.actions button:first-child,.actions button:nth-child(2){flex:1}.tools{padding:9px}.stage{height:calc(86vw + 29px)}.head .badge{max-width:104px;text-align:center}.head a{font-size:.8rem}.brand h1{font-size:.98rem}.legend .note{width:100%}}
`
const brand=`<svg class="brandmark" viewBox="0 0 46 52" aria-hidden="true">
<path d="M2 47V19Q3 8 23 2Q43 8 44 19V47Z" fill="#114c42"/>
<path d="M8 42h30M11 38V20m-2 0h4l-2-7zm22 18V20m-2 0h4l-2-7z" stroke="#e5c58c" fill="none" stroke-width="1.5"/>
<path d="M15 35V28Q14 23 23 18Q32 23 31 28V35M23 18v-4M15 30H31" fill="none" stroke="white" stroke-width="1.65"/></svg>`


function fixedPlan(models){
  return ['A','B'].map(floor=>{
    const lines=models[floor].zones.map(z=>place(z)+' ← '+z.code)
    if(floor==='B')lines.push('أعلى الجناح الأيمن عند الخدمات ← B12')
    return (floor==='A'?'المواقف العلوية':'المواقف السفلية')+'\n'+lines.join('\n')
  }).join('\n\n')
}

/** Mount the same renderer on the preview and inside the Next.js client. */
export function createGuide(host,demo=false){
  const root=host.shadowRoot||host.attachShadow({mode:'open'})
  root.innerHTML=`<style>${css}</style><div class="page ${demo?'':'app'}" dir="rtl" lang="ar">
    <header class="top"><div class="head">
      <div class="brand">${brand}<div><h1>مواقف المسجد النبوي</h1><div class="city">المدينة المنورة</div></div></div>
      ${demo?'<span class="badge">إشغال تجريبي</span><button id="copyLinks">نسخ التحديدات</button>':'<a href="/recommendations">التوصيات</a>'}
    </div></header>
    <section hidden id="copyResult"><div class="line"><span id="linkStatus" role="status"></span><button id="closeCopy" aria-label="إغلاق الرسالة">×</button></div>
      <textarea hidden readonly id="linkText" rows="7" aria-label="نص التحديدات"></textarea>
    </section>
    <section class="workspace">
      <div class="side">
        <section class="details" aria-label="تفاصيل الاختيار" aria-live="polite"></section>
        <div class="panel">
          <div class="listhead"><h3>سجل المواقف</h3><span class="sub" id="count"></span></div>
          <label class="search">${icon('search',18)}<input type="search" placeholder="ابحث برقم الموقف" aria-label="ابحث برقم الموقف"/></label>
          <div class="modes">${['الكل','متاح بكثرة','متوسط','مرتفع'].map((v,i)=>`<button data-mode="${i}" aria-pressed="${!i}">${v}</button>`).join('')}</div>
        </div>
        <div class="list"></div>
        <div class="hint">اختر رقم الموقف من السجل لتكبير موقعه على المخطط.</div>
      </div>
      <div class="board">
        <div class="tools">
          <div class="switch" aria-label="اختيار الطابق">
            <button data-level="A">${icon('layers',17)} المواقف العلوية</button>
            <button data-level="B">${icon('layers',17)} المواقف السفلية</button>
          </div>
          <div class="actions">
            <button data-service="wc" aria-pressed="true">${icon('wc',17)} دورات المياه</button>
            <button data-service="stair" aria-pressed="false">${icon('stair',17)} السلالم</button>
            <button id="expand" aria-label="توسيع المخطط" title="توسيع المخطط">${icon('max')}</button>
          </div>
        </div>
        <div class="stage" tabindex="0" aria-label="مخطط المواقف، اسحب للتحريك أو استخدم الأسهم وعلامتي الجمع والطرح">
          <svg class="plan" role="group" aria-label="توزيع صفوف الوقوف والخدمات"></svg>
          <div class="floaters"></div>
          <div class="zoom">
            <button id="plus" aria-label="تكبير">${icon('zoom')}</button>
            <button id="minus" aria-label="تصغير">${icon('minus')}</button>
            <button id="fit" aria-label="إظهار كامل المخطط" title="إظهار كامل المخطط">${icon('fit')}</button>
          </div><div class="mini"></div>
        </div>
        <div class="legend">
          <span class="key"><i class="swatch"></i>صفوف الوقوف</span><span class="key"><i class="swatch service"></i>مرافق الخدمات</span>
          <span class="key">${icon('pin',16)} موقع من لقطة الهيئة</span>
          <span class="note">رسم إرشادي من لقطات الهيئة · مواقع الخدمات تقريبية</span>
        </div>
      </div>
    </section></div>`
  const $=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
  const stage=$('.stage'),svg=$('.plan'),overlay=$('.floaters'),workspace=$('.workspace')
  const models={A:drawPlan('A'),B:drawPlan('B')}
  let level='A',rows=[],mode=0,layer='wc',selection={}
  const copyButton=$('#copyLinks')
  if(copyButton)copyButton.onclick=async()=>{
    const message=fixedPlan(models)
    const result=$('#copyResult'), field=$('#linkText'), status=$('#linkStatus')
    result.hidden=false
    field.hidden=true
    try{
      await navigator.clipboard.writeText(message)
      status.textContent='تم نسخ مواقع المواقف في الطابقين.'
    }catch{
      status.textContent='يمكنك نسخ المواقع من النص المحدد.'
      field.value=message;field.hidden=false;field.focus();field.select()
    }
  }
  $('#closeCopy').onclick=()=>{$('#copyResult').hidden=true;copyButton.focus()}
  const zoneFor=c=>models[level].zones.find(z=>z.code===c)
  const known=c=>Boolean(coord(c))
  const rowFor=c=>rows.find(a=>a.unit_code===c)
  const coord=c=>c==='B12'&&level==='B'?{x:plans.B.pin[0],y:plans.B.pin[1]}:zoneFor(c)
  const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on))
  const floorRows=()=>rows.filter(a=>a.level===level)
  function counts(a){
    const free=Math.max(0,a.total_spaces-a.occupied_spaces-a.reserved_spaces)
    const ratio=a.total_spaces?1-free/a.total_spaces:1
    return {free,mode:ratio<.70?1:ratio<.90?2:3}
  }
  let zoom=1,dx=0,dy=0,base=1,centerX=0,centerY=0
  function position(){
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    const [x,y,bw,bh]=plans[level].bounds
    const small=w<600, bottom=small?43:10, top=level==='B'?Math.max(10,48-60*w/bw):10
    base=Math.min((w-(small?32:65))/bw,(h-top-bottom)/bh)
    const scale=base*zoom
    const size=(name,n)=>overlay.style.setProperty(name,n+'px')
    size('--label-w',Math.min(48,Math.max(26,scale*51)))
    size('--label-h',Math.min(32,Math.max(19,scale*41)))
    size('--label-text',Math.min(16,Math.max(11,scale*22)))
    size('--service',Math.min(25,Math.max(12,scale*30)))
    const limitX=Math.max(0,(bw*scale-w)/2)+w*.24,limitY=Math.max(0,(bh*scale-h)/2)+h*.24
    dx=Math.max(-limitX,Math.min(limitX,dx));dy=Math.max(-limitY,Math.min(limitY,dy))
    centerX=w/2+dx;centerY=(h+top-bottom)/2+dy
    const left=x+bw/2-centerX/scale,up=y+bh/2-centerY/scale
    svg.setAttribute('viewBox',[left,up,w/scale,h/scale].join(' '))
    for(const el of overlay.children){
      el.style.left=((+el.dataset.x-left)*scale)+'px'
      el.style.top=((+el.dataset.y-up)*scale)+'px'
    }
    $('#minus').disabled=zoom<=1;$('#plus').disabled=zoom>=6
  }
  function fit(){zoom=1;dx=dy=0;position()}
  function focusPoint(point){
    if(!point)return
    const [x,y,w,h]=plans[level].bounds
    zoom=Math.min(4,Math.max(2,zoom))
    dx=(x+w/2-point.x)*base*zoom;dy=(y+h/2-point.y)*base*zoom
    position()
  }
  function scaleAt(next,px=stage.clientWidth/2,py=stage.clientHeight/2){
    const z=Math.max(1,Math.min(6,next))
    dx+=(px-centerX)*(1-z/zoom);dy+=(py-centerY)*(1-z/zoom);zoom=z
    if(z===1){dx=0;dy=0} position()
  }
  function renderMarkers(){
    const model=models[level]
    overlay.replaceChildren()
    const add=(x,y,cls,html,title,on,fn)=>{
      const b=document.createElement('button')
      b.className=cls;b.dataset.x=x;b.dataset.y=y;b.title=title;b.setAttribute('aria-label',title)
      pressed(b,on);b.innerHTML=html;b.onclick=fn;overlay.append(b)
    }
    if(layer)model.services.forEach((s,i)=>{
      if(layer==='wc'&&!s.wc)return
      const shift=layer==='stair'?0.34:0
      const name=layer==='wc'?'دورات المياه':'السلالم'
      add(s.x+(s.w>s.h?s.w*shift:0),s.y+(s.h>=s.w?s.h*shift:0)+(level==='B'&&i===14?10:0),'facility',icon(layer,16),name,selection.service===i,()=>choose({service:i}))
    })
    for(const {x,y,code} of model.zones){
      add(x,y,'unit',code,'موقف '+codeText(code),selection.code===code,()=>choose({code}))
    }
    if(level==='B')add(...plans.B.pin,'pin','<bdi dir="ltr">B12</bdi>','موقف ١٢ ب',selection.code==='B12',()=>choose({code:'B12'}))
    for(const g of all('.bay')){
      const active=g.dataset.code===selection.code
      g.classList.toggle('active',!!active)
      pressed(g,!!active)
    }
    position()
  }
  function renderList(){
    const q=norm($('input').value), list=$('.list')
    const items=floorRows().filter(a=>(!mode||counts(a).mode===mode)&&[a.unit_code,norm(codeText(a.unit_code)),norm(codeText(a.unit_code)).slice(-1)+a.unit_code.slice(1),a.unit_code.slice(1)].some(x=>x.includes(q)))
    items.sort((a,b)=>Number(known(b.unit_code))-Number(known(a.unit_code))||counts(b).free-counts(a).free)
    $('#count').textContent=arabic(items.length)+' '+(items.length===1?'سجل':items.length>=3&&items.length<=10?'سجلات':'سجلًا')
    list.replaceChildren()
    for(const a of items){
      const code=a.unit_code,b=document.createElement('button'),n=counts(a)
      b.className='row';pressed(b,selection.code===code)
      b.innerHTML=`<span><b>موقف ${codeText(code)}</b><small>${known(code)?'<bdi dir="ltr">'+code+'</bdi> · '+(code==='B12'?'أعلى الجناح الأيمن':sides[zoneFor(code).side]):'الموقع غير محدد'}</small></span><span class="tag ${['','good','mid','busy'][n.mode]}">${arabic(n.free)} متاح</span>`
      b.onclick=()=>{choose({code});if(coord(code))focusPoint(coord(code));else fit();if(window.innerWidth<=850) $('.details').scrollIntoView({block:'nearest'})}
      list.append(b)
    }
    if(!items.length)list.innerHTML='<p class="empty">'+(floorRows().length?'لا توجد نتائج مطابقة.':'لا تتوفر سجلات إشغال لهذا الطابق.')+'</p>'
  }
  function renderDetails(){
    const {code,service}=selection
    let headline='',title='',copy='',extra=''
    if(code){
      const a=rowFor(code), zone=zoneFor(code)
      title='موقف '+codeText(code)+' · <bdi dir="ltr">'+code+'</bdi>'
      headline=level==='A'?'المواقف العلوية':'المواقف السفلية'
      copy=code==='B12'?'أعلى الجناح الأيمن عند كتلة الخدمات، فوق موقف ١٣ ب.':zone?place(zone):'لم يُحدّد موقع هذا الرقم على المخطط.'
      if(a){
        extra=`<div class="measure"><strong>${arabic(counts(a).free)}</strong> متاح من ${arabic(a.total_spaces)} ${demo?'· تجريبي':''}</div>`
        if(!demo)extra+='<a href="/parking/'+code+'">تفاصيل الموقف</a>'
      }
    }else if(service!==undefined){
      headline=level==='A'?'المواقف العلوية':'المواقف السفلية'
      title=layer==='wc'?'دورات المياه':'السلالم'
      copy='موضع تقريبي لمرفق الخدمات في الرسم. اضغط مرتين على المخطط لتكبير التفاصيل.'
    }else{
      headline=level==='A'?'المواقف العلوية':'المواقف السفلية';title=level==='A'?'١١ وحدة على المخطط':'١٣ وحدة على المخطط'
      copy='اختر صفًا على المخطط أو ابحث برقم الموقف في السجل.'
    }
    $('.mini').textContent=[code?'موقف '+codeText(code):title,headline].join(' · ')
    $('.details').innerHTML=`<div class="line"><span class="eyebrow">${icon('pin',17)} ${headline}</span>${code||service!==undefined?'<button class="dismiss" aria-label="إغلاق">'+icon('close',16)+'</button>':''}</div><h2>${title}</h2><p>${copy}</p>${extra}`
    if($('.dismiss'))$('.dismiss').onclick=()=>choose({})
  }
  function choose(next){
    selection=next
    renderMarkers();renderDetails();renderList()
  }
  function showFloor(next){
    level=next
    for(const b of all('[data-level]'))pressed(b,b.dataset.level===level)
    svg.innerHTML=models[level].drawing
    for(const g of all('.bay')){
      g.onclick=()=>choose({code:g.dataset.code})
    }
    $('input').value='';mode=0;all('[data-mode]').forEach(b=>pressed(b,b.dataset.mode==='0'))
    fit();choose({})
  }
  all('[data-level]').forEach(b=>b.onclick=()=>showFloor(b.dataset.level))
  all('[data-service]').forEach(b=>b.onclick=()=>{
    layer=layer===b.dataset.service?'':b.dataset.service
    all('[data-service]').forEach(btn=>pressed(btn,btn.dataset.service===layer))
    if(selection.service!==undefined)choose({});else renderMarkers()
  })
  all('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;all('[data-mode]').forEach(el=>pressed(el,el===b));renderList()})
  $('input').oninput=renderList
  $('#plus').onclick=()=>scaleAt(zoom*1.4);$('#minus').onclick=()=>scaleAt(zoom/1.4);$('#fit').onclick=fit
  const expand=()=>{
    const full=workspace.classList.toggle('wide'), b=$('#expand')
    b.setAttribute('aria-label',full?'تصغير المخطط':'توسيع المخطط');b.title=b.getAttribute('aria-label')
    b.innerHTML=icon(full?'close':'max');fit()
  }
  $('#expand').onclick=expand
  const escape=e=>{if(e.key==='Escape'&&workspace.classList.contains('wide'))expand()}
  document.addEventListener('keydown',escape)
  stage.onkeydown=e=>{
    if(e.target!==stage)return
    const shifts={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}
    if(shifts[e.key]){e.preventDefault();dx+=shifts[e.key][0];dy+=shifts[e.key][1];position()}
    if(e.key==='+'||e.key==='=')scaleAt(zoom*1.4)
    if(e.key==='-')scaleAt(zoom/1.4)
    if(e.key==='0')fit()
  }
  const local=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  stage.ondblclick=e=>{if(!e.target.closest('button'))scaleAt(zoom*1.7,...local(e))}
  stage.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();scaleAt(zoom*Math.exp(-e.deltaY*.00135),...local(e))}}
  const touches=new Map()
  let moved=false,start=null
  const span=()=>{const [a,b]=[...touches.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
  stage.onpointerdown=e=>{
    if(e.target.closest('button')||e.button!==0)return
    if(!touches.size){moved=false;start=local(e)}
    touches.set(e.pointerId,local(e));e.target.setPointerCapture(e.pointerId)
  }
  stage.onpointermove=e=>{
    if(!touches.has(e.pointerId))return
    const last=touches.get(e.pointerId), now=local(e),dist=touches.size===2?span():0
    touches.set(e.pointerId,now)
    if(!moved&&Math.hypot(now[0]-start[0],now[1]-start[1])<4&&!dist)return
    moved=true
    if(dist){const [a,b]=[...touches.values()];scaleAt(zoom*span()/dist,(a[0]+b[0])/2,(a[1]+b[1])/2)}
    else{dx+=now[0]-last[0];dy+=now[1]-last[1];position()}
  }
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>touches.delete(e.pointerId)
  stage.addEventListener('click',e=>{if(moved&&e.detail&&!e.target.closest('button'))e.stopPropagation()},true)
  const observer=new ResizeObserver(position);observer.observe(stage)
  const requested=new URLSearchParams(window.location.search).get('unit')?.toUpperCase()
  const initial=/^[AB][1-9]\d{0,2}$/.test(requested||'')?requested:null
  showFloor(initial?initial[0]:'A')
  if(initial){choose({code:initial});focusPoint(coord(initial))}
  return {
    update(data){
      rows=data.filter(a=>/^[AB][1-9]\d{0,2}$/.test(a.unit_code)&&a.unit_code[0]===a.level&&[a.total_spaces,a.occupied_spaces,a.reserved_spaces].every(n=>Number.isInteger(n)&&n>=0))
      renderList();renderDetails()
    },
    destroy(){observer.disconnect();document.removeEventListener('keydown',escape);root.replaceChildren()}
  }
}
