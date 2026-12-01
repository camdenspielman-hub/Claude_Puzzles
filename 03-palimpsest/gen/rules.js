// The eleven "tongues" of PALIMPSEST: constraint builders, clue candidates, generators, and
// independent validators (validators are written straight from the rule text, not from the builders).
'use strict';
const E=require('./engine');
const rc=(G,r,c)=>G.v[(r-1)*G.w+(c-1)];
const cellsOf=G=>G.v.slice();
const A2=(G,dom)=>{const a=[];for(let r=1;r<=G.h;r++){a[r]=[];for(let c=1;c<=G.w;c++){const d=dom[rc(G,r,c)];a[r][c]=d===3?-1:d===2?1:0}}return a};
const RN=(r,c)=>`R${r}C${c}`;
const DICE_PAT=[[1,[4]],[2,[0,8]],[2,[2,6]],[3,[0,4,8]],[3,[2,4,6]],[4,[0,2,6,8]],[5,[0,2,4,6,8]],[6,[0,3,6,2,5,8]],[6,[0,1,2,6,7,8]]];
const DIE_NAMES='ABCDEFGHI';
const PIECE={R:'♜',B:'♝',Q:'♛',N:'♞',K:'♚'};
const DIRS={R:[[-1,0],[0,1],[1,0],[0,-1]],B:[[-1,-1],[-1,1],[1,1],[1,-1]]};DIRS.Q=DIRS.R.concat(DIRS.B);
const LEAP={N:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],K:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]};
const fmtSet=(pre,vals)=>m=>{const xs=[];for(let i=0;i<vals.length;i++)if(m>>i&1)xs.push(vals[i]);return xs.length===1?`${pre} = ${xs[0]}`:`${pre} ∈ {${xs.join(',')}}`};

// ---------- beams ----------
const REFL={'/':[1,0,3,2],'\\':[3,2,1,0]};const DR=[-1,0,1,0],DC=[0,1,0,-1];
function portEntry(G,p){if(p.side==='T')return[1,p.i,2];if(p.side==='B')return[G.h,p.i,0];if(p.side==='L')return[p.i,1,1];return[p.i,G.w,3]}
function exitPort(G,r,c,d){ // beam at (r,c) moving d leaves grid
  if(d===0)return'T'+c;if(d===2)return'B'+c;if(d===1)return'R'+r;return'L'+r}
function traceBeam(G,A,p){let[r,c,d]=portEntry(G,p);let n=0;const path=[];for(;;){path.push([r,c]);if(A[r][c]===1){d=REFL[G.S.orient[r][c]][d];n++}const nr=r+DR[d],nc=c+DC[d];if(nr<1||nr>G.h||nc<1||nc>G.w)return{exit:exitPort(G,r,c,d),bounces:n,path};r=nr;c=nc}}
function beamFn(G,a,b){const want=b.side+b.i,W=G.w;return dom=>{
  const loc=new Int8Array(G.w*G.h).fill(-1),seen=new Uint8Array(G.w*G.h),cnt=new Int32Array(G.w*G.h);let leaves=0,acc=0,over=false;const stack=[];
  (function go(r,c,d){if(over)return;if(r<1||r>G.h||c<1||c>W){if(++leaves>40000){over=true;return}
      // exit
      const pr=r-DR[d],pc=c-DC[d];if(exitPort(G,pr,pc,d)!==want)return;acc++;for(const i of stack){seen[i]|=1<<loc[i];cnt[i]++}return}
    const i=(r-1)*W+(c-1),v=G.v[i];let st=dom[v]===3?loc[i]:(dom[v]===2?1:0);
    if(st>=0){const nd=st?REFL[G.S.orient[r][c]][d]:d;go(r+DR[nd],c+DC[nd],nd);return}
    for(let s=0;s<2;s++){loc[i]=s;stack.push(i);const nd=s?REFL[G.S.orient[r][c]][d]:d;go(r+DR[nd],c+DC[nd],nd);stack.pop();loc[i]=-1}
  })(...portEntry(G,a));
  if(over)return[];if(!acc)return null;const ch=[];
  for(let i=0;i<seen.length;i++)if(cnt[i]===acc&&(seen[i]===1||seen[i]===2))ch.push([G.v[i],seen[i]]);
  return ch}}

