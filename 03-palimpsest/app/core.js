'use strict';
const $=id=>document.getElementById(id);
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const GR=PZ.grids;GR.forEach((g,i)=>{g.sol=PZ.sol[i].map(s=>[...s].map(Number));g.clues=PZ.clues.filter(c=>c.g===i);g.th=TH[g.rule]});
const K=(x,y)=>x+','+y;
const gk=(g,r,c)=>K(g.x0+c-1,g.y0+r-1);
const st=new Map(),locked=new Map(),givenSet=new Set(),solMap=new Map(),foldSet=new Set();
for(const g of GR){for(let r=1;r<=g.h;r++)for(let c=1;c<=g.w;c++)solMap.set(gk(g,r,c),g.sol[r-1][c-1]);
  for(const cl of g.clues){if(cl.type==='given'){locked.set(gk(g,cl.r,cl.c),cl.v);givenSet.add(gk(g,cl.r,cl.c))}if(cl.type==='piece')locked.set(gk(g,cl.r,cl.c),0)}
  if(g.rule==='duel')for(let r=1;r<=g.h;r++)locked.set(gk(g,r,r),0)}
for(const f of PZ.folds)for(let dy=0;dy<3;dy++)for(let dx=0;dx<2;dx++)foldSet.add(K(f.x+dx,f.y+dy));
const val=k=>locked.has(k)?(locked.get(k)?1:2):(st.get(k)||0);
const WX=Math.max(...GR.map(g=>g.x0+g.w)),WY=Math.max(...GR.map(g=>g.y0+g.h));
// ---------- persistence
const SAVE='palimpsest-'+PZ.seed;
function save(){try{localStorage.setItem(SAVE,JSON.stringify({s:[...st],f:focus,seen:[...seen]}))}catch(e){}}
let focus=0,seen=new Set(),undo=[];
try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(j){for(const[k,v]of j.s)if(solMap.has(k)&&!locked.has(k))st.set(k,v);focus=j.f|0;seen=new Set(j.seen||[])}}catch(e){}
// ---------- audio
let AC=null,soundOn=true;
function tone(f,d=.18,type='sine',vol=.08,when=0){if(!soundOn)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;const t=AC.currentTime+when;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
const SCALE=[587.33,523.25,466.16,440,392,349.23,329.63,293.66];
function fanfare(){[0,4,7,12,16].forEach((s,i)=>tone(293.66*Math.pow(2,s/12),.5,'triangle',.07,i*.09))}
// ---------- camera
const cv=$('board'),cx=cv.getContext('2d'),bgc=$('bg'),bx=bgc.getContext('2d');
let W=0,H=0,DPR=1,cam={x:0,y:0,u:40},camA=null,overview=false,cardOpen=true;
const act=GR.map(()=>0);
function area(){const mob=W<=820;return{l:16,t:mob?150:64,r:W-((cardOpen&&!mob)?372:16),b:H-((cardOpen&&mob)?H*.46:18)}}
function camFor(i){const a=area(),aw=a.r-a.l,ah=a.b-a.t;if(i<0){const u=Math.min(aw/(WX+2),ah/(WY+2));return{x:WX/2-((a.l+a.r)/2-W/2)/u,y:WY/2-((a.t+a.b)/2-H/2)/u,u}}
  const g=GR[i],u=Math.min(aw/(g.w+3.2),ah/(g.h+3.2),96);return{x:g.x0+g.w/2-((a.l+a.r)/2-W/2)/u,y:g.y0+g.h/2-((a.t+a.b)/2-H/2)/u,u}}
function fly(i,ms=1100){camA={from:{...cam},to:camFor(i),t0:performance.now(),ms}}
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;bgc.width=W;bgc.height=H;cam=camFor(overview?-1:focus);camA=null}
addEventListener('resize',resize);
const sx=x=>(x-cam.x)*cam.u+W/2,sy=y=>(y-cam.y)*cam.u+H/2;
// ---------- theme switching
let bgPrev=null,bgT0=0,bgO=[0,0];
function applyTheme(th){const r=document.documentElement.style;for(const[k,v]of Object.entries(th.pal))r.setProperty('--'+k,v);r.setProperty('--display',th.font)}
function setFocus(i,first){const old=focus;if(i<0){overview=true;fly(-1);renderPips();return}
  const was=overview;overview=false;focus=i;const th=GR[i].th;
  if(old!==i||first){const f=PZ.folds.find(f=>(f.a===old&&f.b===i)||(f.a===i&&f.b===old));bgO=f?[sx(f.x+1),sy(f.y+1.5)]:[W/2,H/2];bgPrev=first?null:GR[old].th;bgT0=performance.now();applyTheme(th);
    const tc=$('tcard');tc.querySelector('.n').textContent='TONGUE '+ROM[i]+' OF XI';tc.querySelector('.t').textContent=th.name;tc.querySelector('.e').textContent=th.epi;tc.classList.add('on');clearTimeout(setFocus.tm);setFocus.tm=setTimeout(()=>tc.classList.remove('on'),seen.has(i)?1100:2300);seen.add(i);
    tone(196+i*22,.6,'sine',.05);tone(294+i*33,.8,'sine',.04,.08)}
  fly(i,(old!==i||was)?1200:500);renderCard();renderPips();save()}
