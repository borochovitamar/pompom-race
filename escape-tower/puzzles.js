/* החידות: יצירה לפי קוד החדר, והממשק של כל מכשיר */
const rngOf=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* קוד החדר מכיל הכול: מספר משתתפים, קבוצת גיל וגרסת החידות. לכן אין צורך בשרת. */
const P=9973,M=7919,INV=(()=>{for(let i=1;i<P;i++)if(i*M%P===1)return i})();
const enc=(seed,band,n)=>String(((seed*24+band*6+n-1)*M+1234)%P).padStart(4,'0');
const dec=c=>{if(!/^\d{4}$/.test(c)||+c>=P)return null;const v=(+c-1234+P)%P*INV%P;return v<2400?{seed:Math.floor(v/24),band:Math.floor(v%24/6),n:v%6+1}:null};
const bandOf=a=>a<=8?0:a<=12?1:a<=16?2:3;
const BANDS=['קל, לגילאי 8 ומטה','בינוני, לגילאי 9 עד 12','מאתגר, לגילאי 13 עד 16','קשה, לגילאי 17 ומעלה'];
const COL=[['אדום','#d8262f'],['כחול','#2166e0'],['צהוב','#f2bd00'],['ירוק','#1f9a4e'],['סגול','#8a3fd1'],['כתום','#f07818'],['ורוד','#f060a6'],['לבן','#f4f1e8']];
const SHP=[['משולש','M24 5 44 42H4Z'],['עיגול','M24 5a19 19 0 1 0 .1 0Z'],['ריבוע','M7 7H41V41H7Z'],['כוכב','M24 3 30 18 46 19 34 29 38 45 24 36 10 45 14 29 2 19 18 18Z'],['לב','M24 43C-8 20 12-2 24 13 36-2 56 20 24 43Z'],['מעוין','M24 3 42 24 24 45 6 24Z'],['ירח','M32 5A20 20 0 1 0 44 32 17 17 0 0 1 32 5Z'],['פלוס','M18 4H30V18H44V30H30V44H18V30H4V18H18Z']];
const shp=(i,c='#3a2413',z=44)=>`<svg class="sh" viewBox="0 0 48 48" width="${z}" height="${z}" role="img" aria-label="${SHP[i][0]}"><path d="${SHP[i][1]}" fill="${c}" stroke="#0004"/></svg>`;
const sw=i=>`<i class="sw" style="background:${COL[i][1]}"></i>${COL[i][0]}`;
const ABC=[...'אבגדהוזחטיכלמנסעפצקרשת'];
const WORD={1:'אחת',3:'שלוש',4:'ארבע',5:'חמש',6:'שש',7:'שבע',8:'שמונה'};
const NOTES=['דו','רה','מי','פה','סול','לה','סי','דו גבוה'],HZ=[262,294,330,349,392,440,494,523];
const MORSE=['-----','.----','..---','...--','....-','.....','-....','--...','---..','----.'];
const ltr=t=>`<bdi dir="ltr">${t}</bdi>`;
const hm=(h,m)=>ltr(`${h}:${String(m).padStart(2,'0')}`);

/* צליל */
let ac,mute=false;
const tone=(hz,at=0,len=.2,vol=.16,type='triangle')=>{if(mute)return;try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch{}};
const beep=(...f)=>f.forEach((h,i)=>tone(h,i*.11));
const click=()=>tone(140,0,.05,.2,'square');

/* לייזר: מעקב אחרי הקרן */
const DIR={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]};
function beam(p,m){let x=-1,y=p.row,d='R',hits=0;const pts=[[x,y]];
 for(let k=0;k<200;k++){x+=DIR[d][0];y+=DIR[d][1];if(x<0||y<0||x>=p.N||y>=p.N){pts.push([x,y]);return{end:x+','+y,pts,hits}}
  const c=m[y*p.N+x];if(c){hits++;pts.push([x,y]);d=c===1?{R:'U',U:'R',L:'D',D:'L'}[d]:{R:'D',D:'R',L:'U',U:'L'}[d]}}
 return{end:'loop',pts,hits}}