function rayLink(cells,reach){return dom=>{const L=cells.length;let nd=0;let allPaperUpTo=-1,forced1=-2,minK=99,maxK=-1;
  for(let k=0;k<=L;k++){if(!(dom[reach]>>k&1))continue;let ok=true;for(let j=0;j<k&&ok;j++)if(!(dom[cells[j]]&1))ok=false;if(ok&&k<L&&!(dom[cells[k]]&2))ok=false;if(ok){nd|=1<<k;minK=Math.min(minK,k);maxK=Math.max(maxK,k)}}
  if(!nd)return null;const ch=[];if(nd!==dom[reach])ch.push([reach,nd]);
  for(let j=0;j<minK&&j<L;j++)if(dom[cells[j]]===3)ch.push([cells[j],1]);
  if(minK===maxK&&minK<L&&dom[cells[minK]]===3)ch.push([cells[minK],2]);
  return ch}}

const PN=p=>({T:'top of column ',B:'bottom of column ',L:'left of row ',R:'right of row '})[p.side]+p.i;
const R={};
// 1 ---------------------------------------------------------------- SWITCHBOARD
R.switch={name:'Switchboard',
  struct(){},
  nb(G,r,c){const o=[[r,c]];for(const[dr,dc]of DIRS.R){const a=r+dr,b=c+dc;if(a>=1&&a<=G.h&&b>=1&&b<=G.w)o.push([a,b])}return o},
  clue(M,G,cl){if(cl.type==='lamp'){const nb=this.nb(G,cl.r,cl.c);M.pred(nb.map(p=>rc(G,...p)),a=>a.reduce((x,y)=>x^y,0)===cl.v,{g:G.i,label:`Lamp ${RN(cl.r,cl.c)} must end ${cl.v?'lit':'dark'}`})}},
  candidates(G,A){const o=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)o.push({type:'lamp',r,c,v:this.nb(G,r,c).reduce((x,[a,b])=>x^A[a][b],0)});return o},
  validate(G,A,cls){for(const cl of cls)if(cl.type==='lamp'){let p=A[cl.r][cl.c];if(cl.r>1)p^=A[cl.r-1][cl.c];if(cl.r<G.h)p^=A[cl.r+1][cl.c];if(cl.c>1)p^=A[cl.r][cl.c-1];if(cl.c<G.w)p^=A[cl.r][cl.c+1];if(p!==cl.v)return false}return true},
  free:0.45};