// ---------- completion
const complete=GR.map(()=>false);
function gridDone(g){for(let r=1;r<=g.h;r++)for(let c=1;c<=g.w;c++){const k=gk(g,r,c);if((val(k)===1?1:0)!==g.sol[r-1][c-1])return false}return true}
const bursts=[];
function recheck(silent){let all=true;GR.forEach((g,i)=>{const d=gridDone(g);if(d&&!complete[i]&&!silent){bursts.push({i,t0:performance.now()});fanfare();toast(`${g.th.name} reads true.`);if(g.rule==='music')setTimeout(playMelody,700)}complete[i]=d;if(!d)all=false});renderPips();if(all&&!silent&&!recheck.fin){recheck.fin=true;setTimeout(finale,1600)}if(all)recheck.fin=true}
// ---------- input
function cellAt(px,py){const wx=(px-W/2)/cam.u+cam.x,wy=(py-H/2)/cam.u+cam.y;return[Math.floor(wx),Math.floor(wy)]}
const inGrid=(g,x,y)=>x>=g.x0&&x<g.x0+g.w&&y>=g.y0&&y<g.y0+g.h;
let drag=null,hover=null;
function setCell(k,v,batch){if(locked.has(k))return;const p=st.get(k)||0;if(p===v)return;batch.push([k,p]);if(v)st.set(k,v);else st.delete(k)}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{const[x,y]=cellAt(e.clientX,e.clientY);const g=GR[focus];
  if(overview||!inGrid(g,x,y)){const j=GR.findIndex(h=>inGrid(h,x,y));if(j>=0)setFocus(j);return}
  const k=K(x,y);if(locked.has(k)){toast('That cell is printed — it cannot change.');return}
  const cur=st.get(k)||0;const alt=e.button===2||e.shiftKey;const nv=alt?(cur===2?0:2):(cur===1?0:1);
  drag={v:nv,batch:[]};setCell(k,nv,drag.batch);g.th.sound&&nv===1?g.th.sound(y-g.y0,x-g.x0):tone(nv===1?520:nv===2?260:180,.07,'triangle',.05);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const[x,y]=cellAt(e.clientX,e.clientY);hover=[x,y];if(!drag)return;const g=GR[focus];if(inGrid(g,x,y))setCell(K(x,y),drag.v,drag.batch)});
