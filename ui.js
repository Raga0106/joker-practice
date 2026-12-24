{
const $=i=>document.getElementById(i),KEY='jokerPractice2';
let S,sel=[],busy=false,hint=null,tok=0,un=[],jseq=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms/S.set.sp));
const tn=(t,cs)=>t==8&&cs&&cs.every(c=>c.r>9)?'皇家同花順':T[t];
const fmt=n=>Number.isNaN(n)?'naneinf':!(n<1.79e308)?'∞':n>=1e11?n.toExponential(3).replace('e+','e'):Math.floor(n+1e-9).toLocaleString('en-US'),f2=n=>typeof n!='number'?String(n):n>=1e6?fmt(n):(+n.toFixed(2)).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

/* 音效：全部即時合成 */
let ac;const tone=(f,d=.08,ty='triangle',v=.13,w=0)=>{if(!S.set.snd)return;try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume();const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const snd={sel:()=>tone(520,.05,'square',.04),un:()=>tone(380,.05,'square',.04),deal:i=>tone(230+i*12,.04,'square',.035,i*.03),c:i=>tone(420*2**(Math.min(i,40)/24),.1),m:i=>{const f=330*2**(Math.min(i,40)/24);tone(f,.13,'sawtooth',.06)},x:i=>{const f=300*2**(Math.min(i,40)/24);tone(f,.16,'sawtooth',.07);tone(f*1.5,.2,'sawtooth',.06,.05)},d:()=>{tone(1250,.07,'sine');tone(1700,.12,'sine',.13,.06)},t:()=>tone(760,.1,'sine',.1),sum:()=>[1,1.25,1.5,2].forEach((k,i)=>tone(392*k,.22,'triangle',.12,i*.05)),bad:()=>{tone(180,.2,'sawtooth',.07);tone(130,.3,'sawtooth',.07,.12)},win:()=>[1,1.26,1.5,2,2.52].forEach((k,i)=>tone(523*k,.3,'triangle',.12,i*.09))};

const buzz=n=>{if(S.set.vib)try{navigator.vibrate?.(n)}catch{}};

/* 圖案 */
const hs=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)>>>0;return h};
const label=(t,f='#2b0a1c')=>{t=t.replace(/（.*/,'');return`<text x="31" y="77" text-anchor="middle" font-size="${t.length>5?9.6:t.length>4?11.4:13}" font-weight="900" font-family="Noto Sans TC,sans-serif" fill="${f}">${t}</text>`};
function jart(k){
  const i=JK.indexOf(k),h=(i*137.5)%360,h2=(h+130+i%5*20)%360,A=`hsl(${h} 70% 47%)`,D=`hsl(${h} 72% 34%)`,B=`hsl(${h2} 75% 56%)`,r=J[k][1];
  const hat=[`<path d="M17 27Q3 21 7 5Q21 6 31 20Q41 6 55 5Q59 21 45 27Z" fill="${A}"/><path d="M31 20Q41 6 55 5Q59 21 45 27H31Z" fill="${D}"/><circle cx="7" cy="6" r="4" fill="${B}"/><circle cx="55" cy="6" r="4" fill="${B}"/>`,
  `<path d="M17 27L33 1L45 27Z" fill="${A}"/><path d="M33 1L45 27H34Z" fill="${D}"/><circle cx="33" cy="4" r="4" fill="${B}"/><circle cx="28" cy="18" r="3" fill="${B}"/>`,
  `<path d="M20 24V6H42V24Z" fill="${A}"/><path d="M35 6H42V24H35Z" fill="${D}"/><path d="M11 22H51V27H11Z" fill="${D}"/><path d="M20 17H42V22H20Z" fill="${B}"/>`,
  `<circle cx="15" cy="22" r="10" fill="${A}"/><circle cx="47" cy="22" r="10" fill="${D}"/><circle cx="31" cy="13" r="12" fill="${A}"/>`,
  `<path d="M16 27V10L23 17L31 6L39 17L46 10V27Z" fill="${A}"/><path d="M31 6L39 17L46 10V27H31Z" fill="${D}"/><circle cx="31" cy="21" r="3" fill="${B}"/>`,
  `<path d="M13 26Q15 5 31 5Q47 5 49 26Z" fill="${A}"/><path d="M31 5Q47 5 49 26H34Z" fill="${D}"/><path d="M10 24H52V28H10Z" fill="${B}"/>`][i%6];
  const eye=[`<circle cx="25" cy="35" r="2.6"/><circle cx="37" cy="35" r="2.6"/>`,`<path d="M21 36q4-6 7 0M34 36q4-6 7 0" fill="none" stroke="#2b0a1c" stroke-width="2.3"/>`,`<path d="M25 30l2.6 5-2.6 5-2.6-5zM37 30l2.6 5-2.6 5-2.6-5z"/>`,`<path d="M21 35h8M37 31v8M33 35h8" stroke="#2b0a1c" stroke-width="2.3"/>`,`<circle cx="25" cy="35" r="4.4" fill="#fff" stroke="#2b0a1c" stroke-width="1.6"/><circle cx="37" cy="35" r="4.4" fill="#fff" stroke="#2b0a1c" stroke-width="1.6"/><circle cx="26" cy="36" r="1.7"/><circle cx="38" cy="36" r="1.7"/>`][(i*3+(i>>2))%5];
  const mo=[`<path d="M22 45Q31 57 40 45Z" fill="#c9302a"/>`,`<path d="M23 48Q33 53 40 44" fill="none" stroke="#c9302a" stroke-width="3" stroke-linecap="round"/>`,`<ellipse cx="31" cy="49" rx="4" ry="5" fill="#8d1a2a"/>`,`<path d="M23 50Q31 43 39 50" fill="none" stroke="#c9302a" stroke-width="3" stroke-linecap="round"/>`][(i>>1)%4];
  return`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V82H0Z" fill="hsl(${h2} 62% ${r>2?74:88}%)"/><path d="M4 66Q8 53 31 54Q54 53 58 66Z" fill="${B}"/><path d="M16 26H46V37Q46 56 31 56Q16 56 16 37Z" fill="#fff3ea"/><path d="M37 26H46V37Q46 56 31 56Q41 49 37 26Z" fill="#efd0c5"/>${hat}<g fill="#2b0a1c">${eye}</g><circle cx="31" cy="42" r="3.4" fill="${A}"/>${mo}<path d="M0 64H62V82H0Z" fill="#fff"/><path d="M0 64H62V66.5H0Z" fill="${RC[r]}"/>${label(J[k][0])}</svg>`;
}
function cart(k){
  const n=C[k][0],y=k[0],h=hs(k)%360;
  if(y=='p')return`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V82H0Z" fill="#141b46"/><g fill="#fff"><circle cx="9" cy="11" r="1"/><circle cx="51" cy="9" r="1.4"/><circle cx="54" cy="50" r="1"/><circle cx="8" cy="46" r="1.3"/></g><circle cx="31" cy="31" r="17" fill="hsl(${h} 66% 56%)"/><path d="M31 14A17 17 0 0 1 31 48Q42 32 31 14Z" fill="hsl(${h} 66% 40%)"/><ellipse cx="31" cy="32" rx="26" ry="6" fill="none" stroke="hsl(${(h+60)%360} 80% 74%)" stroke-width="2.4" transform="rotate(-16 31 32)"/><path d="M0 64H62V82H0Z" fill="#4fa8e8"/>${label(T[+k.slice(1)],'#0c1230')}</svg>`;
  const s=y=='s',bg=s?'#123a4a':'#5a2a86',fg=s?'#8df0e4':'#ffd98a';
  return`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V82H0Z" fill="${bg}"/><path d="M5 5H57V60H5Z" fill="none" stroke="${fg}" stroke-width="1.6"/><g stroke="${fg}" stroke-width="1.4">${[...Array(12)].map((_,i)=>`<path d="M31 11V${s?8:6}" transform="rotate(${i*30} 31 32)"/>`).join('')}</g><circle cx="31" cy="32" r="18" fill="${s?'#0b2531':'#3b1560'}"/><text x="31" y="41" text-anchor="middle" font-size="24" font-weight="900" font-family="Noto Sans TC,sans-serif" fill="${fg}">${n[0]}</text><path d="M0 64H62V82H0Z" fill="${fg}"/>${label(n)}</svg>`;
}
const pcol={arcana:'#7a3bb0',celestial:'#2c55b8',standard:'#c9302a',buffoon:'#d98a12',spectral:'#177a80'};
const part=p=>`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V82H0Z" fill="${pcol[p.k]}"/><path d="M0 0H62V9H0Z" fill="#ffffff55"/><path d="M0 0L5 5L10 0L15 5L20 0L25 5L31 0L36 5L41 0L46 5L51 0L57 5L62 0" fill="#fff"/><path d="M44 0H62V82H44Z" fill="#0002"/><circle cx="31" cy="36" r="18" fill="#fff"/><text x="31" y="45" text-anchor="middle" font-size="24" font-weight="900" font-family="Noto Sans TC,sans-serif" fill="${pcol[p.k]}">${PK[p.k][0][0]}</text>${label((PZ[p.z]||'')+PK[p.k][0],'#fff')}</svg>`;
const vart=i=>`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V34A7 7 0 0 0 62 48V82H0V48A7 7 0 0 0 0 34Z" fill="${i%2?'#e07020':'#e5a800'}"/><path d="M8 8H54V58H8Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><text x="31" y="42" text-anchor="middle" font-size="26" font-weight="900" font-family="Noto Sans TC,sans-serif" fill="#fff">${VO[i][0][0]}</text>${label(VO[i][0])}</svg>`;
const dart=k=>{const c=DK[k][2],n=Object.keys(DK).indexOf(k),p=[`<path d="M31 14L49 41L31 68L13 41Z"/>`,`<circle cx="31" cy="41" r="17"/>`,`<path d="M31 18L36 35L53 35L39 46L44 63L31 52L18 63L23 46L9 35L26 35Z"/>`,`<path d="M14 24H48V58H14Z"/>`,`<path d="M31 16Q52 41 31 66Q10 41 31 16Z"/>`][n%5];return`<svg viewBox="0 0 62 82" aria-hidden="true"><path d="M0 0H62V82H0Z" fill="#fff"/><path d="M4 4H58V78H4Z" fill="${c}"/><path d="M8 8H54V74H8Z" fill="none" stroke="#ffffff99" stroke-width="1.5"/><g fill="#ffffff44" stroke="#fff" stroke-width="1.5">${p}</g><text x="31" y="48" text-anchor="middle" font-size="19" font-weight="900" font-family="Noto Sans TC,sans-serif" fill="#fff">${DK[k][0][0]}</text></svg>`};
const ov=o=>(o.ed?`<span class="ov ${o.ed}"></span>`:'')+(o.db||o.hb?'<span class="ov dead"></span>':'');
const jin=j=>j.fd?'<span class="jb"></span>':jart(j.k)+ov(j)+`<span class="stk">${j.et?'<i>永</i>':''}${j.pe!=null?'<i>逝</i>':''}${j.rn?'<i>租</i>':''}</span>`;
const kin=c=>c.fd?'':(c.e=='stone'?'':`<b>${RK(c.r)}<small>${SU[c.s]+V}</small></b><i>${SU[c.s]+V}</i>`)+(c.e?`<span class="en">${EN[c.e][0]}</span>`:'')+(c.sl?`<span class="sl" style="background:${SL[c.sl][2]}"></span>`:'')+(c.ed?`<span class="ov ${c.ed}"></span>`:'');
const kcl=c=>'k'+(c.fd?' fd':c.e?' e-'+c.e:'')+(c.db&&!c.fd?' off':'');
const cname=c=>c.fd?'蓋著的牌':c.e=='stone'?'石頭牌':SN[c.s]+RK(c.r);
const cdesc=c=>[c.e&&EN[c.e][1],c.ed&&`${ED[c.ed][0]}：${ED[c.ed][1]}`,c.sl&&`${SL[c.sl][0]}：${SL[c.sl][1]}`,c.x&&`永久 +${c.x} 籌碼`,c.db&&'目前失效'].filter(Boolean).join('；');
const jdesc=(j,g)=>[J[j.k][3],J[j.k][4].cur&&g?`目前：${J[j.k][4].cur(j,g)}`:'',j.ed&&`${ED[j.ed][0]}：${ED[j.ed][1]}`,j.et&&'永恆：不能賣或摧毀',j.pe!=null&&(j.pe?`易逝：再 ${j.pe} 回合失效`:'易逝：已失效'),j.rn&&'租賃：每回合付 $3'].filter(Boolean).join('。')+'。';
const mini=cs=>`<span class="mini">${cs.map(c=>`<span style="--c:${SC[c.s]}">${c.e=='stone'?'石':RK(c.r)+SU[c.s]+V}</span>`).join('')}</span>`;