/* כל מכשיר: name, goal (מה עושים), how (עזרה), gen -> {p, clues}, ui */
const DEV={
uv:{name:'מנורת אולטרה־סגול',goal:'העבירו את המנורה מעל המכתב וחפשו ספרות בדיו נסתר. רק אחת מהן אמיתית.',how:'הרמזים אומרים איזו צורה ואיזה צבע יש ליד הספרה האמיתית. צריך את שניהם.',
 gen({lv,d,ri,mix}){const n=Math.min(9,5+Math.floor(lv*.8)),s=ri(0,7),c=ri(0,6),cells=mix(Array.from({length:12},(_,i)=>i)),oth=mix([1,2,3,4,5,6,7,8,9].filter(x=>x!==d)),g=[{s,c,v:d}];
  for(let i=1;i<n;i++)g.push(i%2?{s,c:(c+1+(i>>1))%7,v:oth[i-1]}:{s:(s+i/2)%8,c,v:oth[i-1]});
  g.forEach((x,i)=>{x.x=50+cells[i]%3*100+ri(-14,14);x.y=52+Math.floor(cells[i]/3)*82+ri(-10,10);x.r=ri(-25,25)});
  return{p:{g},clues:[`הספרה האמיתית כתובה ליד הצורה הזאת:<br>${shp(s)}`,`הספרה האמיתית כתובה ליד סימן בצבע ${sw(c)}`]}},
 ui(el,p,h){el.innerHTML=`<svg id="uv" viewBox="0 0 300 370" class="stage"><defs><radialGradient id="ug"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="um"><circle r="58" fill="url(#ug)"/></mask><radialGradient id="ub"><stop offset="0" stop-color="#7a3cff"/><stop offset="1" stop-color="#2a0c6e"/></radialGradient></defs><rect width="300" height="370" fill="#33261a"/><path d="M8 12 292 6 295 362 5 366Z" fill="#c9b184"/>${Array.from({length:13},(_,i)=>`<path d="M${28+i%3*4} ${36+i*25}q30-9 60 0t60 0 60 0 ${40-i%4*9} 0" stroke="#5b4326" stroke-width="2.4" fill="none" opacity=".55"/>`).join('')}<rect width="300" height="370" fill="#0a0418" opacity=".55"/><g mask="url(#um)"><rect width="300" height="370" fill="url(#ub)"/>${p.g.map(g=>`<g transform="translate(${g.x} ${g.y}) rotate(${g.r})"><svg x="-36" y="-18" width="34" height="34" viewBox="0 0 48 48"><path d="${SHP[g.s][1]}" fill="${COL[g.c][1]}" stroke="#fff" stroke-width="2"/></svg><text x="4" y="13" font-size="36" font-weight="700" fill="#d9ffe9">${g.v}</text></g>`).join('')}</g></svg><p class="tip">גררו את האצבע על המכתב</p>`;
  const s=el.querySelector('#uv'),c=s.querySelector('mask circle'),mv=e=>{const r=s.getBoundingClientRect();c.setAttribute('cx',(e.clientX-r.left)/r.width*300);c.setAttribute('cy',(e.clientY-r.top)/r.height*370-18)};
  c.setAttribute('cx',150);c.setAttribute('cy',185);s.onpointerdown=e=>{try{s.setPointerCapture(e.pointerId)}catch{}mv(e)};s.onpointermove=mv;h.ask()}},
piano:{name:'פסנתר עתיק',goal:'נגנו את המנגינה הסודית לפי הסדר, ותא נסתר ייפתח בפסנתר.',how:'התו הראשון נמצא ברמז של תחילת המנגינה. נגנו משמאל לימין. טעיתם? פשוט מתחילים שוב.',
 gen({lv,ri}){const n=4+Math.floor(lv/1.4),q=[];while(q.length<n){const k=ri(0,7);if(k!==q[q.length-1])q.push(k)}
  const h=Math.ceil(n/2),st=lv>=2.5,f=a=>st?staff(a):`<b>${a.map(k=>NOTES[k]).join(' ← ')}</b>`;
  const c=[`תחילת המנגינה:<br>${f(q.slice(0,h))}`,`סוף המנגינה:<br>${f(q.slice(h))}`];if(st)c.push(`מפתח התווים:<br>${staff([0,1,2,3,4,5,6,7],1)}`);return{p:{q},clues:c}},
 ui(el,p,h){el.innerHTML=`<div class="piano"><div class="keys" dir="ltr">${NOTES.map((n,i)=>`<button data-n="${i}"><span dir="rtl">${n}</span></button>`).join('')}${[1,2,4,5,6].map(i=>`<i style="left:${i*12.5-3.6}%"></i>`).join('')}</div></div><div class="leds" dir="ltr">${p.q.map(()=>'<i></i>').join('')}</div>`;
  let at=0;const L=el.querySelectorAll('.leds i');el.querySelector('.keys').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.n;tone(HZ[k],0,.7,.3);b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),160);
   at=k===p.q[at]?at+1:k===p.q[0]?1:0;L.forEach((x,i)=>x.className=i<at?'on':'');if(at===p.q.length)h.solve()}}},
levers:{name:'לוח מתגים',goal:'העמידו כל מתג למעלה או למטה, ואז משכו בידית.',how:'כל רמז מתאר חלק מהמתגים. התחילו ממתג שכתוב עליו בפירוש איפה הוא.',
 gen({lv,ri,mix}){const n=4+Math.floor(lv/2),s=Array.from({length:n},()=>ri(0,1)),h=Math.ceil(n/2),w=v=>v?'למעלה ⬆':'למטה ⬇';if(!s.includes(1))s[0]=1;let t;
  if(lv<1.7)t=s.map((v,i)=>`מתג ${i+1}: ${w(v)}`);else{const o=mix(s.map((_,i)=>i));t=o.map((k,j)=>j===0?`מתג ${k+1}: ${w(s[k])}`:`מתג ${k+1} ${s[k]===s[o[j-1]]?'באותו מצב כמו':'הפוך'} ${s[k]===s[o[j-1]]?'':'מ'}מתג ${o[j-1]+1}`);t=mix(t)}
  return{p:{s},clues:[t.slice(0,h).join('<br>'),t.slice(h).join('<br>')]}},
 ui(el,p,h){const s=p.s.map(()=>0);el.innerHTML=`<div class="plate"><div class="lev" dir="ltr">${s.map((_,i)=>`<button data-l="${i}" aria-pressed="false" aria-label="מתג ${i+1}"><span><i></i></span>${i+1}</button>`).join('')}</div><button class="go" id="pull">משיכת הידית</button></div>`;
  el.querySelector('.lev').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.l;s[i]^=1;b.setAttribute('aria-pressed',!!s[i]);click()};
  el.querySelector('#pull').onclick=()=>s.join()===p.s.join()?h.solve():h.bad('הלוח מזמזם ונכבה. משהו לא במקום.')}},