cv.addEventListener('pointerup',()=>{if(drag){if(drag.batch.length)undo.push(drag.batch);drag=null;hl=null;recheck();save();renderLive()}});
cv.addEventListener('pointerleave',()=>hover=null);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'){doUndo();e.preventDefault()}else if(e.key==='ArrowRight'||e.key===']')setFocus(Math.min(10,focus+1));else if(e.key==='ArrowLeft'||e.key==='[')setFocus(Math.max(0,focus-1));else if(e.key==='m')setFocus(overview?focus:-1);else if(e.key==='Escape')$('veil').hidden=true});
function doUndo(){const b=undo.pop();if(!b){toast('Nothing to undo.');return}for(const[k,p]of b.reverse()){if(p)st.set(k,p);else st.delete(k)}recheck(true);save();renderLive()}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.tm);toast.tm=setTimeout(()=>t.classList.remove('on'),2600)}
// ---------- drawing
let hl=null; // Map key->val for key-step preview
function env(g,t,a){return{t,a,g,v:(r,c)=>(r<1||c<1||r>g.h||c>g.w)?0:val(gk(g,r,c)),ink:(r,c)=>!(r<1||c<1||r>g.h||c>g.w)&&val(gk(g,r,c))===1,focus:!overview&&GR[focus]===g}}
function drawGrid(g,i,t){const u=cam.u,ox=sx(g.x0),oy=sy(g.y0);if(ox>W+u*3||oy>H+u*3||ox+g.w*u<-u*3||oy+g.h*u<-u*3)return;
  const e=env(g,t,act[i]);cx.save();cx.translate(ox,oy);
  cx.save();cx.shadowColor='rgba(0,0,0,.45)';cx.shadowBlur=u*.5;cx.shadowOffsetY=u*.12;cx.fillStyle=g.th.pal.bg;cx.fillRect(0,0,g.w*u,g.h*u);cx.restore();
  g.th.draw(cx,g,u,e);
  // generic overlays: paper marks, given notches
  for(let r=1;r<=g.h;r++)for(let c=1;c<=g.w;c++){const k=gk(g,r,c),x=(c-1)*u,y=(r-1)*u;
    if(val(k)===2&&!(g.rule==='duel'&&r===c)&&!(g.rule==='chess'&&locked.has(k)&&!givenSet.has(k))){cx.strokeStyle=g.th.mark||g.th.pal.dim;cx.globalAlpha=.55;cx.lineWidth=Math.max(1,u*.035);const m=u*.42,n=u*.58;cx.beginPath();cx.moveTo(x+m,y+m);cx.lineTo(x+n,y+n);cx.moveTo(x+n,y+m);cx.lineTo(x+m,y+n);cx.stroke();cx.globalAlpha=1}
    if(givenSet.has(k)){cx.fillStyle=g.th.pal.accent;cx.beginPath();cx.moveTo(x+u*.06,y+u*.06);cx.lineTo(x+u*.26,y+u*.06);cx.lineTo(x+u*.06,y+u*.26);cx.fill()}
    if(hl&&hl.has(k)){cx.strokeStyle=hl.get(k)?g.th.pal.accent:g.th.pal.text;cx.lineWidth=u*.07;cx.setLineDash(hl.get(k)?[]:[u*.12,u*.08]);cx.strokeRect(x+u*.09,y+u*.09,u*.82,u*.82);cx.setLineDash([])}}
  cx.restore();
  if(act[i]<.999){cx.fillStyle=GR[focus].th.pal.bg;cx.globalAlpha=(1-act[i])*.62;cx.fillRect(ox-1,oy-1,g.w*u+2,g.h*u+2);cx.globalAlpha=1}
  if(complete[i]){cx.strokeStyle=g.th.pal.accent;cx.lineWidth=Math.max(2,u*.06);cx.globalAlpha=.5+.3*Math.sin(t*2+i);cx.strokeRect(ox-u*.08,oy-u*.08,g.w*u+u*.16,g.h*u+u*.16);cx.globalAlpha=1}}
function drawFolds(t){const u=cam.u;for(const f of PZ.folds){const x=sx(f.x),y=sy(f.y),w=2*u,h=3*u,L=u*.32,near=!overview&&(f.a===focus||f.b===focus);cx.strokeStyle=near?GR[focus].th.pal.text:'rgba(255,255,255,.5)';cx.globalAlpha=near?.55+.3*Math.sin(t*3):.35;cx.lineWidth=Math.max(1.5,u*.045);cx.beginPath();
    for(const[a,b,da,db]of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){cx.moveTo(a+da*L,b-db*u*.1);cx.lineTo(a-da*u*.1,b-db*u*.1);cx.lineTo(a-da*u*.1,b+db*L)}cx.stroke();cx.globalAlpha=1}}