/* 可拖曳的牌列 */
class Row{
  constructor(el,o){Object.assign(this,o,{el,n:new Map,ids:[]});el.addEventListener('pointerdown',e=>this.down(e));el.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b&&!e.detail)this.tap(+b.dataset.id)})}
  wipe(){for(const b of this.n.values())b.remove();this.n.clear();this.ids=[]}
  sync(items){
    const ids=items.map(i=>i.id),from=this.from?.();let k=0;
    for(const[id,b]of this.n)if(!ids.includes(id)){this.n.delete(id);b.style.pointerEvents='none';if(b.classList.contains('gone')){setTimeout(()=>b.remove(),60);continue}b.style.transition='transform .28s ease-in,opacity .28s';b.style.transform+=' translateY(-70px) rotate(14deg)';b.style.opacity=0;setTimeout(()=>b.remove(),300)}
    for(const it of items){let b=this.n.get(it.id),nw=!b;if(nw){b=document.createElement('button');b.type='button';b.dataset.id=it.id;if(from)b.style.transform=from;this.el.append(b);this.n.set(it.id,b);b._d=k++}
      const s=it.cl+it.html;if(b._s!=s){const put=()=>{b.className=it.cl+(b.classList.contains('flip')?' flip':'');b.innerHTML=it.html;this.lay()};if(b._s&&!nw&&S.set.crt){b.classList.remove('flip');b.offsetWidth;b.classList.add('flip');setTimeout(put,150);setTimeout(()=>b.classList.remove('flip'),340)}else{b.className=it.cl;b.innerHTML=it.html}b._s=s}if(it.cur!=null)b.dataset.cur=it.cur;else delete b.dataset.cur;b.style.setProperty('--c',it.c||'');b.setAttribute('aria-label',it.al)}
    this.ids=ids;if(k&&from){this.el.offsetWidth;for(const b of this.n.values())if(b._d!=null){b.style.transitionDelay=b._d*45/S.set.sp+'ms';setTimeout(()=>b.style.transitionDelay='',600);if(this.deal)snd.deal(b._d);delete b._d}}
    this.lay();
  }
  lay(skip){
    const W=this.el.clientWidth,H=this.el.clientHeight,n=this.ids.length;if(!n||!W)return;const f=this.n.get(this.ids[0]),cw=f.offsetWidth,ch=f.offsetHeight,st=n>1?Math.min(cw+6,(W-cw)/(n-1)):0,x0=(W-cw-st*(n-1))/2;this.m={cw,ch,st,x0};
    this.ids.forEach((id,i)=>{const b=this.n.get(id),t=i-(n-1)/2;b.style.zIndex=i+1;const on=this.arc&&sel.includes(id);b.classList.toggle('sel',!!on);if(this.arc)b.setAttribute('aria-pressed',!!on);if(id==skip)return;
      const y=this.arc?H-ch-12+t*t*(this.arc/n)-(on?22:0):(H-ch)/2;b.style.transform=`translate(${x0+st*i}px,${y}px) rotate(${this.arc&&!on?t*(9/n):0}deg)`});
  }
  down(e){
    const b=e.target.closest('[data-id]');if(!b||busy||e.button)return;const id=+b.dataset.id;if(!this.n.has(id))return;const r=this.el.getBoundingClientRect(),br=b.getBoundingClientRect(),ox=e.clientX-br.left,oy=e.clientY-br.top,sx=e.clientX,sy=e.clientY;let mv=false,lx=sx,tilt=0;
    b.setPointerCapture(e.pointerId);
    const move=q=>{if(!mv&&Math.hypot(q.clientX-sx,q.clientY-sy)<7)return;mv=true;b.classList.add('drag');tilt=Math.max(-14,Math.min(14,tilt*.7+(q.clientX-lx)*1.2));lx=q.clientX;const x=q.clientX-r.left-ox,y=q.clientY-r.top-oy;b.style.transform=`translate(${x}px,${y}px) rotate(${tilt}deg) scale(1.08)`;
      const{x0,st}=this.m,i=this.ids.indexOf(id),k=st?Math.max(0,Math.min(this.ids.length-1,Math.round((x-x0)/st))):0;if(k!=i){this.ids.splice(i,1);this.ids.splice(k,0,id);this.lay(id);tone(300,.03,'square',.03)}};
    const up=q=>{b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);b.classList.remove('drag');if(mv){this.order(this.ids);this.lay()}else if(q.type=='pointerup')this.tap(id)};
    b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  }
}
let pt=null;addEventListener('pointerdown',e=>pt={x:e.clientX,y:e.clientY,t:Date.now()},true);
const fly=el=>()=>{if(!pt||Date.now()-pt.t>2500||!G().round)return'';const r=el.getBoundingClientRect();return`translate(${pt.x-r.left-30}px,${pt.y-r.top-40}px) scale(1.25)`};
/* 實戰存在 S.g，練習存在 S.pg，互不影響 */
const pr=()=>S.cur=='prun',G=()=>pr()?S.pg:S.g,setG=g=>pr()?S.pg=g:S.g=g,onrun=()=>S.tab=='play'||S.tab=='prun',mkP=(...a)=>{const g=newGame(...a);g.pr=1;return g};
const hand=new Row($('felt'),{arc:3.4,deal:1,from:()=>`translate(${$('felt').clientWidth+30}px,${$('felt').clientHeight*.55}px) rotate(24deg)`,tap(id){const g=G();if(sel.includes(id)){if(g.force==id&&g.phase=='play')return;sel=sel.filter(i=>i!=id);snd.un()}else{if(sel.length>4)return;sel.push(id);snd.sel();buzz(6)}hand.lay();preview()},order(ids){G().hand=ids.slice();S.by='';hint=null;save();preview()}});
const short=t=>/^[+×$]/.test(t)?t.split(/[ ，（]/)[0]:t.split(/[，（]/)[0].replace(/ /g,'').slice(0,6);
const jr=new Row($('jr'),{from:fly($('jr')),tap:id=>sheetJ(id),order(ids){const g=G();g.j=ids.map(i=>g.j.find(j=>j.id==i));g.j.sort((a,b)=>(b.pin|0)-(a.pin|0));this.ids=g.j.map(j=>j.id);hint=null;save();preview()}});
const cr=new Row($('cr'),{from:fly($('cr')),tap:id=>sheetC(id),order(ids){const g=G();g.con=ids.map(i=>g.con.find(j=>j.id==i));save()}});

/* 特效 */
const nodeOf=id=>document.querySelector(`#game [data-id="${id}"]`);
function pop(id,t,k,el){const b=el||nodeOf(id);if(!b)return;const r=b.getBoundingClientRect(),p=document.createElement('div');p.className='pop '+k;p.textContent=t;p.style.left=Math.max(34,Math.min(innerWidth-34,r.left+r.width/2))+'px';p.style.top=(k.includes('big')?r.top+r.height*.3:r.top<150?r.bottom+4:r.top-8)+'px';p.style.setProperty('--t',(k.includes('big')?1:.62)/Math.min(2,S.set.sp)+'s');$('fxl').append(p);setTimeout(()=>p.remove(),1000);if(!k.includes('big'))kick(b)}
const sparks=()=>{if(S.set.crt<1||$('fxl').childElementCount>40)return;for(const id of['hc','hm']){const r=$(id).getBoundingClientRect();for(let i=0;i<3;i++){const p=document.createElement('i');p.className='spk';p.style.cssText=`left:${r.left+Math.random()*r.width}px;top:${r.top+6}px;--x:${(Math.random()-.5)*50}px;--y:${-40-Math.random()*60}px;background:${['#ffd447','#ff8a1f','#ff5b4d'][i]}`;$('fxl').append(p);setTimeout(()=>p.remove(),650)}}};
const kick=(b,c='bump')=>{b.classList.remove(c);b.offsetWidth;b.classList.add(c)};
const nq=[];let nb=0;async function notice(a,b){nq.push([a,b]);if(nb)return;nb=1;while(nq.length){const[a,b]=nq.shift(),p=document.createElement('div');p.className='ntc';const s=document.createElement('small'),t=document.createElement('strong');s.textContent=a;t.textContent=b;p.append(s,t);lift();$('fxl').append(p);[523,659,784].forEach((f,i)=>tone(f,.18,'triangle',.1,i*.08));await new Promise(r=>setTimeout(r,2100));p.remove()}nb=0}
let tt;/* 說明開著時，提示要放進說明裡才不會被蓋住 */
const lift=()=>{const h=$('sheet').open?$('sheet'):document.body;if($('toast').parentElement!=h)h.append($('fxl'),$('toast'))};$('sheet').addEventListener('close',()=>document.body.append($('fxl'),$('toast')));
const toast=t=>{lift();$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),1800)};
function levelUp(a,b,c,dn){const p=document.createElement('div');p.className='lvp'+(dn?' dn':'');for(const t of[a,b,c]){const q=document.createElement('div');q.textContent=t;p.append(q)}p.style.setProperty('--t',1.1/Math.min(2.5,S.set.sp)+'s');$('fxl').append(p);setTimeout(()=>p.remove(),1200);if(dn)snd.bad();else[0,4,7,12].forEach((k,i)=>tone(440*2**(k/12),.14,'triangle',.12,i*.07/Math.min(2,S.set.sp)))}
async function flush(){const l=FX;FX=[];const lv=l.filter(f=>f.lv!=null);if(lv.length>3){levelUp('所有牌型',`${lv[0].b>lv[0].a?'+':''}${lv[0].b-lv[0].a} 級`,'');await sleep(900)}for(const f of l.filter(f=>f.lv==null||lv.length<4).slice(0,14)){if(f.lv!=null){if(f.a!=f.b){const n=f.b-f.a;levelUp(T[f.lv],`${f.a} → ${f.b} 級`,`籌碼 ${n>0?'+':''}${n*UC[f.lv]}　倍率 ${n>0?'+':''}${n*UM[f.lv]}`,n<0);await sleep(900)}continue}const nd=f.id&&nodeOf(f.id);if(f.kill){if(nd){nd.classList.add('gone');snd.bad();await sleep(200)}continue}if(nd)pop(f.id,f.t,'t');else if(!f.id)toast(f.t);else continue;snd.t();await sleep(l.length>5?130:260)}}
const live_=(f)=>{ON=CR.emit;try{return f()}finally{ON=null}};
async function act(fn,snap){
  if(busy)return;busy=true;hint=null;adv=null;tok++;const g=G();if(snap)push();FX=[];
  try{const e=live_(()=>inG(g,()=>fn(g)));CR.state(g);if(typeof e=='string'){toast(e);snd.bad();if(snap)un.pop()}await flush()}finally{busy=false;const g=G();sel=sel.filter(i=>g.hand.includes(i));sortH();render()}
}
const push=()=>{un.push(JSON.stringify(G()));if(un.length>25)un.shift()};
const sortH=()=>{const g=G();if(!S.by)return;const o=i=>{const c=byId(g,i);return S.by=='s'?c.s*20-c.r:-c.r*4+c.s};g.hand.sort((a,b)=>o(a)-o(b))};

