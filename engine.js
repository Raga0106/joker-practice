/* 規則引擎：沒有任何畫面程式。所有狀態都在 g，可直接存成 JSON */
/* 種子亂數：每種用途一條獨立序列，打牌順序不會影響商店 */
let RG=null,SK='x';const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function rand(){if(!RG)return Math.random();let a=RG.rs[SK]??hash(RG.seed+SK);a=a+0x6D2B79F5|0;RG.rs[SK]=a;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const inG=(g,f)=>{const o=RG;RG=g;try{return f()}finally{RG=o}};
const mkSeed=()=>Array.from({length:8},()=>'123456789ABCDEFGHIJKLMNPQRSTUVWXYZ'[Math.floor(Math.random()*34)]).join('');
const rule=(g,k)=>g.ch!=null?CH[g.ch].r?.[k]:0,ban=(g,t,k)=>g.ch!=null&&!!CH[g.ch].ban?.[t]?.includes(k);
const ri=n=>Math.floor(rand()*n),pick=a=>a[ri(a.length)];
const shuf=a=>{for(let i=a.length;i>1;){const j=ri(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
let FX=[];const say=(o,t)=>FX.push({id:o.id,t}); /* 給畫面播放的小提示 */
const uid=g=>++g.uid,byId=(g,id)=>g.cards.find(c=>c.id==id),H=g=>g.hand.map(i=>byId(g,i));
const cash=(g,n,o)=>{g.money+=n;if(o)say(o,(n<0?'−$':'+$')+Math.abs(n))};
const cnt=(g,e)=>g.cards.filter(c=>c.e==e).length,live=j=>!j.db&&!j.hb,has=(g,k)=>g.j.some(j=>j.k==k&&live(j));
const chance=(g,a,b)=>rand()<a*2**g.j.filter(j=>j.k=='oops'&&live(j)).length/b;
const ed3=()=>{const r=rand();return r<.5?'foil':r<.85?'holo':'poly'};
const lvl=(g,t,n)=>{const o=g.lv[t];g.lv[t]=Math.max(1,o+n);FX.push({lv:t,a:o,b:g.lv[t]})};
const vou=(g,i)=>g.vo.includes(i);

/* 牌面判定 */
const rk=c=>c.db||c.e=='stone'?0:c.r,val=c=>c.r==14?11:Math.min(10,c.r);
const isFace=(c,F)=>!c.db&&(F.pare||c.e!='stone'&&c.r>10&&c.r<14);
const isSuit=(c,s,F)=>!c.db&&c.e!='stone'&&(c.e=='wild'||(F.smear?(c.s&1)==(s&1):c.s==s));
const fSuit=(c,s,F)=>c.e=='wild'&&!c.db||(F.smear?(c.s&1)==(s&1):c.s==s);
const flags=g=>({four:has(g,'four'),short:has(g,'shortcut'),smear:has(g,'smear'),splash:has(g,'splash'),pare:has(g,'pare')});
function evalHand(cs,F){
  const l=cs.filter(c=>c.e!='stone'),n=Array(15).fill(0),need=F.four?4:5;let p=0,k=0,q=0,v=0,hi=0,fs=null,ss=null;
  for(const c of l){n[c.r]++;if(c.r>hi)hi=c.r}
  for(let r=2;r<15;r++){if(n[r]>1)p++;if(n[r]>2)k++;if(n[r]>3)q++;if(n[r]>4)v++}
  if(l.length>=need){
    for(let s=0;s<4&&!fs;s++){const m=l.filter(c=>fSuit(c,s,F));if(m.length>=need)fs=m}
    let len=0,skip=false,rs=[],ok=false;n[1]=n[14];
    for(let r=1;r<15;r++){if(n[r]){len++;skip=false;rs.push(r)}else if(F.short&&!skip&&len&&r<14)skip=true;else{if(ok)break;len=0;skip=false;rs=[]}if(len>=need)ok=true}
    n[1]=0;if(ok){rs=rs.map(r=>r==1?14:r);ss=l.filter(c=>rs.includes(c.r))}
  }
  const full=k&&p>1,t=v&&fs?11:full&&fs?10:v?9:ss&&fs?8:q?7:full?6:fs?5:ss?4:k?3:p>1?2:p?1:0;
  let set;const top=m=>l.filter(c=>n[c.r]>=m);
  if(t>8)set=l;else if(t==8)set=l.filter(c=>fs.includes(c)||ss.includes(c));else if(t==7)set=top(4);else if(t==6)set=l;else if(t==5)set=fs;else if(t==4)set=ss;
  else if(t==3)set=top(3);else if(t)set=top(2);else set=l.filter(c=>c.r==hi).slice(0,1);
  return{t,sc:F.splash?cs:cs.filter(c=>c.e=='stone'||set.includes(c)),h:{p:p>0,t:p>1,k:k>0,q:q>0,s:!!ss,f:!!fs}};
}

/* 藍圖／腦力激盪解析：回傳真正生效的小丑 */
function res(js,i){let j=js[i],n=0,cp=false;while(j&&live(j)&&(j.k=='blueprint'||j.k=='brain')){j=j.k=='blueprint'?js[js.indexOf(j)+1]:js[0];cp=true;if(++n>js.length)return null}return j&&live(j)&&j.k!='blueprint'&&j.k!='brain'?{o:j,h:J[j.k][4],cp}:null}
function run(g,hook,x={}){for(const j of g.j.slice()){const i=g.j.indexOf(j);if(i<0)continue;const r=res(g.j,i);if(r&&r.h[hook])r.h[hook](g,r.o,{...x,cp:r.cp})}}
/* 不能被複製的效果 */
function runOwn(g,hook,x={}){let s=0;for(const j of g.j.slice())if(g.j.includes(j)&&live(j)&&J[j.k][4][hook])s+=J[j.k][4][hook](g,j,x)||0;return s}

/* 計分。real=false 時不改變任何狀態，機率用期望值 */
class Score{
  constructor(g,cs,held,real){
    const cp=c=>({...c}),mu=g.j.some(j=>['vampire','midas','hiker'].includes(j.k));this.g=g;this.real=real;this.ev=[];this.src=0;
    this.js=real?g.j:g.j.map(cp);this.cs=real||!mu?cs:cs.map(cp);this.held=held;
    this.F=g.F_||flags(g);this.c=this.m=0;this.left=g.left??g.cards.filter(c=>c.l=='d').length;
    this.cp=rule(g,'cap');this.first=!g.used.length;this.last=real?g.hands<1:g.hands<2;
  }
  put(k,n){if(this.real)this.ev.push({k,n,id:this.src,on:this.on,c:this.c,m:this.m})}
  cap(){if(this.cp)this.c=Math.min(this.c,Math.max(0,this.g.money))}
  C(n){if(n){this.c+=n;this.cap();this.put('c',n)}}
  M(n){if(n){this.m+=n;this.put('m',n)}}
  X(n){if(n!=1){this.m*=n;this.put('x',n)}}
  D(n){if(this.real){this.g.money+=n;this.put('d',n)}}
  msg(t){this.put('t',t)}
  make(k){if(this.real&&mkCon(this.g,k))this.msg(k=='tarot'?'塔羅':'幻靈')}
  P(a,b,k,n){const p=Math.min(1,a*2**this.js.filter(j=>j.k=='oops'&&live(j)).length/b);if(this.real){if(rand()<p){this[k](n);return true}}else if(k=='X')this.m*=1+(n-1)*p;else if(k=='M')this.m+=n*p}
  each(hook,...a){for(let i=0;i<this.js.length;i++){const r=res(this.js,i);if(r&&r.h[hook]){this.src=this.js[i].id;r.h[hook](this,...a,r.o,r.cp)}}}
  reps(hook,c){let n=1+(c.sl=='red'&&!c.db?1:0);for(let i=0;i<this.js.length;i++){const r=res(this.js,i);if(r&&r.h[hook])n+=r.h[hook](this,c,r.o)||0}return n}
  run(){
    const{g}=this,b=bossKey(g),e=evalHand(this.cs,this.F);this.t=e.t;this.h=e.h;this.sc=e.sc;this.n=g.pc[e.t]+1;this.again=g.used.includes(e.t);
    const no=b=='psychic'&&this.cs.length<5||b=='eye'&&this.again||b=='mouth'&&g.used.length&&g.used[0]!=e.t;
    this.trig=no||b=='flint'||b=='arm'&&g.lv[e.t]>1||this.cs.some(c=>c.db);
    let lv=g.lv[e.t];if(b=='arm')lv=Math.max(1,lv-1);
    if(this.real){
      if(b=='tooth')g.money-=this.cs.length;
      if(b=='ox'&&g.ox==e.t){g.money=0;this.trig=true}
      if(b=='arm')lvl(g,e.t,lv-g.lv[e.t]);g.pc[e.t]++;
    }
    this.lv=lv;this.no=no;if(no){this.v=0;if(this.real)for(let i=0;i<this.js.length;i++)if(res(this.js,i)?.o.k=='matador'){this.src=this.js[i].id;this.D(8)}return this}
    this.c=BC[e.t]+UC[e.t]*(lv-1);this.m=BM[e.t]+UM[e.t]*(lv-1);
    this.cap();if(this.real)this.ev.push({k:'h',c:this.c,m:this.m,lv});
    this.on=0;this.each('before');
    if(this.real&&this.lv!=lv||b=='flint'){this.c=BC[e.t]+UC[e.t]*(this.lv-1);this.m=BM[e.t]+UM[e.t]*(this.lv-1);if(b=='flint'){this.c=Math.floor(this.c/2+.5);this.m=Math.max(1,Math.floor(this.m/2+.5))}this.cap();if(this.real)this.ev.push({k:'h',c:this.c,m:this.m,lv:this.lv})}
    for(const c of this.sc){
      if(c.db){this.trig=true;if(this.real)this.ev.push({k:'t',n:'失效',id:c.id,c:this.c,m:this.m});continue}
      for(let n=this.reps('rep',c),i=0;i<n;i++){
        this.on=0;this.src=c.id;if(i&&this.real)this.msg('再次！');
        this.C((c.e=='stone'?50:val(c))+c.x+(c.e=='bonus'?30:0));
        if(c.e=='mult')this.M(4);if(c.e=='glass')this.X(2);
        if(c.e=='lucky'){const a=this.P(1,5,'M',20),d=this.P(1,15,'D',20);if(this.real&&(a||d))run(g,'lucky')}
        if(c.sl=='gold')this.D(3);
        if(c.ed=='foil')this.C(50);if(c.ed=='holo')this.M(10);if(c.ed=='poly')this.X(1.5);
        this.on=c.id;this.each('card',c);
      }
    }
    this.low=this.held.filter(c=>c.e!='stone').reduce((a,c)=>!a||c.r<=a.r?c:a,null);
    for(const c of this.held){
      if(c.db)continue;let act=c.e=='steel';
      for(let n=this.reps('hrep',c),i=0;i<n;i++){this.on=0;this.src=c.id;if(act)this.X(1.5);this.on=c.id;this.each('held',c)}
    }
    this.on=0;
    for(let i=0;i<this.js.length;i++){
      const j=this.js[i],r=res(this.js,i);this.src=j.id;const on=live(j);
      if(on&&j.ed=='foil')this.C(50);if(on&&j.ed=='holo')this.M(10);
      if(r&&r.h.end)r.h.end(this,r.o,r.cp);
      for(let k=0;k<this.js.length;k++){const q=res(this.js,k);if(q&&q.h.other){this.src=this.js[k].id;q.h.other(this,j,q.o)}}
      this.src=j.id;if(on&&j.ed=='poly')this.X(1.5);
    }
    if(vou(g,11))for(const k of g.con)if(k.k=='p'+this.t){this.src=k.id;this.X(1.5)}
    if(g.deck=='plasma'){this.c=this.m=Math.floor((this.c+this.m)/2);if(this.real)this.ev.push({k:'b',c:this.c,m:this.m})}
    this.v=Math.floor(this.c*this.m+1e-9);return this;
  }
}
const sim=(g,cs,held)=>new Score(g,cs,held,false).run();

/* 建立牌、小丑、消耗牌 */
const rcard=()=>({r:2+ri(13),s:ri(4),e:'',ed:'',sl:'',x:0});
function addCard(g,c,l){const n={...c,id:uid(g),l,db:0,fd:0,pl:0,o:rand()};g.cards.push(n);if(l=='h')g.hand.push(n.id);debuff(g);run(g,'add');return n}
function destroy(g,cs){const s=cs.slice();g.cards=g.cards.filter(c=>!s.includes(c));g.hand=g.hand.filter(i=>!s.some(c=>c.id==i));run(g,'kill',{cs:s})}
function swap(g,n,r){if(!g.hand.length)return'要有手牌才能用';destroy(g,[pick(H(g))]);for(let i=0;i<n;i++)addCard(g,{...rcard(),r:r(),e:pick(Object.keys(EN).filter(e=>e!='stone'))},'h')}
const jroom=g=>g.j.filter(j=>j.ed!='neg').length<g.js,croom=g=>g.con.filter(c=>c.ed!='neg').length<g.cs;
const sten=g=>g.js-g.j.filter(j=>j.ed!='neg').length+g.j.filter(j=>j.k=='stencil').length;
function jpool(g,rar){const on=[...g.j.map(j=>j.k),...(g.shop?.it||[]).filter(i=>i&&i.t=='j').map(i=>i.o.k),...(g.pack?.it||[]).filter(i=>i&&i.t=='j').map(i=>i.o.k)],dup=has(g,'showman');
  const p=JK.filter(k=>J[k][1]==rar&&!ban(g,'j',k)&&(dup||!on.includes(k))&&(!J[k][4].need||cnt(g,J[k][4].need))&&(k!='cavendish'||g.gros)&&(k!='gros'||!g.gros));return p.length?p:['joker']}
function mkJoker(g,{rar,k,ed,shop}={}){
  if(!k){if(!rar){const r=rand();rar=r>.95?3:r>.7?2:1}k=pick(jpool(g,rar))}
  const h=J[k][4],o={id:uid(g),k,ed:ed||'',v:h.v||0,sv:0};
  if(!ed){const r=rand(),m=vou(g,5)?4:vou(g,4)?2:1;o.ed=r>.997?'neg':r>1-.006*m?'poly':r>1-.02*m?'holo':r>1-.04*m?'foil':''}
  if(shop){const r=rand();if(g.stake>2&&r>.7&&!h.ne)o.et=1;else if(g.stake>5&&r>.4&&r<=.7&&!h.np)o.pe=5;if(g.stake>6&&rand()>.7)o.rn=1}
  if(rule(g,'et')&&!h.ne){o.et=1;delete o.pe}if(h.init)h.init(o,g);return o}
function addJoker(g,o){g.j.push(o)}
function cpool(g,kd){const on=has(g,'showman')?[]:[...g.con.map(c=>c.k),...(g.shop?.it||[]).filter(i=>i&&i.t=='c').map(i=>i.o.k),...(g.pack?.it||[]).filter(i=>i&&i.t=='c').map(i=>i.o.k)];
  let p=kd=='tarot'?[...Array(22).keys()].map(i=>'t'+i):kd=='planet'?PL.map((_,i)=>'p'+i).filter((_,i)=>i<9||g.pc[i]):[...Array(16).keys()].map(i=>'s'+i);p=p.filter(k=>!on.includes(k)&&!ban(g,'c',k));return p.length?p:[kd=='tarot'?'t3':kd=='planet'?'p0':'s9']}
function mkCon(g,kd,k){if(!croom(g))return null;const o={id:uid(g),k:k||pick(cpool(g,kd)),ed:'',sv:0};g.con.push(o);return o}
const disc_=g=>vou(g,3)?.5:vou(g,2)?.75:1,price=(g,b)=>Math.max(1,Math.floor((b+(g.inf||0)+.5)*disc_(g)));
const jcost=(g,j)=>j.rn?1:price(g,J[j.k][2]+(j.ed?ED[j.ed][2]:0));
const sellv=(g,j)=>Math.max(1,Math.floor((j.k in J?jcost(g,j):price(g,ccost(j.k)))/2))+(j.sv||0);
function gone(g,j,t){const i=g.j.indexOf(j);if(i>=0){say(j,t);g.j.splice(i,1)}}

/* 盲注 */
const bossKey=g=>g.bl==2&&g.phase=='play'&&!g.off?g.boss:'';
function base(g){const t=GO[g.stake>4?2:g.stake>1?1:0],a=g.ante;if(a<1)return 100;if(a<9)return t[a-1];const c=a-8,d=1+.2*c,n=Math.floor(t[7]*(1.6+(.75*c)**d)**c);return n-n%10**(Math.floor(Math.log10(n))-1)}
const goalOf=(g,b)=>base(g)*(g.deck=='plasma'?2:1)*(b<2?[1,1.5][b]:({wall:4,vessel:6,needle:1})[g.boss]||2),goal=g=>g.goal??goalOf(g,g.bl);
const reward=(g,b)=>rule(g,'noR')&&(b<2||rule(g,'noR')>1)?0:b==0&&g.stake>0?0:b==2&&FIN.includes(g.boss)?8:3+b;
function newBoss(g){const f=g.ante>0&&g.ante%8==0,p=Object.keys(BO).filter(k=>!ban(g,'b',k)&&FIN.includes(k)==f&&(f||BO[k][2]<=Math.max(1,g.ante))&&k!=g.boss),m=Math.min(...p.map(k=>g.bu[k]||0));g.boss=pick(p.filter(k=>(g.bu[k]||0)==m));g.bu[g.boss]=(g.bu[g.boss]||0)+1}
function newTags(g){const p=Object.keys(TG).filter(k=>TG[k][2]<=Math.max(1,g.ante)&&!ban(g,'t',k));g.tg=[pick(p),pick(p)];g.orb=[ri(9),ri(9)]}
function debuff(g){
  const b=bossKey(g),s={goad:0,head:1,club:2,window:3}[b],F=flags(g);
  for(const c of g.cards){c.db=0;c.db=c.pd||b=='leaf'?1:s!==undefined?+isSuit(c,s,F):b=='plant'?+isFace(c,F):b=='pillar'?+!!c.pl:0}
}
function offBoss(g){const b=bossKey(g);if(!b)return;g.off=1;if(['wall','vessel'].includes(b))g.goal=base(g)*(g.deck=='plasma'?2:1)*2;if(b=='water')g.disc+=dper(g);if(b=='needle')g.hands+=hper(g)-1;for(const c of g.cards)c.fd=0;for(const j of g.j)j.hb=j.fd=0;g.force=0;debuff(g);if(b=='manacle')draw(g,1);FX.push({t:'頭目效果取消'})}
const sumJ=(g,k)=>g.j.filter(live).reduce((a,j)=>a+(J[j.k][4][k]||0),0),hper=g=>Math.max(1,g.bh+sumJ(g,'hn')),dper=g=>Math.max(0,g.bd+sumJ(g,'dc'));
const hsize=g=>Math.max(1,g.hs+g.j.filter(live).reduce((a,j)=>a+(J[j.k][4].hs?J[j.k][4].hs(j):0),0)+(g.jug||0)-(bossKey(g)=='manacle'?1:0)-(rule(g,'lux')?Math.floor(Math.max(0,g.money)/5):0));
function rtgt(g){const l=g.cards.filter(c=>c.e!='stone'),c=l.length?pick(l):{r:14,s:0},d=l.length?pick(l):c;const o=g.rt?.anc;g.rt={mail:d.r,idol:{r:c.r,s:c.s},castle:ri(4),anc:pick([0,1,2,3].filter(s=>s!=o))}}
function newGame(deck,stake,ante=1,ch=null,seed){
  if(ch!=null){deck='red';stake=0}const K=ch!=null?CH[ch]:null;const d=[];for(let s=0;s<4;s++)for(let r=2;r<15;r++){if(deck=='abandoned'&&r>10&&r<14||K?.deck=='city'&&(r<4||r>13)||K?.deck=='mad'&&r>9)continue;const c={r,s,e:'',ed:'',sl:'',x:0};if(deck=='checkered')c.s=s%2;if(K?.deck=='stone'&&r>10&&r<14)c.e='stone';if(K?.deck=='seal')c.sl='red';if(K?.deck=='glass')c.e='glass';d.push(c);if(K?.deck=='city'&&r>10)d.push({...c})}
  const g={seed:seed||mkSeed(),rs:{},ch,uid:0,deck,stake,ante,bl:0,round:0,money:4,bh:4,bd:3,hs:8,js:5,cs:2,lv:Array(12).fill(1),pc:Array(12).fill(0),cards:[],hand:[],j:[],con:[],vo:[],tags:[],bu:{},used:[],pu:[],nt:0,sk:0,nh:0,ud:0,hands:4,disc:3,eff:[],pts:0,phase:'blind',done:[]};
  return inG(g,()=>{if(deck=='erratic')for(const c of d)Object.assign(c,rcard());
  for(const c of d)g.cards.push({...c,id:uid(g),l:'d',db:0,fd:0,pl:0,o:0});g.n0=g.cards.length;
  ({red(){g.bd++},blue(){g.bh++},yellow(){g.money+=10},black(){g.js++;g.bh--},magic(){takeV(g,8);mkCon(g,0,'t0');mkCon(g,0,'t0')},nebula(){takeV(g,10);g.cs--},ghost(){mkCon(g,0,'s12')},zodiac(){takeV(g,16);takeV(g,18);takeV(g,0)},painted(){g.hs+=2;g.js--}})[ch!=null?'':deck]?.();
  if(K){const r=K.r||{};g.money=r.money??4;g.hs=r.hs??8;g.bh=r.hands??4;g.bd=r.disc??3;g.js=r.js??5;for(const v of K.vo||[])takeV(g,v);for(const[k,et,neg,pin]of K.js||[]){const o=mkJoker(g,{k,ed:'x'});o.ed=neg?'neg':'';if(et)o.et=1;if(pin)o.pin=1;g.j.push(o)}for(const c of K.con||[])mkCon(g,0,c)}
  if(stake>3)g.bd--;
  if(ante>1){g.money+=(ante-1)*18;for(let i=0;i<ante*2;i++)g.lv[1+ri(5)]++}
  rtgt(g);newBoss(g);newTags(g);g.vnow=newV(g);if(ante>1){g.bl=0;openShop(g)}FX=[];return g})
}
function startBlind(g){
  g.phase='play';g.round++;g.off=0;g.goal=null;g.pts=0;g.used=[];g.dn=0;g.force=0;g.shop=null;g.last=null;g.hand=[];
  g.goal=goalOf(g,g.bl);for(const c of g.cards){c.l='d';c.fd=0;c.o=rand()}
  g.hands=hper(g);g.disc=dper(g);g.ox=g.pc.indexOf(Math.max(...g.pc));if(!g.pc[g.ox])g.ox=-1;
  g.jug=3*g.tags.filter(t=>t=='juggle').length;g.tags=g.tags.filter(t=>t!='juggle');
  if(bossKey(g)&&has(g,'chicot'))offBoss(g);
  run(g,'blind');const b=bossKey(g);
  if(b=='water')g.disc=0;if(b=='needle')g.hands=1;if(b=='acorn'){shuf(g.j);for(const j of g.j)j.fd=1}
  debuff(g);draw(g,hsize(g),'house');run(g,'first');heart(g);
}
const heart=g=>{if(bossKey(g)=='heart'&&g.j.length){const o=g.j.find(j=>j.hb),p=g.j.filter(j=>j!=o);for(const j of g.j)j.hb=0;(p.length?pick(p):o).hb=1}};
function draw(g,n,why){
  const b=bossKey(g),p=g.cards.filter(c=>c.l=='d').sort((a,b)=>a.o-b.o).slice(0,Math.max(0,n)),F=flags(g);
  for(const c of p){c.l='h';g.hand.push(c.id);c.fd=+(b=='house'&&why=='house'||b=='fish'&&why=='play'||b=='mark'&&isFace(c,F)||b=='wheel'&&chance(g,1,7)||rule(g,'fd')&&chance(g,1,4))}
  if(b=='bell'&&!g.hand.includes(g.force)&&g.hand.length)g.force=pick(g.hand);return p.length;
}
const refill=(g,why)=>draw(g,bossKey(g)=='serpent'?3:hsize(g)-g.hand.length,why);
const toX=(g,cs)=>{for(const c of cs){c.l='x';c.fd=0}g.hand=g.hand.filter(i=>!cs.some(c=>c.id==i))};
/* 出牌：回傳計分事件給畫面播放。reach 表示分數已到、等畫面播完再呼叫 afterHand */
function playHand(g,ids){
  const cs=H(g).filter(c=>ids.includes(c.id)),b=bossKey(g);g.hands--;g.nh++;for(const c of cs)c.fd=0;
  g.hand=g.hand.filter(i=>!ids.includes(i));for(const c of cs)c.l='x';
  if(b=='hook'){const h=shuf(H(g)).slice(0,2);if(h.length)discards(g,h,true)}
  const s=new Score(g,cs,H(g),true).run();g.used.push(s.t);g.lastT=s.t;g.pts+=s.v;
  if(!s.no){const br=s.sc.filter(c=>c.e=='glass'&&!c.db&&chance(g,1,4));if(br.length){destroy(g,br);for(const c of br)s.ev.push({k:'t',n:'碎裂',id:c.id,c:s.c,m:s.m,brk:1})}}
  if(s.first&&cs.length==1&&rk(cs[0])==6)for(let i=0;i<g.j.length;i++)if(res(g.j,i)?.o.k=='sixth'){if(croom(g)&&g.cards.includes(cs[0])){destroy(g,cs);mkCon(g,'spec');say(g.j[i],'幻靈')}}
  for(const c of cs){c.pl=1;if(rule(g,'dbl'))c.pd=1}if(!g.best||s.v>g.best.v)g.best={v:s.v,t:s.t};runOwn(g,'after');
  return s;
}
function afterHand(g){
  if(g.pts>=g.goal)return win(g);
  if(!g.hands||!g.hand.length&&!g.cards.some(c=>c.l=='d')){
    const m=g.j.find(j=>j.k=='bones'&&live(j));if(m&&g.pts>=g.goal/4){gone(g,m,'救你一命');return win(g,true)}
    g.phase='over';return'over'}
  heart(g);refill(g,'play');debuff(g);return'play';
}
function discards(g,cs,hook){
  if(!hook)g.dn++;const n=hook?0:g.dn;toX(g,cs);
  for(const c of cs)if(c.sl=='purple'&&!c.db&&mkCon(g,'tarot'))say(c,'塔羅');
  run(g,'disc',{cs,n});
}
function discardHand(g,ids){if(rule(g,'dc')){if(!can(g,1))return'錢不夠棄牌';g.money--}g.disc--;discards(g,H(g).filter(c=>ids.includes(c.id)));refill(g,'disc');debuff(g);if(!g.hand.length)g.phase='over'}
function win(g,saved){
  const rows=[],boss=g.bl==2,held=H(g);
  if(saved)rows.push(['骷髏頭救援',0]);else rows.push([['小盲注','大盲注',BO[g.boss][0]][g.bl]+'獎金',reward(g,g.bl)]);
  const gr=g.deck=='green';if(g.hands&&!rule(g,'noH'))rows.push([`剩餘出牌 ${g.hands}`,g.hands*(gr?2:1)]);if(gr&&g.disc)rows.push([`剩餘棄牌 ${g.disc}`,g.disc]);
  g.ud+=g.disc;
  let gold=0;for(const c of held){if(c.db)continue;let n=1+(c.sl=='red')+g.j.filter((_,i)=>res(g.j,i)?.o.k=='mime').length;if(c.e=='gold'){gold+=3*n;say(c,'+$'+3*n)}if(c.sl=='blue'&&mkCon(g,0,'p'+g.lastT))say(c,PL[g.lastT])}
  if(gold)rows.push(['黃金牌',gold]);
  for(const j of g.j)if(live(j)&&J[j.k][4].pay){const n=J[j.k][4].pay(g,j);if(n){rows.push([J[j.k][0],n]);say(j,'+$'+n)}}
  if(boss)for(const t of g.tags.filter(t=>t=='invest'))rows.push(['投資標籤',25]);if(boss)g.tags=g.tags.filter(t=>t!='invest');
  const cap=vou(g,21)?20:vou(g,20)?10:5;if(!gr&&!rule(g,'noI')){const i=Math.min(cap,Math.floor(Math.max(0,g.money)/5));const n=i*(1+g.j.filter(j=>j.k=='tomoon'&&live(j)).length);if(n)rows.push(['利息',n])}
  runOwn(g,'rend');
  for(const j of g.j){if(j.rn){g.money-=3;say(j,'−$3')}if(j.pe&&--j.pe==0){j.db=1;say(j,'失效')}j.hb=0;j.fd=0}
  g.off=0;g.phase='cash';g.cash=rows;g.jug=0;g.hand=[];for(const c of g.cards){c.l='d';c.fd=0;c.db=0}
  g.beat=g.ante==8&&boss&&!g.won;return'cash';
}
function cashOut(g){
  for(const r of g.cash)g.money+=r[1];g.cash=null;
  if(g.bl==2){if(rule(g,'cast')&&g.ante==4){for(const j of g.j)if(!J[j.k][4].ne)j.et=1;g.js=0}g.bl=0;g.ante++;for(const c of g.cards)c.pl=0;if(g.deck=='anaglyph')g.tags.push('double');g.rr=0;newBoss(g);newTags(g);g.vnow=newV(g);g.done=[]}else{g.done[g.bl]='win';g.bl++}
  rtgt(g);if(g.beat){g.beat=0;g.won=1;g.phase='win';return}openShop(g);
}

/* 商店 */
function newV(g,ex=[]){const p=VO.map((_,i)=>i).filter(i=>!vou(g,i)&&!ban(g,'v',i)&&!ex.includes(i)&&(i%2==0||vou(g,i-1)));return p.length?pick(p):null}
function takeV(g,i){g.vo.push(i);({7(){},8(){g.cs++},12(){g.bh++},13(){g.bh++},14(){g.bd++},15(){g.bd++},23(){g.js++},26(){g.ante--;g.bh--;newTags(g)},27(){g.ante--;g.bd--;newTags(g)},30(){g.hs++},31(){g.hs++}})[i]?.();if((i==0||i==1)&&g.shop)g.shop.it.push(shopItem(g))}
function shopItem(g){
  const w=[['j',rule(g,'noJ')?0:20],['t',vou(g,17)?32:vou(g,16)?9.6:4],['p',vou(g,19)?32:vou(g,18)?9.6:4],['c',vou(g,24)?4:0],['s',g.deck=='ghost'?2:0]];let r=rand()*w.reduce((a,x)=>a+x[1],0),k;for(const x of w){k=x[0];if((r-=x[1])<0)break}
  if(k=='j')return{t:'j',o:mkJoker(g,{shop:1})};
  if(k=='c')return{t:'k',o:{...rcard(),...(vou(g,25)?illu():{}),id:uid(g)}};
  return{t:'c',o:{id:uid(g),k:pick(cpool(g,{t:'tarot',p:'planet',s:'spec'}[k])),ed:'',sv:0}};
}
/* 幻想優惠券：增強 40%、版本 20%，不會有蠟封 */
const illu=()=>{const r=rand();return{e:rand()>.6?pick(Object.keys(EN)):'',ed:r>.97?'poly':r>.9?'holo':r>.8?'foil':''}};
const stdMod=g=>{const o={},r=rand(),m=2*(vou(g,5)?4:vou(g,4)?2:1);if(rand()>.6)o.e=pick(Object.keys(EN));o.ed=r>1-.006*m?'poly':r>1-.02*m?'holo':r>1-.04*m?'foil':'';if(rand()>.8)o.sl=pick(Object.keys(SL));return o};
function newPack(g){const w=[['arcana',4,2,.5],['celestial',4,2,.5],['standard',4,2,.5],['buffoon',1.2,.6,.15],['spectral',.6,.3,.07]].filter(x=>!ban(g,'p',x[0]));let r=rand()*w.reduce((a,x)=>a+x[1]+x[2]+x[3],0);for(const x of w)for(let z=0;z<3;z++)if((r-=x[z+1])<0)return{k:x[0],z};return{k:'arcana',z:0}}
function openShop(g){
  g.phase='shop';g.shop={it:[],pk:[],v:g.vnow!=null?[g.vnow]:[],re:0,fr:g.j.filter(j=>j.k=='chaos'&&live(j)).length};const n=2+vou(g,0)+vou(g,1);
  for(let i=0;i<n;i++)g.shop.it.push(shopItem(g));g.shop.pk=[g.seen||ban(g,'p','buffoon')?newPack(g):{k:'buffoon',z:0},newPack(g)];g.seen=1;
  const take=t=>{const i=g.tags.indexOf(t);if(i<0)return false;g.tags.splice(i,1);return true};
  while(g.tags.includes('voucher')){take('voucher');const v=newV(g,g.shop.v);if(v!=null)g.shop.v.push(v)}
  for(const[t,r]of[['uncommon',2],['rare',3]])while(g.tags.includes(t)){const i=g.shop.it.findIndex(x=>!x.free);if(i<0)break;take(t);g.shop.it[i]={t:'j',o:mkJoker(g,{rar:r,shop:1}),free:1}}
  edTags(g);if(take('coupon')){for(const x of[...g.shop.it,...g.shop.pk])x.free=1}if(take('d6'))g.shop.d6=1;
}
function edTags(g){for(const t of['neg','foil','holo','poly']){let i;while((i=g.tags.indexOf(t))>=0){const x=g.shop.it.find(x=>x&&x.t=='j'&&!x.o.ed&&!x.free);if(!x)break;x.o.ed=t;x.free=1;g.tags.splice(i,1)}}}
const rrCost=g=>g.shop.fr>0?0:Math.max(0,(g.shop.d6?0:5-2*vou(g,6)-2*vou(g,7)))+g.shop.re;
const itCost=(g,x)=>x.free?0:x.t=='j'?jcost(g,x.o):x.t=='k'?price(g,1+(x.o.ed?ED[x.o.ed][2]:0)):x.o.k[0]=='p'&&has(g,'astro')?0:price(g,ccost(x.o.k));
const pkCost=(g,p)=>p.free||p.k=='celestial'&&has(g,'astro')?0:price(g,[4,6,8][p.z]),vCost=g=>price(g,10);
const can=(g,n)=>n<=0||g.money-n>=-20*g.j.filter(j=>j.k=='credit'&&live(j)).length;
function reroll(g){const c=rrCost(g);if(!can(g,c))return'錢不夠';g.money-=c;if(g.shop.fr>0)g.shop.fr--;else g.shop.re++;const n=2+vou(g,0)+vou(g,1);g.shop.it=[];for(let i=0;i<n;i++)g.shop.it.push(shopItem(g));edTags(g);run(g,'reroll')}
function buy(g,i,use){const x=g.shop.it[i],c=itCost(g,x);if(!can(g,c))return'錢不夠';
  if(x.t=='j'){if(!jroom(g)&&x.o.ed!='neg')return'小丑欄位已滿';addJoker(g,x.o)}
  else if(x.t=='k')addCard(g,x.o,'d');
  else if(use){const e=useCon(g,x.o,[]);if(e)return e}else{if(!croom(g))return'消耗牌欄位已滿';g.con.push(x.o)}
  g.money-=c;g.shop.it[i]=null;infl(g)}
const infl=g=>{if(rule(g,'inf'))g.inf=(g.inf||0)+1};
function buyV(g,i){if(!can(g,vCost(g)))return'錢不夠';g.money-=vCost(g);const v=g.shop.v.splice(i,1)[0];if(v==g.vnow)g.vnow=null;takeV(g,v);infl(g)}
function leave(g){run(g,'leave');g.shop=null;g.phase='blind'}
function sell(g,j){const isJ=g.j.includes(j);if(j.et)return'永恆小丑不能賣';g.money+=sellv(g,j);
  if(isJ){const h=J[j.k][4];if(h.self&&live(j)){h.self(g,j)}g.j.splice(g.j.indexOf(j),1)}else g.con.splice(g.con.indexOf(j),1);
  run(g,'sold');if(isJ&&bossKey(g)=='leaf')offBoss(g);if(g.phase=='play')debuff(g)}

/* 補充包 */
function openPack(g,p,ret){
  const n=PK[p.k][2][p.z],it=[];g.pack={...p,pick:p.z==2?2:1,ret,it};g.phase='pack';
  for(let i=0;i<n;i++){
    if(p.k=='buffoon'){it.push({t:'j',o:mkJoker(g,{shop:1})});continue}
    if(p.k=='standard'){it.push({t:'k',o:{...rcard(),...stdMod(g),id:uid(g)}});continue}
    let kd={arcana:'tarot',celestial:'planet',spectral:'spec'}[p.k],k;if(p.k=='arcana'&&vou(g,9)&&rand()<.2)kd='spec';
    if(p.k!='celestial'&&rand()<.003)k='s16';else if(p.k!='arcana'&&rand()<.003)k='s17';
    else if(p.k=='celestial'&&!i&&vou(g,10)&&Math.max(...g.pc))k='p'+g.pc.lastIndexOf(Math.max(...g.pc));else k=pick(cpool(g,kd));
    it.push({t:'c',o:{id:uid(g),k,ed:'',sv:0}});
  }
  g.hand=[];for(const c of g.cards){c.l='d';c.o=rand()}if(p.k=='arcana'||p.k=='spectral')draw(g,hsize(g));run(g,'open');
}
function buyPack(g,i){const p=g.shop.pk[i],c=pkCost(g,p);if(!can(g,c))return'錢不夠';g.money-=c;g.shop.pk[i]=null;infl(g);openPack(g,p,'shop')}
function takePack(g,i,sel){const x=g.pack.it[i];
  if(x.t=='j'){if(!jroom(g)&&x.o.ed!='neg')return'小丑欄位已滿';addJoker(g,x.o)}else if(x.t=='k')addCard(g,x.o,'d');else{const e=useCon(g,x.o,sel);if(e)return e}
  g.pack.it[i]=null;if(!--g.pack.pick||!g.pack.it.some(Boolean))closePack(g)}
function closePack(g,skip){if(skip)run(g,'skipPack');const r=g.pack.ret;g.pack=null;g.hand=[];for(const c of g.cards)c.l='d';g.phase=r;if(r=='blind')nextTagPack(g)}
function useCon(g,o,sel){
  const[n,,lo,hi,f]=C[o.k],cs=H(g).filter(c=>sel.includes(c.id));if(hi&&(cs.length<lo||cs.length>hi))return lo==hi?`先選 ${hi} 張手牌`:`先選 1 到 ${hi} 張手牌`;
  const i=g.con.indexOf(o);if(i>=0)g.con.splice(i,1);
  const e=f(g,cs);if(e){if(i>=0)g.con.splice(i,0,o);return e}
  if(o.k[0]=='t')g.nt++;if(o.k[0]=='p'&&!g.pu.includes(o.k))g.pu.push(o.k);if(o.k[0]!='s'&&o.k!='t0')g.lc=o.k;
  run(g,'use',{k:o.k});if(g.phase=='play')debuff(g)}

/* 跳盲與標籤 */
function gainTag(g,t,orb){const n=t=='double'?1:1+g.tags.filter(x=>x=='double').length;if(t!='double')g.tags=g.tags.filter(x=>x!='double');
  for(let i=0;i<n;i++){const pk={standard:['standard',2],charm:['arcana',2],meteor:['celestial',2],buffoon:['buffoon',2],ethereal:['spectral',0]}[t];
    if(pk){(g.pq??=[]).push({k:pk[0],z:pk[1]});continue}
    const im={boss(){newBoss(g)},handy(){g.money+=g.nh},garbage(){g.money+=g.ud},speed(){g.money+=5*g.sk},economy(){g.money+=Math.max(0,Math.min(40,g.money))},orbital(){lvl(g,orb??ri(9),3)},topup(){for(let k=0;k<2&&jroom(g);k++)addJoker(g,mkJoker(g,{rar:1}))}}[t];
    if(im)im();else g.tags.push(t)}
}
const nextTagPack=g=>{if(g.pq?.length)openPack(g,g.pq.shift(),'blind')};
function skipBlind(g){g.sk++;const t=g.tg[g.bl],o=g.orb[g.bl];g.done[g.bl]='skip';g.bl++;gainTag(g,t,o);nextTagPack(g)}
function rrBoss(g){if(!can(g,10))return'錢不夠';g.money-=10;g.rr=(g.rr||0)+1;newBoss(g)}

/* 教練 */
const SB={};const subs=n=>SB[n]??=(()=>{const o=[];for(let m=1;m<1<<n;m++){let k=0;for(let i=0;i<n;i++)k+=m>>i&1;if(k>5)continue;const a=[],b=[];for(let i=0;i<n;i++)(m>>i&1?a:b).push(i);o.push([a,b])}return o})();
const plays=(g,h)=>subs(h.length).filter(([a])=>!g.force||a.some(i=>h[i].id==g.force)).map(([a,b])=>{const cs=a.map(i=>h[i]),s=sim(g,cs,b.map(i=>h[i]));return{ids:cs.map(c=>c.id),v:s.v,t:s.t,n:a.length}}).sort((p,q)=>q.v-p.v||p.n-q.n);
const bestV=(g,h)=>{let v=0;for(const[a,b]of subs(h.length)){const s=sim(g,a.map(i=>h[i]),b.map(i=>h[i])).v;if(s>v)v=s}return v};

/* 每種用途綁定自己的亂數序列 */
const strm=(k,f)=>function(...a){const o=SK;SK=k;try{return f(...a)}finally{SK=o}};
openShop=strm('shop',openShop);reroll=strm('shop',reroll);newBoss=strm('boss',newBoss);newTags=strm('tag',newTags);newV=strm('vou',newV);startBlind=strm('deck',startBlind);openPack=strm('pack',openPack);rtgt=strm('rt',rtgt);playHand=strm('luck',playHand);useCon=strm('use',useCon);win=strm('end',win);