wires:{name:'ארון חשמל',goal:'חברו כל חוט לשקע הנכון. לחצו על חוט ואז על שקע.',how:'כל רמז מראה לאן שייכים חלק מהחוטים. החוט שלא מופיע בשום רמז נשאר מנותק.',
 gen({lv,mix}){const n=Math.min(6,3+Math.floor((lv+1)/2)),w=mix([0,1,2,3,4,5,6]).slice(0,n+1),t=mix([0,1,2,3,4,5,6,7]).slice(0,n+(lv>2?1:0)),h=Math.ceil(n/2);
  const c=w.slice(0,n).map((k,i)=>`${sw(k)} ⟵ ${shp(t[i],'#3a2413',30)}`);return{p:{w:mix(w),t:mix(t),m:Object.fromEntries(w.slice(0,n).map((k,i)=>[k,t[i]]))},clues:[c.slice(0,h).join('<br>'),c.slice(h).join('<br>')]}},
 ui(el,p,h){const c={};let on=null;const H=60*Math.max(p.w.length,p.t.length)+20,Y=(i,n)=>H/(n+1)*(i+1);
  const draw=()=>{el.querySelector('#wr').innerHTML=`<svg viewBox="0 0 300 ${H}" class="stage" dir="ltr"><rect width="300" height="${H}" fill="#565f68"/><rect x="8" y="8" width="284" height="${H-16}" rx="6" fill="#30363d"/><path d="M8 14H292M8 ${H-14}H292" stroke="#1b1f24" stroke-width="3" stroke-dasharray="2 9"/>
   ${p.t.map((t,i)=>`<g data-t="${t}" class="tap" role="button" tabindex="0" aria-label="שקע ${SHP[t][0]}"><rect x="206" y="${Y(i,p.t.length)-25}" width="80" height="50" rx="8" fill="#8b949e" stroke="#c4ccd4" stroke-width="2"/><circle cx="224" cy="${Y(i,p.t.length)}" r="12" fill="#14171a" stroke="#d9a441" stroke-width="4"/><svg x="244" y="${Y(i,p.t.length)-17}" width="34" height="34" viewBox="0 0 48 48"><path d="${SHP[t][1]}" fill="#fff"/></svg></g>`).join('')}
   ${p.w.map((w,i)=>{const y=Y(i,p.w.length),k=c[w],y2=k===undefined?y+16:Y(p.t.indexOf(k),p.t.length),x2=k===undefined?112:224;return`<g data-w="${w}" class="tap" role="button" tabindex="0" aria-label="חוט ${COL[w][0]}"><rect x="8" y="${y-24}" width="105" height="48" fill="#0000"/><path d="M8 ${y}C70 ${y} ${x2-70} ${y2+(k===undefined?0:22)} ${x2} ${y2}" fill="none" stroke="#0008" stroke-width="13" stroke-linecap="round" transform="translate(0 4)"/><path d="M8 ${y}C70 ${y} ${x2-70} ${y2+(k===undefined?0:22)} ${x2} ${y2}" fill="none" stroke="${on===w?'#fff':'#111'}" stroke-width="13" stroke-linecap="round"/><path d="M8 ${y}C70 ${y} ${x2-70} ${y2+(k===undefined?0:22)} ${x2} ${y2}" fill="none" stroke="${COL[w][1]}" stroke-width="9" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6" fill="#e0a24a"/></g>`}).join('')}</svg>`};
  el.innerHTML='<div id="wr"></div><button class="go" id="pw">הפעלת הזרם</button>';draw();
  const act=e=>{const w=e.target.closest('[data-w]'),t=e.target.closest('[data-t]');if(on!==null&&t){const k=+t.dataset.t;for(const x in c)if(c[x]===k)delete c[x];c[on]=k;on=null;click()}else if(w){const k=+w.dataset.w;if(c[k]!==undefined){delete c[k];on=k}else on=on===k?null:k}else return;draw()};
  el.querySelector('#wr').onclick=act;el.querySelector('#wr').onkeydown=e=>{if(/Enter| /.test(e.key)){e.preventDefault();act(e)}};
  el.querySelector('#pw').onclick=()=>p.w.every(w=>c[w]===p.m[w])?h.solve():h.bad('קצר! ניצוצות עפים. בדקו את החיבורים.')}},
clock:{name:'שעון מטוטלת',goal:'כוונו את מחוגי השעון לשעה הנכונה ופתחו את הדלת הקטנה.',how:'רמז אחד נותן נקודת התחלה והשני אומר מה לעשות איתה. המחוג הקצר מראה שעות והארוך דקות.',
 gen({lv,ri}){let H=ri(1,12),m,c;if(lv<1.3){m=ri(1,11)*5;c=[`המחוג הקצר: ${lv<.7?'קצת אחרי':'בין'} המספר ${H}${lv<.7?'':` ו־${H%12+1}`}`,`המחוג הארוך: בדיוק על המספר ${m/5}`]}
  else{m=ri(0,11)*5;const back=lv>3&&ri(0,1),dh=ri(1,lv>3?5:2),dm=ri(1,11)*5,t=((H%12*60+m+(back?-1:1)*(dh*60+dm))%720+720)%720;c=[`הרכבת יצאה בשעה ${hm(H,m)}`,`השעון נעצר ${dh===1?'שעה':dh===2?'שעתיים':dh+' שעות'} ו־${dm} דקות ${back?'לפני':'אחרי'} שהרכבת יצאה`];return{p:{t},clues:c}}
  return{p:{t:H%12*60+m},clues:c}},
 ui(el,p,h){let t=0;el.innerHTML=`<svg id="ck" viewBox="0 0 260 260" class="stage" style="background:#3b2313"><circle cx="130" cy="130" r="122" fill="#b98a35"/><circle cx="130" cy="130" r="114" fill="#6f4d18"/><circle cx="130" cy="130" r="110" fill="#f5ecd2"/>${Array.from({length:60},(_,i)=>`<path d="M130 24V${i%5?29:36}" stroke="#2b1a0c" stroke-width="${i%5?1.5:4}" transform="rotate(${i*6} 130 130)"/>`).join('')}${Array.from({length:12},(_,i)=>`<text x="${130+80*Math.sin((i+1)*Math.PI/6)}" y="${138-80*Math.cos((i+1)*Math.PI/6)}" text-anchor="middle" font-size="23" font-weight="700" fill="#2b1a0c">${i+1}</text>`).join('')}<path id="hh" d="M125 138 121 84 130 68 139 84 135 138Z" fill="#1d120a"/><path id="mh" d="M127 146 127 44 130 32 133 44 133 146Z" fill="#8d1c1c"/><circle cx="130" cy="130" r="8" fill="#b98a35"/></svg><p class="tip">סובבו את המחוג האדום, או:</p><div class="row"><button data-m="-60">שעה אחורה</button><button data-m="60">שעה קדימה</button><button data-m="-5">5 דקות אחורה</button><button data-m="5">5 דקות קדימה</button></div><button class="go" id="ck2">פתיחת הדלת</button>`;
  const s=el.querySelector('#ck'),show=()=>{const v=Math.round(t/5)*5;s.querySelector('#hh').setAttribute('transform',`rotate(${v/2} 130 130)`);s.querySelector('#mh').setAttribute('transform',`rotate(${v%60*6} 130 130)`)};
  const mv=e=>{const r=s.getBoundingClientRect(),a=(Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*30/Math.PI+60)%60;let d=a-t%60;if(d>30)d-=60;if(d<-30)d+=60;t=(t+d+720)%720;show()};let dn=0;
  s.onpointerdown=e=>{dn=1;try{s.setPointerCapture(e.pointerId)}catch{}mv(e)};s.onpointermove=e=>dn&&mv(e);s.onpointerup=s.onpointercancel=()=>{dn=0;t=Math.round(t/5)*5%720;show();click()};
  el.querySelector('.row').onclick=e=>{const b=e.target.closest('button');if(b){t=(Math.round(t/5)*5+ +b.dataset.m+720)%720;show();click()}};
  el.querySelector('#ck2').onclick=()=>Math.round(t/5)*5%720===p.t?h.solve():h.bad('הדלת הקטנה לא זזה. זאת לא השעה.');show()}},
scales:{name:'מאזני שקילה',goal:'צנצנת אחת כבדה מכל האחרות. שקלו ומצאו אותה.',how:'שימו כמות שווה של צנצנות בכל צד. הצד שיורד מכיל את הכבדה. אחר כך בדקו ברמזים איזו ספרה שייכת לצבע שלה.',
 gen({lv,d,ri,mix}){const n=Math.min(8,4+Math.floor(lv*.8)),c=mix([0,1,2,3,4,5,6,7]).slice(0,n),o=mix([1,2,3,4,5,6,7,8,9].filter(x=>x!==d)),i=ri(0,n-1),v=c.map((_,j)=>j===i?d:o[j]),t=mix(c.map((k,j)=>`${sw(k)} = <b>${v[j]}</b>`)),h=Math.ceil(n/2);
  return{p:{c,i},clues:['לפי צבע הצנצנת הכבדה:<br>'+t.slice(0,h).join('<br>'),'לפי צבע הצנצנת הכבדה:<br>'+t.slice(h).join('<br>')]}},
 ui(el,p,h){const at=p.c.map(()=>0);const jar=(k,x,y)=>`<g class="tap" data-j="${k}" role="button" tabindex="0" aria-label="צנצנת ${COL[p.c[k]][0]}" transform="translate(${x} ${y})"><rect x="-13" y="-38" width="26" height="7" rx="2" fill="#7a5a34"/><rect x="-16" y="-32" width="32" height="32" rx="6" fill="${COL[p.c[k]][1]}" stroke="#0006" stroke-width="1.5"/><path d="M-10-27V-7" stroke="#fff9" stroke-width="4" stroke-linecap="round"/></g>`;
  let tilt=0;const draw=()=>{const side=s=>at.map((a,k)=>a===s?k:-1).filter(k=>k>=0),pan=(s,x)=>{const dy=s===1?-tilt:tilt,S=side(s);return`<g transform="translate(0 ${dy*16})"><path d="M${x} 62 ${x-50} 142M${x} 62 ${x+50} 142" stroke="#c9a14a" stroke-width="2"/>${S.map((k,i)=>jar(k,x-34+i%3*34,142-Math.floor(i/3)*38)).join('')}<path d="M${x-56} 142H${x+56}Q${x+44} 162 ${x} 162T${x-56} 142Z" fill="#c9a14a"/><path d="M${x-56} 142H${x+56}" stroke="#f1d68d" stroke-width="3"/></g>`};
   el.querySelector('#sc').innerHTML=`<svg viewBox="0 0 300 290" class="stage" dir="ltr"><rect width="300" height="290" fill="#3a2a1e"/><rect y="196" width="300" height="94" fill="#6b4426"/><path d="M145 50H155L160 186H190V198H110V186H140Z" fill="#a97f30"/><circle cx="150" cy="46" r="9" fill="#f1d68d"/><path d="M70 ${62-tilt*16} 150 48 230 ${62+tilt*16}" stroke="#d9b45c" stroke-width="7" fill="none" stroke-linecap="round"/>${pan(1,70)}${pan(2,230)}${side(0).map((k,i)=>jar(k,40+i%6*44,244+Math.floor(i/6)*42)).join('')}</svg>`};
  el.innerHTML='<div id="sc"></div><p class="tip">לחיצה על צנצנת מעבירה אותה: מדף, צד שמאל, צד ימין</p><button class="go" id="wg">לשקול</button>';draw();
  const act=e=>{const j=e.target.closest('[data-j]');if(!j)return;const k=+j.dataset.j;at[k]=(at[k]+1)%3;tilt=0;click();draw()};const S=el.querySelector('#sc');S.onclick=act;S.onkeydown=e=>{if(/Enter| /.test(e.key)){e.preventDefault();act(e)}};
  el.querySelector('#wg').onclick=()=>{const w=s=>at.reduce((a,x,k)=>a+(x===s?(k===p.i?13:10):0),0);tilt=Math.sign(w(2)-w(1));beep(300);draw()};h.ask()}},
photo:{name:'צילום קרוע',goal:'סדרו את קרעי הצילום. לחצו על שני קרעים כדי להחליף ביניהם.',how:'אחרי שהתמונה שלמה, הרמזים אומרים מה לספור בה ומה לעשות עם המספר.',
 gen({lv,d,ri,mix}){const n=lv<4?3:4,k=ri(0,2),e=lv<1?0:ri(Math.max(-2,d-8),Math.min(2,d-1)),q=[ri(2,7),ri(2,7),ri(2,7)];q[k]=d-e;const add=d-q[k];
  let o;do o=mix(Array.from({length:n*n},(_,i)=>i));while(o.filter((x,i)=>x===i).length>1);
  return{p:{n,q,o,seed:ri(1,9999)},clues:[`בצילום הזה ספרו רק את ה${['ציפורים','סירות','חלונות המוארים'][k]}`,add===0?'המספר שספרתם הוא הספרה. אל תשנו אותו.':`${add>0?'הוסיפו':'הורידו'} ${Math.abs(add)} ${add>0?'למספר':'מהמספר'} שספרתם`]}},
 ui(el,p,h){const c=document.createElement('canvas');c.width=c.height=480;photoArt(c.getContext('2d'),p);const u=c.toDataURL('image/jpeg',.85),o=[...p.o];let on=-1;el.innerHTML=`<div class="jig" dir="ltr" style="grid-template-columns:repeat(${p.n},1fr)"></div>`;const g=el.querySelector('.jig');
  const draw=()=>g.innerHTML=o.map((k,i)=>`<button data-i="${i}" aria-label="קרע ${i+1}" class="${i===on?'on':''}" style="background-image:url(${u});background-size:${p.n*100}%;background-position:${k%p.n/(p.n-1)*100}% ${Math.floor(k/p.n)/(p.n-1)*100}%"></button>`).join('');draw();
  g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(on<0)on=i;else{[o[on],o[i]]=[o[i],o[on]];on=-1;click();if(o.every((x,j)=>x===j)){g.classList.add('done');beep(523,659)}}draw()};h.ask()}},