// 2 ---------------------------------------------------------------- DRIP
const gapCount=row=>{let lo=-1,hi=-1,n=0;row.forEach((x,i)=>{if(x){if(lo<0)lo=i;hi=i;n++}});return lo<0?0:hi-lo+1-n};
R.drip={name:'Drip',
  struct(M,G){for(let c=1;c<=G.w;c++){const col=[];for(let r=1;r<=G.h;r++)col.push(rc(G,r,c));const tu=[];for(let k=0;k<=G.h;k++)tu.push(col.map((_,j)=>j<k?1:0));M.table(col,tu,{g:G.i,label:`Column ${c} is one unbroken drip from the top edge`})}
    for(let c=1;c<G.w;c++){const sc=[];for(let r=1;r<=G.h;r++)sc.push(rc(G,r,c));for(let r=1;r<=G.h;r++)sc.push(rc(G,r,c+1));const tu=[];for(let a=0;a<=G.h;a++)for(let b=0;b<=G.h;b++)if(a!==b){const t=[];for(let j=0;j<G.h;j++)t.push(j<a?1:0);for(let j=0;j<G.h;j++)t.push(j<b?1:0);tu.push(t)}M.table(sc,tu,{g:G.i,label:`Drips ${c} and ${c+1} are neighbours, so their lengths differ`})}},
  clue(M,G,cl){if(cl.type==='gap'){const sc=[];for(let c=1;c<=G.w;c++)sc.push(rc(G,cl.r,c));M.pred(sc,a=>gapCount(a)===cl.v,{g:G.i,label:`Row ${cl.r} encloses exactly ${cl.v} dry cell${cl.v===1?'':'s'} between ink`})}},
  candidates(G,A){const o=[];for(let r=1;r<=G.h;r++)o.push({type:'gap',r,v:gapCount(A[r].slice(1))});return o},
  validate(G,A,cls){const h=[];for(let c=1;c<=G.w;c++){let k=0;while(k<G.h&&A[k+1][c])k++;for(let r=k+1;r<=G.h;r++)if(A[r][c])return false;h.push(k)}
    for(let i=1;i<h.length;i++)if(h[i]===h[i-1])return false;
    for(const cl of cls)if(cl.type==='gap'){let lo=0,hi=0,n=0;for(let c=1;c<=G.w;c++)if(A[cl.r][c]){if(!lo)lo=c;hi=c;n++}if((lo?hi-lo+1-n:0)!==cl.v)return false}return true},
  genP:0.6};
// 3 ---------------------------------------------------------------- CONCH (Rule 30)
R.conch={name:'Conch',
  // S.up: time flows upward (each cell is computed from the row below). S.mir: mirror-image rule.
  par(G,r){return G.S.up?r+1:r-1},
  struct(M,G){for(let r=1;r<=G.h;r++){const p=this.par(G,r);if(p<1||p>G.h)continue;for(let c=2;c<G.w;c++){const a=G.S.mir?c+1:c-1,b=G.S.mir?c-1:c+1;M.pred([rc(G,p,a),rc(G,p,c),rc(G,p,b),rc(G,r,c)],x=>x[3]===(x[0]^(x[1]|x[2])),{g:G.i,label:`The growth law at ${RN(r,c)} (from the three cells ${G.S.up?'below':'above'} it)`})}}},
  clue(){},candidates(){return[]},
  validate(G,A){for(let r=1;r<=G.h;r++){const p=G.S.up?r+1:r-1;if(p<1||p>G.h)continue;for(let c=2;c<G.w;c++){const L=G.S.mir?A[p][c+1]:A[p][c-1],C=A[p][c],Rr=G.S.mir?A[p][c-1]:A[p][c+1];const want=(L!==((C||Rr)?1:0))?1:0;if(A[r][c]!==want)return false}}return true},
  genP:0.5};
// 4 ---------------------------------------------------------------- DUEL (tournament matrix)
R.duel={name:'Duel',
  struct(M,G){for(let r=1;r<=G.h;r++){M.table([rc(G,r,r)],[[0]],{g:G.i,label:`Nobody duels themselves (${RN(r,r)} is void)`});for(let c=r+1;c<=G.w;c++)M.table([rc(G,r,c),rc(G,c,r)],[[0,1],[1,0]],{g:G.i,label:`Duel ${r}–${c} had exactly one winner (${RN(r,c)} and ${RN(c,r)} are opposites)`})}},
  clue(M,G,cl){if(cl.type==='score'){const sc=[];for(let c=1;c<=G.w;c++)if(c!==cl.r)sc.push(rc(G,cl.r,c));M.pred(sc,a=>a.reduce((x,y)=>x+y,0)===cl.v,{g:G.i,label:`Duelist ${cl.r} won exactly ${cl.v}`})}},
  candidates(G,A){const o=[];for(let r=1;r<=G.h;r++)o.push({type:'score',r,v:A[r].slice(1).reduce((x,y)=>x+y,0)});return o},
  validate(G,A,cls){for(let r=1;r<=G.h;r++){if(A[r][r])return false;for(let c=1;c<=G.w;c++)if(c!==r&&A[r][c]+A[c][r]!==1)return false}
    for(const cl of cls)if(cl.type==='score'){let s=0;for(let c=1;c<=G.w;c++)s+=A[cl.r][c];if(s!==cl.v)return false}return true},
  genP:0.5};
