/* 背景、配樂、商店教練。都不碰牌局狀態 */

/* 會動的帳篷背景：低解析度 WebGL，顏色跟著場景換 */
const BG=(()=>{
  const cv=document.getElementById('bg'),PAL={blind:[.49,.07,.2,.62,.12,.27],play:[.49,.07,.2,.62,.12,.27],boss:[.2,.03,.1,.46,.05,.1],shop:[.04,.3,.33,.06,.4,.42],pack:[.22,.09,.38,.33,.14,.52],prac:[.05,.27,.2,.08,.38,.28],pboss:[.05,.12,.16,.1,.24,.3],win:[.62,.36,.04,.8,.52,.08],over:[.13,.09,.14,.2,.13,.2]};
  let gl,loc={},cur=PAL.blind.slice(),want=PAL.blind,last=0,on=true,raf=0;const still=matchMedia('(prefers-reduced-motion:reduce)');
  try{gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'})}catch{}
  if(!gl){cv.hidden=true;return{set(){},on(){}}}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a,b;
void main(){vec2 p=gl_FragCoord.xy/r.y;p.x-=.5*r.x/r.y;vec2 q=p-vec2(.0,1.18);
float w=sin(p.y*5.+t*.35)*.05+sin(p.x*7.-t*.27+p.y*3.)*.045;float g=atan(q.x,-q.y)+w;
float s=sin(g*22.+t*.12);float k=smoothstep(-.12,.12,s);float l=.5+.5*sin(length(q)*9.-t*.5+w*20.);
vec3 c=mix(a,b,k*.75+l*.18);c*=1.06-.42*length(p-vec2(0.,.5));gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.hidden=true;return{set(){},on(){}}}
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const A=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(A);gl.vertexAttribPointer(A,2,gl.FLOAT,false,0,0);
  for(const k of['r','t','a','b'])loc[k]=gl.getUniformLocation(pr,k);
  const size=()=>{const k=3.2;cv.width=Math.max(2,innerWidth/k|0);cv.height=Math.max(2,innerHeight/k|0);gl.viewport(0,0,cv.width,cv.height)};
  const paint=t=>{for(let i=0;i<6;i++)cur[i]+=(want[i]-cur[i])*.08;gl.uniform2f(loc.r,cv.width,cv.height);gl.uniform1f(loc.t,t/1000%600);gl.uniform3f(loc.a,cur[0],cur[1],cur[2]);gl.uniform3f(loc.b,cur[3],cur[4],cur[5]);gl.drawArrays(gl.TRIANGLES,0,3)};
  const loop=t=>{raf=0;if(!on||document.hidden)return;if(t-last>45){last=t;paint(t)}raf=requestAnimationFrame(loop)};
  const go=()=>{if(still.matches||!on){cur=want.slice();paint(20000)}else if(!raf)raf=requestAnimationFrame(loop)};
  addEventListener('resize',()=>{size();paint(last||20000)});document.addEventListener('visibilitychange',go);size();go();
  return{set(k){want=PAL[k]||PAL.blind;if(still.matches||!on)go()},on(v){on=v;cv.hidden=!v;if(v)go()}};
})();

/* 配樂：自己寫的四小節循環，瀏覽器即時合成。商店較輕，頭目較急 */
const MUS=(()=>{
  let ac,out,lp,nz,tm=0,nx=0,st=0,mode='blind',vol=0;
  const hz=n=>440*2**((n-69)/12),CHD=[[57,64,67,72],[53,60,64,69],[50,57,60,65],[52,59,62,68]],BAS=[33,29,26,28];
  const MEL=[76,0,0,72,0,74,0,0,69,0,0,72,0,0,71,0, 72,0,0,69,0,72,0,76,0,0,74,0,0,0,0,0, 77,0,0,74,0,72,0,0,69,0,0,65,0,69,0,0, 71,0,0,68,0,71,0,74,0,0,76,0,0,0,0,0];
  const note=(f,t,d,v,ty,to=lp,att=.01)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(to);o.start(t);o.stop(t+d+.05)};
  const hat=(t,v,d)=>{const s=ac.createBufferSource(),g=ac.createGain(),h=ac.createBiquadFilter();s.buffer=nz;h.type='highpass';h.frequency.value=6500;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(h).connect(g).connect(out);s.start(t);s.stop(t+d)};
  const kick=(t,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.2);o.connect(g).connect(out);o.start(t);o.stop(t+.22)};
  const step=(i,t,dt)=>{const bar=(i>>4)%4,s=i%16,b=mode=='boss',sh=mode=='shop',rep=(i>>6)%4;
    if(mode=='arc'){if(s==0){note(hz(BAS[bar]+12),t,dt*15,.12,'triangle',out,.2);for(const n of CHD[bar])note(hz(n),t,dt*15,.035,'sawtooth',lp,.5)}if(s%2==0)note(hz(CHD[bar][[0,2,1,3,2,1,3,0][s>>1]]+12+(s==8?12:0)),t,dt*5,.05,'triangle',out);if(s==12)hat(t,.03,.25);return}
    if(mode=='cel'){if(s==0){note(hz(BAS[bar]+12),t,dt*16,.09,'sine',out,.4);for(const n of CHD[bar])note(hz(n+12),t,dt*16,.03,'sine',out,.9)}if([0,3,6,10,13].includes(s))note(hz([81,84,88,91,93,96][(i*5+bar)%6]),t,dt*9,.035,'sine',out,.02);return}
    if(s==0)for(const n of CHD[bar])note(hz(n),t,dt*15,.05,'triangle',lp,.25);
    if([0,6,10].includes(s)||b&&s%4==2)note(hz(BAS[bar]+(s==10?7:0)),t,dt*3,.16,'triangle',out);
    if(!sh&&(s==0||s==8||b&&s==6))kick(t,.22);if(s%4==2||b&&s%2==1)hat(t,s%8==4?.05:.028,.05);if(!sh&&s%8==4)hat(t,.055,.13);
    const m=MEL[(i%64)];if(m&&rep!=0)note(hz(m-(b?12:0)),t,dt*(sh?5:3.2),sh?.045:.05,sh?'sine':'square',lp);
    if(rep>1&&s%2==0)note(hz(CHD[bar][(s>>1)%4]+12),t,dt*1.6,.018,'sawtooth')};
  const tick=()=>{if(!ac||ac.state!='running')return;const dt=60/({boss:104,shop:84,arc:80,cel:72}[mode]||92)/4;if(nx<ac.currentTime)nx=ac.currentTime+.06;while(nx<ac.currentTime+.3){step(st++,nx+(st%2?0:dt*.14),dt);nx+=dt}};
  const init=()=>{ac=new AudioContext;out=ac.createGain();out.gain.value=vol;out.connect(ac.destination);lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.connect(out);nz=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
  const sync=()=>{if(vol&&!document.hidden){try{if(!ac)init();ac.resume();out.gain.setTargetAtTime(vol,ac.currentTime,.3);if(!tm)tm=setInterval(tick,90)}catch{}}else{clearInterval(tm);tm=0;ac?.suspend()}};
  let ready=false;const first=()=>{ready=true;sync()};addEventListener('pointerup',first,{once:true});addEventListener('keydown',first,{once:true});document.addEventListener('visibilitychange',()=>ready&&sync());
  return{vol(v){vol=v;if(ready)sync()},mode(m){if(m==mode)return;mode=m;if(ac&&lp)lp.frequency.setTargetAtTime(m=='shop'?850:m=='boss'?2300:1500,ac.currentTime,.4)}};
})();