morse:{name:'רדיו ישן',goal:'כוונו את הרדיו לתחנה הנכונה, קראו את ההבהובים ותרגמו אותם לספרה.',how:'הבהוב קצר הוא נקודה והבהוב ארוך הוא קו. חמישה הבהובים, הפסקה, וחוזר חלילה.',
 gen({lv,ri}){const f=ri(890,1070),a=ri(20,300),r=[0,1,2,3,4,5,6,7,8,9].map(i=>`${i} <b class="mo">${ltr(MORSE[i].replace(/\./g,'●').replace(/-/g,'▬'))}</b>`),F=x=>ltr((x/10).toFixed(1));
  return{p:{f,u:lv<2?300:230},clues:[lv<2?`התחנה הסודית משדרת בתדר ${F(f)}`:`התחנה הסודית: ${F(f-a)} ועוד ${F(a)}`,'קוד הבהובים:<br>'+r.slice(0,5).join('<br>'),'קוד הבהובים:<br>'+r.slice(5).join('<br>')]}},
 ui(el,p,h,d){el.innerHTML=`<div class="radio"><div class="lampx"><i></i></div><div class="freq" dir="ltr">88.0</div><input type="range" id="fq" min="880" max="1080" value="880" dir="ltr" aria-label="תדר"><div class="row"><button data-f="1">קצת למעלה</button><button data-f="-1">קצת למטה</button></div><p class="tip" id="rs">שששש… רק רעש</p></div>`;
  const r=el.querySelector('#fq'),l=el.querySelector('.lampx i'),seq=[];[...MORSE[d]].forEach(c=>seq.push([1,c==='-'?3:1],[0,1.4]));seq.push([0,6]);let k=0,tm;
  const step=()=>{if(!el.isConnected||!el.contains(l))return;const[on,n]=seq[k],ok=+r.value===p.f;l.className=ok&&on?'on':'';if(ok&&on)tone(620,0,n*p.u/1000,.1,'sine');k=(k+1)%seq.length;tm=setTimeout(step,n*p.u)};
  const ch=()=>{el.querySelector('.freq').textContent=(r.value/10).toFixed(1);const x=Math.abs(r.value-p.f);el.querySelector('#rs').textContent=x?x<15?'משהו נשמע מבעד לרעש…':'שששש… רק רעש':'קליטה מושלמת! עקבו אחרי הנורה.';if(!x){clearTimeout(tm);k=seq.length-1;step()}};
  r.oninput=ch;el.querySelector('.row').onclick=e=>{const b=e.target.closest('button');if(b){r.value=+r.value+ +b.dataset.f;ch()}};step();h.ask()}},