const gname=g=>g.ch!=null?`挑戰：${CH[g.ch].n}`:`${DK[g.deck][0]}・${ST[g.stake][0]}`;
function record(g,w){if(g.pr)return;const s=S.st;if(g.rec!=1){s.runs++;g.rec=1}s.ante=Math.max(s.ante,g.ante);if(g.best)s.best=Math.max(s.best,g.best.v);if(w){if(!g.cheat&&!g.a0)s.wins++;CR.win(g)}else CR.lose(g)}
const summary=g=>{const m=Math.max(...g.pc);return`<div class="cash">${[['最高一手',g.best?`${T[g.best.t]} ${fmt(g.best.v)}`:'–'],['最常打',m?`${T[g.pc.indexOf(m)]} ${m} 次`:'–'],['到達',`底注 ${g.ante}・第 ${g.round} 回合`],['出牌命中率',g.eff.length?Math.round(g.eff.reduce((a,c)=>a+c,0)/g.eff.length*100)+'%':'–'],...(g.stt?[['打出／棄掉',`${g.stt.cp}／${g.stt.cd} 張`],['購買／重抽',`${g.stt.cb}／${g.stt.rr} 次`],...(g.pr?[]:[['新收藏',g.stt.nw]])]:[]),...(g.phase=='over'?[['敗給',['小盲注','大盲注',BO[g.boss][0]][g.bl]]]:[]),['種子碼',g.seed||'–']].map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>${!g.pr&&S.st.runs>2&&Date.now()-(S.bk?.at||0)>7*864e5?`<div class="r" style="margin-top:10px"><span class="soft x">上次備份：${ago(S.bk?.at)}${since()}</span><button id="b-bk2" data-a="bk">備份紀錄</button></div>`:''}`};
/* 面板 */
function hudHTML(g){
  const pl=g.phase=='play'||g.phase=='over',gl=pl?g.goal:0;
  return`<div><h2>${pl||g.phase=='blind'?`底注 ${g.ante}${g.ante>8?'':'/8'}・${['小盲注','大盲注',BO[g.boss][0]][g.bl]}`:`底注 ${g.ante}・${{shop:'商店',pack:'補充包',cash:'結算',win:'勝利'}[g.phase]||''}`}</h2><span class="goal">${pl?`目標 <b class="n">${fmt(gl)}</b>`:`第 ${g.round} 回合・${gname(g)}`}</span></div><div id="pts" class="n">${pl?fmt(g.pts):''}</div>
  ${pl?`<div class="bar"><i id="pb" style="width:${Math.min(100,g.pts/gl*100)}%"></i></div>${g.bl==2?`<div class="bossl">${g.off?'頭目效果已取消':BO[g.boss][1]}</div>`:''}<div class="cm"><span id="hn">選牌</span><span class="n" id="hc">0</span>×<span class="n" id="hm">0</span></div>`:''}
  <div class="cnt"><span>出牌 <b>${pl?g.hands:hper(g)}</b></span><span>棄牌 <b>${pl?g.disc:dper(g)}</b></span><span>金錢 <b id="mny">$${fmt(g.money)}</b></span>${pr()?`<span>命中率 <b>${g.eff.length?Math.round(g.eff.reduce((a,c)=>a+c,0)/g.eff.length*100)+'%':'–'}</b></span>`:`<span>回合 <b>${g.round}</b></span>`}</div>`;
}
function preview(){
  const g=G();if(!onrun())return;let warn='';const cs=H(g).filter(c=>sel.includes(c.id));
  if(g.phase=='play'&&$('hn')){
    if(cs.length&&!cs.some(c=>c.fd)){const t=evalHand(cs,flags(g)).t,L=g.lv[t]-1;$('hn').textContent=`${tn(t,cs)} ${L+1}級`;const b=bossKey(g);warn=b=='psychic'&&cs.length<5||b=='eye'&&g.used.includes(t)||b=='mouth'&&g.used.length&&g.used[0]!=t?'頭目限制：這手會是 0 分':pr()&&b=='ox'&&t==g.ox?'這手會讓金錢歸零':'';$('hc').textContent=fmt(BC[t]+UC[t]*L);$('hm').textContent=fmt(BM[t]+UM[t]*L)}else{$('hn').textContent=cs.length?'？？？':'選牌';$('hc').textContent=$('hm').textContent='0'}
    $('b-play').disabled=!cs.length;$('b-disc').disabled=!cs.length||!g.disc;
  }
  const d=$('cdsc');if(d){const l=cs.map(c=>[c,c.fd?'':cdesc(c)]).filter(x=>x[1]);d.innerHTML=l.slice(-1).map(([c,t])=>`${cname(c)}　${t}`).join('');if(warn)d.innerHTML=`<strong style="color:var(--gold)">${warn}</strong>`}
}
const cell=(top,name,txt,btn)=>`<div class="it"><div class="top">${top}<div><h3>${name}</h3></div></div><p class="soft">${txt}</p><div class="r">${btn}</div></div>`;
const xart=x=>x.t=='j'?`<div class="art">${jin(x.o)}</div>`:x.t=='k'?`<div class="${kcl(x.o)}" style="--c:${SC[x.o.s]}">${kin(x.o)}</div>`:`<div class="art">${cart(x.o.k)}</div>`;
const xname=x=>x.t=='j'?`${J[x.o.k][0]}<br><span class="soft" style="font-weight:400">${RAR[J[x.o.k][1]]}</span>`:x.t=='k'?cname(x.o):`${C[x.o.k][0]}<br><span class="soft" style="font-weight:400">${kind(x.o.k)}</span>`;
const xtxt=(x,g)=>x.t=='j'?jdesc(x.o,g):x.t=='k'?cdesc(x.o)||'加入牌組':C[x.o.k][1];
let stk='',sl='',slk='';
/* 實戰的桌面：商店和補充包都是一排牌，點了才看說明 */
const sc=(id,name,art,price,ok)=>`<button class="sc${sl==id?' on':''}" id="s-${id}" data-a="ss:${id}" aria-pressed="${sl==id}" aria-label="${name}${price!=null?` ${price} 元`:''}">${price!=null?`<span class="pr${ok?'':' no'}">$${price}</span>`:''}${art}</button>`;
const xn=x=>x.t=='j'?J[x.o.k][0]:x.t=='k'?cname(x.o):C[x.o.k][0];
const spec=(n,t,b)=>`<div class="spec"><h3>${n}</h3><p>${t}</p><div class="r">${b}</div></div>`;
function shopReal(g){
  const s=g.shop,k=sl[0],i=+sl[1];let sp='';
  if(k=='i'&&s.it[i]){const x=s.it[i],c=itCost(g,x),ok=can(g,c)?'':'disabled';sp=spec(xname(x),xtxt(x,g),`<button class="go x" id="b-b${i}" data-a="buy:${i}" ${ok}>買 $${c}</button>${x.t=='c'&&!C[x.o.k][3]?`<button class="x" id="b-u${i}" data-a="buyuse:${i}" ${ok}>買來用</button>`:''}`)}
  if(k=='v'&&s.v[i]!=null)sp=spec(VO[s.v[i]][0]+'<br><span class="soft" style="font-weight:400">優惠券</span>',VO[s.v[i]][1],`<button class="go x" id="b-v${i}" data-a="buyv:${i}" ${can(g,vCost(g))?'':'disabled'}>兌換 $${vCost(g)}</button>`);
  if(k=='p'&&s.pk[i]){const p=s.pk[i];sp=spec((PZ[p.z]||'')+PK[p.k][0],`${PK[p.k][2][p.z]} 張${PK[p.k][1]}，選 ${p.z==2?2:1} 張`,`<button class="go x" id="b-p${i}" data-a="buyp:${i}" ${can(g,pkCost(g,p))?'':'disabled'}>打開 $${pkCost(g,p)}</button>`)}
  return`<div class="box shop"><div class="shl${s.it.length>2?' w3':''}"><div class="sbt"><button class="red" id="b-leave" data-a="leave">下一<br>回合</button><button class="grn" id="b-re" data-a="reroll" ${can(g,rrCost(g))?'':'disabled'}>重抽<br><b>$${rrCost(g)}</b></button></div><div class="scs">${s.it.map((x,i)=>x?sc('i'+i,xn(x),xart(x),itCost(g,x),can(g,itCost(g,x))):'').join('')||'<span class="soft">賣完了</span>'}</div></div>
    <div class="shl b"><div class="scs">${s.v.map((v,i)=>sc('v'+i,VO[v][0],`<div class="art">${vart(v)}</div>`,vCost(g),can(g,vCost(g)))).join('')||'<span class="soft">沒有優惠券</span>'}</div><div class="scs">${s.pk.map((p,i)=>p?sc('p'+i,(PZ[p.z]||'')+PK[p.k][0],`<div class="art">${part(p)}</div>`,pkCost(g,p),can(g,pkCost(g,p))):'').join('')||'<span class="soft">補充包賣完了</span>'}</div></div>${sp||'<p class="soft hintp">點一張牌看說明</p>'}</div>`}
function packReal(g){
  const p=g.pack,i=sl[0]=='t'?+sl[1]:-1,x=p.it[i];
  return`<div class="box shop"><div class="r" style="margin-bottom:10px"><div class="x"><h2 style="margin:0">${(PZ[p.z]||'')+PK[p.k][0]}</h2><span class="soft">選 ${p.pick} 張</span></div><button id="b-sp" data-a="skippack">跳過</button></div><div class="scs w${p.it.length>4?' n5':''}">${p.it.map((x,i)=>x?sc('t'+i,xn(x),xart(x)):'').join('')}</div>${x?spec(xname(x),xtxt(x,g),`<button class="go x" id="b-t${i}" data-a="take:${i}">${x.t=='c'?'使用':'選這張'}</button>`):'<p class="soft hintp">點一張牌看說明</p>'}</div>`}
function blindReal(g){
  const tag=b=>g.tg[b]=='orbital'?T[g.orb[b]]+'升 3 級':TG[g.tg[b]][1];
  return`<div class="bls">${[0,1,2].map(b=>{const cur=b==g.bl,rw=reward(g,b);return`<div class="blc${cur?' cur':b<g.bl?' past':''}">${cur?`<button class="go" id="b-start" data-a="start">選擇</button>`:`<span class="st">${b<g.bl?(g.done[b]=='skip'?'已跳過':'已擊敗'):'即將到來'}</span>`}<h3>${['小盲注','大盲注',BO[g.boss][0]][b]}</h3><div class="tok" style="background:${['#2f6fe0','#e5a800','#d8322f'][b]}">${['小','大',BO[g.boss][0][0]][b]}</div>${b==2?`<p class="be">${BO[g.boss][1]}</p>`:''}<span class="soft">至少得分</span><b class="n tg${fmt(goalOf(g,b)).length>8?' lg':''}">${fmt(goalOf(g,b))}</b><span class="soft">獎勵 <b class="rw">${rw?'$'.repeat(rw):'無'}</b></span>${b<2&&b>=g.bl?`<div class="skp"><span class="soft">${cur?'或跳過，拿':'跳過可拿'}</span><strong>${TG[g.tg[b]][0]}</strong><span class="soft">${tag(b)}</span>${cur?'<button class="red" id="b-skip" data-a="skip">跳過盲注</button>':''}</div>`:''}</div>`}).join('')}</div>`}