/* 商店教練：同一批隨機手牌，比較買之前和買之後的平均最高分 */
const ECON=['business','delayed','golden','ticket','parking','mail','faceless','todo','egg','cloud','rocket','gem','tomoon','satellite','gift','matador','trading'];
const GROW=JK.filter(k=>J[k][4].np||['bus','runner','square','green','flash','red','castle','campfire','yorick','canio','wee','trousers','fortune','hiker'].includes(k));
async function shopAdvice(g,alive){
  const q0=JSON.stringify({...g,phase:'play',bl:0,used:[],off:0,force:0,left:Math.max(0,g.cards.length-8),shop:null,pack:null}),mk=f=>{const q=JSON.parse(q0);for(const c of q.cards)c.db=c.pd?1:0;q.disc=dper(q);q.hands=4;f?.(q);q.F_=flags(q);return q};
  const N=26,base0=mk(),hs=Array.from({length:N},()=>shuf(base0.cards.slice()).slice(0,Math.min(10,hsize(base0))));
  const avg=async q=>{let s=0;for(const h of hs){s+=bestV(q,h);await new Promise(r=>setTimeout(r));if(!alive())return NaN}return s/N};
  const b=await avg(base0),out=[];
  for(let i=0;i<g.shop.it.length;i++){const x=g.shop.it[i];if(!x)continue;let p=null,t='';const c=itCost(g,x),keep=n=>Math.min(vou(g,21)?20:vou(g,20)?10:5,Math.floor(Math.max(0,n)/5)),loss=g.deck=='green'||rule(g,'noI')?0:keep(g.money)-keep(g.money-c);
    if(x.t=='j'){const v=await avg(mk(q=>{q.j.push({...x.o})}));p=v/b-1;t=ECON.includes(x.o.k)?'賺錢型，越早買越好':GROW.includes(x.o.k)?'成長型，剛買時加成低，會越來越強':p<.03?'對現在的牌組幫助不大':'';if(!jroom(g)&&x.o.ed!='neg')t+=(t?'；':'')+'欄位已滿，要先賣一張'}
    else if(x.t=='c'&&x.o.k[0]=='p'){const T0=+x.o.k.slice(1);const v=await avg(mk(q=>{q.lv[T0]++}));p=v/b-1;t=g.pc[T0]?`打過 ${g.pc[T0]} 次${T[T0]}`:`還沒打過${T[T0]}`}
    else t=x.t=='k'?'看你缺不缺這張牌':x.o.k[0]=='t'?'改造牌組用，長期有幫助':'效果強但有代價，先看說明';
    if(Number.isNaN(p))return null;out.push({i,p,t,loss,can:can(g,c),fit:x.t!='j'||jroom(g)||x.o.ed=='neg'})}
  const nb=g.bl,go=goalOf(g,nb);return{b,go,out,need:go/b};
}