potion:{name:'שולחן מעבדה',goal:'מזגו מכל בקבוק את הכמות המדויקת וערבבו.',how:'התחילו מהבקבוק שהכמות שלו כתובה במספר. ממנו מחשבים את האחרים.',
 gen({lv,ri,mix}){const c=mix([0,1,2,3,4]).slice(0,3),n=c.map(k=>COL[k][0]);let a,t;
  if(lv<1.3){a=mix([10,20,30,40,50,60]).slice(0,3);t=a.map((v,i)=>`${sw(c[i])}: ${v} מ״ל`)}
  else{const x=ri(1,3)*10,y=lv<3?x*2:x*ri(2,3);a=[x,y,0];const s=ri(Math.ceil((x+y+10)/10),Math.min(18,(x+y+90)/10|0))*10;a[2]=s-x-y;t=[`${sw(c[0])}: ${lv<3?x:`חצי מ־${x*2}`} מ״ל`,`${sw(c[1])}: פי ${y/x} מה${n[0]}`,`${sw(c[2])}: משלים את הכול יחד ל־${s} מ״ל`]}
  return{p:{c,a},clues:[t[1],t[0]+'<br>'+t[2]]}},
 ui(el,p,h){const v=[0,0,0];el.innerHTML=`<svg id="pt" viewBox="0 0 300 180" class="stage"></svg>${p.c.map((k,i)=>`<label class="sl"><span>${sw(k)}</span><input type="range" min="0" max="100" step="10" value="0" data-i="${i}" id="p${i}" dir="ltr"><output>0</output></label>`).join('')}<button class="go" id="mx">ערבוב</button>`;
  const draw=()=>{let y=164;el.querySelector('#pt').innerHTML=`<rect width="300" height="180" fill="#20313a"/><rect y="150" width="300" height="30" fill="#5a3b22"/>${v.map((a,i)=>{const hh=a*.44;y-=hh;return`<rect x="104" y="${y}" width="92" height="${hh+.5}" fill="${COL[p.c[i]][1]}" opacity=".88"/>`}).join('')}<path d="M98 22H202M104 22V158Q104 166 112 166H188Q196 166 196 158V22" fill="#cfefff18" stroke="#d8f2ff" stroke-width="4"/><path d="M114 34V150" stroke="#fff8" stroke-width="6" stroke-linecap="round"/>${[1,2,3].map(i=>`<path d="M178 ${164-i*44}H196" stroke="#fff" stroke-width="2"/><text x="206" y="${169-i*44}" font-size="13" fill="#fff" direction="ltr">${i*100}</text>`).join('')}`};draw();
  el.oninput=e=>{const i=e.target.dataset.i;if(i){v[i]=+e.target.value;e.target.nextElementSibling.textContent=v[i];draw()}};
  el.querySelector('#mx').onclick=()=>v.join()===p.a.join()?h.solve():h.bad('התערובת מבעבעת ונשפכת. הכמויות לא נכונות.')}},
