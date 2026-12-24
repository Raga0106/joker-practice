/* 資料表：牌型、小丑、消耗牌、優惠券、標籤、盲注、牌組、賭注 */
const T=['高牌','對子','兩對','三條','順子','同花','葫蘆','四條','同花順','五條','同花葫蘆','同花五條'];
const BC=[5,10,20,30,30,35,40,60,100,120,140,160],BM=[1,2,2,3,4,4,4,7,8,12,14,16];
const UC=[10,15,20,20,30,15,25,30,40,35,40,50],UM=[1,1,1,2,3,2,2,3,4,3,4,3];
const PL=['冥王星','水星','天王星','金星','土星','木星','地球','火星','海王星','X行星','穀神星','鬩神星'];
const SU=['♠','♥','♣','♦'],SN=['黑桃','紅心','梅花','方塊'],SC=['#2b2745','#d8203f','#0b6f70','#c55a00'],V='\uFE0E';
const EN={bonus:['獎勵','獎勵牌：+30 籌碼'],mult:['倍率','倍率牌：+4 倍率'],wild:['萬能','萬能牌：視為所有花色'],glass:['玻璃','玻璃牌：×2 倍率，計分後 1/4 機率碎裂'],steel:['鋼鐵','鋼鐵牌：留在手上時 ×1.5 倍率'],stone:['石頭','石頭牌：+50 籌碼，無點數花色，一定計分'],gold:['黃金','黃金牌：回合結束時留在手上得 $3'],lucky:['幸運','幸運牌：1/5 機率 +20 倍率，1/15 機率得 $20']};
const ED={foil:['銀箔','+50 籌碼',2],holo:['全像','+10 倍率',3],poly:['彩色','×1.5 倍率',5],neg:['負片','不佔欄位',5]};
const SL={gold:['金蠟封','計分時得 $3','#e5a800'],red:['紅蠟封','這張牌再觸發 1 次','#d8322f'],blue:['藍蠟封','回合結束留在手上，得到最後牌型的星球牌','#2f6fe0'],purple:['紫蠟封','棄掉時產生 1 張塔羅牌','#8a3fd1']};
const RAR=['','普通','罕見','稀有','傳奇'],RC=['','#2f7fd6','#2a9d5c','#d8322f','#8a3fd1'];
const RK=r=>r<11?''+r:'JQKA'[r-11];

/* 小丑：[名稱, 稀有度, 價格, 說明, 掛鉤]。
   計分掛鉤 before(S,o,cp) card(S,c,o) rep(S,c,o) held(S,c,o) hrep end(S,o) other(S,j2,o)
   流程掛鉤 (g,o,x)：blind first disc after pay rend use sold add kill lucky reroll skipPack open leave hand */