// 5 ---------------------------------------------------------------- DICE
R.dice={name:'Dice',
  struct(M,G){G.V=[];for(let b=0;b<9;b++){const br=Math.floor(b/3)*3,bc=(b%3)*3;const sc=[];for(let i=0;i<9;i++)sc.push(rc(G,br+Math.floor(i/3)+1,bc+i%3+1));
      const V=M.addVar(`die ${DIE_NAMES[b]}`,6,{fmt:fmtSet(`die ${DIE_NAMES[b]}`,[1,2,3,4,5,6])});G.V.push(V);
      M.table(sc.concat([V]),DICE_PAT.map(([val,pips])=>{const t=new Array(10).fill(0);for(const p of pips)t[p]=1;t[9]=val-1;return t}),{g:G.i,label:`Block ${DIE_NAMES[b]} must be a legal die face`})}
    const k1=M.addVar('carry1',2,{fmt:fmtSet('carry out of the ones column',[0,1])}),k2=M.addVar('carry2',2,{fmt:fmtSet('carry out of the tens column',[0,1])});
    const V=G.V,t1=[],t2=[],t3=[];
    for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){for(let s=1;s<=6;s++)for(let k=0;k<2;k++){if(a+b===s+10*k)t1.push([a-1,b-1,s-1,k]);for(let j=0;j<2;j++)if(a+b+j===s+10*k)t2.push([a-1,b-1,s-1,j,k])}
      for(let s=1;s<=6;s++)for(let j=0;j<2;j++)if(a+b+j===s)t3.push([a-1,b-1,s-1,j])}
    M.table([V[2],V[5],V[8],k1],t1,{g:G.i,label:'Ones column of the sum: C + F = I (+10 if it carries)'});
    M.table([V[1],V[4],V[7],k1,k2],t2,{g:G.i,label:'Tens column of the sum: B + E + carry = H (+10 if it carries)'});
    M.table([V[0],V[3],V[6],k2],t3,{g:G.i,label:'Hundreds column of the sum: A + D + carry = G, with nothing left over'})},
  clue(M,G,cl){if(cl.type==='lt'){const tu=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)tu.push([a,b]);M.table([G.V[cl.a],G.V[cl.b]],tu,{g:G.i,label:`Die ${DIE_NAMES[cl.a]} < die ${DIE_NAMES[cl.b]}`})}},
  val(A,b){const br=Math.floor(b/3)*3,bc=(b%3)*3;let m=0;for(let i=0;i<9;i++)if(A[br+Math.floor(i/3)+1][bc+i%3+1])m|=1<<i;for(const[val,pips]of DICE_PAT){let pm=0;for(const p of pips)pm|=1<<p;if(pm===m)return val}return 0},
  candidates(G,A){const o=[];const v=[];for(let b=0;b<9;b++)v.push(this.val(A,b));for(let b=0;b<9;b++){if(b%3<2&&v[b]!==v[b+1])o.push(v[b]<v[b+1]?{type:'lt',a:b,b:b+1}:{type:'lt',a:b+1,b});if(b<6&&v[b]!==v[b+3])o.push(v[b]<v[b+3]?{type:'lt',a:b,b:b+3}:{type:'lt',a:b+3,b})}return o},
  validate(G,A,cls){const v=[];for(let b=0;b<9;b++){v.push(this.val(A,b));if(!v[b])return false}
    if(100*v[0]+10*v[1]+v[2]+100*v[3]+10*v[4]+v[5]!==100*v[6]+10*v[7]+v[8])return false;
    for(const cl of cls)if(cl.type==='lt'&&!(v[cl.a]<v[cl.b]))return false;return true},
  genP:0.5};