laser:{name:'מערכת לייזר',goal:'לחצו על המראות כדי לסובב אותן ולכוון את הקרן למטרה הנכונה.',how:'הרמזים אומרים אילו מטרות הן מלכודת. נשארת מטרה אחת. עקבו אחרי הקרן וסובבו מראה בכל פעם.',
 gen({lv,ri,mix}){const N=lv<1.7?4:lv<4?5:6;let p,b,m,init;for(;;){p={N,row:ri(0,N-1)};m=Array.from({length:N*N},()=>ri(0,99)<42?ri(1,2):0);b=beam(p,m);if(b.end==='loop'||b.end==='-1,'+p.row||b.hits<(lv<1.7?2:3)||b.hits>6)continue;
   init=m.map(c=>c&&ri(0,1)?3-c:c);if(beam(p,init).end!==b.end)break}
  const c=mix([0,1,2,3,4,5,6]).slice(0,4),E=[];for(let i=0;i<N;i++)E.push(i+',-1',i+','+N,N+','+i,'-1,'+i);const o=mix(E.filter(e=>e!==b.end&&e!=='-1,'+p.row)).slice(0,3);
  p.t=[[b.end,c[0]],...o.map((e,i)=>[e,c[i+1]])];p.end=b.end;p.m=init;p.sol=m;return{p,clues:[`מלכודת! אל תכוונו לצבע ${sw(c[1])} ולא לצבע ${sw(c[2])}`,`מלכודת! אל תכוונו לצבע ${sw(c[3])}`]}},
 ui(el,p,h){const m=[...p.m],Z=300/(p.N+2),X=v=>(v+1.5)*Z;el.innerHTML='<div id="lz"></div><button class="go" id="fr">לנעול על המטרה</button>';
  const draw=()=>{const b=beam(p,m),L=b.pts.map(q=>X(q[0])+','+X(q[1])).join(' ');el.querySelector('#lz').innerHTML=`<svg viewBox="0 0 300 300" class="stage" dir="ltr"><rect width="300" height="300" fill="#0c1016"/><rect x="${Z}" y="${Z}" width="${Z*p.N}" height="${Z*p.N}" fill="#1a222d"/>${Array.from({length:p.N+1},(_,i)=>`<path d="M${Z} ${Z+i*Z}H${300-Z}M${Z+i*Z} ${Z}V${300-Z}" stroke="#2c3947"/>`).join('')}${p.t.map(([e,c])=>{const[x,y]=e.split(',').map(Number);return`<circle cx="${X(x)}" cy="${X(y)}" r="${Z*.36}" fill="${COL[c][1]}" stroke="#fff" stroke-width="2"/><circle cx="${X(x)}" cy="${X(y)}" r="${Z*.14}" fill="#0c1016"/>`}).join('')}<polyline points="${L}" fill="none" stroke="#ff2a2a" stroke-width="9" opacity=".35" stroke-linejoin="round"/><polyline points="${L}" fill="none" stroke="#ffd9d9" stroke-width="2.6" stroke-linejoin="round"/><rect x="0" y="${X(p.row)-Z*.3}" width="${Z*.8}" height="${Z*.6}" rx="4" fill="#7d8894"/><circle cx="${Z*.8}" cy="${X(p.row)}" r="6" fill="#ff2a2a"/>${m.map((c,i)=>{const x=X(i%p.N),y=X(Math.floor(i/p.N)),r=Z*.34;return c?`<g class="tap" data-c="${i}" role="button" tabindex="0" aria-label="מראה"><rect x="${x-Z/2}" y="${y-Z/2}" width="${Z}" height="${Z}" fill="#0000"/><path d="M${x-r} ${c===1?y+r:y-r} ${x+r} ${c===1?y-r:y+r}" stroke="#5d7488" stroke-width="10" stroke-linecap="round"/><path d="M${x-r} ${c===1?y+r:y-r} ${x+r} ${c===1?y-r:y+r}" stroke="#d6efff" stroke-width="5" stroke-linecap="round"/></g>`:''}).join('')}</svg>`};draw();
  const act=e=>{const g=e.target.closest('[data-c]');if(g){m[g.dataset.c]=3-m[g.dataset.c];click();draw()}};const S=el.querySelector('#lz');S.onclick=act;S.onkeydown=e=>{if(/Enter| /.test(e.key)){e.preventDefault();act(e)}};
  el.querySelector('#fr').onclick=()=>{const e=beam(p,m).end;e===p.end?h.solve():h.bad(p.t.some(t=>t[0]===e)?'אזעקה! זאת מלכודת.':'הקרן לא פוגעת באף מטרה.')}}},
cipher:{name:'גלגל צפנים',goal:'סובבו את הטבעת הפנימית למקום הנכון ופענחו את המילה. היא שם של ספרה.',how:'אחרי הכיוון, חפשו כל אות של המילה המוצפנת בטבעת הפנימית וקראו את האות שמולה בטבעת החיצונית.',
 gen({lv,d,ri}){const v=WORD[d]?d:3,k=ri(1,lv<1?5:21),x=ABC[k],a=ri(1,Math.max(1,k)),t=lv<3?`האות א של הטבעת הפנימית צריכה לעמוד מול האות ${x} של החיצונית`:`האות א של הטבעת הפנימית צריכה לעמוד מול האות מספר ${a} ועוד ${k+1-a} באלף־בית של החיצונית`;
  return{p:{k,w:[...WORD[v]].map(c=>ABC[(ABC.indexOf(c)-k+22)%22]).join('')},clues:[t,'את המילה המוצפנת מחפשים בטבעת הפנימית. התשובה היא האות שמולה, בטבעת החיצונית.']}},
 ui(el,p,h){let r=0;const ring=(R,z)=>ABC.map((c,i)=>`<text transform="rotate(${i*360/22} 150 150) translate(150 ${150-R})" text-anchor="middle" font-size="${z}" font-weight="700">${c}</text>`).join('');
  el.innerHTML=`<div class="enc" aria-label="מילה מוצפנת">${p.w}</div><svg id="cw" viewBox="0 0 300 300" class="stage" style="background:#2c1c10"><circle cx="150" cy="150" r="146" fill="#8c6420"/><circle cx="150" cy="150" r="142" fill="#d9b35a"/><g fill="#2b1808">${ring(118,24)}</g><g id="in"><circle cx="150" cy="150" r="106" fill="#8c6420"/><circle cx="150" cy="150" r="103" fill="#efd694"/><g fill="#7a1616">${ring(80,20)}</g>${ABC.map((_,i)=>`<path d="M150 47V60" stroke="#8c6420" stroke-width="1.5" transform="rotate(${(i+.5)*360/22} 150 150)"/>`).join('')}<path d="M150 74V92" stroke="#7a1616" stroke-width="5" stroke-linecap="round"/></g><circle cx="150" cy="150" r="24" fill="#8c6420"/><circle cx="150" cy="150" r="17" fill="#d9b35a"/></svg><div class="row"><button data-r="1">סיבוב ימינה</button><button data-r="-1">סיבוב שמאלה</button></div>`;
  const s=el.querySelector('#cw'),g=s.querySelector('#in'),show=()=>g.setAttribute('transform',`rotate(${r*360/22} 150 150)`),A=e=>{const b=s.getBoundingClientRect();return Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*11/Math.PI};let a=null;
  s.onpointerdown=e=>{a=A(e);try{s.setPointerCapture(e.pointerId)}catch{}};s.onpointermove=e=>{if(a===null)return;const n=A(e);let d=n-a;if(d>11)d-=22;if(d<-11)d+=22;r+=d;a=n;show()};s.onpointerup=s.onpointercancel=()=>{a=null;r=Math.round(r);show();click()};
  el.querySelector('.row').onclick=e=>{const b=e.target.closest('button');if(b){r=Math.round(r)+ +b.dataset.r;show();click()}};h.ask()}},