function drawBursts(now){for(let j=bursts.length-1;j>=0;j--){const b=bursts[j],p=(now-b.t0)/1400;if(p>1){bursts.splice(j,1);continue}const g=GR[b.i],u=cam.u,X=sx(g.x0+g.w/2),Y=sy(g.y0+g.h/2);cx.strokeStyle=g.th.pal.accent;for(let k=0;k<3;k++){const q=Math.max(0,p-k*.12);cx.globalAlpha=Math.max(0,1-q)*.8;cx.lineWidth=u*.12*(1-q);cx.beginPath();cx.arc(X,Y,q*g.w*u*.9,0,7);cx.stroke()}
    for(let k=0;k<24;k++){const an=k/24*6.283+b.i,d=p*g.w*u*(.5+((k*7)%5)/6);cx.globalAlpha=1-p;cx.fillStyle=k%2?g.th.pal.accent:g.th.pal.text;cx.fillRect(X+Math.cos(an)*d,Y+Math.sin(an)*d-p*p*40+p*60,u*.09,u*.09)}cx.globalAlpha=1}}
function drawBG(now,t){const th=GR[focus].th;const p=Math.max(0,(now-bgT0)/1000);bx.setTransform(1,0,0,1,0,0);
  if(bgPrev&&p<1){bgPrev.bg(bx,W,H,t);const R=Math.hypot(W,H)*(1-Math.pow(1-p,3))*1.05;bx.save();bx.beginPath();for(let a=0;a<=6.3;a+=.12){const rr=R*(1+.07*Math.sin(a*5+t*2)+.05*Math.sin(a*9-t*3));const X=bgO[0]+Math.cos(a)*rr,Y=bgO[1]+Math.sin(a)*rr;a?bx.lineTo(X,Y):bx.moveTo(X,Y)}bx.closePath();bx.clip();th.bg(bx,W,H,t);bx.restore();
    bx.strokeStyle=th.pal.accent;bx.globalAlpha=(1-p)*.8;bx.lineWidth=3;bx.beginPath();bx.arc(bgO[0],bgO[1],R,0,7);bx.stroke();bx.globalAlpha=1}
  else th.bg(bx,W,H,t)}
function frame(now){const t=now/1000;
  if(camA){const p=Math.min(1,(now-camA.t0)/camA.ms),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;cam.x=camA.from.x+(camA.to.x-camA.from.x)*e;cam.y=camA.from.y+(camA.to.y-camA.from.y)*e;cam.u=camA.from.u*Math.pow(camA.to.u/camA.from.u,e);if(p>=1)camA=null}
  GR.forEach((g,i)=>{const tg=overview?.9:(i===focus?1:.12);act[i]+=(tg-act[i])*.09});
  drawBG(now,t);
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  GR.forEach((g,i)=>{if(i!==focus)drawGrid(g,i,t)});drawGrid(GR[focus],focus,t);
  drawFolds(t);
  if(!overview&&act[focus]>.6){const g=GR[focus];cx.save();cx.translate(sx(g.x0),sy(g.y0));cx.globalAlpha=(act[focus]-.6)/.4;if(g.th.gutter)g.th.gutter(cx,g,cam.u,env(g,t,1));
    if(hover&&inGrid(g,hover[0],hover[1])&&!locked.has(K(hover[0],hover[1]))){cx.strokeStyle=g.th.pal.accent;cx.lineWidth=2;cx.strokeRect((hover[0]-g.x0)*cam.u+1,(hover[1]-g.y0)*cam.u+1,cam.u-2,cam.u-2)}cx.restore()}
  if(overview){cx.textAlign='center';cx.textBaseline='middle';GR.forEach((g,i)=>{cx.font=`600 ${Math.max(10,cam.u*.9)}px Inter,sans-serif`;const X=sx(g.x0+g.w/2),Y=sy(g.y0+g.h/2),s=ROM[i]+' · '+g.th.name,tw=cx.measureText(s).width+cam.u*.8;cx.fillStyle='rgba(8,6,12,.82)';cx.beginPath();cx.roundRect(X-tw/2,Y-cam.u*.8,tw,cam.u*1.6,cam.u*.2);cx.fill();cx.fillStyle=g.th.pal.accent;cx.fillText(s,X,Y+1)})}
  drawBursts(now);if(window.finaleDraw)finaleDraw(now,t);
  requestAnimationFrame(frame)}