// 6 ---------------------------------------------------------------- MIRRORS
R.mirror={name:'Mirrors',
  struct(){},
  clue(M,G,cl){if(cl.type==='beam')M.custom(cellsOf(G),beamFn(G,cl.a,cl.b),{g:G.i,label:`Beam ${cl.sym} must travel between its two ports (${PN(cl.a)} and ${PN(cl.b)})`})},
  candidates(G,A){const o=[],done=new Set();const ports=[];for(let i=1;i<=G.w;i++)ports.push({side:'T',i});for(let i=1;i<=G.h;i++)ports.push({side:'R',i});for(let i=1;i<=G.w;i++)ports.push({side:'B',i});for(let i=1;i<=G.h;i++)ports.push({side:'L',i});
    for(const p of ports){const k=p.side+p.i;if(done.has(k))continue;const t=traceBeam(G,A,p);done.add(k);done.add(t.exit);o.push({type:'beam',a:p,b:{side:t.exit[0],i:+t.exit.slice(1)},bounces:t.bounces})}return o},
  validate(G,A,cls){for(const cl of cls)if(cl.type==='beam'){if(traceBeam(G,A,cl.a).exit!==cl.b.side+cl.b.i)return false}return true},
  free:0.33};
// 7 ---------------------------------------------------------------- PETRI (still life)
R.petri={name:'Petri',
  nb(G,r,c){const o=[];for(const[dr,dc]of LEAP.K){const a=r+dr,b=c+dc;if(a>=1&&a<=G.h&&b>=1&&b<=G.w)o.push([a,b])}return o},
  struct(M,G){for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){const nb=this.nb(G,r,c);M.pred([rc(G,r,c)].concat(nb.map(p=>rc(G,...p))),a=>{let n=0;for(let i=1;i<a.length;i++)n+=a[i];return a[0]?(n===2||n===3):n!==3},{g:G.i,label:`Still-life law at ${RN(r,c)} (alive needs 2–3 neighbours; dead must not have exactly 3)`})}},
  clue(M,G,cl){if(cl.type==='rowcount'){const sc=[];for(let c=1;c<=G.w;c++)sc.push(rc(G,cl.r,c));M.pred(sc,a=>a.reduce((x,y)=>x+y,0)===cl.v,{g:G.i,label:`Row ${cl.r} holds exactly ${cl.v} living cells`})}
    if(cl.type==='colcount'){const sc=[];for(let r=1;r<=G.h;r++)sc.push(rc(G,r,cl.c));M.pred(sc,a=>a.reduce((x,y)=>x+y,0)===cl.v,{g:G.i,label:`Column ${cl.c} holds exactly ${cl.v} living cells`})}},
  candidates(G,A){const o=[];for(let r=1;r<=G.h;r++){let s=0;for(let c=1;c<=G.w;c++)s+=A[r][c];o.push({type:'rowcount',r,v:s})}for(let c=1;c<=G.w;c++){let s=0;for(let r=1;r<=G.h;r++)s+=A[r][c];o.push({type:'colcount',c,v:s})}return o},
  validate(G,A,cls){for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){let n=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&A[r+dr]&&A[r+dr][c+dc]===1)n++;if(A[r][c]?(n<2||n>3):n===3)return false}
    for(const cl of cls){if(cl.type==='rowcount'){let s=0;for(let c=1;c<=G.w;c++)s+=A[cl.r][c];if(s!==cl.v)return false}if(cl.type==='colcount'){let s=0;for(let r=1;r<=G.h;r++)s+=A[r][cl.c];if(s!==cl.v)return false}}return true},
  genP:0.62};
