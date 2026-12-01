// Produces the deduction key: a human-ordered chain of single-constraint deductions, with
// short proof-by-contradiction steps only where no single clue suffices. Also re-verifies uniqueness.
'use strict';
const fs=require('fs');const E=require('./engine');const{R,rc}=require('./rules');const{buildModel}=require('./build');
function load(file){const J=JSON.parse(fs.readFileSync(file));const P={grids:J.grids.map(g=>Object.assign({},g)),folds:J.folds};P.sol=J.sol.map(rows=>[null].concat(rows.map(s=>[null].concat([...s].map(Number)))));return{J,P}}
function trace(M,P,log){
  const dom=M.init(),cons=M.cons,dirty=new Uint8Array(cons.length);for(const c of cons)if(!c.off)dirty[c.id]=1;
  const steps=[];let cur=0;
  // printed cells (givens, void diagonal, piece squares) are read straight off the page, not listed as steps
  for(const c of cons)if(!c.off&&c.type==='table'&&c.scope.length===1){const ch=E.propagate(c,dom);for(const[v,nd]of ch)dom[v]&=nd;dirty[c.id]=0}
  const apply=ch=>{for(const[v,nd]of ch){dom[v]&=nd;for(const w of M.watch[v])if(!cons[w].off)dirty[w]=1}};
  for(;;){
    // pick best dirty constraint that yields something
    let progressed=false;
    const order=[];for(let i=0;i<cons.length;i++)if(dirty[i])order.push(i);
    order.sort((a,b)=>{const ga=cons[a].g===cur?-1:cons[a].g,gb=cons[b].g===cur?-1:cons[b].g;return ga-gb||a-b});
    for(const i of order){dirty[i]=0;const ch=E.propagate(cons[i],dom);if(!ch)throw new Error('contradiction in main line at '+cons[i].label);if(ch.length){apply(ch);dirty[i]=cons[i].type==='custom'?1:0;steps.push({c:i,ch});cur=cons[i].g;progressed=true;break}}
    if(progressed)continue;
    if(E.solved(M,dom))break;
    // L2: find the hypothesis with the shortest sliced refutation
    let best=null;
    for(const v of E.unknownCells(M,dom))for(let val=0;val<2;val++){const pr=probe(M,dom,v,val);if(pr&&(!best||pr.chain.length<best.chain.length||(pr.chain.length===best.chain.length&&Math.abs(cons[pr.fail].g-cur)<Math.abs(cons[best.fail].g-cur))))best=Object.assign(pr,{v,val})}
    if(!best)return{steps,dom,stuck:true};
    steps.push({hyp:best});apply([[best.v,1<<(1-best.val)]]);cur=cons[best.fail].g;if(log)log(`L2 chain ${best.chain.length}`)}
  return{steps,dom,stuck:false}}
function probe(M,dom0,v,val){const dom=dom0.slice(),cons=M.cons;const last=new Int32Array(dom.length).fill(-2);dom[v]=1<<val;last[v]=-1;
  const st=[];const q=M.watch[v].filter(w=>!cons[w].off),inq=new Uint8Array(cons.length);for(const w of q)inq[w]=1;
  for(let h=0;h<q.length;h++){const ci=q[h];inq[ci]=0;const c=cons[ci];const deps=new Set();for(const s of c.scope)if(last[s]>-2)deps.add(last[s]);const ch=E.propagate(c,dom);
    if(!ch){ // slice
      const need=new Set();const stack=[...deps];while(stack.length){const k=stack.pop();if(k<0||need.has(k))continue;need.add(k);for(const d of st[k].deps)stack.push(d)}
      const idx=[...need].sort((a,b)=>a-b);const used=new Set(c.scope);const chain=[];
      for(let j=idx.length-1;j>=0;j--){const s=st[idx[j]];const keep=s.ch.filter(([x])=>used.has(x));chain.unshift({c:s.c,ch:keep});for(const x of cons[s.c].scope)used.add(x)}
      return{chain,fail:ci}}
    if(ch.length){const k=st.length;st.push({c:ci,ch,deps});for(const[x,nd]of ch){dom[x]&=nd;last[x]=k;for(const w of M.watch[x])if(!inq[w]&&!cons[w].off){inq[w]=1;q.push(w)}}}}
  return null}