function stageHTML(g){
  if(!pr()&&g.phase=='shop')return shopReal(g);if(!pr()&&g.phase=='pack')return packReal(g);
  if(g.phase=='blind')return(g.round||g.bl?'':`<div class="box r" style="margin-bottom:9px;flex-wrap:nowrap"><div class="art">${g.ch!=null?dart('red'):dart(g.deck)}</div><div class="x"><h3>${gname(g)}</h3><span class="soft">${g.ch!=null?CH[g.ch].d:DK[g.deck][1]}</span></div><button class="go" id="b-pick" data-a="newsheet">換牌組</button></div>`)+(!pr()?blindReal(g):[0,1,2].map(b=>{const n=['小盲注','大盲注',BO[g.boss][0]][b],cur=b==g.bl;return`<div class="box bl${b<g.bl?' past':''}"><div class="tok" style="background:${['#2f6fe0','#e5a800','#d8322f'][b]}">${['小','大',BO[g.boss][0][0]][b]}</div><div><h3>${n}</h3><span class="soft">目標 <b class="n" style="color:#fff">${fmt(goalOf(g,b))}</b>・獎金 $${reward(g,b)}${b==2?`<br>${BO[g.boss][1]}`:''}</span></div>${cur?`<button class="go" id="b-start" data-a="start">挑戰</button>`:`<span class="soft">${b<g.bl?(g.done[b]=='skip'?'已跳過':'已過關'):'下一關'}</span>`}${b<2&&b>=g.bl?`<div class="skip"><span class="soft">${TG[g.tg[b]][0]}：${g.tg[b]=='orbital'?T[g.orb[b]]+'升 3 級':TG[g.tg[b]][1]}</span>${cur?'<button id="b-skip" data-a="skip">跳過</button>':''}</div>`:''}</div>`}).join(''))+(vou(g,28)&&(vou(g,29)||!g.rr)?`<button id="b-rb" data-a="rrb">花 $10 重抽頭目</button>`:'');
  if(g.phase=='cash')return`<div class="box cash"><h2>過關！${fmt(g.pts)} 分</h2>${g.cash.map((r,i)=>`<div style="animation-delay:${i*.16}s"><span>${r[0]}</span><b>$${r[1]}</b></div>`).join('')}${g.goldin?`<p class="soft" style="margin:8px 0 0">黃金牌的 $${g.goldin} 已經先入帳，也算進利息。</p>`:''}<button class="go" style="width:100%;margin-top:10px;min-height:52px" id="b-cash" data-a="cash">領取 $${g.cash.reduce((a,r)=>a+r[1],0)}</button></div>`;
  if(g.phase=='win')return`<div class="box"><h2>通關！八個底注全破了</h2><p>${gname(g)}</p>${summary(g)}<br><div class="r"><button class="go" id="b-end" data-a="endless">繼續無盡模式</button><button id="b-new" data-a="newsheet">開新局</button></div></div>`;
  if(g.phase=='over')return`<div class="box"><h2>差 ${fmt(Math.max(0,g.goal-g.pts))} 分，${pr()?'沒過關':'這局結束'}</h2><p>${pr()?'退回剛才的選擇再試一次，或重打這一關。':'想知道哪裡可以打得更好，把這一關拿去練習：同樣的牌、同樣的小丑，可以退回和問教練。'}</p>${pr()?'':`<div class="r"><button class="go x" id="b-new" data-a="newsheet">開新局</button><button class="x" id="b-topr" data-a="topr" ${S.snap?.play?'':'disabled'}>練習這一關</button></div>${summary(g)}</div>`}${!pr()?'':`<div class="r"><button class="go" id="b-un2" data-a="undo" ${un.length?'':'disabled'}>退回上一步</button><button id="b-retry" data-a="retry" ${S.snap?.prun?'':'disabled'}>重打這關</button><button id="b-new" data-a="newsheet">開新局</button></div>${summary(g)}</div>`}`;
  if(g.phase=='shop'){const s=g.shop;return`<div class="box"><div class="r" style="margin-bottom:8px"><button class="go x" id="b-leave" data-a="leave">下一關</button><button class="red x" id="b-re" data-a="reroll" ${can(g,rrCost(g))?'':'disabled'}>重抽 $${rrCost(g)}</button></div>
    <div class="g">${s.it.map((x,i)=>x?cell(xart(x),xname(x),xtxt(x,g),`<button class="go" id="b-b${i}" data-a="buy:${i}" ${can(g,itCost(g,x))?'':'disabled'}>$${itCost(g,x)} 買</button>${x.t=='c'&&!C[x.o.k][3]?`<button id="b-u${i}" data-a="buyuse:${i}" ${can(g,itCost(g,x))?'':'disabled'}>買來用</button>`:''}`):'').join('')}
    ${s.v.map((v,i)=>cell(`<div class="art">${vart(v)}</div>`,`${VO[v][0]}<br><span class="soft" style="font-weight:400">優惠券</span>`,VO[v][1],`<button class="go" id="b-v${i}" data-a="buyv:${i}" ${can(g,vCost(g))?'':'disabled'}>$${vCost(g)} 兌換</button>`)).join('')}
    ${s.pk.map((p,i)=>p?cell(`<div class="art">${part(p)}</div>`,(PZ[p.z]||'')+PK[p.k][0],`${PK[p.k][2][p.z]} 張${PK[p.k][1]}選 ${p.z==2?2:1} 張`,`<button class="go" id="b-p${i}" data-a="buyp:${i}" ${can(g,pkCost(g,p))?'':'disabled'}>$${pkCost(g,p)} 打開</button>`):'').join('')}</div><p class="soft" style="margin:10px 0 0">底注 ${g.ante} 的頭目：${BO[g.boss][0]}，${BO[g.boss][1]}</p></div>`}
  if(g.phase=='pack'){const p=g.pack;return`<div class="box"><div class="r" style="margin-bottom:8px"><h2 class="x" style="margin:0">${(PZ[p.z]||'')+PK[p.k][0]}：再選 ${p.pick} 張</h2><button id="b-sp" data-a="skippack">跳過</button></div><div class="g">${p.it.map((x,i)=>x?cell(xart(x),xname(x),xtxt(x,g),`<button class="go" id="b-t${i}" data-a="take:${i}">${x.t=='c'?'使用':'選這張'}</button>`):'').join('')}</div></div>`}
  return'';
}
function render(){
  const f=document.activeElement?.id,pl=onrun(),nv=S.tab=='play'?'play':S.tab=='ref'&&!S.pick?'ref':'prac';for(const t of['play','prac','ref'])t==nv?$('t-'+t).setAttribute('aria-current','page'):$('t-'+t).removeAttribute('aria-current');
  document.body.classList.toggle('prac',nv=='prac');$('subn').hidden=nv!='prac';$('subn').innerHTML=nv=='prac'?[['prun','練習局'],['find','找牌'],['calc','算分']].map(([k,n])=>`<button id="n-t${k}" data-a="tab:${k}" aria-pressed="${k==S.tab||k=='prun'&&S.tab=='ref'}">${n}</button>`).join(''):'';
  $('game').hidden=!pl;$('page').hidden=pl;
  if(pl){const g=G();if(g.phase=='play'&&g.force&&!sel.includes(g.force))sel.push(g.force);
    $('hud').className='box';$('game').classList.toggle('pk',g.phase=='pack');$('hud').innerHTML=hudHTML(g);
    jr.sync(g.j.map(j=>({id:j.id,cl:'jc',html:jin(j),cur:!pr()||j.fd||j.db||!J[j.k][4].cur?null:short(J[j.k][4].cur(j,g)),al:j.fd?'蓋著的小丑':J[j.k][0]})));cr.sync(g.con.map(c=>({id:c.id,cl:'jc',html:cart(c.k)+ov(c),al:C[c.k][0]})));
    $('jn').textContent=`小丑 ${g.j.filter(j=>j.ed!='neg').length}/${g.js}`;$('cn').textContent=`消耗牌 ${g.con.filter(c=>c.ed!='neg').length}/${g.cs}`;
    document.body.style.setProperty('--dk',DK[g.deck][2]);$('tags').innerHTML=g.tags.map((t,i)=>`<button id="tg-${i}" data-a="tag:${t}">${TG[t][0]}</button>`).join('');$('tags').hidden=!g.tags.length;{const q=g.phase+(g.phase=='shop'?g.round+'/'+g.shop.re+'/'+g.shop.fr+g.shop.it.map(x=>+!!x)+g.shop.v.length+g.shop.pk.map(x=>+!!x):g.phase=='pack'?g.pack.k+g.pack.pick:'');if(q!=slk)sl='';slk=q}$('stage').innerHTML=stageHTML(g);{const k=g.phase=='pack'?'p'+g.pack.it.find(Boolean)?.o.id+g.pack.k+g.pack.pick:g.phase=='shop'?'s'+g.round+'/'+g.shop.re+'/'+g.shop.fr:g.phase+g.ante+g.bl;$('stage').classList.toggle('fresh',k!=stk&&!(g.phase=='pack'&&!g.pack.it.every(Boolean)));stk=k}const ft=g.phase=='play'||g.phase=='pack'&&g.hand.length>0;$('felt').hidden=!ft;
    hand.sync(ft?H(g).map(c=>({id:c.id,cl:kcl(c),html:kin(c),c:SC[c.s],al:cname(c)+(c.db?'，失效':'')})):[]);
    $('acts').innerHTML=(ft?'<div id="cdsc" class="soft" style="text-align:center;min-height:21px"></div>':'')+(g.phase=='play'?`<div class="act"><button class="go" id="b-play" data-a="play">出牌</button><div><button id="b-sr" data-a="sort:r">點數</button><button id="b-ss" data-a="sort:s">花色</button></div><button class="red" id="b-disc" data-a="disc">棄牌</button></div>`:'')+
    `<div class="tools">${pr()&&g.phase=='play'?`<button id="b-hint" data-a="hint">教練</button><button id="b-un" data-a="undo" ${un.length?'':'disabled'}>退回</button>`:''}${pr()&&g.phase=='shop'?'<button class="go" id="b-adv" data-a="advise">商店教練</button>':''}<button id="b-deck" data-a="deck"><span class="dki"></span>牌庫 ${g.cards.filter(c=>c.l=='d').length}</button><button id="b-info" data-a="info">牌型</button>${pr()&&g.phase!='pack'?'<button id="b-box" data-a="box">調整</button>':''}<button id="b-menu" data-a="menu">設定</button></div>`;
    {const boss=g.bl==2&&(g.phase=='play'||g.phase=='over');BG.set(pr()&&['blind','play','cash'].includes(g.phase)?boss?'pboss':'prac':g.phase=='play'?boss?'boss':'play':g.phase=='cash'?'play':g.phase);MUS.mode(boss?'boss':g.phase=='pack'?({tarot:'arc',spectral:'arc',planet:'cel'}[g.pack.k]||'shop'):g.phase=='shop'?'shop':'blind')}
    $('coach').innerHTML=(g.phase=='shop'&&adv?advHTML(g):'')+(hint?coachHTML(g):'')+(pr()&&g.last&&(g.phase=='play'||g.phase=='over'||g.phase=='cash')?lastHTML(g):'');preview();
  }else{BG.set(nv=='prac'?'prac':'blind');$('page').innerHTML={find:vFind,calc:vCalc,ref:vRef}[S.tab]();if(S.tab=='find')fpv();if(S.tab=='ref')for(const b of $('page').querySelectorAll('.chips [aria-pressed=true]')){const c=b.parentElement;c.scrollLeft=b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2}}
  if(f&&document.activeElement?.id!=f)$(f)?.focus({preventScroll:true});save();
}
const lastHTML=g=>{const l=g.last;return`<div class="box"><div class="r"><span class="x"><strong>上一手 ${l.nm||T[l.t]}：${fmt(l.v)}</strong>${l.no?'（受頭目限制不計分）':''}</span><button id="b-log" data-a="log">計分過程</button></div>${l.b?`<p class="soft" style="margin:6px 0 0">當時最高是${T[l.b.t]} ${mini(l.b.cs)} 約 <b>${fmt(l.b.v)}</b></p>`:''}</div>`};

/* 出牌動畫 */
async function doPlay(){
  const g=G();if(busy||!sel.length)return;busy=true;hint=null;tok++;push();
  const h=H(g),fd=h.some(c=>c.fd),ids=h.filter(c=>sel.includes(c.id)).map(c=>c.id);let bst=null,mine=null;
  if(!fd&&h.length<13){bst=plays(g,h)[0];mine=sim(g,h.filter(c=>ids.includes(c.id)),h.filter(c=>!ids.includes(c.id)));const need=g.goal-g.pts,e=mine.v>=need||!bst.v?1:Math.min(1,mine.v/bst.v);g.eff.push(e);if(e<1)bst={t:bst.t,v:bst.v,cs:h.filter(c=>bst.ids.includes(c.id)).map(c=>({...c}))};else bst=null}
  const p0=g.pts,m0=g.money,nm={};for(const c of h)nm[c.id]=cname(c);for(const j of g.j)nm[j.id]=J[j.k][0];for(const c of g.con)nm[c.id]=C[c.k][0];
  const nodes=ids.map(i=>hand.n.get(i));FX=[];const s=live_(()=>inG(g,()=>playHand(g,ids)));s.nm=tn(s.t,s.cs);sel=[];FX=FX.filter(f=>!f.kill||!s.ev.some(e=>e.brk&&e.id==f.id));
  g.last={t:s.t,nm:s.nm,v:s.v,no:s.no,b:bst,log:s.ev.slice(0,150).map(e=>[e.k=='h'?`${s.nm} ${e.lv}級`:e.k=='b'?'等離子平衡':(nm[e.id]||'')+(e.on?`（${nm[e.on]}）`:'')+' '+{c:'+'+f2(e.n),m:`+${f2(e.n)} 倍`,x:`×${f2(e.n)}`,d:`+$${e.n}`,t:e.n}[e.k],e.c,e.m])};save();
  try{
    for(const i of ids)hand.n.delete(i);hand.ids=hand.ids.filter(i=>g.hand.includes(i)||hand.n.has(i));hand.lay();
    const W=$('felt').clientWidth,cw=nodes[0].offsetWidth,st=Math.min(cw+8,(W-cw)/Math.max(1,nodes.length-1)),x0=(W-cw-st*(nodes.length-1))/2;
    nodes.forEach((b,i)=>{b.classList.remove('sel');b.style.transform=`translate(${x0+i*st}px,26px)`;const c=byId(g,ids[i]);if(b.classList.contains('fd')&&c){b.className=kcl(c);b.innerHTML=kin(c)}});snd.deal(0);await sleep(300);
    const sc=new Set(s.sc.map(c=>c.id));nodes.forEach((b,i)=>{if(!s.no&&sc.has(ids[i])){b.style.transform=`translate(${x0+i*st}px,14px)`;snd.deal(i)}else b.style.opacity=.55});
    $('hn').textContent=s.nm;await sleep(260);
    if(s.no){toast('不符合頭目限制，這手 0 分');snd.bad();await sleep(700)}
    let n=0,mny=m0;const need=g.goal-p0,N=s.ev.length;
    for(const e of s.ev){
      if(e.c!=null){$('hc').textContent=f2(e.c);$('hm').textContent=f2(e.m);if(e.c*e.m>=need){$('hud').classList.add('hot');sparks()}}
      if(e.k=='h'){kick($('hc'));kick($('hm'));snd.c(0);await sleep(240);continue}
      if(e.k=='b'){toast('籌碼與倍率平衡');snd.x(n);await sleep(400);continue}
      const tx={c:'+'+f2(e.n),m:`+${f2(e.n)} 倍`,x:`×${f2(e.n)}`,d:`+$${e.n}`,t:e.n}[e.k];
      if(e.on){pop(e.on,tx,e.k);const q=nodeOf(e.id);if(q)kick(q)}else pop(e.id,tx,e.k);
      if(e.k=='c')kick($('hc'));if(e.k=='m'||e.k=='x')kick($('hm'));buzz(e.k=='x'?14:5);if(e.k=='d'){mny+=e.n;$('mny').textContent='$'+fmt(mny)}
      if(e.brk){const q=nodeOf(e.id);if(q)q.style.opacity=0}
      (snd[e.k]||snd.t)(n++);await sleep(Math.max(N>60?45:80,(e.k=='x'?330:290)-n*7));
    }
    await flush();
    if(s.v){$('hn').textContent=s.nm;pop(0,fmt(s.v),'big',$('felt'));buzz([20,30,30]);kick($('game'),'shk');snd.sum();await sleep(330);const t0=performance.now(),D=460/S.set.sp;$('pb').style.width=Math.min(100,g.pts/g.goal*100)+'%';await new Promise(r=>{const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/D));$('pts').textContent=fmt(p0+(g.pts-p0)*(1-(1-k)**3));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f);setTimeout(r,D+400)});await sleep(200)}
  }catch(e){console.error(e)}
  nodes.forEach((b,i)=>{b.style.transitionDelay=i*30+'ms';b.style.transform=`translate(${$('felt').clientWidth+60}px,-30px) rotate(40deg)`;setTimeout(()=>b.remove(),420)});
  const r=live_(()=>inG(g,()=>afterHand(g)));CR.state(g);await flush();if(r=='over')record(g,0);if(g.beat)record(g,1);if(r=='cash'){snd.win();g.cash.forEach((_,i)=>tone(900+i*90,.07,'sine',.09,.5+i*.16))}if(r=='over')snd.bad();busy=false;sortH();render();
}

