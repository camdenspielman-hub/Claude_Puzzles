// Cross-checks the constraint builders against the independent rule validators by brute force:
// on small boards, EVERY ink/paper assignment must be accepted by both or rejected by both.
'use strict';
const E=require('./engine');const{R,rc}=require('./rules');const rng=E.rng32(11);const ri=n=>Math.floor(rng()*n);
function model(G,cls,A0){const M=new E.Model();G.v=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)G.v.push(M.addVar('',2,{cell:true}));R[G.rule].struct(M,G,cls);for(const cl of cls)R[G.rule].clue(M,G,cl,A0);return M}
const toA=(G,m)=>{const A=[];for(let r=1;r<=G.h;r++){A[r]=[];for(let c=1;c<=G.w;c++)A[r][c]=m>>((r-1)*G.w+c-1)&1}return A};
function accepts(M,G,m){const d=M.init();for(let i=0;i<G.v.length;i++)d[G.v[i]]=(m>>i&1)?2:1;return E.fix(M,d,null)}
function run(rule,n,setup){let total=0,agree=0,valid=0;for(let trial=0;trial<6;trial++){const G={i:0,rule,w:n,h:n,S:{}};if(setup)setup(G);
  const N=1<<(n*n);const base=[];for(let m=0;m<N;m++){const A=toA(G,m);const fc=(G.fixedCls||[]).map(c=>c.type==='piece'?Object.assign({},c,{n:R.chess.mob(G,A,c,G.fixedCls)}):c);if(R[rule].validate(G,A,fc))base.push(m)}if(!base.length){trial--;continue}
  const m0=base[ri(base.length)],A0=toA(G,m0);let cls=(G.fixedCls||[]).concat(R[rule].candidates(G,A0).filter(()=>rng()<.6));
  cls=cls.map(c=>c.type==='piece'?Object.assign({},c,{n:R.chess.mob(G,A0,c,cls.filter(q=>q.type==='piece'))}):c);
  const M=model(G,cls,A0);for(let m=0;m<N;m++){const a=R[rule].validate(G,toA(G,m),cls),b=accepts(M,G,m);total++;if(a===b)agree++;if(a)valid++}}
  console.log(rule.padEnd(8),`assignments ${total}  agree ${agree}  valid ${valid}`,agree===total?'OK':'MISMATCH');if(agree!==total)process.exitCode=1}
const only=process.argv[2];if(!only){run('switch',4);run('drip',4);run('conch',4,G=>{G.S.up=true});run('conch',4,G=>{G.S.up=false;G.S.mir=true});run('duel',4)}
if(!only)run('mirror',4,G=>{G.S.orient=[];for(let r=1;r<=4;r++){G.S.orient[r]=[];for(let c=1;c<=4;c++)G.S.orient[r][c]=rng()<.5?'/':'\\'}});
if(!only)run('petri',4);
run('chess',4,G=>{const ps=[];const T=['Q','R','B','N','K'];while(ps.length<3){const r=1+ri(4),c=1+ri(4);if(!ps.some(p=>p.r===r&&p.c===c))ps.push({type:'piece',t:T[ri(5)],r,c})}G.fixedCls=ps.map(p=>Object.assign({},p))});
run('mobile',4,G=>{G.S.pivot=[null];for(let r=1;r<=4;r++)G.S.pivot.push(2+ri(7))});
run('census',4,G=>{const mk=()=>{const p=[0,1,2,3];for(let i=3;i>0;i--){const j=ri(i+1);[p[i],p[j]]=[p[j],p[i]]}return[null].concat(p)};G.S.rowLab=mk();G.S.colLab=mk()});
run('music',4);
// dice: 9x9 is too big to enumerate; compare on 200k mutations of valid boards
{const G={i:0,rule:'dice',w:9,h:9,S:{}};const M0=model(G,[],null);let total=0,agree=0,valid=0;for(let t=0;t<40;t++){const d=E.randomSolve(M0,M0.init(),rng,.5,50000);const A0=[];for(let r=1;r<=9;r++){A0[r]=[];for(let c=1;c<=9;c++)A0[r][c]=d[rc(G,r,c)]===2?1:0}
  const cls=R.dice.candidates(G,A0).filter(()=>rng()<.5);const M=model(G,cls,A0);for(let k=0;k<5000;k++){const A=A0.map(r=>r&&r.slice());const flips=ri(4);for(let f=0;f<flips;f++){A[1+ri(9)][1+ri(9)]^=1}
    const dd=M.init();for(let r=1;r<=9;r++)for(let c=1;c<=9;c++)dd[rc(G,r,c)]=A[r][c]?2:1;const a=R.dice.validate(G,A,cls),b=E.fix(M,dd,null);total++;if(a===b)agree++;if(a)valid++}}
 console.log('dice    ',`assignments ${total}  agree ${agree}  valid ${valid}`,agree===total?'OK':'MISMATCH');if(agree!==total)process.exitCode=1}