// ---------- chrome
function renderPips(){const p=$('pips');p.innerHTML='';GR.forEach((g,i)=>{const b=document.createElement('button');b.className='pip'+(i===focus&&!overview?' cur':'')+(complete[i]?' done':'');b.textContent=ROM[i];b.title=g.th.name;b.setAttribute('aria-label','Tongue '+ROM[i]+': '+g.th.name);b.onclick=()=>setFocus(i);p.appendChild(b)});$('bMap').textContent=overview?'Dive in':'River'}
let keyMode=false;
function renderCard(){const c=$('card');if(keyMode){renderKey();return}const g=GR[focus],th=g.th;
  const nb=PZ.folds.filter(f=>f.a===focus||f.b===focus).map(f=>ROM[f.a===focus?f.b:f.a]+' · '+GR[f.a===focus?f.b:f.a].th.name);
  c.innerHTML=`<div class="num">Tongue ${ROM[focus]} of XI</div><h2>${th.name}</h2><p class="epi">${th.epi}</p><ol>${th.rules(g).map(r=>`<li>${r}</li>`).join('')}</ol><div id="legend"></div><div class="live" id="live"></div>
  <div class="fold">The bracketed 2×3 fold${nb.length>1?'s are':' is'} shared with ${nb.join(' and ')}: those cells must also satisfy that tongue. Only cells inside this grid count for the rules above. A small corner notch marks a printed (fixed) cell.</div>
  <div class="row"><button class="btn" id="bPrev">◀ ${focus?ROM[focus-1]:''}</button><button class="btn" id="bNext">${focus<10?ROM[focus+1]:''} ▶</button>${g.rule==='music'?'<button class="btn" id="bPlay">Play melody</button>':''}<button class="btn" id="bClear">Clear grid</button></div>`;
  $('bPrev').onclick=()=>focus&&setFocus(focus-1);$('bNext').onclick=()=>focus<10&&setFocus(focus+1);if($('bPlay'))$('bPlay').onclick=playMelody;
  $('bClear').onclick=e=>{const b=e.target;if(b.dataset.arm){const batch=[];for(let r=1;r<=g.h;r++)for(let cc=1;cc<=g.w;cc++)setCell(gk(g,r,cc),0,batch);if(batch.length)undo.push(batch);recheck(true);save();renderLive();b.textContent='Clear grid';delete b.dataset.arm}else{b.dataset.arm=1;b.textContent='Really clear?';setTimeout(()=>{b.textContent='Clear grid';delete b.dataset.arm},2500)}};
  if(th.legend)th.legend($('legend'),g);renderLive()}