function main(){const file=process.argv[2];const{J,P}=load(file);const M=buildModel(P,J.clues);
  // 1. independent validation of the stored solution
  for(const G of P.grids)if(!R[G.rule].validate(G,P.sol[G.i],J.clues.filter(c=>c.g===G.i)))throw new Error('stored solution fails validator: '+G.rule);
  // 2. exhaustive uniqueness (complete search; every leaf re-validated by the rule validators)
  let nsol=0;const cnt=E.countSolutions(M,(()=>{const d=M.init();if(!E.fix(M,d,null))throw new Error('root contradiction');return d})(),3,d=>{let ok=true;for(const G of P.grids){const A=[];for(let r=1;r<=G.h;r++){A[r]=[];for(let c=1;c<=G.w;c++)A[r][c]=d[rc(G,r,c)]===2?1:0}if(!R[G.rule].validate(G,A,J.clues.filter(c=>c.g===G.i)))ok=false;else for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)if(A[r][c]!==P.sol[G.i][r][c])ok='different'}if(ok===true)nsol++;else console.error('leaf issue',ok)});
  console.error('complete search: leaves',cnt,'valid & equal to stored solution',nsol);
  // 3. the human trace
  const t=trace(M,P,null);if(t.stuck)throw new Error('trace stuck');
  for(const G of P.grids)for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)if((t.dom[rc(G,r,c)]===2?1:0)!==P.sol[G.i][r][c])throw new Error('trace result differs from solution');
  // export
  const owner=new Map();for(const G of P.grids)for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){const v=rc(G,r,c);if(!owner.has(v))owner.set(v,[]);owner.get(v).push([G.i,r,c])}
  const vpos=new Map();for(const[k,v]of M.vmap)vpos.set(v,k.split(',').map(Number));
  const fmtStep=s=>{const c=M.cons[s.c];const set=[],aux=[];for(const[v,nd]of s.ch){if(M.isCell[v]){const[x,y]=vpos.get(v);set.push([x,y,nd===2?1:0])}else if(M.fmt[v])aux.push(M.fmt[v](nd))}return{g:c.g,label:c.label,set,aux}};
  const out=[];let hyps=0,maxChain=0;
  for(const s of t.steps){if(s.hyp){hyps++;maxChain=Math.max(maxChain,s.hyp.chain.length);const[x,y]=vpos.get(s.hyp.v);const f=M.cons[s.hyp.fail];out.push({hyp:[x,y,s.hyp.val],g:f.g,chain:s.hyp.chain.map(fmtStep).filter(z=>z.set.length||z.aux.length),fail:f.label,failG:f.g,set:[[x,y,1-s.hyp.val]]})}
    else{const f=fmtStep(s);if(f.set.length||f.aux.length){const p=out[out.length-1];if(p&&!p.hyp&&p.g===f.g&&p.label===f.label){p.set.push(...f.set);p.aux.push(...f.aux)}else out.push(f)}}}
  const chainLens=t.steps.filter(s=>s.hyp).map(s=>s.hyp.chain.length);
  console.error(`trace: ${out.length} key steps, ${hyps} hypothesis steps, chain lengths ${chainLens.join(',')}`);
  const visit=[];for(const s of out)if(visit[visit.length-1]!==s.g)visit.push(s.g);console.error('grid visiting order:',visit.map(g=>g+1).join(' '));
  fs.writeFileSync(file.replace('.json','_key.json'),JSON.stringify(out));}
module.exports={trace,load};
if(require.main===module)main();