// 8 ---------------------------------------------------------------- GAMBIT (chess mobility)
R.chess={name:'Gambit',
  rays(G,p,pieces){const occ=new Set(pieces.map(q=>q.r+','+q.c));const out=[];if(DIRS[p.t]){for(const[dr,dc]of DIRS[p.t]){const cells=[];let r=p.r+dr,c=p.c+dc;while(r>=1&&r<=G.h&&c>=1&&c<=G.w&&!occ.has(r+','+c)){cells.push([r,c]);r+=dr;c+=dc}out.push(cells)}}
    else for(const[dr,dc]of LEAP[p.t]){const r=p.r+dr,c=p.c+dc;if(r>=1&&r<=G.h&&c>=1&&c<=G.w&&!occ.has(r+','+c))out.push([[r,c]])}return out},
  mob(G,A,p,pieces){let n=0;for(const ray of this.rays(G,p,pieces))for(const[r,c]of ray){if(A[r][c])break;n++}return n},
  struct(M,G,cls){G.pieces=cls.filter(c=>c.type==='piece');for(const p of G.pieces)M.table([rc(G,p.r,p.c)],[[0]],{g:G.i,label:`${PIECE[p.t]} stands on ${RN(p.r,p.c)}, so no pawn is there`});
    // every pawn is en prise: for each square, the lines of attack that could reach it
    const att={};for(const p of G.pieces)for(const ray of this.rays(G,p,G.pieces))ray.forEach(([r,c],k)=>{(att[r+','+c]=att[r+','+c]||[]).push(ray.slice(0,k).map(q=>rc(G,...q)))});
    for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){if(G.pieces.some(p=>p.r===r&&p.c===c))continue;const X=rc(G,r,c),lines=att[r+','+c]||[];const sc=[X];for(const l of lines)for(const v of l)if(!sc.includes(v))sc.push(v);
      M.custom(sc,dom=>{if(!(dom[X]&2))return[];const ok=lines.filter(l=>l.every(v=>dom[v]&1));if(!ok.length)return dom[X]===2?null:[[X,1]];if(dom[X]===2&&ok.length===1)return ok[0].filter(v=>dom[v]===3).map(v=>[v,1]);return[]},{g:G.i,label:`A pawn on ${RN(r,c)} would have to be capturable by some piece`})}},
  clue(M,G,cl,A){if(cl.type!=='piece')return;const label=`${PIECE[cl.t]} on ${RN(cl.r,cl.c)} can move to exactly ${this.mob(G,A,cl,G.pieces)} empty squares`;const rays=this.rays(G,cl,G.pieces);const vars=[],W=[];
    for(const ray of rays){if(!ray.length)continue;const cells=ray.map(p=>rc(G,...p));if(cells.length===1){vars.push(cells[0]);W.push([1,0])}else{const rv=M.addVar('reach',cells.length+1);M.custom(cells.concat([rv]),rayLink(cells,rv),{g:G.i,label});vars.push(rv);W.push(cells.map((_,i)=>i).concat([cells.length]))}}
    M.sum(vars,W,this.mob(G,A,cl,G.pieces),{g:G.i,label})},
  candidates(){return[]},
  validate(G,A,cls){const pcs=cls.filter(c=>c.type==='piece');for(const p of pcs){if(A[p.r][p.c])return false;
      let n=0;const occ=(r,c)=>pcs.some(q=>q.r===r&&q.c===c);
      if(p.t==='N'||p.t==='K'){for(const[dr,dc]of LEAP[p.t]){const r=p.r+dr,c=p.c+dc;if(r>=1&&r<=G.h&&c>=1&&c<=G.w&&!occ(r,c)&&!A[r][c])n++}}
      else for(const[dr,dc]of DIRS[p.t]){let r=p.r+dr,c=p.c+dc;while(r>=1&&r<=G.h&&c>=1&&c<=G.w&&!occ(r,c)&&!A[r][c]){n++;r+=dr;c+=dc}}
      if(n!==p.n)return false}
    for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)if(A[r][c]){let hit=false;for(const p of pcs){if(p.t==='N'||p.t==='K'){if(LEAP[p.t].some(([dr,dc])=>p.r+dr===r&&p.c+dc===c))hit=true}
        else for(const[dr,dc]of DIRS[p.t]){let a=p.r+dr,b=p.c+dc;while(a>=1&&a<=G.h&&b>=1&&b<=G.w&&!occ0(pcs,a,b)){if(a===r&&b===c){hit=true;break}if(A[a][b])break;a+=dr;b+=dc}}}
      if(!hit)return false}
    return true},
  genP:0.35};