function renderLive(){const l=$('live');if(l&&!keyMode){const g=GR[focus];l.innerHTML=g.th.live?g.th.live(g,env(g,0,1)):''}}
function playMelody(){const g=GR.find(g=>g.rule==='music');let n=0;for(let c=1;c<=g.w;c++)for(let r=1;r<=g.h;r++)if(val(gk(g,r,c))===1){tone(SCALE[r-1],.55,'triangle',.09,c*.28);tone(SCALE[r-1]/2,.7,'sine',.04,c*.28);n++}if(!n)toast('No notes written yet.')}
// ---------- key viewer
const cname=(gi,x,y)=>`R${y-GR[gi].y0+1}C${x-GR[gi].x0+1}`;
function stepText(s,gi){const ink=s.set.filter(z=>z[2]).map(z=>cname(gi,z[0],z[1])),pap=s.set.filter(z=>!z[2]).map(z=>cname(gi,z[0],z[1]));const parts=[];if(s.aux&&s.aux.length)parts.push(s.aux.join('; '));if(ink.length)parts.push(ink.join(', ')+' ink');if(pap.length)parts.push(pap.join(', ')+' paper');return parts.join(' · ')}
function renderKey(){const c=$('card');let h=`<div class="num">Deduction key</div><h2>Every step, in order</h2><p class="epi">${KEY.length} steps. Each uses one clue, or one short what-if. Click a step to see it on the board.</p><div class="row"><button class="btn" id="kBack">Back to rules</button><button class="btn" id="kApply">Fill board through selected step</button></div><div class="keylist">`;let lg=-1;
  KEY.forEach((s,n)=>{if(s.g!==lg){lg=s.g;h+=`<div class="khead">${ROM[s.g]} · ${GR[s.g].th.name}</div>`}
    if(s.hyp){const hg=GR.findIndex((g,i)=>i===s.g&&inGrid(g,s.hyp[0],s.hyp[1]))>=0?s.g:GR.findIndex(g=>inGrid(g,s.hyp[0],s.hyp[1]));
      h+=`<div class="kstep" data-n="${n}"><b>${n+1}. What if</b> ${ROM[hg]} ${cname(hg,s.hyp[0],s.hyp[1])} were ${s.hyp[2]?'ink':'paper'}?<div class="chain">${s.chain.map(z=>`<span>→ ${ROM[z.g]}: ${z.label} ⇒ ${stepText(z,z.g)}</span>`).join('')}<span>✗ ${ROM[s.failG]}: “${s.fail}” becomes impossible.</span></div>So it is <b>${s.hyp[2]?'paper':'ink'}</b>.</div>`}
    else h+=`<div class="kstep" data-n="${n}"><b>${n+1}.</b> ${s.label} ⇒ ${stepText(s,s.g)}</div>`});
  c.innerHTML=h+'</div>';$('kBack').onclick=()=>{keyMode=false;hl=null;renderCard()};
  $('kApply').onclick=e=>{const b=e.target;if(renderKey.sel==null){toast('Select a step first.');return}if(!b.dataset.arm){b.dataset.arm=1;b.textContent='This overwrites your marks — confirm';return}const batch=[];for(let n=0;n<=renderKey.sel;n++)for(const[x,y,v]of KEY[n].set)setCell(K(x,y),v?1:2,batch);if(batch.length)undo.push(batch);recheck();save();b.textContent='Fill board through selected step';delete b.dataset.arm};
  c.querySelectorAll('.kstep').forEach(el=>el.onclick=()=>{c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');const n=+el.dataset.n,s=KEY[n];renderKey.sel=n;hl=new Map();if(s.hyp){hl.set(K(s.hyp[0],s.hyp[1]),1-s.hyp[2]);for(const z of s.chain)for(const[x,y,v]of z.set)if(!hl.has(K(x,y)))hl.set(K(x,y),v)}else for(const[x,y,v]of s.set)hl.set(K(x,y),v);if(focus!==s.g||overview){const km=keyMode;setFocus(s.g);keyMode=km}})}
// ---------- sheets
function sheet(html){$('sheet').innerHTML=html;$('veil').hidden=false;const b=$('sheet').querySelector('[data-close]');if(b)b.onclick=()=>{$('veil').hidden=true}}
const HOWTO=`<h3>One ink, eleven tongues</h3><p>Every cell of the river is either <b>ink</b> or <b>paper</b>. That is the whole alphabet. But each of the eleven grids reads the ink in its own tongue: as thrown switches, wet drips, shell pigment, duels won, pips, mirrors, living cells, pawns, weights, census marks, and notes.</p>
<h3>The folds</h3><p>Consecutive grids overlap in a bracketed 2×3 block. Those six cells are written once and read twice: they must satisfy both tongues at the same time. No grid can be finished alone; what you learn in one flows through the folds into its neighbours, in both directions.</p>
<h3>Playing</h3><ul><li>Left-click a cell in the lit grid to ink it; left-click again to clear it. Right-click (or Shift-click) marks it as paper with an ×; right-click again to clear. Drag to paint either mark.</li><li>Click another grid, a numbered pip, or use ← → to travel. <b>River</b> shows the whole manuscript.</li><li><b>Check</b> counts mistakes in the lit grid. <b>Key</b> opens the full step-by-step deduction, replayable on the board.</li><li>The solution is unique and every step can be reasoned; nothing needs a blind guess.</li></ul>`;
function intro(){sheet(`<div class="sub">An exquisite corpse in eleven tongues</div><h1>PALIMPSEST</h1><p class="epi" style="margin-top:10px"><i>palimpsest, n. — a page written on more than once, the earlier writing still showing through.</i></p>${HOWTO}<div class="row" style="display:flex;gap:8px;margin-top:18px"><button class="btn" data-close>Unfold the first page</button></div>`)}
$('bRules').onclick=()=>sheet(`<div class="sub">How it works</div><h1 style="font-size:34px">The manuscript</h1>${HOWTO}<div style="margin-top:16px"><button class="btn" data-close>Close</button></div>`);
$('bMap').onclick=()=>setFocus(overview?focus:-1);$('bCard').onclick=e=>{cardOpen=!cardOpen;$('card').classList.toggle('shut',!cardOpen);e.target.textContent=cardOpen?'Hide card':'Show card';fly(overview?-1:focus,500)};$('bUndo').onclick=doUndo;
$('bSound').onclick=e=>{soundOn=!soundOn;e.target.textContent=soundOn?'Sound on':'Sound off'};
$('bKey').onclick=()=>{keyMode=!keyMode;hl=null;$('card').classList.remove('shut');cardOpen=true;renderCard()};
$('bCheck').onclick=()=>{const g=GR[focus];let bad=0,blank=0;for(let r=1;r<=g.h;r++)for(let c=1;c<=g.w;c++){const k=gk(g,r,c),v=val(k),s=g.sol[r-1][c-1];if(v===0)blank++;else if((v===1)!==(s===1))bad++}toast(bad?`${bad} mark${bad>1?'s':''} in ${g.th.name} disagree${bad>1?'':'s'} with the truth.`:blank?`No mistakes here so far. ${blank} cells still blank.`:`${g.th.name} is complete and correct.`)};
// ---------- finale
const BRAILLE={P:[1,2,3,4],A:[1],R:[1,2,3,5],E:[1,5],I:[2,4],D:[1,4,5],O:[1,3,5],L:[1,2,3]};
function finale(){setFocus(-1);const t0=performance.now()+1500;
  window.finaleDraw=(now,t)=>{PZ.folds.forEach((f,n)=>{const p=(now-t0-n*450)/600;if(p<0)return;const u=cam.u,x=sx(f.x),y=sy(f.y);cx.fillStyle='rgba(8,6,12,'+Math.min(.92,p)+')';cx.fillRect(x-u*.2,y-u*.2,2.4*u,3.4*u);for(let dy=0;dy<3;dy++)for(let dx=0;dx<2;dx++){const on=BRAILLE[f.letter].includes(dx*3+dy+1);cx.beginPath();cx.arc(x+(dx+.5)*u,y+(dy+.5)*u,u*(on?.3:.1)*Math.min(1,p),0,7);cx.fillStyle=on?'#ffd98a':'rgba(255,255,255,.25)';cx.fill()}
      cx.font=`700 ${Math.max(14,u*2.2)}px Georgia,serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='rgba(255,217,138,'+Math.min(1,Math.max(0,p-.5))+')';cx.fillText(f.letter,x+u,y-u*1.6)})};
  setTimeout(()=>{sheet(`<div class="sub">The folds were writing all along</div><h1>${PZ.word}</h1><div class="braille" id="brl"></div><p><i>pareidolia, n.</i> — the mind's habit of finding a meaning in a blot of ink. You have just done it eleven times over, and each time the meaning was really there.</p><p>The ten folds, each a 2×3 block read as a Braille cell, spell the word. It was fixed before a single clue was chosen.</p><div style="margin-top:16px"><button class="btn" data-close>Return to the river</button></div>`);
    const el=$('brl');PZ.folds.forEach((f,n)=>{const d=document.createElement('div');const c=document.createElement('canvas');c.width=60;c.height=90;const q=c.getContext('2d');for(let dy=0;dy<3;dy++)for(let dx=0;dx<2;dx++){const on=BRAILLE[f.letter].includes(dx*3+dy+1);q.beginPath();q.arc(15+dx*30,15+dy*30,on?10:3,0,7);q.fillStyle=on?getComputedStyle(document.documentElement).getPropertyValue('--accent'):'#8886';q.fill()}d.appendChild(c);d.appendChild(document.createTextNode(f.letter));el.appendChild(d);setTimeout(()=>{d.classList.add('on');tone(SCALE[7-(n%8)]*(n>7?2:1),.5,'triangle',.07)},300+n*260)})},1500+PZ.folds.length*450+1400)}
// ---------- boot
resize();recheck(true);setFocus(Math.min(10,Math.max(0,focus)),true);renderPips();
if(!st.size)intro();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>renderCard());
requestAnimationFrame(frame);