dial:{name:'מנעול חוגה',goal:'סובבו את החוגה למספר, לחצו "נעילת מספר", וכך שלוש פעמים לפי הסדר.',how:'צריך שלושה מספרים. רמז אחד נותן את הראשון והאחרון, והשני את האמצעי.',
 gen({lv,ri}){const a=[];while(a.length<3){const x=ri(1,19)*5;if(!a.includes(x))a.push(x)}const f=x=>{if(lv<1.7)return`<b>${x}</b>`;if(lv<3.5){const y=ri(0,x/5)*5;return`<b>${ltr(`${x-y} + ${y}`)}</b>`}const k=ri(2,4);return`<b>${ltr(`(${x*k}) ÷ ${k}`)}</b>`};
  return{p:{a},clues:[`מספר ראשון: ${f(a[0])}<br>מספר אחרון: ${f(a[2])}`,`מספר אמצעי: ${f(a[1])}`]}},
 ui(el,p,h){let v=0,got=[];el.innerHTML=`<svg id="dq" viewBox="0 0 300 300" class="stage" style="background:#3f474f"><rect x="6" y="6" width="288" height="288" rx="14" fill="#5a646d"/><circle cx="150" cy="156" r="130" fill="#23282d"/><g id="dg"><circle cx="150" cy="156" r="122" fill="#0f1214"/>${Array.from({length:100},(_,i)=>`<path d="M150 38V${i%5?44:52}" stroke="#fff" stroke-width="${i%5?1:2.5}" transform="rotate(${-i*3.6} 150 156)"/>`).join('')}${Array.from({length:10},(_,i)=>`<text transform="rotate(${-i*36} 150 156) translate(150 72)" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">${i*10}</text>`).join('')}<circle cx="150" cy="156" r="62" fill="#8d98a3"/><circle cx="150" cy="156" r="52" fill="#c3ccd4"/><path d="M150 108V204M102 156H198" stroke="#8d98a3" stroke-width="12" stroke-linecap="round"/></g><path d="M150 36 138 12H162Z" fill="#ff3b30"/></svg><div class="freq" dir="ltr" id="dv">0</div><div class="row"><button data-v="5">5+</button><button data-v="-5">5−</button></div><button class="go" id="lk">נעילת מספר</button><p class="tip" id="gl" dir="ltr">_ _ _</p>`;
  const s=el.querySelector('#dq'),show=()=>{s.querySelector('#dg').setAttribute('transform',`rotate(${v*3.6} 150 156)`);el.querySelector('#dv').textContent=(Math.round(v/5)*5%100+100)%100},A=e=>{const b=s.getBoundingClientRect();return Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height*.52))*50/Math.PI};let a=null;
  s.onpointerdown=e=>{a=A(e);try{s.setPointerCapture(e.pointerId)}catch{}};s.onpointermove=e=>{if(a===null)return;const n=A(e);let d=n-a;if(d>50)d-=100;if(d<-50)d+=100;v+=d;a=n;show()};s.onpointerup=s.onpointercancel=()=>{a=null;v=Math.round(v/5)*5;show();click()};
  el.querySelector('.row').onclick=e=>{const b=e.target.closest('button');if(b){v=Math.round(v/5)*5+ +b.dataset.v;show();click()}};
  el.querySelector('#lk').onclick=()=>{got.push((v%100+100)%100);click();el.querySelector('#gl').textContent=[0,1,2].map(i=>got[i]??'_').join('  ');if(got.length===3){if(got.join()===p.a.join())return h.solve();got=[];h.bad('המנעול התאפס. נסו שוב משלושת המספרים.')}}}}
};
function staff(a,names){const w=46+a.length*34;return`<svg class="stf" viewBox="0 0 ${w} 92" width="${w}" height="92" direction="ltr">${[0,1,2,3,4].map(i=>`<path d="M4 ${20+i*10}H${w-4}" stroke="#3a2413" stroke-width="1.4"/>`).join('')}<text x="6" y="56" font-size="44" fill="#3a2413">𝄞</text>${a.map((k,i)=>{const x=56+i*34,y=70-k*5;return`${k===0?`<path d="M${x-11} 70H${x+11}" stroke="#3a2413" stroke-width="1.4"/>`:''}<ellipse cx="${x}" cy="${y}" rx="6.5" ry="5" fill="#1d1209" transform="rotate(-18 ${x} ${y})"/><path d="M${x+6} ${y}V${y-28}" stroke="#1d1209" stroke-width="2"/>${names?`<text x="${x}" y="90" font-size="11" text-anchor="middle" fill="#1d1209">${NOTES[k].replace(' גבוה','׳')}</text>`:''}`}).join('')}</svg>`}
function photoArt(g,p){const R=rngOf(p.seed),W=480,sky=g.createLinearGradient(0,0,0,250);sky.addColorStop(0,'#7d6a52');sky.addColorStop(1,'#e6c998');g.fillStyle=sky;g.fillRect(0,0,W,W);
 g.fillStyle='#f6e3bb';g.beginPath();g.arc(360,92,34,0,7);g.fill();for(let i=0;i<9;i++){g.fillStyle='rgba(255,240,210,.16)';g.beginPath();g.ellipse(R()*W,60+R()*150,60+R()*60,9+R()*10,0,0,7);g.fill()}
 const hill=(y,h,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,W);for(let x=0;x<=W;x+=8)g.lineTo(x,y+Math.sin(x/70+h)*18+Math.sin(x/23+h*2)*6);g.lineTo(W,W);g.fill()};hill(220,1,'#8f7655');hill(246,3,'#6f583c');
 const sea=g.createLinearGradient(0,290,0,480);sea.addColorStop(0,'#a78b60');sea.addColorStop(1,'#4c3a26');g.fillStyle=sea;g.fillRect(0,290,W,190);for(let i=0;i<90;i++){g.fillStyle=`rgba(255,235,195,${R()*.3})`;g.fillRect(R()*W,295+R()*180,10+R()*36,1.6)}
 g.fillStyle='#3b2b1b';g.fillRect(150,130,180,166);g.beginPath();g.moveTo(136,132);g.lineTo(240,76);g.lineTo(344,132);g.fill();g.fillStyle='#2b1e12';g.fillRect(292,72,20,50);
 for(let i=0;i<8;i++){const x=166+i%4*39,y=148+Math.floor(i/4)*62;g.fillStyle=i<p.q[2]?'#ffe08a':'#19110a';g.fillRect(x,y,26,40);g.strokeStyle='#5a432b';g.lineWidth=3;g.strokeRect(x,y,26,40);g.beginPath();g.moveTo(x+13,y);g.lineTo(x+13,y+40);g.stroke()}
 for(let i=0;i<p.q[0];i++){const x=34+i%5*50+(i>4?22:0)+R()*14,y=26+Math.floor(i/5)*40+R()*20;g.strokeStyle='#20150b';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-15,y-6);g.quadraticCurveTo(x-6,y-10,x,y);g.quadraticCurveTo(x+6,y-10,x+15,y-6);g.stroke()}
 for(let i=0;i<p.q[1];i++){const x=46+i%5*92+(i>4?40:0),y=352+Math.floor(i/5)*82+R()*16;g.fillStyle='#22170d';g.beginPath();g.moveTo(x-28,y);g.lineTo(x+28,y);g.lineTo(x+17,y+14);g.lineTo(x-18,y+14);g.fill();g.fillStyle='#f0dcb2';g.beginPath();g.moveTo(x,y-46);g.lineTo(x,y-5);g.lineTo(x+22,y-5);g.fill();g.fillStyle='#c9ab78';g.beginPath();g.moveTo(x-3,y-38);g.lineTo(x-3,y-5);g.lineTo(x-18,y-5);g.fill()}
 for(let i=0;i<2600;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.09)':'rgba(255,240,210,.09)';g.fillRect(R()*W,R()*W,2,2)}
 const v=g.createRadialGradient(240,240,170,240,240,350);v.addColorStop(0,'rgba(30,15,0,0)');v.addColorStop(1,'rgba(30,15,0,.6)');g.fillStyle=v;g.fillRect(0,0,W,W);g.strokeStyle='#efe2c4';g.lineWidth=12;g.strokeRect(6,6,W-12,W-12)}