const has_=(h,k,n)=>({end:S=>{if(S.h[h])S[k](n)}}),suit_=(s,k,n)=>({card:(S,c)=>{if(isSuit(c,s,S.F))S[k](n)}});
const fx2=n=>+n.toFixed(2);
const J={
joker:['小丑',1,2,'+4 倍率',{end:S=>S.M(4)}],
greedy:['貪心小丑',1,5,'每張計分的方塊 +3 倍率',suit_(3,'M',3)],
lusty:['好色小丑',1,5,'每張計分的紅心 +3 倍率',suit_(1,'M',3)],
wrath:['憤怒小丑',1,5,'每張計分的黑桃 +3 倍率',suit_(0,'M',3)],
glut:['貪吃小丑',1,5,'每張計分的梅花 +3 倍率',suit_(2,'M',3)],
jolly:['開心小丑',1,3,'牌型包含對子：+8 倍率',has_('p','M',8)],
zany:['滑稽小丑',1,4,'牌型包含三條：+12 倍率',has_('k','M',12)],
mad:['生氣小丑',1,4,'牌型包含兩對：+10 倍率',has_('t','M',10)],
crazy:['瘋狂小丑',1,4,'牌型包含順子：+12 倍率',has_('s','M',12)],
droll:['古怪小丑',1,4,'牌型包含同花：+10 倍率',has_('f','M',10)],
sly:['狡詐小丑',1,3,'牌型包含對子：+50 籌碼',has_('p','C',50)],
wily:['狡猾小丑',1,4,'牌型包含三條：+100 籌碼',has_('k','C',100)],
clever:['機靈小丑',1,4,'牌型包含兩對：+80 籌碼',has_('t','C',80)],
devious:['心機小丑',1,4,'牌型包含順子：+100 籌碼',has_('s','C',100)],
crafty:['鬼靈精小丑',1,4,'牌型包含同花：+80 籌碼',has_('f','C',80)],
half:['半個小丑',1,5,'出牌不超過 3 張：+20 倍率',{end:S=>{if(S.cs.length<4)S.M(20)}}],
credit:['信用卡',1,1,'最多可以欠 $20',{}],
banner:['旗幟',1,5,'每剩 1 次棄牌 +30 籌碼',{end:S=>S.C(30*S.g.disc)}],
summit:['神秘之峰',1,5,'剩 0 次棄牌時 +15 倍率',{end:S=>{if(!S.g.disc)S.M(15)}}],
ball8:['八號球',1,5,'每張計分的 8 有 1/4 機率產生塔羅牌',{card:(S,c)=>{if(rk(c)==8&&S.real&&chance(S.g,1,4,'8ball'))S.make('tarot','8ba')}}],
misprint:['印錯小丑',1,4,'隨機 +0 到 +23 倍率',{end:S=>S.M(S.real?prandi('misprint',0,23):11.5)}],
fist:['致勝之拳',1,5,'手上最小牌點數的 2 倍加到倍率',{held:(S,c)=>{if(c==S.low)S.M(2*val(c))}}],
chaos:['慌亂小丑',1,4,'每間商店免費重抽 1 次',{}],
scary:['駭人的臉',1,4,'每張計分的人頭牌 +30 籌碼',{card:(S,c)=>{if(isFace(c,S.F))S.C(30)}}],
abstract:['抽象小丑',1,4,'每擁有 1 張小丑 +3 倍率',{cur:(o,g)=>`+${3*g.j.length} 倍率`,end:S=>S.M(3*S.js.length)}],
delayed:['最後獎賞',1,4,'整回合沒棄牌：每剩 1 次棄牌得 $2',{pay:g=>g.dn?0:2*g.disc}],
gros:['大麥克香蕉',1,5,'+15 倍率，回合結束有 1/6 機率消失',{ne:1,end:S=>S.M(15),rend:(g,o)=>{if(chance(g,1,6,'gros_michel')){g.gros=1;gone(g,o,'爛掉了')}}}],
even:['互不相欠',1,4,'每張計分的偶數牌（2 到 10）+4 倍率',{card:(S,c)=>{const r=rk(c);if(r&&r<11&&r%2==0)S.M(4)}}],
odd:['古怪托德',1,4,'每張計分的 A、3、5、7、9 +31 籌碼',{card:(S,c)=>{const r=rk(c);if(r==14||r<11&&r%2)S.C(31)}}],
scholar:['學者小丑',1,4,'每張計分的 A +20 籌碼、+4 倍率',{card:(S,c)=>{if(rk(c)==14){S.C(20);S.M(4)}}}],
business:['名片',1,4,'每張計分的人頭牌有 1/2 機率得 $2',{card:(S,c)=>{if(isFace(c,S.F))S.P(1,2,'D',2,'business')}}],
nova:['超新星',1,5,'本局打過這個牌型的次數加到倍率',{end:S=>S.M(S.n)}],
bus:['公車卡',1,6,'連續每手沒有計分人頭牌 +1 倍率',{np:1,cur:o=>`+${o.v} 倍率`,before:(S,o,cp)=>{if(cp)return;if(S.sc.some(c=>isFace(c,S.F)))o.v=0;else o.v++},end:(S,o)=>S.M(o.v)}],
egg:['蛋頭小丑',1,4,'每回合結束售價 +$3',{rend:(g,o)=>{o.sv+=3;say(o,'+$3')}}],
runner:['跑者小丑',1,5,'每次打出含順子的牌，永久 +15 籌碼',{np:1,cur:o=>`+${o.v} 籌碼`,before:(S,o,cp)=>{if(!cp&&S.h.s)o.v+=15},end:(S,o)=>S.C(o.v)}],
ice:['冰淇淋',1,5,'+100 籌碼，每出一手 −5',{ne:1,v:100,cur:o=>`+${o.v} 籌碼`,end:(S,o)=>S.C(o.v),after:(g,o)=>{o.v-=5;if(o.v<=0)gone(g,o,'融化了')}}],
splash:['水花噴濺',1,3,'打出的每張牌都計分',{}],
blue:['藍色小丑',1,5,'牌堆每剩 1 張牌 +2 籌碼',{end:S=>S.C(2*S.left)}],
faceless:['無臉小丑',1,4,'一次棄掉 3 張以上人頭牌得 $5',{disc:(g,o,x)=>{if(x.cs.filter(c=>isFace(c,flags(g))).length>2)cash(g,5,o)}}],
green:['綠色小丑',1,4,'每出一手 +1 倍率，每棄一次 −1',{np:1,cur:o=>`+${o.v} 倍率`,before:(S,o,cp)=>{if(!cp)o.v++},end:(S,o)=>S.M(o.v),disc:(g,o,x)=>{if(!x.cp&&o.v>0)o.v--}}],
superpos:['完美位置',1,4,'牌型含順子且有 A 計分：產生塔羅牌',{end:S=>{if(S.real&&S.h.s&&S.sc.some(c=>rk(c)==14))S.make('tarot','sup')}}],
todo:['待辦事項',1,4,'打出指定牌型得 $4，每回合更換',{init:(o,g)=>o.v=pel([...T.keys()].filter(t=>t<9||g.pc[t]),'to_do'),cur:o=>T[o.v],before:(S,o)=>{if(S.t==o.v)S.D(4)},rend:(g,o)=>{o.v=pel([...T.keys()].filter(t=>t!=o.v&&(t<9||g.pc[t])),'to_do')}}],
cavendish:['華蕉',1,4,'×3 倍率，回合結束有 1/1000 機率消失',{ne:1,end:S=>S.X(3),rend:(g,o)=>{if(chance(g,1,1000,'cavendish'))gone(g,o,'爛掉了')}}],
red:['紅牌',1,5,'每跳過 1 個補充包 +3 倍率',{np:1,cur:o=>`+${o.v} 倍率`,skipPack:(g,o,x)=>{if(!x.cp){o.v+=3;say(o,'+3')}},end:(S,o)=>S.M(o.v)}],
square:['方塊小丑',1,4,'剛好打出 4 張牌時永久 +4 籌碼',{np:1,cur:o=>`+${o.v} 籌碼`,before:(S,o,cp)=>{if(!cp&&S.cs.length==4)o.v+=4},end:(S,o)=>S.C(o.v)}],
riff:['即興演出',1,6,'選擇盲注時產生 2 張普通小丑',{blind:g=>{for(let i=0;i<2&&jroom(g);i++)addJoker(g,mkJoker(g,{rar:1,src:'rif'}))}}],
photo:['攝影',1,5,'第一張計分的人頭牌 ×2 倍率',{card:(S,c)=>{if(c==S.sc.find(q=>isFace(q,S.F)&&!q.db))S.X(2)}}],
parking:['私人車位',1,6,'手上每張人頭牌有 1/2 機率得 $1',{held:(S,c)=>{if(isFace(c,S.F))S.P(1,2,'D',1,'parking')}}],
mail:['郵件',1,4,'每棄 1 張指定點數得 $5，每回合更換',{cur:(o,g)=>RK(g.rt.mail),disc:(g,o,x)=>{const n=x.cs.filter(c=>rk(c)==g.rt.mail).length;if(n)cash(g,5*n,o)}}],
halluc:['產生幻覺',1,4,'打開補充包時有 1/2 機率產生塔羅牌',{open:(g,o)=>{if(chance(g,1,2,'halu'+g.ante)&&mkCon(g,'tarot',0,'hal'))say(o,'塔羅')}}],
fortune:['占卜師小丑',1,6,'本局每用過 1 張塔羅牌 +1 倍率',{cur:(o,g)=>`+${g.nt} 倍率`,end:S=>S.M(S.g.nt)}],
juggler:['雜耍小丑',1,4,'手牌上限 +1',{hs:()=>1}],
drunk:['喝掛小丑',1,4,'每回合棄牌 +1',{dc:1}],
golden:['黃金小丑',1,6,'每回合結束得 $4',{pay:()=>4}],
popcorn:['爆米花',1,5,'+20 倍率，每回合 −4',{ne:1,v:20,cur:o=>`+${o.v} 倍率`,end:(S,o)=>S.M(o.v),rend:(g,o)=>{o.v-=4;if(o.v<=0)gone(g,o,'吃完了')}}],
walkie:['對講機',1,4,'每張計分的 10 或 4：+10 籌碼、+4 倍率',{card:(S,c)=>{if(rk(c)==10||rk(c)==4){S.C(10);S.M(4)}}}],
smiley:['笑臉',1,4,'每張計分的人頭牌 +5 倍率',{card:(S,c)=>{if(isFace(c,S.F))S.M(5)}}],
ticket:['黃金門票',1,5,'每張計分的黃金牌得 $4',{need:'gold',card:(S,c)=>{if(c.e=='gold')S.D(4)}}],
swash:['盜賊小丑',1,4,'其他小丑的售價總和加到倍率',{cur:(o,g)=>`+${g.j.filter(j=>j.id!=o.id).reduce((a,j)=>a+sellv(g,j),0)} 倍率`,end:(S,o)=>S.M(S.g.j.filter(j=>j.id!=o.id).reduce((a,j)=>a+sellv(S.g,j),0))}],
chad:['懸孔票',1,4,'第一張計分的牌再觸發 2 次',{rep:(S,c)=>c==S.sc[0]?2:0}],
moonq:['射月亮',1,5,'手上每張 Q +13 倍率',{held:(S,c)=>{if(rk(c)==12)S.M(13)}}],

stencil:['模具小丑',2,8,'每個空的小丑欄位 ×1 倍率（含自己）',{cur:(o,g)=>`×${Math.max(1,sten(g))} 倍率`,end:S=>{const n=sten(S.g);if(n>1)S.X(n)}}],
four:['四張牌',2,7,'同花和順子只要 4 張就成立',{}],
mime:['默劇小丑',2,5,'留在手上的牌效果再觸發 1 次',{hrep:()=>1}],
dagger:['恐怖匕首',2,6,'選盲注時摧毀右邊的小丑，售價 2 倍加到倍率',{np:1,cur:o=>`+${o.v} 倍率`,blind:(g,o,x)=>{const n=g.j[g.j.indexOf(o)+1];if(!x.cp&&n&&!n.et){o.v+=2*sellv(g,n);gone(g,n,'被摧毀')}},end:(S,o)=>S.M(o.v)}],
marble:['大理石小丑',2,6,'選盲注時牌組加入 1 張石頭牌',{blind:(g,o)=>{addCard(g,{...front('marb_fr'),e:'stone'},'d');say(o,'+石頭')}}],
loyalty:['積分卡',2,5,'每第 6 手牌 ×4 倍率',{cur:o=>`再 ${5-o.v%6} 手`,end:(S,o)=>{if(o.v%6==5)S.X(4)},after:(g,o)=>{o.v++}}],
dusk:['夕陽卡',2,5,'最後一手的計分牌全部再觸發 1 次',{rep:S=>S.last?1:0}],
fib:['黃金分割數',2,8,'每張計分的 A、2、3、5、8 +8 倍率',{card:(S,c)=>{if([14,2,3,5,8].includes(rk(c)))S.M(8)}}],
steel:['鋼鐵小丑',2,7,'整副牌每張鋼鐵牌 ×0.2 倍率',{need:'steel',cur:(o,g)=>`×${fx2(1+.2*cnt(g,'steel'))}`,end:S=>S.X(1+.2*cnt(S.g,'steel'))}],
hack:['爛脫口秀演員',2,6,'計分的 2、3、4、5 再觸發 1 次',{rep:(S,c)=>{const r=rk(c);return r>1&&r<6?1:0}}],
pare:['迷幻錯覺',2,5,'所有牌都算人頭牌',{}],
space:['太空小丑',2,5,'打出的牌型有 1/4 機率升 1 級',{before:S=>{if(S.real&&chance(S.g,1,4,'space')){lvl(S.g,S.t,1);S.lv=S.g.lv[S.t];S.msg('升級')}}}],
burglar:['竊賊小丑',2,6,'選盲注時出牌 +3，棄牌歸零',{blind:g=>{g.hands+=3;g.disc=0}}],
black:['黑板小丑',2,6,'手上的牌全是黑桃或梅花：×3 倍率',{end:S=>{if(S.held.every(c=>c.e!='stone'&&(fSuit(c,0,S.F)||fSuit(c,2,S.F))))S.X(3)}}],
sixth:['第六感',2,6,'第一手只打 1 張 6：摧毀它並產生幻靈牌',{}],
constel:['星空小丑',2,6,'每用 1 張星球牌，永久 ×0.1 倍率',{np:1,cur:o=>`×${fx2(1+.1*o.v)}`,use:(g,o,x)=>{if(!x.cp&&x.k[0]=='p'){o.v++;say(o,'×'+fx2(1+.1*o.v))}},end:(S,o)=>S.X(1+.1*o.v)}],
hiker:['登山小丑',2,5,'每張計分的牌永久 +5 籌碼',{card:(S,c)=>{c.x+=5;S.msg('+5')}}],
sharp:['老千小丑',2,6,'這回合已打過同牌型：×3 倍率',{end:S=>{if(S.again)S.X(3)}}],
madness:['瘋狂（毀滅）',2,7,'選小盲或大盲時 ×0.5 倍率，並摧毀隨機小丑',{np:1,cur:o=>`×${1+.5*o.v}`,blind:(g,o,x)=>{if(x.cp||g.bl==2)return;o.v++;const p=g.j.filter(j=>j!=o&&!j.et);if(p.length)gone(g,pel(p,'madness'),'被摧毀')},end:(S,o)=>S.X(1+.5*o.v)}],
seance:['亡靈之約',2,6,'打出同花順時產生幻靈牌',{end:S=>{if(S.real&&S.h.s&&S.h.f&&S.t==8)S.make('spec','sea')}}],
vampire:['吸血鬼小丑',2,7,'每張計分的增強牌 ×0.1 倍率，並移除增強',{np:1,cur:o=>`×${fx2(1+.1*o.v)}`,before:(S,o,cp)=>{if(!cp)for(const c of S.sc)if(c.e&&!c.db){o.v++;c.e=''}},end:(S,o)=>S.X(1+.1*o.v)}],
shortcut:['捷徑',2,7,'順子可以跳過 1 個點數',{}],
holo:['全像',2,7,'牌組每加入 1 張牌 ×0.25 倍率',{np:1,cur:o=>`×${1+.25*o.v}`,add:(g,o,x)=>{if(!x.cp){o.v++;say(o,'×'+(1+.25*o.v))}},end:(S,o)=>S.X(1+.25*o.v)}],
cloud:['9霄雲外',2,7,'回合結束時，整副牌每張 9 得 $1',{pay:g=>g.cards.filter(c=>c.r==9&&c.e!='stone').length}],
rocket:['火箭',2,6,'每回合得 $1，擊敗頭目後再 +$2',{np:1,v:1,cur:o=>`$${o.v}`,pay:(g,o)=>{if(g.bl==2)o.v+=2;return o.v}}],
midas:['邁達斯面具',2,7,'計分的人頭牌變成黃金牌',{before:(S,o,cp)=>{if(!cp)for(const c of S.sc)if(isFace(c,S.F)&&!c.db){c.e='gold';S.msg('黃金')}}}],
luchador:['鬥士',2,5,'賣掉它可以取消頭目效果',{ne:1,self:g=>{if(bossKey(g))offBoss(g)}}],
gift:['禮物卡',2,6,'每回合結束，所有小丑和消耗牌售價 +$1',{rend:(g,o)=>{for(const j of[...g.j,...g.con])j.sv=(j.sv||0)+1;say(o,'+$1')}}],
turtle:['烏龜豆',2,6,'手牌上限 +5，每回合 −1',{ne:1,v:5,cur:o=>`+${o.v} 手牌`,hs:o=>o.v,rend:(g,o)=>{if(--o.v<=0)gone(g,o,'吃完了')}}],
erosion:['侵蝕',2,6,'牌組每比起始少 1 張 +4 倍率',{cur:(o,g)=>`+${4*Math.max(0,g.n0-g.cards.length)} 倍率`,end:S=>S.M(4*Math.max(0,S.g.n0-S.g.cards.length))}],
tomoon:['登月',2,5,'回合結束時每持有 $5 多得 $1 利息',{}],
stonej:['石頭小丑',2,6,'整副牌每張石頭牌 +25 籌碼',{need:'stone',cur:(o,g)=>`+${25*cnt(g,'stone')} 籌碼`,end:S=>S.C(25*cnt(S.g,'stone'))}],
cat:['幸運貓',2,6,'幸運牌每次觸發成功，永久 ×0.25 倍率',{np:1,need:'lucky',cur:o=>`×${1+.25*o.v}`,lucky:(g,o,x)=>{if(!x.cp)o.v++},end:(S,o)=>S.X(1+.25*o.v)}],
bull:['鬥牛',2,6,'每持有 $1 +2 籌碼',{cur:(o,g)=>`+${2*Math.max(0,g.money)} 籌碼`,end:S=>S.C(2*Math.max(0,S.g.money))}],
cola:['低卡可樂',2,6,'賣掉它得到 1 個雙倍標籤',{ne:1,self:g=>g.tags.push('double')}],
trading:['交換卡',2,6,'每回合第一次棄牌只棄 1 張：摧毀它並得 $3',{disc:(g,o,x)=>{if(x.n==1&&x.cs.length==1&&g.cards.includes(x.cs[0])){destroy(g,x.cs);cash(g,3,o)}}}],
flash:['閃卡',2,5,'每次重抽商店，永久 +2 倍率',{np:1,cur:o=>`+${o.v} 倍率`,reroll:(g,o,x)=>{if(!x.cp){o.v+=2;say(o,'+2')}},end:(S,o)=>S.M(o.v)}],
trousers:['備用長褲',2,6,'打出含兩對的牌型，永久 +2 倍率',{np:1,cur:o=>`+${o.v} 倍率`,before:(S,o,cp)=>{if(!cp&&S.h.t)o.v+=2},end:(S,o)=>S.M(o.v)}],
ramen:['拉麵',2,6,'×2 倍率，每棄 1 張牌 −0.01',{ne:1,cur:o=>`×${fx2(2-.01*o.v)}`,disc:(g,o,x)=>{if(x.cp)return;o.v+=x.cs.length;if(o.v>=100)gone(g,o,'吃完了')},end:(S,o)=>S.X(2-.01*o.v)}],
seltzer:['氣泡水',2,6,'接下來 10 手的計分牌都再觸發 1 次',{ne:1,v:10,cur:o=>`剩 ${o.v} 手`,rep:()=>1,after:(g,o)=>{if(--o.v<=0)gone(g,o,'喝完了')}}],
castle:['城堡',2,6,'每棄 1 張指定花色永久 +3 籌碼，每回合更換',{np:1,cur:(o,g)=>`+${o.v} 籌碼，${SN[g.rt.castle]}`,disc:(g,o,x)=>{if(!x.cp)o.v+=3*x.cs.filter(c=>isSuit(c,g.rt.castle,flags(g))).length},end:(S,o)=>S.C(o.v)}],
bones:['骷髏頭',2,5,'分數達到 25% 就不會輸，之後自毀',{ne:1}],
acrobat:['雜技演員',2,6,'每回合最後一手 ×3 倍率',{end:S=>{if(S.last)S.X(3)}}],
sock:['悲與喜',2,6,'計分的人頭牌再觸發 1 次',{rep:(S,c)=>isFace(c,S.F)?1:0}],
troub:['吟遊詩人',2,6,'手牌上限 +2，每回合出牌 −1',{hs:()=>2,hn:-1}],
cert:['證書',2,6,'回合開始時手牌加入 1 張隨機蠟封牌',{first:(g,o)=>{addCard(g,{...front('cert_fr'),sl:sealOf(prand('certsl'))},'h');say(o,'+1 張')}}],
smear:['歪臉小丑',2,7,'紅心和方塊視為同花色，黑桃和梅花也是',{}],
throwback:['復古小丑',2,6,'本局每跳過 1 個盲注 ×0.25 倍率',{cur:(o,g)=>`×${1+.25*g.sk}`,end:S=>S.X(1+.25*S.g.sk)}],
gem:['原礦',2,7,'每張計分的方塊得 $1',suit_(3,'D',1)],
blood:['血石',2,7,'每張計分的紅心有 1/2 機率 ×1.5 倍率',{card:(S,c)=>{if(isSuit(c,1,S.F))S.P(1,2,'X',1.5,'bloodstone')}}],
arrow:['石箭頭',2,7,'每張計分的黑桃 +50 籌碼',suit_(0,'C',50)],
onyx:['黑瑪瑙',2,7,'每張計分的梅花 +7 倍率',suit_(2,'M',7)],
glassj:['玻璃小丑',2,6,'每摧毀 1 張玻璃牌 ×0.75 倍率',{np:1,need:'glass',cur:o=>`×${1+.75*o.v}`,kill:(g,o,x)=>{if(!x.cp)o.v+=x.cs.filter(c=>c.e=='glass').length},end:(S,o)=>S.X(1+.75*o.v)}],
showman:['馬戲王小丑',2,5,'小丑和消耗牌可以重複出現',{}],
pot:['盆栽',2,6,'計分牌包含四種花色：×3 倍率',{end:S=>{const q=[1,3,0,2],got=[0,0,0,0];for(const w of[0,1])for(const c of S.sc)if(c.e!='stone'&&(c.e=='wild')==w){const s=w?(c.db?-1:q.find(s=>!got[s])):q.find(s=>!got[s]&&(S.F.smear?(c.s&1)==(s&1):c.s==s));if(s>=0)got[s]=1}if(got.every(Boolean))S.X(3)}}],
andy:['快樂小丑',2,7,'每回合棄牌 +3，手牌上限 −1',{hs:()=>-1,dc:3}],
oops:['六六大順',2,4,'所有標示的機率加倍',{}],
idol:['偶像小丑',2,6,'每張計分的指定牌 ×2 倍率，每回合更換',{cur:(o,g)=>SN[g.rt.idol.s]+RK(g.rt.idol.r),card:(S,c)=>{const i=S.g.rt.idol;if(rk(c)==i.r&&isSuit(c,i.s,S.F))S.X(2)}}],
double:['幻視',2,6,'計分牌有梅花也有其他花色：×2 倍率',{end:S=>{const l=S.sc.filter(c=>!c.db&&c.e!='stone');if(l.some(a=>isSuit(a,2,S.F)&&l.some(b=>b!=a&&[0,1,3].some(s=>isSuit(b,s,S.F)))))S.X(2)}}],
matador:['鬥牛小丑',2,7,'出牌觸發頭目效果時得 $8',{end:S=>{if(S.trig)S.D(8)}}],
satellite:['衛星',2,6,'回合結束時，本局每用過 1 種星球牌得 $1',{cur:(o,g)=>`$${g.pu.length}`,pay:g=>g.pu.length}],
carto:['卜卦小丑',2,6,'選盲注時產生塔羅牌',{blind:(g,o)=>{if(mkCon(g,'tarot',0,'car'))say(o,'塔羅')}}],
astro:['天文學家',2,8,'商店的星球牌和天體包免費',{}],
boot:['拔靴帶',2,7,'每持有 $5 +2 倍率',{cur:(o,g)=>`+${2*Math.floor(Math.max(0,g.money)/5)} 倍率`,end:S=>S.M(2*Math.floor(Math.max(0,S.g.money)/5))}],

dna:['DNA',3,8,'每回合第一手只打 1 張：複製到牌組並抽到手上',{before:S=>{if(S.first&&S.cs.length==1){if(S.real){S.held=[...S.held,addCard(S.g,{...S.cs[0],pl:0},'h')];S.msg('複製')}else S.held=[...S.held,{...S.cs[0]}]}}}],
vagabond:['流浪者',3,8,'持有 $4 以下時出牌：產生塔羅牌',{end:S=>{if(S.real&&S.g.money<=4)S.make('tarot','vag')}}],
baron:['男爵',3,8,'手上每張 K ×1.5 倍率',{held:(S,c)=>{if(rk(c)==13)S.X(1.5)}}],
obelisk:['方尖碑',3,8,'連續每手不是最常打的牌型 ×0.2 倍率',{np:1,cur:o=>`×${fx2(1+.2*o.v)}`,before:(S,o,cp)=>{if(cp)return;if(S.g.pc.some((n,i)=>i!=S.t&&n>=S.n))o.v++;else o.v=0},end:(S,o)=>S.X(1+.2*o.v)}],
baseball:['棒球牌',3,8,'每張罕見小丑 ×1.5 倍率',{other:(S,j)=>{if(J[j.k][1]==2)S.X(1.5)}}],
ancient:['古代小丑',3,8,'每張計分的指定花色 ×1.5 倍率，每回合更換',{cur:(o,g)=>SN[g.rt.anc],card:(S,c)=>{if(isSuit(c,S.g.rt.anc,S.F))S.X(1.5)}}],
campfire:['營火',3,9,'每賣 1 張牌 ×0.25 倍率，擊敗頭目後歸零',{cur:o=>`×${1+.25*o.v}`,sold:(g,o,x)=>{if(!x.cp){o.v++;say(o,'×'+(1+.25*o.v))}},end:(S,o)=>S.X(1+.25*o.v),rend:(g,o)=>{if(g.bl==2)o.v=0}}],
blueprint:['藍圖小丑',3,10,'複製右邊小丑的能力',{}],
wee:['小小丑',3,8,'每張計分的 2 讓它永久 +8 籌碼',{np:1,cur:o=>`+${o.v} 籌碼`,card:(S,c,o,cp)=>{if(!cp&&rk(c)==2){o.v+=8;S.msg('+8')}},end:(S,o)=>S.C(o.v)}],
road:['一路暢通',3,8,'這回合每棄 1 張 J ×0.5 倍率',{cur:o=>`×${1+.5*o.v}`,disc:(g,o,x)=>{if(!x.cp)o.v+=x.cs.filter(c=>rk(c)==11).length},end:(S,o)=>S.X(1+.5*o.v),rend:(g,o)=>{o.v=0}}],
duo:['二重奏',3,8,'牌型包含對子：×2 倍率',has_('p','X',2)],
trio:['三重奏',3,8,'牌型包含三條：×3 倍率',has_('k','X',3)],
family:['鐵支',3,8,'牌型包含四條：×4 倍率',has_('q','X',4)],
order:['順子（樂章）',3,8,'牌型包含順子：×3 倍率',has_('s','X',3)],
tribe:['同花（部落）',3,8,'牌型包含同花：×2 倍率',has_('f','X',2)],
stunt:['特技演員',3,7,'+250 籌碼，手牌上限 −2',{hs:()=>-2,end:S=>S.C(250)}],
invis:['隱形小丑',3,8,'過 2 回合後賣掉，複製 1 張隨機小丑',{ne:1,cur:o=>`${Math.min(2,o.v)}/2 回合`,rend:(g,o)=>{o.v++},self:(g,o)=>{const p=g.j.filter(j=>j!=o);if(o.v>1&&p.length){const n=pel(p,'invisible');g.j.push({...n,id:uid(g),ed:n.ed=='neg'?'':n.ed})}}}],
brain:['腦力激盪',3,10,'複製最左邊小丑的能力',{}],
license:['駕照',3,7,'整副牌有 16 張以上增強牌：×3 倍率',{cur:(o,g)=>`${g.cards.filter(c=>c.e).length} 張`,end:S=>{if(S.g.cards.filter(c=>c.e).length>15)S.X(3)}}],
burnt:['累爆小丑',3,8,'每回合第一次棄牌的牌型升 1 級',{disc:(g,o,x)=>{if(x.n==1){lvl(g,evalHand(x.cs,flags(g)).t,1);say(o,'升級')}}}],

canio:['白臉小丑',4,20,'每摧毀 1 張人頭牌 ×1 倍率',{cur:o=>`×${1+o.v}`,kill:(g,o,x)=>{if(!x.cp)o.v+=x.cs.filter(c=>c.e!='stone'&&(c.r>10&&c.r<14||flags(g).pare)).length},end:(S,o)=>S.X(1+o.v)}],
tribou:['弄臣小丑',4,20,'每張計分的 K 和 Q ×2 倍率',{card:(S,c)=>{if(rk(c)==13||rk(c)==12)S.X(2)}}],
yorick:['約里克',4,20,'每棄 23 張牌 ×1 倍率',{cur:o=>`×${1+Math.floor(o.v/23)}，再 ${23-o.v%23} 張`,disc:(g,o,x)=>{if(!x.cp)o.v+=x.cs.length},end:(S,o)=>S.X(1+Math.floor(o.v/23))}],
chicot:['奇科特',4,20,'所有頭目盲注的效果失效',{}],
perkeo:['佩爾基',4,20,'離開商店時，複製 1 張消耗牌（負片）',{leave:(g,o)=>{if(g.con.length){g.con.push({...pel(g.con,'perkeo'),id:uid(g),ed:'neg'});say(o,'複製')}}}]
};
const JK=Object.keys(J);