const occ0=(pcs,r,c)=>pcs.some(q=>q.r===r&&q.c===c);
// 9 ---------------------------------------------------------------- MOBILE (balance)
R.mobile={name:'Mobile',
  struct(M,G){for(let r=1;r<=G.h;r++){const sc=[];for(let c=1;c<=G.w;c++)sc.push(rc(G,r,c));const P=G.S.pivot[r];M.pred(sc,a=>{let t=0,n=0;a.forEach((x,i)=>{if(x){t+=2*(i+1)-P;n++}});return n>=1&&t===0},{g:G.i,label:`Beam ${r} carries at least one weight and balances on its pivot`})}},
  clue(M,G,cl){if(cl.type==='rowcount'){const sc=[];for(let c=1;c<=G.w;c++)sc.push(rc(G,cl.r,c));M.pred(sc,a=>a.reduce((x,y)=>x+y,0)===cl.v,{g:G.i,label:`Beam ${cl.r} carries exactly ${cl.v} weights`})}
    if(cl.type==='colcount'){const sc=[];for(let r=1;r<=G.h;r++)sc.push(rc(G,r,cl.c));M.pred(sc,a=>a.reduce((x,y)=>x+y,0)===cl.v,{g:G.i,label:`Column ${cl.c} holds exactly ${cl.v} weights`})}},
  candidates(G,A){return R.petri.candidates(G,A)},
  validate(G,A,cls){for(let r=1;r<=G.h;r++){let t=0,n=0;for(let c=1;c<=G.w;c++)if(A[r][c]){n++;t+=c-G.S.pivot[r]/2}if(n<1||Math.abs(t)>1e-9)return false}
    for(const cl of cls){if(cl.type==='rowcount'){let s=0;for(let c=1;c<=G.w;c++)s+=A[cl.r][c];if(s!==cl.v)return false}if(cl.type==='colcount'){let s=0;for(let r=1;r<=G.h;r++)s+=A[r][cl.c];if(s!==cl.v)return false}}return true}};
// 10 --------------------------------------------------------------- CENSUS (self-describing)
let CENSUS_CACHE={};
function censusTuples(n){if(CENSUS_CACHE[n])return CENSUS_CACHE[n];const out=[];const Rv=new Array(n).fill(0);
  (function rec(i,total){if(i===n){const C=new Array(n).fill(0);for(const x of Rv)if(x<n)C[x]++;let s=0;for(const x of C)s+=x;if(s!==total)return;const R2=new Array(n).fill(0);for(const x of C)if(x<n)R2[x]++;for(let k=0;k<n;k++)if(R2[k]!==Rv[k])return;out.push(Rv.concat(C));return}
    for(let x=0;x<=n&&total+x<=n;x++){Rv[i]=x;rec(i+1,total+x)}})(0,0);
  return CENSUS_CACHE[n]=out}