const STAGES=[
 {n:'סטודיו האמן',t:['uv','levers','piano','photo'],s:'הצייר נעלם באמצע העבודה. הצבע עוד רטוב.'},
 {n:'חדר הצעצועים',t:['scales','wires','clock','piano'],s:'הצעצועים מסודרים מדי. מישהו השאיר כאן סימנים.'},
 {n:'המטבח הישן',t:['potion','dial','photo','morse'],s:'התנור עוד חם, והטבח ברח דרך הדלת הזאת.'},
 {n:'הספרייה הסודית',t:['cipher','uv','laser','levers'],s:'החשמל נפל. יש לכם רק פנס.'},
 {n:'תחנת החלל',t:['wires','morse','laser','dial'],s:'נותר מעט חמצן, ודלת המעבר נעולה.'},
 {n:'הצוללת',t:['potion','scales','clock','uv'],s:'המים בחוץ, הלחץ עולה, והפנס בידיים שלכם.'},
 {n:'מאחורי הקלעים בקרקס',t:['piano','photo','wires','levers'],s:'ההופעה מתחילה עוד רגע, והקוסם נעל אתכם.'},
 {n:'מגדל השעון',t:['clock','cipher','dial','laser'],s:'גלגלי השיניים נעצרו, וגם הדלת.'},
 {n:'המכרה הנטוש',t:['uv','potion','morse','scales'],s:'חושך מוחלט. משהו נוצץ בקירות.'},
 {n:'הכספת הגדולה',t:['cipher','laser','morse','dial'],s:'החדר האחרון. מעבר לדלת הזאת נמצא הגג.'}];

function build(cfg,st){
 const R=rngOf(cfg.seed*7919+cfg.band*104729+st*1299709+71),ri=(a,z)=>a+Math.floor(R()*(z-a+1)),mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const lv=cfg.band+st/3,T=STAGES[st].t,n=cfg.n,digs=mix([1,2,3,4,5,6,7,8]).slice(0,4);
 const ci=T.indexOf('cipher');if(ci>=0&&digs[ci]===2){const f=[1,3,4,5,6,7,8].find(x=>!digs.includes(x));digs[ci]=f}
 const load=Array(n).fill(0),clues=[],dev=T.map((t,i)=>{const own=(i+st)%n;load[own]++;return{t,own,d:digs[i],...DEV[t].gen({lv,d:digs[i],ri,mix})}});
 const give=(q,h,not)=>{let to=-1;for(const k of mix(Array.from({length:n},(_,i)=>i)))if((n===1||k!==not)&&(to<0||load[k]<load[to]))to=k;load[to]++;clues.push({id:clues.length,q,h,to})};
 dev.forEach((d,i)=>d.clues.forEach(h=>give(i,h,d.own)));
 /* החידה החמישית: הכספת. ארבע הספרות עוברות שינוי לפי פתקים */
 let c=[...digs];const say=[],ord=()=>{const o=mix([0,1,2,3]);c=o.map(i=>c[i]);say.push('הקלידו את הספרות בסדר הזה:<br><b>'+o.map(i=>DEV[T[i]].name).join(' ← ')+'</b>')};
 [()=>ord(),()=>{c.reverse();say.push('הקלידו את הספרות מהסוף להתחלה: חידה 4, 3, 2, 1')},()=>{c=c.map(x=>x+1);say.push('הוסיפו 1 לכל ספרה, לפי סדר החידות')},()=>{c.sort((a,b)=>a-b);say.push('סדרו את הספרות מהקטנה לגדולה')},()=>{c=c.map(x=>10-x);say.push('כל ספרה חדשה היא 10 פחות הספרה שמצאתם, לפי סדר החידות')},
  ()=>{ord();c=c.map(x=>x+1);say.push('אחרי הסידור: הוסיפו 1 לכל ספרה')},()=>{c=c.map(x=>x%2?x-1:x+1);say.push('ספרה זוגית: הוסיפו 1');say.push('ספרה אי־זוגית: הורידו 1')},()=>{c.sort((a,b)=>b-a);say.push('קודם: סדרו מהגדולה לקטנה');c=c.map(x=>x-1);say.push('אחר כך: הורידו 1 מכל ספרה')},()=>{c=c.map(x=>9-x);say.push('קודם: כל ספרה חדשה היא 9 פחות הספרה שמצאתם');c.reverse();say.push('אחר כך: הקלידו מהסוף להתחלה')},
  ()=>{ord();c=c.map(x=>9-x);say.push('אחרי הסידור: כל ספרה חדשה היא 9 פחות הספרה שמצאתם')}][st]();
 say.forEach(h=>give(4,h,-1));
 return{dev,clues,digs,code:c,lv}}