/* 消耗牌：[名稱, 說明, 最少選, 最多選, 效果(g,選牌)] 回傳字串代表不能用 */
const enh=(e,n)=>[1,n,(g,s)=>{for(const c of s)c.e=e}],toS=s=>[1,3,(g,l)=>{for(const c of l)c.s=s}],seal=s=>[1,1,(g,l)=>{l[0].sl=s}];
const C={
t0:['愚者','複製上一張用過的塔羅或星球牌',0,0,g=>{if(!g.lc)return'還沒用過塔羅或星球牌';if(!croom(g))return'消耗牌欄位已滿';mkCon(g,0,g.lc)}],
t1:['魔術師','最多 2 張牌變成幸運牌',...enh('lucky',2)],
t2:['女祭司','產生最多 2 張星球牌',0,0,g=>{if(!croom(g))return'消耗牌欄位已滿';mkCon(g,'planet',0,'pri');mkCon(g,'planet',0,'pri')}],
t3:['皇后','最多 2 張牌變成倍率牌',...enh('mult',2)],
t4:['皇帝','產生最多 2 張塔羅牌',0,0,g=>{if(!croom(g))return'消耗牌欄位已滿';mkCon(g,'tarot',0,'emp');mkCon(g,'tarot',0,'emp')}],
t5:['教皇','最多 2 張牌變成獎勵牌',...enh('bonus',2)],
t6:['戀人','1 張牌變成萬能牌',...enh('wild',1)],
t7:['戰車','1 張牌變成鋼鐵牌',...enh('steel',1)],
t8:['正義','1 張牌變成玻璃牌',...enh('glass',1)],
t9:['隱士','金錢加倍，最多加 $20',0,0,g=>{g.money+=Math.max(0,Math.min(20,g.money))}],
t10:['幸運之輪','1/4 機率讓隨機小丑得到銀箔、全像或彩色',0,0,g=>{const p=g.j.filter(j=>!j.ed);if(!p.length)return'沒有可以加版本的小丑';if(chance(g,1,4,'wheel_of_fortune')){const j=pel(p,'wheel_of_fortune');j.ed=ed3('wheel_of_fortune');say(j,ED[j.ed][0])}else FX.push({t:'沒中'})}],
t11:['力量','最多 2 張牌點數 +1',1,2,(g,s)=>{for(const c of s)c.r=c.r==14?2:c.r+1}],
t12:['吊人','摧毀最多 2 張牌',1,2,(g,s)=>destroy(g,s)],
t13:['死神','選 2 張：左邊變成右邊的複製',2,2,(g,[a,b])=>{const{id,l}=a;Object.assign(a,b,{id,l})}],
t14:['節制','得到所有小丑售價總和，最多 $50',0,0,g=>{g.money+=Math.min(50,g.j.reduce((a,j)=>a+sellv(g,j),0))}],
t15:['惡魔','1 張牌變成黃金牌',...enh('gold',1)],
t16:['高塔','1 張牌變成石頭牌',...enh('stone',1)],
t17:['星星','最多 3 張牌變成方塊',...toS(3)],t18:['月亮','最多 3 張牌變成梅花',...toS(2)],t19:['太陽','最多 3 張牌變成紅心',...toS(1)],
t20:['審判','產生 1 張隨機小丑',0,0,g=>{if(!jroom(g))return'小丑欄位已滿';addJoker(g,mkJoker(g,{src:'jud'}))}],
t21:['世界','最多 3 張牌變成黑桃',...toS(0)],
...Object.fromEntries(PL.map((n,i)=>['p'+i,[n,`${T[i]}升 1 級：+${UC[i]} 籌碼、+${UM[i]} 倍率`,0,0,g=>{lvl(g,i,1)}]])),
s0:['熟悉','摧毀 1 張隨機手牌，加入 3 張增強人頭牌',0,0,g=>swap(g,3,'familiar_create',[11,12,13])],
s1:['無情','摧毀 1 張隨機手牌，加入 2 張增強 A',0,0,g=>swap(g,2,'grim_create',[14])],
s2:['咒語','摧毀 1 張隨機手牌，加入 4 張增強數字牌',0,0,g=>swap(g,4,'incantation_create',[2,3,4,5,6,7,8,9,10])],
s3:['護身符','1 張牌加上金蠟封',...seal('gold')],
s4:['光環','1 張牌得到銀箔、全像或彩色',1,1,(g,s)=>{if(s[0].ed)return'這張牌已有版本';s[0].ed=ed3('aura')}],
s5:['幻影','產生 1 張稀有小丑，金錢變成 $0',0,0,g=>{if(!jroom(g))return'小丑欄位已滿';addJoker(g,mkJoker(g,{rar:3,src:'wra'}));g.money=0}],
s6:['魔符','所有手牌變成同一種隨機花色',0,0,g=>{if(g.hand.length<2)return'要有手牌才能用';const s=pel([0,1,3,2],'sigil');for(const c of H(g))c.s=s}],
s7:['占卜板','所有手牌變成同一個隨機點數，手牌上限 −1',0,0,g=>{if(g.hand.length<2)return'要有手牌才能用';const r=pel([2,3,4,5,6,7,8,9,10,11,12,13,14],'ouija');for(const c of H(g))c.r=r;g.hs--}],
s8:['靈質','1 張隨機小丑變負片，手牌上限逐次減少',0,0,g=>{const p=g.j.filter(j=>!j.ed);if(!p.length)return'沒有可用的小丑';pel(p,'ectoplasm').ed='neg';g.hs-=g.ecto=(g.ecto||0)+1}],
s9:['犧牲','摧毀 5 張隨機手牌，得 $20',0,0,g=>{if(g.hand.length<2)return'要有手牌才能用';destroy(g,pshuf(H(g),'immolate').slice(0,5));g.money+=20}],
s10:['安卡','複製 1 張隨機小丑，摧毀其他小丑',0,0,g=>{if(!g.j.length)return'沒有小丑';const j=pel(g.j,'ankh_choice');g.j=g.j.filter(x=>x==j||x.et);if(jroom(g)||j.ed=='neg')g.j.push({...j,id:uid(g),ed:j.ed=='neg'?'':j.ed})}],
s11:['既視感','1 張牌加上紅蠟封',...seal('red')],
s12:['妖術','1 張隨機小丑變彩色，摧毀其他小丑',0,0,g=>{const p=g.j.filter(j=>!j.ed);if(!p.length)return'沒有可用的小丑';const j=pel(p,'hex');j.ed='poly';g.j=g.j.filter(x=>x==j||x.et)}],
s13:['入迷','1 張牌加上藍蠟封',...seal('blue')],s14:['靈媒','1 張牌加上紫蠟封',...seal('purple')],
s15:['傳說動物','複製 2 張選中的牌',1,1,(g,s)=>{for(let i=0;i<2;i++)addCard(g,{...s[0]},'h')}],
s16:['靈魂','產生 1 張傳奇小丑',0,0,g=>{if(!jroom(g))return'小丑欄位已滿';addJoker(g,mkJoker(g,{rar:4,src:'sou'}))}],
s17:['黑洞','所有牌型升 1 級',0,0,g=>{for(let i=0;i<12;i++)lvl(g,i,1)}]
};
const kind=k=>k[0]=='t'?'塔羅牌':k[0]=='p'?'星球牌':'幻靈牌',ccost=k=>k[0]=='s'?4:3;

