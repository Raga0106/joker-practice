/* 生涯：收藏、成就、解鎖。條件照原作；只算實戰，種子碼開的牌局不計入 */
const ACH=[['ante4','底注上升！','到達底注 4'],['ante8','底注再上升！','到達底注 8'],['win','注意','通關一次'],['speed','快速破關者','12 回合內通關'],['noreroll','接受現況','整局不重抽商店並通關'],['low','低賭注','用紅色賭注以上通關'],['mid','中賭注','用黑色賭注以上通關'],['high','高賭注','用金色賭注通關'],['comp1','完美主義者+','用 15 副牌組都通關金色賭注'],['comp2','完美主義者++','每張小丑都一起通關過金色賭注'],['k10','10K','一手 10,000 分'],['k1000','1,000K','一手 1,000,000 分'],['k100000','100,000K','一手 100,000,000 分'],['royal','王室','打出皇家同花順'],['wild5','同花','用 5 張萬能牌打出同花'],['shatter','粉碎','一手碎掉 2 張玻璃牌'],['lv10','逆行','任一牌型升到 10 級'],['play2500','牌卡玩家','累計打出 2,500 張牌'],['disc2500','棄牌者','累計棄掉 2,500 張牌'],['nest','儲備金','一局內持有 $400'],['roi','投報率','底注 4 結束前買 5 張優惠券'],['tiny','小手牌','牌組剩 20 張以下'],['big','大手牌','牌組達到 80 張'],['legend','傳奇','得到傳奇小丑'],['astro','天文學','收集所有星球牌'],['carto','卜卦','收集所有塔羅牌'],['clair','未卜先知','收集所有幻靈牌'],['coupon','精打細算者','收集所有優惠券'],['comp','完美主義者','收藏達到 100%'],['ch1','規則突破者','完成任一挑戰'],['ch20','規則破壞者','完成全部 20 個挑戰']];
const UNL={ticket:'一手打出 5 張都是黃金牌',bones:'輸掉 5 局',acrobat:'累計出牌 200 手',sock:'累計打出 300 張人頭牌',swash:'累計賣掉 20 張小丑',troub:'連續 5 回合都只出 1 手就過關',cert:'擁有帶金蠟封的黃金牌',smear:'牌組有 3 張萬能牌',throwback:'關掉後再回來繼續牌局',chad:'用高牌擊敗頭目',gem:'牌組有 30 張方塊',blood:'牌組有 30 張紅心',arrow:'牌組有 30 張黑桃',onyx:'牌組有 30 張梅花',glassj:'牌組有 5 張玻璃牌',showman:'到達底注 4',pot:'到達底注 8',blueprint:'通關一次',wee:'18 回合內通關',andy:'12 回合內通關',oops:'一手 10,000 分',idol:'一手 1,000,000 分',double:'一手打出 4 張梅花 7',matador:'不棄牌、只出 1 手擊敗頭目',road:'一次棄掉 5 張 J',duo:'整局沒打過對子並通關',trio:'整局沒打過三條並通關',family:'整局沒打過四條並通關',order:'整局沒打過順子並通關',tribe:'整局沒打過同花並通關',stunt:'一手 100,000,000 分',invis:'小丑從未超過 4 張並通關',brain:'棄掉一手皇家同花順',satellite:'持有 $400',moonq:'同一回合打出牌組裡所有紅心',license:'牌組有 16 張增強牌',carto:'收集所有塔羅牌',astro:'收集所有星球牌',burnt:'累計賣掉 50 張牌',boot:'同時擁有 2 張彩色小丑',
v1:'商店累計花 $2,500',v3:'一局兌換 10 張優惠券',v5:'同時擁有 5 張特殊版本小丑',v7:'累計重抽商店 100 次',v9:'累計用 25 張補充包裡的塔羅牌',v11:'累計用 25 張補充包裡的星球牌',v13:'累計打出 2,500 張牌',v15:'累計棄掉 2,500 張牌',v17:'商店累計買 50 張塔羅牌',v19:'商店累計買 50 張星球牌',v21:'連續 10 回合拿滿利息',v23:'累計兌換 10 次「空白」',v25:'商店累計買 20 張撲克牌',v27:'到達底注 12',v29:'遇過 25 種盲注',v31:'手牌上限降到 5',
d_blue:'收集 20 種',d_yellow:'收集 50 種',d_green:'收集 75 種',d_black:'收集 100 種',d_magic:'紅色牌組通關',d_nebula:'藍色牌組通關',d_ghost:'黃色牌組通關',d_abandoned:'綠色牌組通關',d_checkered:'黑色牌組通關',d_zodiac:'紅色賭注以上通關',d_painted:'綠色賭注以上通關',d_anaglyph:'黑色賭注以上通關',d_plasma:'藍色賭注以上通關',d_erratic:'橘色賭注以上通關'};
const COLN={j:150,c:52,v:32,g:24,b:30},COLT=288;
const CR=(()=>{
  let R,gg,note=()=>{};
  const bind=(r,n)=>{R=r;note=n;R.n??={};R.un??={};R.ach??={};R.col??={};R.gs??={};R.w??={};lock()};
  const lock=()=>{LK=new Set(Object.keys(UNL).filter(k=>!k.startsWith('d_')&&!R.un[k]))};
  const inc=(k,n=1)=>R.n[k]=(R.n[k]||0)+n;
  const uname=k=>k[0]=='v'&&k[1]<='9'?VO[+k.slice(1)][0]:k.startsWith('d_')?DK[k.slice(2)][0]:J[k][0];
  const un=k=>{if(!UNL[k]||R.un[k])return;R.un[k]=1;lock();if(R.mode)note('解鎖',uname(k))};
  const ach=k=>{if(R.ach[k])return;R.ach[k]=Date.now();note('成就',ACH.find(a=>a[0]==k)[1])};
  const see=(t,k)=>{const q=t+':'+k;if(R.col[q])return;R.col[q]=1;if(gg)(gg.stt??={cp:0,cd:0,cb:0,rr:0,nw:0}).nw++;full()};
  const full=()=>{const c=p=>Object.keys(R.col).filter(x=>x.startsWith(p)).length,n=Object.keys(R.col).length;
    if(c('c:t')==22){ach('carto');un('carto')}if(c('c:p')==12){ach('astro');un('astro')}if(c('c:s')==18)ach('clair');if(c('v:')==32)ach('coupon');if(c('b:')>=25)un('v29');
    for(const[d,m]of[['blue',20],['yellow',50],['green',75],['black',100]])if(n>=m)un('d_'+d);if(n>=COLT)ach('comp')};
  const ok=g=>g&&!g.cheat&&!g.und&&!g.pr;
  /* 每次動作後檢查目前狀態 */
  const state=g=>{if(!ok(g))return;gg=g;
    for(const j of g.j){see('j',j.k);if(J[j.k][1]==4)ach('legend')}for(const c of g.con)see('c',c.k);for(const v of g.vo)see('v',v);for(const t of g.tags)see('g',t);
    if(g.phase=='play')see('b',['small','big',g.boss][g.bl]);
    if(g.ante>=4){ach('ante4');un('showman')}if(g.ante>=8){ach('ante8');un('pot')}if(g.ante>=12)un('v27');
    if(g.money>=400){ach('nest');un('satellite')}if(g.lv.some(l=>l>=10))ach('lv10');
    const d=g.cards,n=f=>d.filter(f).length;if(d.length<=20)ach('tiny');if(d.length>=80)ach('big');
    ['arrow','blood','onyx','gem'].forEach((k,s)=>{if(n(c=>c.s==s&&c.e!='stone')>=30&&g.deck!='checkered')un(k)});
    if(n(c=>c.e=='wild')>2)un('smear');if(n(c=>c.e=='glass')>4)un('glassj');if(n(c=>c.e)>15)un('license');if(n(c=>c.e=='gold'&&c.sl=='gold'))un('cert');
    if(g.j.filter(j=>j.ed=='poly').length>1)un('boot');if(g.j.filter(j=>j.ed&&j.ed!='neg').length>4)un('v5');if(hsize(g)<=5)un('v31')};
  const royal=cs=>cs.length==5&&new Set(cs.map(c=>c.r)).size==5&&cs.every(c=>c.r>9&&c.e!='stone'&&c.s==cs[0].s);
  const on={
    play({g,s,cs}){inc('hands');inc('cards',cs.length);inc('face',cs.filter(c=>c.r>10&&c.r<14&&c.e!='stone').length);
      if(R.n.hands>=200)un('acrobat');if(R.n.face>=300)un('sock');if(R.n.cards>=2500){ach('play2500');un('v13')}
      if(s.v>=1e4){ach('k10');un('oops')}if(s.v>=1e6){ach('k1000');un('idol')}if(s.v>=1e8){ach('k100000');un('stunt')}
      if(s.t==8&&royal(cs))ach('royal');if((s.t==5||s.t>9)&&cs.filter(c=>c.e=='wild').length==5)ach('wild5');if(s.br>1)ach('shatter');
      if(cs.length==5&&cs.every(c=>c.e=='gold'))un('ticket');if(cs.filter(c=>c.r==7&&c.s==2&&c.e!='stone').length>3)un('double');
      if(cs.length==5&&g.cards.filter(c=>c.s==1&&c.e!='stone').every(c=>g.rp?.includes(c.id))&&g.cards.some(c=>c.s==1))un('moonq')},
    disc({cs}){inc('disc',cs.length);if(R.n.disc>=2500){ach('disc2500');un('v15')}if(cs.length==5&&cs.every(c=>c.r==11))un('road');if(royal(cs))un('brain')},
    sell({j}){inc('sold');if(j&&inc('soldj')>=20)un('swash');if(R.n.sold>=50)un('burnt')},
    reroll({g}){if(inc('rr')>=100)un('v7');g.rrn=(g.rrn||0)+1},
    spend({n}){if(inc('spend',n)>=2500)un('v1')},
    buy({x}){if(x.t=='k'){if(inc('bk')>=20)un('v25')}else if(x.t=='c'&&x.o.k[0]!='s'){const t=x.o.k[0]=='t';if(inc(t?'bt':'bp')>=50)un(t?'v17':'v19')}},
    voucher({g,v}){g.vb=(g.vb||0)+1;if(g.vb>=5&&g.ante<=4)ach('roi');if(g.vb>=10)un('v3');if(v==22&&inc('blank')>=10)un('v23')},
    use({k,pack}){see('c',k);if(pack&&k[0]=='t'&&inc('pt')>=25)un('v9');if(pack&&k[0]=='p'&&inc('pp')>=25)un('v11')},
    tag({t}){see('g',t)},
    round({g}){const one=g.used.length==1;R.n.one=one?(R.n.one||0)+1:0;if(R.n.one>=5)un('troub');if(g.bl==2){if(g.lastT==0)un('chad');if(one&&!g.dn)un('matador')}
      const c=vou(g,21)?20:vou(g,20)?10:5;R.n.int=g.maxi?(R.n.int||0)+1:0;if(R.n.int>=10&&c)un('v21')}
  };
  const win=g=>{if(!ok(g))return;const id=g.ch!=null?'c'+g.ch:g.deck;R.w[id]=Math.max(R.w[id]??-1,g.stake);
    if(g.ch!=null){ach('ch1');if(CH.every((_,i)=>R.w['c'+i]!=null))ach('ch20');return}
    ach('win');un('blueprint');if(g.round<=18)un('wee');if(g.round<=12){un('andy');ach('speed')}if(!g.rrn)ach('noreroll');if(g.stake>0)ach('low');if(g.stake>2)ach('mid');if(g.stake>6){ach('high');for(const j of g.j)R.gs[j.k]=1;if(Object.keys(DK).every(d=>R.w[d]==7))ach('comp1');if(JK.every(k=>R.gs[k]))ach('comp2')}
    [['duo',1],['trio',3],['family',7],['order',4],['tribe',5]].forEach(([k,t])=>{if(!g.pc[t])un(k)});if((g.maxj||0)<=4)un('invis');
    const nx={red:'magic',blue:'nebula',yellow:'ghost',green:'abandoned',black:'checkered'}[g.deck];if(nx)un('d_'+nx);[['zodiac',1],['painted',2],['anaglyph',3],['plasma',4],['erratic',6]].forEach(([d,s])=>{if(g.stake>=s)un('d_'+d)})};
  const lose=g=>{if(ok(g)&&inc('lose')>=5)un('bones')};
  return{bind,recheck:()=>full(),state,win,lose,un:k=>un(k),emit(t,d){const s=d.g.stt??={cp:0,cd:0,cb:0,rr:0,nw:0};if(t=='play')s.cp+=d.cs.length;if(t=='disc')s.cd+=d.cs.length;if(t=='buy')s.cb++;if(t=='reroll')s.rr++;if(ok(d.g))on[t]?.(d)},deckLocked:d=>!!(R.mode&&d!='red'&&!R.un['d_'+d]),stakeLocked:(d,s)=>!!(R.mode&&s>0&&(R.w[d]??-1)<s-1),
    count:()=>Object.keys(R.col).length,has:(t,k)=>!!R.col[t+':'+k]};
})();