R.census={name:'Census',
  struct(M,G){const n=G.w;G.RV=[];G.CV=[];const vals=[...Array(n+1).keys()];
    for(let i=0;i<n;i++)G.RV.push(M.addVar(`row‹${i}›`,n+1,{fmt:fmtSet(`the count of row ‹${i}›`,vals)}));
    for(let i=0;i<n;i++)G.CV.push(M.addVar(`col‹${i}›`,n+1,{fmt:fmtSet(`the count of column ‹${i}›`,vals)}));
    for(let r=1;r<=n;r++){const sc=[];for(let c=1;c<=n;c++)sc.push(rc(G,r,c));const tu=[];for(let m=0;m<(1<<n);m++){const t=[];let s=0;for(let j=0;j<n;j++){t.push(m>>j&1);s+=m>>j&1}t.push(s);tu.push(t)}M.table(sc.concat([G.RV[G.S.rowLab[r]]]),tu,{g:G.i,label:`Counting the marks in row ‹${G.S.rowLab[r]}›`})}
    for(let c=1;c<=n;c++){const sc=[];for(let r=1;r<=n;r++)sc.push(rc(G,r,c));const tu=[];for(let m=0;m<(1<<n);m++){const t=[];let s=0;for(let j=0;j<n;j++){t.push(m>>j&1);s+=m>>j&1}t.push(s);tu.push(t)}M.table(sc.concat([G.CV[G.S.colLab[c]]]),tu,{g:G.i,label:`Counting the marks in column ‹${G.S.colLab[c]}›`})}
    M.table(G.RV.concat(G.CV),censusTuples(n),{g:G.i,label:'The census must describe itself (each line holds as many marks as there are crossing lines whose count equals its label)'})},
  clue(){},candidates(){return[]},
  validate(G,A){const n=G.w,Rc={},Cc={};for(let r=1;r<=n;r++){let s=0;for(let c=1;c<=n;c++)s+=A[r][c];Rc[G.S.rowLab[r]]=s}for(let c=1;c<=n;c++){let s=0;for(let r=1;r<=n;r++)s+=A[r][c];Cc[G.S.colLab[c]]=s}
    for(let j=0;j<n;j++){let k=0;for(let i=0;i<n;i++)if(Rc[i]===j)k++;if(Cc[j]!==k)return false}
    for(let i=0;i<n;i++){let k=0;for(let j=0;j<n;j++)if(Cc[j]===i)k++;if(Rc[i]!==k)return false}return true},
  genP:0.3};
// 11 --------------------------------------------------------------- NOCTURNE (all-interval melody)
let PERM_CACHE={};
function allInterval(n){if(PERM_CACHE[n])return PERM_CACHE[n];const out=[],p=[],used=new Array(n).fill(false),du=new Array(n).fill(false);
  (function rec(){if(p.length===n){out.push(p.slice());return}for(let x=0;x<n;x++){if(used[x])continue;let d=0;if(p.length){d=Math.abs(x-p[p.length-1]);if(du[d])continue;du[d]=true}used[x]=true;p.push(x);rec();p.pop();used[x]=false;if(d)du[d]=false}})();
  return PERM_CACHE[n]=out}
R.music={name:'Nocturne',
  struct(M,G){const n=G.w;G.P=[];for(let c=1;c<=n;c++){const pv=M.addVar(`note${c}`,n);G.P.push(pv);const sc=[];for(let r=1;r<=n;r++)sc.push(rc(G,r,c));M.table(sc.concat([pv]),sc.map((_,k)=>sc.map((_,j)=>j===k?1:0).concat([k])),{g:G.i,label:`Column ${c} sounds exactly one note`})}
    for(let r=1;r<=n;r++){const sc=[];for(let c=1;c<=n;c++)sc.push(rc(G,r,c));M.table(sc,sc.map((_,k)=>sc.map((_,j)=>j===k?1:0)),{g:G.i,label:`Pitch row ${r} is used exactly once`})}
    M.table(G.P,allInterval(n),{g:G.i,label:'All seven leaps between consecutive notes must have different sizes'})},
  clue(){},candidates(){return[]},
  validate(G,A){const n=G.w,p=[];for(let c=1;c<=n;c++){let k=0,at=0;for(let r=1;r<=n;r++)if(A[r][c]){k++;at=r}if(k!==1)return false;p.push(at)}
    if(new Set(p).size!==n)return false;const d=new Set();for(let i=1;i<n;i++)d.add(Math.abs(p[i]-p[i-1]));return d.size===n-1},
  genP:0.2};

module.exports={R,rc,A2,RN,DICE_PAT,DIE_NAMES,PIECE,DIRS,LEAP,traceBeam,gapCount,censusTuples,allInterval};