const VO=[['存貨過多','商店多 1 格'],['存貨過多增強版','商店再多 1 格'],['清倉拍賣','商店所有牌和補充包 75 折'],['清算','商店所有牌和補充包 5 折'],['磨刀石','特殊版本出現率 2 倍'],['閃亮亮','特殊版本出現率 4 倍'],['多次重抽','重抽便宜 $2'],['重抽加強版','重抽再便宜 $2'],['水晶球','消耗牌欄位 +1'],['預兆地球儀','秘術包可能出現幻靈牌'],['望遠鏡','天體包一定有你最常打牌型的星球牌'],['天文台','持有的星球牌讓對應牌型 ×1.5 倍率'],['搶奪者','每回合出牌 +1'],['唐納喬','每回合出牌再 +1'],['浪費','每回合棄牌 +1'],['回收魔法','每回合棄牌再 +1'],['塔羅牌商家','塔羅牌出現率 2 倍'],['塔羅大亨','塔羅牌出現率 4 倍'],['行星牌商家','星球牌出現率 2 倍'],['行星大亨','星球牌出現率 4 倍'],['種子資金','利息上限提高到 $10'],['金錢樹','利息上限提高到 $20'],['空白','什麼都不會發生…？'],['反物質','小丑欄位 +1'],['魔術','商店可以買到撲克牌'],['幻想','商店的撲克牌可能帶增強或版本'],['象形文字','底注 −1，每回合出牌 −1'],['岩石雕刻','底注 −1，每回合棄牌 −1'],['導演佳作','每個底注可花 $10 重抽頭目 1 次'],['修訂佳作','可以無限次花 $10 重抽頭目'],['油漆刷','手牌上限 +1'],['調色板','手牌上限再 +1']];
const TG={uncommon:['罕見標籤','下間商店有 1 張免費罕見小丑',1],rare:['稀有標籤','下間商店有 1 張免費稀有小丑',1],neg:['負片標籤','下一張基本版商店小丑免費且變負片',2],foil:['銀箔標籤','下一張基本版商店小丑免費且變銀箔',1],holo:['全像標籤','下一張基本版商店小丑免費且變全像',1],poly:['彩色標籤','下一張基本版商店小丑免費且變彩色',1],invest:['投資標籤','擊敗頭目後得 $25',1],voucher:['禮券標籤','下間商店多 1 張優惠券',1],boss:['頭目標籤','重抽本底注的頭目',1],standard:['標準標籤','免費超級標準包',2],charm:['魔力標籤','免費超級秘術包',1],meteor:['流星標籤','免費超級天體包',2],buffoon:['丑角標籤','免費超級小丑包',2],handy:['方便標籤','本局每出過 1 手牌得 $1',2],garbage:['垃圾標籤','本局每個沒用掉的棄牌得 $1',2],ethereal:['永存標籤','免費幻靈包',2],coupon:['優惠券標籤','下間商店的初始牌和補充包免費',1],double:['雙倍標籤','再拿一次下一個得到的標籤',1],juggle:['雜耍標籤','下一回合手牌上限 +3',1],d6:['D6標籤','下間商店重抽從 $0 起算',1],topup:['儲值標籤','產生最多 2 張普通小丑',2],speed:['速度標籤','本局每跳過 1 個盲注得 $5',1],orbital:['軌道標籤','隨機一種牌型升 3 級',2],economy:['經濟標籤','金錢加倍，最多加 $40',1]};
const BO={hook:['鉤子','每出一手，隨機棄掉 2 張手牌',1],club:['梅花','所有梅花失效',1],goad:['鞭策','所有黑桃失效',1],head:['頭顱','所有紅心失效',1],window:['窗戶','所有方塊失效',1],psychic:['靈媒','必須打出 5 張牌',1],manacle:['手銬','手牌上限 −1',1],pillar:['支柱','這個底注打過的牌失效',1],arm:['手臂','打出的牌型降 1 級',2],fish:['魚','每次出牌後抽到的牌是蓋著的',2],flint:['燧石','基礎籌碼和倍率減半',2],house:['房子','第一手牌全部蓋著',2],mark:['標記','人頭牌蓋著',2],mouth:['嘴巴','這回合只能打一種牌型',2],needle:['細針','只能出 1 手牌',2],wall:['高牆','目標分數特別高',2],water:['清水','這回合沒有棄牌',2],wheel:['巨輪','每張牌有 1/7 機率蓋著',2],eye:['眼睛','這回合不能重複牌型',3],tooth:['尖齒','每打出 1 張牌扣 $1',3],plant:['植物','所有人頭牌失效',4],serpent:['蛇','出牌或棄牌後固定抽 3 張',5],ox:['公牛','打出本局最常打的牌型，金錢歸零',6],
acorn:['琥珀橡果','小丑全部蓋上並打亂',8],leaf:['翠綠樹葉','賣掉 1 張小丑前，所有牌失效',8],vessel:['紫羅蘭花器','目標分數極高',8],heart:['緋紅之心','每手隨機讓 1 張小丑失效',8],bell:['蔚藍鐘','永遠有 1 張牌被強制選取',8]};
const FIN=['acorn','leaf','vessel','heart','bell'];
const DK={red:['紅色牌組','每回合棄牌 +1','#c9302a'],blue:['藍色牌組','每回合出牌 +1','#2f6fe0'],yellow:['黃色牌組','起始多 $10','#e5a800'],green:['綠色牌組','每剩 1 次出牌得 $2、棄牌得 $1，沒有利息','#2a9d5c'],black:['黑色牌組','小丑欄位 +1，每回合出牌 −1','#2b2745'],magic:['魔術牌組','起始有水晶球和 2 張愚者','#8a3fd1'],nebula:['星雲牌組','起始有望遠鏡，消耗牌欄位 −1','#245c9c'],ghost:['幽靈牌組','商店可能有幻靈牌，起始有妖術','#7f97ad'],abandoned:['拋棄牌組','起始沒有人頭牌','#7a5a45'],checkered:['方格牌組','26 張黑桃和 26 張紅心','#a11d3a'],zodiac:['星座牌組','起始有塔羅牌商家、行星牌商家、存貨過多','#2b4a8c'],painted:['彩繪牌組','手牌上限 +2，小丑欄位 −1','#e07020'],anaglyph:['浮雕牌組','每擊敗頭目得到雙倍標籤','#20a0a8'],plasma:['等離子牌組','計分時平均籌碼和倍率，目標分數 ×2','#c23f9a'],erratic:['不穩定牌組','所有點數和花色隨機','#d8322f']};
const ST=[['白色賭注','基本難度','#f2f2f2'],['紅色賭注','小盲注沒有獎金','#d8322f'],['綠色賭注','目標分數成長更快','#2a9d5c'],['黑色賭注','小丑有 30% 帶「永恆」，不能賣或摧毀','#15101c'],['藍色賭注','每回合棄牌 −1','#2f6fe0'],['紫色賭注','目標分數成長再更快','#8a3fd1'],['橘色賭注','小丑有 30% 帶「易逝」，5 回合後失效','#e07020'],['金色賭注','小丑有 30% 帶「租賃」，每回合付 $3','#e5a800']];
const GO=[[300,800,2000,5000,11000,20000,35000,50000],[300,900,2600,8000,20000,36000,60000,100000],[300,1000,3200,9000,25000,60000,110000,200000]];
const PK={arcana:['秘術包','塔羅牌',[3,5,5]],celestial:['天體包','星球牌',[3,5,5]],standard:['標準包','撲克牌',[3,5,5]],buffoon:['小丑包','小丑',[2,4,4]],spectral:['幻靈包','幻靈牌',[2,4,4]]},PZ=['','巨型','超級'];

