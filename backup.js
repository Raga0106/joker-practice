/* 備份：打包、檢查、合併。純資料，不碰畫面。
   匯入的內容可能來自別人，所以每個欄位都要驗過才收 */
const BK=(()=>{
  const SAFE=/^[^<>"'`&\\]*$/,KEY=/^[\w:.\-]{1,40}$/,PH=['blind','play','cash','shop','pack','win','over'],BIG=Number.MAX_VALUE;
  const no=m=>{throw new Error(m)},int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,num=n=>typeof n=='number'&&!Number.isNaN(n),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const hash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return(h>>>0).toString(16).padStart(8,'0')};
  const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const pipe=async(u,st,max=12e6)=>{const r=new Blob([u]).stream().pipeThrough(st).getReader(),a=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel();no('備份太大，不像是這個遊戲的檔案')}a.push(value)}const o=new Uint8Array(n);let p=0;for(const x of a){o.set(x,p);p+=x.length}return o};
  const slim=g=>{if(!g)return null;const q=JSON.parse(JSON.stringify(g));q.last=null;delete q.F_;return q};
  /* 整份紀錄 */
  const all=S=>({app:'joker-practice',fmt:1,kind:'all',at:Date.now(),d:{set:S.set,by:S.by,st:S.st,hist:S.hist||[],day:S.day||{},les:S.les||null,car:S.car,f:tl(S.f),c:tl(S.c),g:slim(S.g),pg:slim(S.pg?.sc?par(S.stash):S.pg),snap:{play:slim(par(S.snap?.play)),prun:S.pg?.sc?null:slim(par(S.snap?.prun))}}});
  const run=g=>({app:'joker-practice',fmt:1,kind:'run',at:Date.now(),d:{g:slim(g)}});
  const par=s=>{try{return s?JSON.parse(s):null}catch{return null}},tl=x=>({ok:x?.ok|0,all:x?.all|0,run:x?.run|0});
  const code=async o=>{const s=JSON.stringify(o);let t='r',u=new TextEncoder().encode(s);if(globalThis.CompressionStream)try{u=await pipe(u,new CompressionStream('deflate-raw'));t='z'}catch{}return`JK1.${hash(s)}.${t}${b64(u)}.`};
  /* 讀：可以是檔案內容，也可以是夾在聊天文字裡、被斷行的備份碼 */
  const read=async txt=>{
    txt=String(txt||'').trim();if(!txt)no('還沒貼上備份碼');if(txt.length>16e6)no('檔案太大，不像是這個遊戲的備份');let o,s=txt;
    if(txt[0]!='{'){
      const m=/JK1\.([0-9a-f]{8})\.([zr])([\w-]+)(\.?)/.exec(txt.replace(/\s+/g,''));if(!m)no('找不到備份碼。備份碼開頭是 JK1');if(!m[4])no('備份碼沒有複製完整，結尾少了一段');
      try{let u=un64(m[3]);if(m[2]=='z'){if(!globalThis.DecompressionStream)no('這個瀏覽器太舊，請改用備份檔');u=await pipe(u,new DecompressionStream('deflate-raw'))}s=new TextDecoder().decode(u)}catch(e){no(/[^\x00-\x7f]/.test(e.message)?e.message:'備份碼有缺漏，請重新複製一次')}
      if(hash(s)!=m[1])no('備份碼有缺漏，請重新複製一次')}
    try{o=JSON.parse(s)}catch{no('檔案內容讀不出來')}
    if(o?.app!='joker-practice'||!o.d)no('這不是小丑牌練習桌的備份');if(o.fmt>1)no('這份備份來自比較新的版本，先重新整理網頁再匯入');
    return check(o)};
  /* 字串不能帶程式碼、鍵名要正常、大小要合理 */
  const scan=(v,d=0,c={n:0})=>{if(++c.n>4e5||d>9)no('備份內容不正常');if(typeof v=='string'){if(v.length>400||!SAFE.test(v))no('備份內容不正常')}else if(v&&typeof v=='object')for(const k of Object.keys(v)){if(!KEY.test(k)||k=='__proto__')no('備份內容不正常');scan(v[k],d+1,c)}return v};
  const goodCard=c=>c&&int(c.r,2,14)&&int(c.s,0,3)&&(!c.e||own(EN,c.e))&&(!c.ed||own(ED,c.ed))&&(!c.sl||own(SL,c.sl))&&int(c.id,0,1e9),goodJ=j=>j&&own(J,j.k)&&int(j.id,0,1e9)&&(!j.ed||own(ED,j.ed))&&(j.v==null||num(j.v))&&(j.sv==null||num(j.sv)),goodC=c=>c&&own(C,c.k)&&int(c.id,0,1e9)&&(!c.ed||own(ED,c.ed));
  const item=x=>x==null||x.t=='j'&&goodJ(x.o)||x.t=='k'&&goodCard(x.o)||x.t=='c'&&goodC(x.o);
  const game=(g,prac)=>{
    if(!g||typeof g!='object')return null;
    try{
      scan(g);if(!(g.ch==null?own(DK,g.deck):int(g.ch,0,CH.length-1)))no('d');if(!int(g.stake,0,7))no('s');
      const base=newGame('red',0,1,null,'AAAAAAAA');for(const k in base){if(k=='ch'||k=='vnow'||k=='deck')continue;const b=base[k];if(g[k]===undefined)g[k]=b;if(typeof b=='number'&&g[k]===null)g[k]=BIG;if(typeof b!=typeof g[k]||Array.isArray(b)!=Array.isArray(g[k]))no(k)}
      if(!PH.includes(g.phase)||!int(g.bl,0,2)||!int(g.ante,-50,999)||!own(BO,g.boss)||!num(g.money))no('p');
      const L=g.cards,ids=new Set(L.map(c=>c?.id));if(L.length>3000||!L.every(goodCard)||ids.size!=L.length)no('c');if(!g.j.every(goodJ)||g.j.length>300||!g.con.every(goodC)||g.con.length>300)no('j');
      for(const k of['hand','pile'])if(!g[k].every(i=>ids.has(i)))no(k);if(!g.vo.every(v=>int(v,0,31))||!(g.vnow==null||int(g.vnow,0,31)))no('v');if(![...g.tags,...g.tg].every(t=>own(TG,t)))no('t');
      if(g.lv.length!=T.length||!g.lv.every(num)||g.pc.length!=T.length||!g.pc.every(num))no('l');for(const k of['goal','pts'])if(g[k]===null)g[k]=BIG;
      if(g.best!=null&&!(int(g.best.t,0,T.length-1)&&(num(g.best.v)||(g.best.v=BIG))))g.best=null;
      const s=g.shop,p=g.pack;if(g.phase=='shop'&&!s||g.phase=='pack'&&!p)no('s');if(s&&!(Array.isArray(s.it)&&s.it.every(item)&&Array.isArray(s.v)&&s.v.every(v=>int(v,0,31))&&Array.isArray(s.pk)&&s.pk.every(x=>x==null||own(PK,x.k)&&int(x.z,0,2))))no('s');if(p&&!(own(PK,p.k)&&int(p.z,0,2)&&int(p.pick,0,9)&&Array.isArray(p.it)&&p.it.every(item)))no('k');
      if(g.cash!=null&&!(Array.isArray(g.cash)&&g.cash.every(r=>Array.isArray(r)&&typeof r[0]=='string'&&num(r[1]))))no('h');if(g.stt!=null&&!Object.values(g.stt).every(num))g.stt=null;
      g.last=null;delete g.sc;if(prac){g.pr=1;g.ul=0}else if(g.pr)no('r');return g;
    }catch{return null}};
  const okCol=q=>{const[t,k]=String(q).split(':');return t=='j'?own(J,k):t=='c'?own(C,k):t=='v'?int(+k,0,31):t=='g'?own(TG,k):t=='b'&&(own(BO,k)||k=='small'||k=='big')};
  const pickM=(o,f)=>{const r={};if(o&&typeof o=='object')for(const k of Object.keys(o))if(f(k,o[k]))r[k]=o[k];return r};
  const car=c=>({mode:c?.mode?1:0,n:pickM(c?.n,(k,v)=>KEY.test(k)&&num(v)&&v>=0),un:pickM(c?.un,k=>own(UNL,k)),ach:pickM(c?.ach,(k,v)=>ACH.some(a=>a[0]==k)&&num(v)),col:pickM(c?.col,okCol),gs:pickM(c?.gs,k=>own(J,k)),w:pickM(c?.w,(k,v)=>(own(DK,k)||/^c\d+$/.test(k)&&+k.slice(1)<CH.length)&&int(v,0,7))});
  const stat=s=>{const r={};for(const k of['runs','wins','best','ante'])r[k]=num(s?.[k])&&s[k]>=0?s[k]:s&&s[k]===null&&k=='best'?BIG:0;return r};
  const game1=e=>e&&int(e.t,1,9e15)&&(own(DK,e.d)||e.c!=null)&&int(e.s,0,7)&&(e.c==null||int(e.c,0,CH.length-1))&&int(e.a,-50,999)&&int(e.n,0,9999)&&['win','over','quit'].includes(e.r)&&int(e.h,-1,T.length-1)?{t:e.t,d:own(DK,e.d)?e.d:'red',s:e.s,c:e.c??null,a:e.a,n:e.n,r:e.r,v:num(e.v)?e.v:0,h:e.h,k:/^[1-9A-Z]{1,8}$/.test(e.k)?e.k:'',y:/^\d{4}-\d\d-\d\d$/.test(e.y)?e.y:'',u:e.u?1:0}:null;
  const hist=l=>Array.isArray(l)?l.slice(0,300).map(game1).filter(Boolean).slice(0,100):[],day=d=>{const r={};if(d&&typeof d=='object')for(const k of Object.keys(d).slice(0,200))if(/^\d{4}-\d\d-\d\d$/.test(k)){const e=game1(d[k]);if(e)r[k]=e}return r};
  const les=l=>({r:pickM(l?.r,k=>LES.some(x=>x.id==k)),d:pickM(l?.d,k=>own(SCN,k)),b:pickM(l?.b,(k,v)=>own(BO,k)&&Array.isArray(v)&&v.length==2&&int(v[0],0,1e6)&&int(v[1],0,1e6))});
  const check=o=>{const d=o.d,at=num(o.at)?o.at:0;
    if(o.kind=='run'){const g=game(d.g,1);if(!g)no('這個局面的內容有問題，沒辦法匯入');return{kind:'run',at,g}}
    const sn=(x,p)=>{const g=game(x,p);return g&&JSON.stringify(g)},se=d.set||{},n=(k,a,b)=>num(se[k])&&se[k]>=a&&se[k]<=b?{[k]:se[k]}:{},g=game(d.g),pg=game(d.pg,1);
    return{kind:'all',at,bad:[d.g&&!g&&'實戰局',d.pg&&!pg&&'練習局'].filter(Boolean),set:{...n('sp',.5,12),...n('snd',0,1),...n('mus',0,2),...n('crt',0,2),...n('vib',0,1)},by:['r','s',''].includes(d.by)?d.by:'r',st:stat(d.st),hist:hist(d.hist),day:day(d.day),les:les(d.les),car:car(d.car),f:tl(d.f),c:tl(d.c),g,pg,snap:{play:sn(d.snap?.play),prun:sn(d.snap?.prun,1)}}};
  /* 合併：收藏、成就、解鎖取聯集；次數和最高紀錄取大的，同一份備份匯入兩次也不會灌水 */
  const mx=(a={},b={})=>{const r={...a};for(const k in b)r[k]=Math.max(r[k]??-1,b[k]);return r},mn=(a={},b={})=>{const r={...a};for(const k in b)r[k]=Math.min(r[k]??Infinity,b[k]);return r};
  const mh=(a,b)=>{const m=new Map;for(const e of[...(b||[]),...(a||[])])m.set(e.t,e);return[...m.values()].sort((x,y)=>y.t-x.t).slice(0,100)},md=(a={},b={})=>{const r={...a};for(const k in b)if(!r[k]||b[k].t<r[k].t)r[k]=b[k];return r};
  const merge=(S,b)=>({st:mx(S.st,b.st),hist:mh(S.hist,b.hist),day:md(S.day,b.day),les:{r:{...b.les?.r,...S.les?.r},d:{...b.les?.d,...S.les?.d},b:(()=>{const r={...S.les?.b};for(const k in b.les?.b||{})if(!r[k]||b.les.b[k][1]>r[k][1])r[k]=b.les.b[k];return r})()},car:{mode:S.car.mode||0,n:{...mx(S.car.n,b.car.n),one:S.car.n?.one||0,int:S.car.n?.int||0},un:{...b.car.un,...S.car.un},ach:mn(S.car.ach,b.car.ach),col:{...b.car.col,...S.car.col},gs:{...b.car.gs,...S.car.gs},w:mx(S.car.w,b.car.w)},f:S.f.all>=b.f.all?tl(S.f):b.f,c:S.c.all>=b.c.all?tl(S.c):b.c});
  const info=x=>({ach:Object.keys(x.car.ach||{}).length,col:Object.keys(x.car.col||{}).length,wins:x.st.wins,runs:x.st.runs,best:x.st.best,ante:x.st.ante,ch:CH.filter((_,i)=>x.car.w?.['c'+i]!=null).length});
  return{all,run,code,read,merge,info,check};
})();