/* 教練 */
async function coach(){
  const g=G(),h=H(g),me=++tok;if(h.some(c=>c.fd)){toast('有蓋著的牌，教練看不到，要靠你自己記');return}if(h.length>12){toast('手牌太多，教練算不完');return}
  const ps=plays(g,h),need=g.goal-g.pts,seen={},top=[];for(const p of ps){if(!seen[p.t]){seen[p.t]=1;top.push(p)}if(top.length==3)break}
  hint={top,need};render();$('coach').scrollIntoView({block:'nearest',behavior:'smooth'});if(ps[0].v>=need||!g.disc)return;const pile=g.cards.filter(c=>c.l=='d');if(!pile.length)return;
  hint.busy=1;render();const q=JSON.parse(JSON.stringify(g));q.disc--;q.left=pile.length;q.F_=flags(q);
  let L=subs(h.length).filter(([a])=>!g.force||a.some(i=>h[i].id==g.force));if(L.length>220)L=shuf(L.slice()).slice(0,160);L=L.map(([a,b])=>({a,b,v:0,n:0}));const ser=bossKey(g)=='serpent';
  let lt=performance.now();const end=lt+7000,go=async(l,N)=>{for(let k=0;k<N;k++){const d=shuf(pile.slice());for(const o of l){o.v+=bestV(q,o.b.map(j=>h[j]).concat(d.slice(0,ser?3:o.a.length)));o.n++;if(performance.now()-lt>14){await new Promise(r=>setTimeout(r));lt=performance.now();if(me!=tok)return 1;}}if(performance.now()>end&&k)break}l.sort((p,q)=>q.v/q.n-p.v/p.n)};
  if(await go(L,2))return;L=L.slice(0,16).map(o=>({...o,v:0,n:0}));if(await go(L,9))return;L=L.slice(0,4).map(o=>({...o,v:0,n:0}));if(await go(L,36))return;
  if(me!=tok||!hint)return;hint.busy=0;hint.dis={ids:L[0].a.map(i=>h[i].id),v:L[0].v/L[0].n};render();$('coach').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function coachHTML(g){
  const h=hint,b=h.top[0],pk=ids=>mini(H(g).filter(c=>ids.includes(c.id))),r=(id,ids,l,v)=>`<div class="r"><span class="x">${l} ${pk(ids)}</span><b>${v}</b><button class="go" id="${id}" data-a="sel:${ids.join('.')}">選取</button></div>`,sd=h.dis&&h.dis.v>b.v*1.1&&b.v<h.need;
  const t=b.v>=h.need?'<h2>直接出牌，這手就過關</h2>':h.busy?'<h2>教練正在試算棄牌…</h2>':sd?`<h2>先棄牌</h2><p>現在最高約 ${fmt(b.v)}，換掉這些牌後平均約 ${fmt(h.dis.v)}。</p>`:`<h2>出最高分這手</h2><p>還差 ${fmt(h.need)}，剩 ${g.hands} 手，平均每手要 ${fmt(Math.ceil(h.need/g.hands))}。</p>`;
  const d=h.dis?r('h-d',h.dis.ids,'棄',`約 ${fmt(h.dis.v)}`):'';return`<div class="box tip" style="margin-bottom:9px">${t}${sd?d:''}${h.top.map((p,i)=>r('h-'+i,p.ids,T[p.t],fmt(p.v))).join('')}${sd?'':d}<span class="soft">機率效果用平均值，棄牌用隨機試算，只看下一手。</span></div>`;
}

/* 商店教練 */
let adv=null;
async function advise(){const g=G(),me=++tok;adv={busy:1};render();const r=await shopAdvice(g,()=>me==tok&&G()==g&&g.phase=='shop');if(me!=tok||!r)return;adv=r;render();$('coach').scrollIntoView({block:'nearest',behavior:'smooth'})}
function advHTML(g){if(adv.busy)return'<div class="box"><h2>教練正在試算每樣東西…</h2></div>';const b=adv.out.filter(o=>o.p>.08&&o.can&&o.fit&&g.shop.it[o.i]).sort((x,y)=>y.p-x.p)[0],n=adv.need;
  return`<div class="box tip"><h2>${b?`最划算：${xname(g.shop.it[b.i]).split('<br>')[0]}`:'沒有能明顯加分的，可以存錢'}</h2><p>你現在不棄牌平均一手約 <b>${fmt(adv.b)}</b>，下一關要 ${fmt(adv.go)}，大約 ${n>99?'超過 99':Math.max(1,Math.ceil(n))} 手。${n>hper(g)?'<strong>火力不夠，優先買加分的。</strong>':n<hper(g)/2?'火力充足，可以多存錢或投資。':''}</p>${adv.out.map(o=>{const x=g.shop.it[o.i];return x?`<div class="r"><span class="x"><strong>${xname(x).split('<br>')[0]}</strong> <span class="soft">${[o.t,o.loss>0?`利息少 $${o.loss}`:'',o.can?'':'錢不夠'].filter(Boolean).join('；')}</span></span>${o.p==null?'':`<b>${o.p>=0?'+':''}${Math.round(o.p*100)}%</b>`}</div>`:''}).join('')}<span class="soft">用 26 組隨機手牌試算每手平均分，沒算棄牌和未來成長。</span></div>`}

/* 彈出面板 */
const open=h=>{$('sh').innerHTML=h+'<button style="width:100%;margin-top:12px" data-a="close" id="b-close">關閉</button>';if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0},close=()=>$('sheet').open&&$('sheet').close();
const head=(art,n,sub,txt)=>`<div class="r" style="align-items:flex-start;flex-wrap:nowrap;gap:12px"><div class="art">${art}</div><div><h2>${n}</h2><p class="soft">${sub}</p></div></div><p style="margin-top:10px">${txt}</p>`;
function sheetJ(id){const g=G(),j=g.j.find(j=>j.id==id);if(!j)return;if(j.fd)return open('<h2>蓋著的小丑</h2><p>頭目把它翻面了，照樣會觸發。</p>');const i=g.j.indexOf(j),tg=j.k=='blueprint'?g.j[i+1]:j.k=='brain'?g.j[0]:null,cpy=tg&&tg!=j&&!tg.fd?`<br><strong style="color:${NCP.has(tg.k)?'#ff8f87':'#7fe0a6'}">${J[tg.k][0]}：${NCP.has(tg.k)?'不能複製':'可以複製'}</strong>`:'';open(head(jin(j),J[j.k][0],RAR[J[j.k][1]],jdesc(j,g)+cpy)+`<div class="r"><button data-a="mv:${id}.-1" id="m-l" ${i?'':'disabled'}>往左</button><button data-a="mv:${id}.1" id="m-r" ${i<g.j.length-1?'':'disabled'}>往右</button><button class="red x" id="m-s" data-a="sell:${id}" ${j.et?'disabled':''}>賣出 $${sellv(g,j)}</button></div>`)}
function sheetC(id){const g=G(),c=g.con.find(j=>j.id==id);if(!c)return;const[n,d,,hi]=C[c.k],need=hi&&!g.hand.length;open(head(cart(c.k)+ov(c),n,kind(c.k),d+'。')+(hi?`<p class="soft">${need?'要在牌局中或打開秘術包、幻靈包時才能用。':`目前選了 ${sel.length} 張牌。`}</p>`:'')+`<div class="r"><button class="go x" id="m-u" data-a="use:${id}" ${need?'disabled':''}>使用</button><button class="red x" id="m-s" data-a="sell:${id}">賣出 $${sellv(g,c)}</button></div>`)}
function sheetDeck(){const g=G(),d=g.cards.filter(c=>c.l=='d'),ns=c=>c.e!='stone',dc=c=>`<span class="dc${c.e?' e-'+c.e:''}${c.l=='d'?'':' z'}" style="--c:${SC[c.s]}">${ns(c)?RK(c.r):'石'}<small>${ns(c)?SU[c.s]+V:''}</small>${c.sl?`<i style="background:${SL[c.sl][2]}"></i>`:''}${c.ed?`<u class="ov ${c.ed}"></u>`:''}</span>`,ct=f=>d.filter(f).length,sp=g.cards.filter(c=>c.e||c.ed||c.sl||c.x);
  open(`<h2>牌堆剩 ${d.length} 張，整副 ${g.cards.length} 張</h2>${[0,1,2,3].map(s=>`<div class="dvr"><b>${ct(c=>ns(c)&&c.s==s)}</b><div>${g.cards.filter(c=>ns(c)&&c.s==s).sort((a,b)=>b.r-a.r).map(dc).join('')}</div></div>`).join('')}${g.cards.some(c=>!ns(c))?`<div class="dvr"><b>${ct(c=>!ns(c))}</b><div>${g.cards.filter(c=>!ns(c)).map(dc).join('')}</div></div>`:''}<p class="soft" style="margin-top:8px">變暗的是已經抽走的牌。</p><div class="dk" style="grid-template-columns:repeat(13,minmax(0,1fr))">${[14,13,12,11,10,9,8,7,6,5,4,3,2].map(r=>`<span class="hd">${RK(r)}</span>`).join('')}${[14,13,12,11,10,9,8,7,6,5,4,3,2].map(r=>{const n=ct(c=>ns(c)&&c.r==r);return`<span class="${n?'':'z'}">${n}</span>`}).join('')}</div>${sp.length?`<h3 style="margin-top:12px">特殊牌</h3>${sp.map(c=>`<p class="soft" style="margin:2px 0">${cname(c)}：${cdesc(c)}</p>`).join('')}`:''}`)}
function sheetInfo(){const g=G();open(`<h2>牌型等級</h2><table><thead><tr><th>牌型</th><th>等級</th><th>籌碼×倍率</th><th>打過</th>${pr()?'<th></th>':''}</tr></thead><tbody>${T.map((n,i)=>i<9||g.pc[i]?`<tr><td><strong>${n}</strong></td><td class="n">${g.lv[i]}</td><td class="n">${fmt(BC[i]+UC[i]*(g.lv[i]-1))} × ${fmt(BM[i]+UM[i]*(g.lv[i]-1))}</td><td>${g.pc[i]}</td>${pr()?`<td><button id="lv-${i}" data-a="lvup:${i}" aria-label="${n}升一級">升級</button></td>`:''}</tr>`:'').reverse().join('')}</tbody></table>${g.vo.length?`<h3 style="margin-top:12px">優惠券</h3>${g.vo.map(v=>`<p class="soft" style="margin:2px 0">${VO[v][0]}：${VO[v][1]}</p>`).join('')}`:''}${g.tags.length?`<h3 style="margin-top:12px">標籤</h3>${g.tags.map(t=>`<p class="soft" style="margin:2px 0">${TG[t][0]}：${TG[t][1]}</p>`).join('')}`:''}`)}
const opt=(l,v)=>l.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('');
function sheetMenu(){const s=S.st,g=G();open(`<h2>設定</h2><div class="fld"><label for="o-sp">動畫速度</label><select id="o-sp">${opt([[.7,'慢，看清每一步'],[1,'標準'],[2,'2 倍'],[4,'4 倍'],[12,'幾乎略過']],S.set.sp)}</select></div><div class="fld"><label for="o-sn">音效</label><select id="o-sn">${opt([[1,'開'],[0,'關']],+S.set.snd)}</select></div><div class="fld"><label for="o-mu">背景音樂</label><select id="o-mu">${opt([[0,'關'],[.35,'小聲'],[.7,'適中'],[1.1,'大聲']],S.set.mus)}</select></div><div class="fld"><label for="o-cr">畫面效果</label><select id="o-cr">${opt([[2,'動態背景＋復古螢幕'],[1,'只有動態背景'],[0,'關，最省電']],S.set.crt)}</select></div><div class="fld"><label for="o-vi">震動（Android）</label><select id="o-vi">${opt([[1,'開'],[0,'關']],S.set.vib)}</select></div><button style="width:100%;margin-bottom:10px" id="b-tut" data-a="tut">怎麼玩</button><button style="width:100%;margin-bottom:10px" id="b-bk" data-a="bk">紀錄備份：匯出、匯入</button><p class="soft">上次備份：${ago(S.bk?.at)}${since()}</p><p>${pr()?'練習局':'實戰局'}種子碼 <b>${g.seed||'舊牌局沒有'}</b></p><div class="r"><button class="red x" id="b-new" data-a="newsheet">開新局</button>${g.seed&&pr()?'<button class="x" id="b-same" data-a="same">同局重來</button>':''}${g.seed?'<button class="x" id="b-share" data-a="share">分享這局</button>':''}</div>${s?`<h3 style="margin-top:14px">實戰生涯</h3><div class="cash">${[['完成牌局',s.runs],['通關',s.wins],['最高一手',fmt(s.best)],['最遠底注',s.ante],['成就',`${Object.keys(S.car.ach).length}/31`],['收藏',`${CR.count()}/${COLT}`],['挑戰完成',`${CH.filter((_,i)=>S.car.w['c'+i]!=null).length}/20`]].map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`:''}`)}
function sheetTut(){open(`<h2>怎麼玩</h2>${[['目標','每一關都有目標分數，在出牌次數用完前達到就過關。打完 8 個底注，每個 3 關，就算通關。'],['出牌','點 1 到 5 張牌再按「出牌」。分數 = 籌碼 × 倍率，牌型越大起點越高。不好的牌用「棄牌」換掉。'],['小丑','過關後到商店買小丑，它們會幫你加分。由左到右觸發，拖曳可以換位置：加倍率的放左邊，乘倍率的放右邊。'],['實戰','照原作規則打，出了牌就不能退回，也沒有提示。開局可以選 15 副牌組、8 級難度或 20 個挑戰，成就和收藏只算實戰。'],['練習','另外存一局，不影響實戰。可以問教練、退回、重打、改錢、換頭目、放進任何小丑，也有找牌和算分的題目。']].map(([a,b])=>`<div class="stepc"><h3>${a}</h3><p>${b}</p></div>`).join('')}<button class="go" style="width:100%;margin-top:4px;min-height:52px" id="b-tn" data-a="tn">選牌組，開始實戰</button><button style="width:100%;margin-top:8px" id="b-tp" data-a="toprac">先去練習</button>`);S.tut=1;save()}
const fxset=()=>{S.set.mus??=.35;S.set.vib??=1;S.set.crt??=2;BG.on(S.set.crt>0);document.body.classList.toggle('crt',S.set.crt>1);document.body.classList.toggle('calm',!S.set.crt);MUS.vol(S.set.mus)};
function sheetNew(){const P=pr(),p=(P?S.ppre:S.pre)||{d:'red',s:0,a:1,c:''},w=S.car.w,g=G(),live=!P&&(g.round>0||g.bl)&&!['over','win'].includes(g.phase);open(`<h2>${P?'開練習局':'開新局'}</h2><div class="fld"><label for="n-c">模式</label><select id="n-c">${opt([['','一般牌局'],...CH.map((c,i)=>[i,`挑戰 ${i+1}：${c.n}${w['c'+i]!=null?'（已完成）':''}`])],p.c??'')}</select></div><div id="n-cd" class="soft" style="margin-bottom:10px"></div><div id="n-x"><div class="fld"><span>牌組</span><input type="hidden" id="n-d" value="${p.d}"><div class="dks">${Object.keys(DK).map(k=>`<button type="button" id="dk-${k}" data-a="pickd:${k}" aria-pressed="${k==p.d}"><span class="art">${dart(k)}</span><span>${DK[k][0].replace('牌組','')}</span>${w[k]!=null?`<i style="background:${ST[w[k]][2]}" title="已破${ST[w[k]][0]}"></i>`:''}</button>`).join('')}</div><p id="n-dd" class="dkd"></p></div><div class="fld"><label for="n-s">賭注（包含前面所有限制）</label><select id="n-s">${opt(ST.map((s,i)=>[i,`${s[0]}：${s[1]}`]),p.s)}</select></div>${P?`<div class="fld"><label for="n-a">練習起點</label><select id="n-a">${opt([1,2,3,4,5,6,7,8].map(a=>[a,a>1?`底注 ${a}：多 $${(a-1)*18}，牌型升 ${a*2} 級`:'底注 1：正式開局']),p.a)}</select></div>`:''}</div>${P?'':`<div class="fld"><label for="n-u">卡池</label><select id="n-u">${opt([[0,'全部開放'],[1,'照原作解鎖，從頭收集']],S.car.mode||0)}</select></div>`}<div class="fld"><label for="n-e">種子碼（可不填，跟原作通用${P?'':'；填了就不計成就'}）</label><input id="n-e" maxlength="8" value="${esc(p.e||'')}" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><button class="go" style="width:100%;min-height:52px" id="b-ng" data-a="newgame">${live?'放棄目前這局，開始':'開始'}</button>`);chd()}
/* 紀錄備份 */
const BAK=KEY+'.bak',ago=t=>{if(!t)return'還沒備份過';const d=Math.floor((Date.now()-t)/864e5);return d<1?'今天':d<2?'昨天':d+' 天前'};
const rdBak=()=>{try{return JSON.parse(localStorage.getItem(BAK))}catch{return null}};
const gline=g=>!g?'–':!g.round&&!g.bl&&g.phase=='blind'?'還沒開始':`${gname(g)}，底注 ${g.ante}${{over:'（已結束）',win:'（通關）'}[g.phase]||''}`;
const since=()=>{const b=S.bk;if(!b?.at)return'';const n=Object.keys(S.car.ach).length-(b.ach|0),c=CR.count()-(b.col|0),l=[n>0&&`${n} 個成就`,c>0&&`${c} 種收藏`].filter(Boolean);return l.length?`，之後多了 ${l.join('、')}`:''};
let imp=null,bkc='';
async function sheetBK(){
  const canF=(()=>{try{return!!navigator.canShare?.({files:[new File(['{}'],'a.json',{type:'application/json'})]})}catch{return false}})(),bak=rdBak();
  open(`<h2>紀錄備份</h2>${saveOK?'':'<p style="color:var(--gold);font-weight:700">這個瀏覽器不讓網頁存檔，關掉就會不見，離開前一定要匯出。</p>'}<p>紀錄只存在這台裝置的這個瀏覽器。換手機、換瀏覽器、清除瀏覽資料，或很久沒打開，都可能不見。</p><p class="soft">上次備份：${ago(S.bk?.at)}${since()}</p>
  <h3 class="bkh">匯出</h3><div class="bkb">${canF?'<button class="go" id="k-sh" data-a="bkshare">傳到別台裝置</button>':''}<button class="${canF?'':'go'}" id="k-dl" data-a="bkfile">存成檔案</button><button id="k-cp" data-a="bkcopy">複製備份碼</button></div><p class="soft" id="k-m">成就、收藏、生涯紀錄、兩邊進行中的牌局都在裡面。檔案存不下來的話，用備份碼貼到記事本也可以。</p><textarea id="k-out" readonly rows="3" aria-label="備份碼" hidden></textarea>
  <h3 class="bkh">匯入</h3><label class="fbtn" for="k-f">選擇備份檔</label><input type="file" id="k-f" class="vh" accept=".json,.txt,application/json,text/plain"><textarea id="k-in" rows="3" placeholder="或把備份碼貼在這裡" aria-label="貼上備份碼" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p id="k-e" role="alert" style="color:var(--gold);font-weight:700" hidden></p><button class="go" style="width:100%" id="k-go" data-a="bkread">看看內容</button><p class="soft" style="margin:8px 0 0">匯入前會先讓你看差在哪，不會直接蓋掉。</p>
  ${bak?`<h3 class="bkh">後悔了</h3><button style="width:100%" id="k-un" data-a="bkundo">換回上次匯入前的紀錄（${new Date(bak.ts||0).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}）</button>`:''}`);
  bkc='';try{const c=await BK.code(BK.all(S));bkc=c}catch{}
}
/* 匯入前的對照表 */
function sheetImp(){
  const b=imp;if(b.kind=='run')return open(`<h2>有人傳來一個局面</h2><p><strong>${gline(b.g)}</strong>${b.g.boss?`，頭目${BO[b.g.boss][0]}`:''}</p><p class="soft">會放進練習，蓋掉目前的練習局（${gline(S.pg)}）。實戰和紀錄不受影響。</p><button class="go" style="width:100%;min-height:52px" id="k-run" data-a="bkrun">放進練習局</button>`);
  const x=BK.info(S),y=BK.info(b),mt=S.g.round>0&&!['over','win'].includes(S.g.phase),r=(n,p,q)=>`<tr><td>${n}</td><td class="n">${p}</td><td class="n">${q}</td></tr>`;
  open(`<h2>備份內容</h2><p class="soft">${b.at?`${new Date(b.at).toLocaleString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 備份`:'備份時間不明'}</p><table class="cmp"><thead><tr><th></th><th>現在</th><th>備份</th></tr></thead><tbody>${r('成就',x.ach+'/31',y.ach+'/31')}${r('收藏',`${x.col}/${COLT}`,`${y.col}/${COLT}`)}${r('通關',x.wins,y.wins)}${r('挑戰',x.ch+'/20',y.ch+'/20')}${r('最高一手',fmt(x.best),fmt(y.best))}${r('最遠底注',x.ante,y.ante)}</tbody></table>
  <p style="margin-top:10px">備份裡的實戰局：<strong>${gline(b.g)}</strong><br>現在的實戰局：<strong>${gline(S.g)}</strong></p>${b.bad.length?`<p style="color:var(--gold)">備份裡的${b.bad.join('和')}讀不出來，會保留現在的。</p>`:''}
  ${b.g?`<label class="ck"><input type="checkbox" id="k-g" ${mt?'':'checked'}> 進行中的牌局也換成備份裡的</label>`:''}
  <button class="go" style="width:100%;min-height:52px" id="k-mg" data-a="bkapply:m">合併，兩邊的都留</button><p class="soft" style="margin:4px 0 10px">成就和收藏加在一起，次數和最高紀錄取比較大的。</p><button style="width:100%;min-height:48px" id="k-rp" data-a="bkapply:r">整個換成備份</button><p class="soft" style="margin:4px 0 0">現在的紀錄會先留一份，換錯可以換回來。</p>`)}
const bkErr=m=>{const e=$('k-e');if(e){e.textContent=m;e.hidden=false;e.scrollIntoView({block:'center'})}snd.bad()};
const bkRead=async t=>{try{imp=await BK.read(t);sheetImp()}catch(e){bkErr(/[^\x00-\x7f]/.test(e.message)?e.message:'讀不出來，請換一份備份試試')}};
const bkMark=()=>{S.bk={at:Date.now(),ach:Object.keys(S.car.ach).length,col:CR.count()};save();navigator.storage?.persist?.().catch?.(()=>{})};
const bkName=()=>`joker-save-${new Date().toLocaleDateString('sv')}.json`;
const bkText=()=>JSON.stringify(BK.all(S),inf);
const copyT=async(t,box)=>{try{await navigator.clipboard.writeText(t);toast('已複製')}catch{if(box){box.hidden=false;box.focus();box.select();let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'已複製':'請長按上面的文字，全選後複製')}}};
/* 換上新的狀態；畫不出來就整個退回 */
const adopt=(f,keep=1)=>{const old=JSON.stringify(S,inf);if(keep)try{localStorage.setItem(BAK,old)}catch{}
  try{f();S.f.hand||newFind();S.c.cs||newCalc();CR.bind(S.car,notice);S.tab=S.cur='play';S.pick=0;fresh();close();fxset();for(const t of['prun','play']){S.cur=S.tab=t;fresh();render()}scrollTo(0,0);return true}
  catch(e){console.error(e);S=JSON.parse(old);CR.bind(S.car,notice);fresh();render();toast('匯入失敗，紀錄沒有變');return false}};
function sheetBox(){const g=G(),f=(id,n,v)=>`<div class="fld"><label for="${id}">${n}</label><input id="${id}" type="number" inputmode="numeric" min="0" value="${v}"></div>`;open(`<h2>調整練習局</h2><button class="go" style="width:100%;margin-bottom:12px" id="b-pick2" data-a="pick">放進小丑、消耗牌、優惠券</button>${f('x-m','金錢',g.money)}${g.phase=='play'?f('x-h','剩餘出牌',g.hands)+f('x-d','剩餘棄牌',g.disc):''}${g.phase=='blind'?f('x-a','底注',g.ante):''}${g.phase=='play'?'':`<div class="fld"><label for="x-b">這個底注的頭目</label><select id="x-b">${opt(BORD.map(k=>[k,`${BO[k][0]}：${BO[k][1]}`]),g.boss)}</select></div>`}<p class="soft">牌型等級可以在「牌型」裡調高。</p><button class="go" style="width:100%;min-height:52px" id="b-xo" data-a="boxok">套用</button>`)}
function chd(){const P=pr();if($('n-u'))S.car.mode=+$('n-u').value;const dk=$('n-d').value,dl=!P&&CR.deckLocked(dk),sl=!P&&CR.stakeLocked(dk,+$('n-s').value);$('n-dd').textContent=dl?`${DK[dk][0]}還沒解鎖：${UNL['d_'+dk]}`:sl?`這副牌組要先通關${ST[+$('n-s').value-1][0]}`:`${DK[dk][0]}：${DK[dk][1]}`;for(const k in DK){$('dk-'+k).setAttribute('aria-pressed',k==dk);$('dk-'+k).classList.toggle('lk',!P&&CR.deckLocked(k))}$('b-ng').disabled=$('n-c').value===''&&(dl||sl);const c=$('n-c').value,K=c===''?null:CH[c];$('n-x').hidden=!!K;$('n-cd').textContent=K?K.d+(K.js?`。起始小丑：${K.js.map(j=>J[j[0]][0]+(j[1]?'（永恆）':'')+(j[2]?'（負片）':'')).join('、')}`:'')+(K.vo?`。起始優惠券：${K.vo.map(v=>VO[v][0]).join('、')}`:'')+'。':''}

/* 練習題：沿用同一套引擎 */
const DRJ=JK.filter(k=>{const h=J[k][4];return(h.end||h.card||h.held||h.rep||h.hrep||['four','shortcut','smear','splash','pare','blueprint','brain'].includes(k))&&!h.cur&&!h.need&&J[k][1]<4&&!['summit','banner','ball8','misprint','business','nova','superpos','ice','popcorn','parking','ticket','swash','dusk','loyalty','space','hiker','sharp','seance','acrobat','gem','blood','matador','vagabond','dna','blue'].includes(k)}).concat(['abstract']);
const dg=d=>{const g=newGame('red',0);g.phase='play';g.j=d.js.map((k,i)=>({id:9000+i,k,ed:'',v:0,sv:0}));g.lv=d.lv||g.lv;g.disc=0;return g};
const deal=(n,ex)=>shuf(Array.from({length:52},(_,i)=>({id:i+1,r:i%13+2,s:i/13|0,e:'',ed:'',sl:'',x:0,db:0,fd:0}))).slice(0,n).map(c=>ex&&Math.random()<.22?{...c,e:pick(['bonus','mult','wild','glass','steel','stone'])}:c);
const dj=d=>shuf(DRJ.slice()).slice(0,Math.min(5,Math.floor(d.run/3)));
function newFind(){const d=S.f;d.hand=deal(8,d.run>5).sort((a,b)=>b.r-a.r||a.s-b.s);d.js=dj(d);d.lv=null;d.res=null;sel=[]}
function newCalc(){const d=S.c,t=ri(8);let k;for(let i=0;i<30000;i++){k=deal(5);if(evalHand(k,{}).t==t)break}const u=k.map(c=>c.id),ex=d.run>5;d.cs=k.map(c=>ex&&Math.random()<.25?{...c,e:pick(['bonus','mult','wild','glass'])}:c).sort((a,b)=>b.r-a.r);d.held=deal(30).filter(c=>!u.includes(c.id)).slice(0,3).map(c=>ex&&Math.random()<.3?{...c,e:'steel'}:c);d.js=dj(d);d.lv=T.map(()=>1+(d.run>3?ri(4):0));d.res=null;d.a=d.b=''}
const mark=(d,ok)=>{d.all++;if(ok){d.ok++;d.run++;snd.win()}else{d.run=0;snd.bad()}};
function dscore(d,cs,held){const g=dg(d);const s=new Score(g,cs.map(c=>({...c})),held.map(c=>({...c})),true).run(),nm=i=>{const c=[...cs,...held].find(c=>c.id==i);return c?cname(c):J[g.j.find(j=>j.id==i)?.k]?.[0]||''};return{t:s.t,c:s.c,m:s.m,v:s.v,log:s.ev.map(e=>[e.k=='h'?`${T[s.t]} ${e.lv}級`:nm(e.id)+(e.on?`（${nm(e.on)}）`:'')+' '+{c:'+'+f2(e.n),m:`+${f2(e.n)} 倍`,x:`×${f2(e.n)}`,t:e.n,d:`+$${e.n}`}[e.k],e.c,e.m])}}
const steps=l=>`<ol class="st">${l.map(([n,c,m])=>`<li><span>${n}</span><span class="n">${f2(c)} × ${f2(m)}</span></li>`).join('')}</ol>`;
const tally=d=>`<span class="soft">答對 <b>${d.ok}/${d.all}</b>，連對 <b>${d.run}</b>。</span>`;
const dhand=(h,on)=>`<div class="dr">${h.map(c=>`<div class="s"><button type="button" class="${kcl(c)}${on&&sel.includes(c.id)?' sel':''}" style="--c:${SC[c.s]}" ${on?`id="d${c.id}" data-a="dsel:${c.id}" aria-pressed="${sel.includes(c.id)}"`:'tabindex="-1"'} aria-label="${cname(c)}">${kin(c)}</button></div>`).join('')}</div>`;
const jl=js=>js.length?`<section class="box g">${js.map(k=>`<div class="top" style="display:flex;gap:8px"><div class="art">${jart(k)}</div><span class="soft"><strong style="color:#fff">${J[k][0]}</strong><br>${J[k][3]}</span></div>`).join('')}</section>`:'';
function fpv(){const d=S.f,cs=d.hand.filter(c=>sel.includes(c.id));if($('pv'))$('pv').textContent=cs.length?T[evalHand(cs,flags(dg(d))).t]:'選 1 到 5 張牌';if($('b-ans'))$('b-ans').disabled=!cs.length}
function vFind(){const d=S.f,r=d.res;return`<section class="box"><h2>選出分數最高的一手</h2>${tally(d)}<span class="soft">連對越多，小丑和增強牌越多。</span></section>${jl(d.js)}<section><div class="pv" id="pv"></div>${dhand(d.hand,!r)}</section>${r?`<section class="box"><h2>${r.ok?'答對了！':'還有更高的'}</h2><p>你的${T[r.t]}：<b>${fmt(r.v)}</b></p>${r.ok?'':`<p>最高是${T[r.bt]} ${mini(d.hand.filter(c=>r.ids.includes(c.id)))} <b>${fmt(r.bv)}</b></p>`}${steps(r.log)}<button class="go" style="margin-top:12px" id="b-nf" data-a="nf">下一題</button></section>`:`<div class="r"><button class="go x" id="b-ans" data-a="fans">確定</button><button class="x" id="b-clr" data-a="clr">清除選取</button></div>`}`}
function vCalc(){const d=S.c,r=d.res,g=dg(d),t=evalHand(d.cs,flags(g)).t;return`<section class="box"><h2>這手的籌碼和倍率是多少？</h2>${tally(d)}<span class="soft">小丑由左到右觸發。</span></section>${jl(d.js)}<section><div class="pv">出牌：${T[t]} ${d.lv[t]}級（${BC[t]+UC[t]*(d.lv[t]-1)} × ${BM[t]+UM[t]*(d.lv[t]-1)}）</div>${dhand(d.cs)}<p style="margin-top:12px">留在手上：${mini(d.held)}${d.held.filter(c=>c.e).map(c=>` ${cname(c)}是鋼鐵牌`).join('，')}</p></section>
<form class="box" id="cf"><div class="q"><label for="qa">籌碼</label><span></span><label for="qb">倍率</label><input id="qa" inputmode="decimal" autocomplete="off" value="${esc(d.a)}" ${r?'disabled':''}><b>×</b><input id="qb" inputmode="decimal" autocomplete="off" value="${esc(d.b)}" ${r?'disabled':''}></div>${r?`<h2 style="margin-top:14px">${r.ok?'答對了！':'正解是'} ${f2(r.c)} × ${f2(r.m)} = ${fmt(r.v)}</h2>${steps(r.log)}`:''}<button class="go" style="width:100%;margin-top:12px" id="b-calc">${r?'下一題':'對答案'}</button></form>`}

/* 圖鑑 */
const CAT=[['j','小丑'],['t','塔羅牌'],['p','星球牌'],['s','幻靈牌'],['h','牌型'],['e','增強與蠟封'],['v','優惠券'],['g','標籤'],['b','頭目'],['d','牌組與賭注'],['c','挑戰'],['a','成就'],['r','計分順序']];
function catList(){
  const c=S.cat||'j',q=(S.q||'').trim(),m=(...t)=>!q||t.join('').includes(q),row=(a,n,s,d,b='')=>`<div class="it"><div class="top">${a}<div><h3>${n}</h3><span class="soft">${s}</span></div></div><p class="soft">${d}</p>${b?`<div class="r">${b}</div>`:''}</div>`,a=x=>`<div class="art">${x}</div>`,tk=(t,c)=>`<div class="tok" style="background:${c};flex:none">${t}</div>`;
  const add=k=>S.pick?`<button id="a-${k}" data-a="add:${k}">放進練習局</button>`:'';
  if(c=='j')return JK.filter(k=>(!S.rar||J[k][1]==S.rar)&&m(J[k][0],J[k][3])).map(k=>row(a(jart(k)),J[k][0],`${RAR[J[k][1]]}・$${J[k][2]}${CR.has('j',k)?'・已收集':''}`,J[k][3]+(S.car.mode&&UNL[k]&&!S.car.un[k]?`<br><strong style="color:var(--gold)">未解鎖：${UNL[k]}</strong>`:''),add(k))).join('');
  if('tps'.includes(c))return Object.keys(C).filter(k=>k[0]==c&&m(C[k][0],C[k][1])).map(k=>row(a(cart(k)),C[k][0],kind(k)+(CR.has('c',k)?'・已收集':''),C[k][1],add(k))).join('');
  if(c=='h')return T.map((n,i)=>m(n)?row(tk(n[0],'#1f62cc'),n,`${BC[i]} × ${BM[i]}`,`每升 1 級 +${UC[i]} 籌碼、+${UM[i]} 倍率（${PL[i]}）`):'').join('');
  if(c=='e')return[...Object.keys(EN).map(k=>row(`<div class="k e-${k}" style="--c:${SC[0]}">${kin({r:14,s:0,e:k})}</div>`,EN[k][0]+'牌','增強',EN[k][1])),...Object.keys(ED).map(k=>row(a(jart('joker')+`<span class="ov ${k}"></span>`),ED[k][0],'版本',ED[k][1])),...Object.keys(SL).map(k=>row(tk(SL[k][0][0],SL[k][2]),SL[k][0],'蠟封',SL[k][1]))].join('');
  if(c=='v')return VO.map((v,i)=>m(...v)?row(a(vart(i)),v[0],(i%2?`升級版，先要有${VO[i-1][0]}`:'$10')+(CR.has('v',i)?'・已收集':''),v[1]+(S.car.mode&&UNL['v'+i]&&!S.car.un['v'+i]?`<br><strong style="color:var(--gold)">未解鎖：${UNL['v'+i]}</strong>`:''),add('v'+i)):'').join('');
  if(c=='g')return Object.keys(TG).filter(k=>m(TG[k][0],TG[k][1])).map(k=>row(tk(TG[k][0][0],'#177a80'),TG[k][0],TG[k][2]>1?'底注 2 起':'底注 1 起',TG[k][1])).join('');
  if(c=='b')return Object.keys(BO).filter(k=>m(BO[k][0],BO[k][1])).map(k=>row(tk(BO[k][0][0],FIN.includes(k)?'#8a3fd1':'#d8322f'),BO[k][0],`${FIN.includes(k)?'底注 8 最終頭目':`底注 ${BO[k][2]} 起`}・目標 ×${{wall:4,vessel:6,needle:1}[k]||2}`,BO[k][1])).join('');
  if(c=='a')return ACH.map(([k,n,d])=>m(n,d)?row(tk(S.car.ach[k]?'✓':'？',S.car.ach[k]?'#2a9d5c':'#6b3a50'),n,S.car.ach[k]?new Date(S.car.ach[k]).toLocaleDateString('zh-TW'):'未達成',d):'').join('');
  if(c=='c')return CH.map((x,i)=>m(x.n,x.d)?row(tk(i+1,'#8a3fd1'),x.n,S.car.w['c'+i]!=null?'已完成':'未完成',x.d+(x.js?`。起始：${x.js.map(j=>J[j[0]][0]).join('、')}`:'')):'').join('');
  if(c=='d')return[...Object.keys(DK).map(k=>row(tk(DK[k][0][0],DK[k][2]),DK[k][0],'牌組',DK[k][1])),...ST.map((s,i)=>row(tk(i+1,s[2]).replace('style="',`style="${i?'':'color:#2b0a1c;'}`),s[0],'賭注',s[1]))].join('');
  return'';
}
const ORD=`<section class="box"><h2>計分順序</h2><ol style="margin:0;padding-left:22px;display:grid;gap:8px"><li>牌型的基礎籌碼 × 倍率，依等級提高。</li><li>計分牌由左到右：點數、增強、蠟封、版本，再輪到對這張牌生效的小丑。</li><li>留在手上的牌：鋼鐵牌，以及看手牌的小丑。</li><li>小丑由左到右：銀箔和全像先算，接著小丑效果，彩色最後乘。</li><li>總分 = 籌碼 × 倍率。</li></ol><p style="margin-top:12px">所以加倍率的小丑放左邊，乘倍率的放右邊。倍率 4 時，先 +10 再 ×2 是 28，反過來只有 18。打出的牌也看左右順序，手牌可以直接拖曳調整。</p></section>`;
function vRef(){const c=S.cat||'j';return`${S.pick?'<section class="box r"><p class="x" style="margin:0">挑要放進練習局的牌。</p><button class="go" id="b-back" data-a="tab:prun">回練習局</button></section>':''}<div class="chips">${CAT.filter(x=>!S.pick||'jtpsv'.includes(x[0])).map(([k,n])=>`<button id="c-${k}" data-a="cat:${k}" aria-pressed="${k==c}">${n}</button>`).join('')}</div>${c=='r'?ORD:`${c=='j'?`<div class="chips">${['全部',...RAR.slice(1)].map((n,i)=>`<button id="r-${i}" data-a="rar:${i}" aria-pressed="${i==(S.rar||0)}">${n}</button>`).join('')}</div>`:''}${c=='a'?`<section class="box"><h2>成就 ${Object.keys(S.car.ach).length}/31，收藏 ${CR.count()}/${COLT}</h2><p class="soft" style="margin:0">只計實戰。輸入種子碼開的牌局不計入。</p></section>`:''}<input id="find" type="search" placeholder="搜尋名稱或效果" aria-label="搜尋圖鑑" value="${esc(S.q||'')}"><section class="g" id="cl">${catList()}</section>`}<p class="soft">非官方練習工具，與 Balatro 官方無關，圖案是另外畫的。名稱參考繁體中文資料站。</p>`}

let saveOK=true;const inf=(k,v)=>v===Infinity?Number.MAX_VALUE:v;
const save=()=>{S.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S,inf));saveOK=true}catch{saveOK=false}};
/* 同時開兩個分頁時，回到舊的那個先讀最新進度，免得蓋掉 */
document.addEventListener('visibilitychange',()=>{if(document.hidden||busy||HT)return;try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.ts>S.ts)location.reload()}catch{}});
const swapTo=s=>{setG(JSON.parse(s));sel=[];hint=null;tok++;busy=false;render()};
const fresh=()=>{un=[];sel=[];hint=null;adv=null;stk=sl='';tok++;jr.wipe();cr.wipe();hand.wipe()};
const goRun=t=>{if(S.cur!=t){S.cur=t;fresh()}S.tab=t;if(t=='prun')S.sub=t};
const A={
  pickd(k){$('n-d').value=k;chd();snd.sel()},advise(){if(!busy&&!adv?.busy)advise()},tut:sheetTut,
  tab(t){if(busy)return;if(t=='prac')t=S.sub||'prun';adv=null;sel=[];hint=null;tok++;S.pick=0;if(t=='play'||t=='prun')goRun(t);else{S.tab=t;if(t!='ref')S.sub=t}render();scrollTo(0,0)},close,
  start(){if(busy)return;un=[];sel=[];(S.snap??={})[S.cur]=JSON.stringify(G());act(g=>{startBlind(g)}).then(()=>{const g=G();if(g.phase=='play'&&g.bl==2){levelUp(BO[g.boss][0],`目標 ${fmt(g.goal)}`,g.off?'效果已取消':BO[g.boss][1],1)}});scrollTo(0,0)},
  skip(){act(g=>{skipBlind(g)})},rrb(){act(g=>rrBoss(g))},
  play:doPlay,disc(){const g=G();if(!g.disc||!sel.length)return;const ids=sel.slice();snd.deal(0);act(g=>{discardHand(g,ids);sel=[]},1)},
  sort(b){S.by=b;hint=null;sortH();render()},hint(){if(!busy&&!hint?.busy)coach()},
  undo(){if(pr()&&!busy&&un.length)swapTo(un.pop())},retry(){if(pr()&&S.snap?.prun){un=[];swapTo(S.snap.prun)}},
  topr(){const s=S.snap?.play;if(!s||busy)return;close();const g=JSON.parse(s);g.pr=1;g.ul=0;g.eff=[];S.pg=g;S.snap.prun=JSON.stringify(g);goRun('prun');fresh();render();scrollTo(0,0);toast('這一關已搬到練習')},
  tn(){close();goRun('play');render();sheetNew()},toprac(){close();goRun('prun');render();scrollTo(0,0)},
  sel(v){sel=v.split('.').map(Number);hand.lay();preview();$('felt').scrollIntoView({block:'center'});snd.sel()},
  cash(){snd.d();act(g=>{un=[];cashOut(g)});scrollTo(0,0)},endless(){act(g=>{openShop(g)})},
  buy(i){act(g=>{const e=buy(g,+i);if(!e)snd.d();return e})},buyuse(i){act(g=>{const e=buy(g,+i,1);if(!e)snd.x(4);return e})},buyv(i){act(g=>{const e=buyV(g,+i);if(!e)snd.d();return e})},buyp(i){sel=[];act(g=>{const e=buyPack(g,+i);if(!e)snd.sum();return e})},
  reroll(){act(g=>{const e=reroll(g);if(!e)snd.deal(3);return e})},leave(){act(g=>{leave(g)});scrollTo(0,0)},
  take(i){const s=sel.slice();act(g=>{const e=takePack(g,+i,s);if(!e){sel=[];snd.x(6)}return e})},skippack(){sel=[];act(g=>closePack(g,true))},
  tag(t){toast(TG[t][1])},deck:sheetDeck,info:sheetInfo,menu:sheetMenu,newsheet:sheetNew,log(){open(`<h2>${T[G().last.t]}：${fmt(G().last.v)}</h2>${steps(G().last.log)}`)},
  newgame(){const P=pr(),p=S[P?'ppre':'pre']={d:$('n-d').value,s:+$('n-s').value,a:P?+$('n-a').value:1,c:$('n-c').value};const sd=$('n-e').value.toUpperCase().replace(/0/g,'O').replace(/[^1-9A-Z]/g,'');const ng=(P?mkP:newGame)(p.d,p.s,p.c===''?p.a:1,p.c===''?null:+p.c,sd||undefined);if(!P){if(sd)ng.und=1;ng.ul=S.car.mode?1:0}setG(ng);p.e='';if(S.snap)S.snap[S.cur]=null;fresh();S.tab=S.cur;close();render();scrollTo(0,0)},
  share(){const g=G(),c=g.ch!=null,t=`${c?'c'+g.ch:g.deck+'-'+g.stake}-${g.seed}`,web=/github\.io$|^127|^localhost/.test(location.hostname),l=web?location.origin+location.pathname+'#s-'+t:`種子碼 ${g.seed}，${gname(g)}`;open(`<h2>分享這局</h2><p>${web?'朋友打開連結，就會用同一副牌、同樣的商店開局。':'把種子碼和牌組告訴朋友，原作裡也能輸入。'}</p><div class="fld"><input id="sh-t" readonly value="${esc(l)}"></div><button class="go" style="width:100%" id="sh-c" data-a="copy">複製</button><h3 class="bkh">傳現在這個局面</h3><p class="soft">包含手牌、小丑和牌堆順序。朋友在「設定」的「紀錄備份」貼上，就能從這裡接著練習。</p><textarea id="sh-p" readonly rows="3" aria-label="局面代碼" hidden></textarea><button style="width:100%" id="sh-pp" data-a="sharepos">複製局面代碼</button>`)},
  copy(){const t=$('sh-t');t.select();(navigator.clipboard?.writeText(t.value)||Promise.reject()).then(()=>toast('已複製'),()=>toast('長按文字就能複製'))},
  same(){const g=G();if(!pr())return;setG(mkP(g.deck,g.stake,1,g.ch??null,g.seed));if(S.snap)S.snap.prun=null;fresh();close();render();scrollTo(0,0)},
  bk(){if(!busy)sheetBK()},
  bkfile(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bkText()],{type:'application/json'}));a.download=bkName();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);bkMark();$('k-m').textContent=`已送出下載：${bkName()}。沒看到檔案的話，改用「複製備份碼」。`},
  bkshare(){navigator.share({files:[new File([bkText()],bkName(),{type:'application/json'})],title:'小丑牌練習桌的紀錄'}).then(()=>{bkMark();toast('已傳出')},e=>{if(e?.name!='AbortError')A.bkcopy()})},
  async bkcopy(){const b=$('k-out');bkc=bkc||await BK.code(BK.all(S));if(!$('k-out'))return;b.value=bkc;b.hidden=false;await copyT(bkc,b);bkMark();$('k-m').textContent=`備份碼有 ${bkc.length.toLocaleString()} 個字，要從頭到尾一起複製。`},
  bkread(){bkRead($('k-in').value)},
  bkrun(){if(busy||!imp?.g)return;const g=imp.g;imp=null;if(adopt(()=>{S.pg=g;(S.snap??={}).prun=g.phase=='blind'?JSON.stringify(g):null})){goRun('prun');render();toast('已放進練習局')}},
  bkapply(k){if(busy||!imp)return;const b=imp,wg=!!$('k-g')?.checked;imp=null;if(adopt(()=>{const old=S;if(k=='m')Object.assign(S,BK.merge(S,b));else{S.st=b.st;S.car=b.car;S.f=b.f;S.c=b.c;S.set={...S.set,...b.set};S.by=b.by}S.tut=1;if(wg||k=='r'&&!$('k-g')){if(b.g){S.g=b.g;(S.snap??={}).play=b.snap.play}if(b.pg){S.pg=b.pg;(S.snap??={}).prun=b.snap.prun}}})){CR.recheck();save();toast(k=='m'?'已合併':'已換成備份')}},
  bkundo(){const o=rdBak();if(!o||busy)return;if(adopt(()=>{S=o}))toast('已換回匯入前的紀錄')},
  async sharepos(){const c=await BK.code(BK.run(G()));const b=$('sh-p');b.value=c;b.hidden=false;copyT(c,b)},
  ss(id){sl=sl==id?'':id;snd.sel();render()},box:sheetBox,boxok(){const g=G(),v=i=>$(i)?.value,n=i=>Math.max(0,Math.min(1e9,parseInt(v(i))||0));if(!pr())return;push();g.money=n('x-m');if($('x-h')){g.hands=Math.max(1,n('x-h'));g.disc=n('x-d')}if($('x-a')){g.ante=Math.max(1,Math.min(39,n('x-a')))}if($('x-b'))g.boss=v('x-b');close();render();toast('練習局已調整')},
  pick(){if(!pr()||busy)return;close();S.pick=1;S.tab='ref';if(!'jtpsv'.includes(S.cat||'j'))S.cat='j';render();scrollTo(0,0)},
  lvup(i){const g=G();if(!pr())return;g.lv[+i]++;hint=null;render();sheetInfo();snd.t()},
  mv(v){const[id,d]=v.split('.').map(Number),g=G(),i=g.j.findIndex(j=>j.id==id);if(!g.j[i+d])return;if(g.j[i].pin||g.j[i+d].pin)return toast('匕首固定在最左邊');[g.j[i],g.j[i+d]]=[g.j[i+d],g.j[i]];hint=null;render();sheetJ(id)},
  sell(id){close();act(g=>{const j=[...g.j,...g.con].find(x=>x.id==id);const e=sell(g,j);if(!e)snd.d();return e},G().phase=='play')},
  use(id){close();const s=sel.slice();act(g=>{const e=useCon(g,g.con.find(x=>x.id==id),s);if(!e){sel=[];snd.x(6)}return e},G().phase=='play')},
  add(k){if(busy||!S.pick||!pr())return;const g=G();if(/^v\d/.test(k)){const i=+k.slice(1);if(vou(g,i))return toast('練習局已經有這張');if(i%2&&!vou(g,i-1))takeV(g,i-1);takeV(g,i)}else if(k in J){if(!jroom(g))return toast('小丑欄位已滿，先賣掉一張');if(g.j.some(j=>j.k==k)&&!has(g,'showman'))return toast('練習局已經有這張');addJoker(g,mkJoker(g,{k,ed:'x'}));g.j.at(-1).ed=''}else if(!mkCon(g,0,k))return toast('消耗牌欄位已滿');save();toast(`${k in J?J[k][0]:C[k]?C[k][0]:VO[+k.slice(1)][0]}已放進練習局`);snd.t()},
  cat(k){S.cat=k;S.q='';render()},rar(i){S.rar=+i;render()},
  dsel(v){const id=+v;if(sel.includes(id))sel=sel.filter(i=>i!=id);else if(sel.length<5)sel.push(id);snd.sel();const b=$('d'+id);b.classList.toggle('sel',sel.includes(id));b.setAttribute('aria-pressed',sel.includes(id));fpv()},clr(){sel=[];render()},
  fans(){const d=S.f,g=dg(d),b=plays(g,d.hand)[0],r=dscore(d,d.hand.filter(c=>sel.includes(c.id)),d.hand.filter(c=>!sel.includes(c.id))),ok=r.v>=b.v;mark(d,ok);d.res={...r,ok,bt:b.t,bv:b.v,ids:b.ids};render()},nf(){newFind();render()}
};
document.addEventListener('click',e=>{if(e.target==$('sheet'))return close();const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,...v]=b.dataset.a.split(':');A[a](v.join(':'))});
document.addEventListener('input',e=>{const t=e.target,n=t.value;if(t.id=='qa')S.c.a=n.replace(/[^\d.]/g,'');if(t.id=='qb')S.c.b=n.replace(/[^\d.]/g,'');if(t.id=='find'){S.q=n;$('cl').innerHTML=catList()}save()});
document.addEventListener('change',e=>{const t=e.target;if(t.id=='k-f'){const f=t.files?.[0];t.value='';if(!f)return;if(f.size>16e6)return bkErr('檔案太大，不像是這個遊戲的備份');f.text().then(bkRead,()=>bkErr('檔案讀不出來'));return}if(['n-c','n-u','n-s'].includes(t.id))chd();if(t.id=='o-sp')S.set.sp=+t.value;if(t.id=='o-mu'){S.set.mus=+t.value;fxset()}if(t.id=='o-vi'){S.set.vib=+t.value;buzz(20)}if(t.id=='o-cr'){S.set.crt=+t.value;fxset()}if(t.id=='o-sn'){S.set.snd=+t.value;snd.d()}save()});
document.addEventListener('submit',e=>{e.preventDefault();const d=S.c;if(d.res)newCalc();else{if(!d.a||!d.b)return $(d.a?'qb':'qa').focus();const r=dscore(d,d.cs,d.held),ok=Math.abs(d.a-r.c)<.01&&Math.abs(d.b-r.m)<.02*Math.max(1,r.m/50);mark(d,ok);d.res={...r,ok}}render()});
addEventListener('keydown',e=>{if($('sheet').open||!onrun()||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const g=G();if(g.phase!='play'&&g.phase!='pack')return;if(e.key>='1'&&e.key<='9'){const id=g.hand[+e.key-1];if(id&&!busy)hand.tap(id)}else if(g.phase=='play'&&e.key=='Enter'&&e.target.tagName!='BUTTON')A.play();else if(g.phase=='play'&&(e.key=='Backspace'||e.key=='Delete')){e.preventDefault();A.disc()}});
addEventListener('resize',()=>{hand.lay();jr.lay();cr.lay()});
const HT=window.claude?.hot;
const start=(d={})=>{
  const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};let o=d?.v==2?d:rd(KEY);
  const up=g=>{if(!g.rs){g.rs={};g.seed=''}if(!g.pile)g.pile=shuf(g.cards.filter(c=>c.l=='d')).map(c=>c.id);return g};if(o?.v==2&&o.g){S=o;up(S.g);if(!S.cur){S.cur='play';if(S.g.und||S.g.cheat||S.g.a0){S.pg=S.g;S.pg.pr=1;S.g=newGame('red',0)}if(['find','calc'].includes(S.tab))S.sub=S.tab;delete S.bs}if(S.pg)up(S.pg)}else{const old=d?.f?d:rd('jokerPractice1')||{},t=x=>({ok:x?.ok|0,all:x?.all|0,run:x?.run|0});S={v:2,tab:'play',cur:'play',by:'r',set:{sp:1,snd:1},f:t(old.f),c:t(old.c)};S.g=newGame('red',0);newFind();newCalc()}
  S.pg??=mkP('red',0);S.pick=0;if(S.tab=='ref'&&!S.cat)S.cat='j';
  S.st??={runs:0,wins:0,best:0,ante:0};S.car??={w:S.st.w||{}};CR.bind(S.car,(a,b)=>notice(a,b));if(S.g.round>0&&!S.g.und)CR.un('throwback');CR.state(S.g);
  {const m=/^#s-(?:c(\d+)|([a-z]+)-(\d))-([1-9A-Z]{1,8})$/.exec(location.hash);if(m){S.pre={d:DK[m[2]]?m[2]:'red',s:+m[3]||0,a:1,c:m[1]??'',e:m[4]};S.tab=S.cur='play';setTimeout(sheetNew,60);S.tut=1;history.replaceState?.(null,'',location.pathname+location.search)}}
  fxset();render();if(!S.tut&&!S.g.round)sheetTut();document.fonts?.ready.then(()=>{hand.lay()})};
HT?.snapshot?.(()=>S);HT?.ready?HT.ready(start):start(HT?.data??{});
window.__t={get S(){return S},get g(){return G()},get busy(){return busy},render};
}