/* 挑戰：js 起始小丑 [代號,永恆,負片,固定最左]；r 規則；ban 禁用 */
const NEJ=JK.filter(k=>J[k][4].ne);
const CH=[
{n:'煎蛋捲',d:'盲注沒有獎金、剩餘出牌不給錢、沒有利息',js:[['egg'],['egg'],['egg'],['egg'],['egg']],r:{noR:2,noH:1,noI:1},ban:{v:[20,21],j:['tomoon','rocket','golden','satellite']}},
{n:'15 分鐘城市',d:'沒有 A、2、3，人頭牌加倍',js:[['bus',1],['shortcut',1]],deck:'city'},
{n:'富者愈富',d:'起始 $100，籌碼不能超過持有金錢',vo:[20,21],r:{cap:1,money:100}},
{n:'刀鋒邊緣',d:'恐怖匕首永恆且固定在最左邊',js:[['dagger',1,0,1]]},
{n:'X 光視力',d:'每張抽到的牌有 1/4 機率蓋著',r:{fd:1}},
{n:'瘋狂世界',d:'牌組只有 2 到 9，剩餘出牌不給錢、沒有利息',js:[['pare',1,1],['business',1]],deck:'mad',r:{noH:1,noI:1},ban:{b:['plant']}},
{n:'奢侈稅',d:'基礎手牌上限 10，每持有 $5 少 1 張',r:{hs:10,lux:1}},
{n:'永不腐壞',d:'所有小丑都是永恆的',r:{et:1},ban:{j:NEJ,b:['leaf']}},
{n:'美杜莎',d:'所有人頭牌都是石頭牌',js:[['marble',1]],deck:'stone'},
{n:'孤注一擲',d:'整副牌都有紅蠟封，打出的牌計分後永久失效',deck:'seal',r:{dbl:1}},
{n:'定型角色',d:'擊敗底注 4 頭目後，小丑全部變永恆，欄位歸零',r:{cast:1},ban:{b:['leaf']}},
{n:'通貨膨脹',d:'每次購買後，所有價格永久 +$1',js:[['credit']],r:{inf:1},ban:{v:[2,3]}},
{n:'吸血撲克',d:'商店不賣小丑',js:[['vampire',1]],con:['t3','t4'],vo:[24,25],r:{noJ:1}},
{n:'易碎品',d:'整副牌都是玻璃牌',js:[['oops',1,1],['oops',1,1]],deck:'glass',ban:{c:['t1','t3','t5','t7','t15','t16','t6','s0','s1','s2'],p:['standard'],j:['marble','vampire','midas','cert'],v:[24,25],t:['standard']}},
{n:'巨石',d:'從方尖碑和大理石小丑開始',js:[['obelisk',1],['marble',1,1]]},
{n:'點火升空',d:'每回合 2 次出牌、2 次棄牌，小丑欄位 4 格',js:[['constel',1],['rocket',1]],vo:[18,19],r:{hands:2,disc:2,js:4},ban:{v:[12,13],j:['burglar']}},
{n:'五張抽牌',d:'手牌上限 5、棄牌 6 次、小丑欄位 7 格',js:[['sharp'],['joker']],r:{hs:5,disc:6,js:7},ban:{j:['juggler','troub','turtle']}},
{n:'黃金針',d:'每回合 1 次出牌、6 次棄牌，每次棄牌花 $1',js:[['credit']],r:{hands:1,disc:6,money:10,dc:1},ban:{v:[12,13],j:['burglar']}},
{n:'殘酷',d:'小盲和大盲沒有獎金，小丑欄位 3 格',r:{noR:1,js:3}},
{n:'無小丑',d:'小丑欄位 0 格，完全沒有小丑',r:{js:0,noJ:1},ban:{c:['t20','s5','s16'],p:['buffoon'],t:['uncommon','rare','neg','foil','holo','poly','buffoon','topup'],v:[22,23],b:['acorn','leaf','heart']}}
];

/* 原作的固定順序：抽選靠位置決定，順序不能改 */
const PORD=[1,3,6,7,5,4,2,8,0,9,10,11].map(i=>'p'+i),TORD=[...Array(22).keys()].map(i=>'t'+i),SORD=[...Array(18).keys()].map(i=>'s'+i);
const BORD=['arm','club','eye','acorn','bell','heart','leaf','vessel','fish','flint','goad','head','hook','house','manacle','mark','mouth','needle','ox','pillar','plant','psychic','serpent','tooth','wall','water','wheel','window'];
const FRONTS=[2,3,1,0].flatMap(s=>[2,3,4,5,6,7,8,9,14,11,13,12,10].map(r=>({r,s})));
const ENK=Object.keys(EN);

/* 不能被藍圖、腦力激盪複製的小丑 */
const NCP=new Set('credit egg delayed golden juggler drunk pare splash four shortcut smear showman astro oops cloud rocket gift turtle tomoon satellite andy midas invis bones troub chaos trading sixth chicot'.split(' '));
