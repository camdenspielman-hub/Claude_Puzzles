// Generic finite-domain constraint engine used to generate, verify and explain PALIMPSEST.
'use strict';
function rng32(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const bits=m=>{let n=0;while(m){m&=m-1;n++}return n};
const single=m=>m&&!(m&(m-1));
const valOf=m=>31-Math.clz32(m);

class Model{
  constructor(){this.names=[];this.nvals=[];this.fmt=[];this.cons=[];this.watch=[];this.isCell=[]}
  addVar(name,n,opt={}){const id=this.names.length;this.names.push(name);this.nvals.push(n);this.fmt.push(opt.fmt||null);this.isCell.push(!!opt.cell);this.watch.push([]);return id}
  add(c){c.id=this.cons.length;this.cons.push(c);for(const v of c.scope)this.watch[v].push(c.id);return c}
  table(scope,tuples,meta){const k=scope.length;const flat=new Uint8Array(tuples.length*k);tuples.forEach((t,i)=>{for(let j=0;j<k;j++)flat[i*k+j]=t[j]});return this.add(Object.assign({type:'table',scope,k,n:tuples.length,flat},meta))}
  // table over binary vars defined by predicate on array of 0/1
  pred(scope,f,meta){const k=scope.length,tu=[];const a=new Array(k);for(let m=0;m<(1<<k);m++){for(let j=0;j<k;j++)a[j]=m>>j&1;if(f(a))tu.push(a.slice())}return this.table(scope,tu,meta)}
  sum(scope,weights,target,meta){return this.add(Object.assign({type:'sum',scope,weights,target},meta))}
  custom(scope,fn,meta){return this.add(Object.assign({type:'custom',scope,fn},meta))}
  init(){const d=new Int32Array(this.names.length);for(let i=0;i<d.length;i++)d[i]=(1<<this.nvals[i])-1;return d}
}
// returns null (contradiction) or array of [var,newDom] (possibly empty)
function propagate(c,dom){
  const sc=c.scope;
  if(c.type==='table'){
    const k=c.k,sup=new Int32Array(k),f=c.flat;
    outer:for(let i=0,o=0;i<c.n;i++,o+=k){for(let j=0;j<k;j++)if(!(dom[sc[j]]>>f[o+j]&1))continue outer;for(let j=0;j<k;j++)sup[j]|=1<<f[o+j]}
    const ch=[];for(let j=0;j<k;j++){const nd=dom[sc[j]]&sup[j];if(!nd)return null;if(nd!==dom[sc[j]])ch.push([sc[j],nd])}
    // merge duplicates in scope
    return ch;
  }
  if(c.type==='sum'){
    const k=sc.length,W=c.weights;let lo=0,hi=0;const mins=[],maxs=[];
    for(let j=0;j<k;j++){let mn=1e9,mx=-1e9;for(let v=0;v<W[j].length;v++)if(dom[sc[j]]>>v&1){mn=Math.min(mn,W[j][v]);mx=Math.max(mx,W[j][v])}mins.push(mn);maxs.push(mx);lo+=mn;hi+=mx}
    if(c.target<lo||c.target>hi)return null;
    const R=hi-lo+1,T=c.target-lo;
    const fw=[new Uint8Array(R)];fw[0][0]=1;
    for(let j=0;j<k;j++){const n=new Uint8Array(R),p=fw[j];for(let s=0;s<R;s++)if(p[s])for(let v=0;v<W[j].length;v++)if(dom[sc[j]]>>v&1){const t=s+W[j][v]-mins[j];if(t<R)n[t]=1}fw.push(n)}
    if(!fw[k][T])return null;
    let bw=new Uint8Array(R);bw[T]=1;const ch=[];
    for(let j=k-1;j>=0;j--){const nb=new Uint8Array(R),p=fw[j];let nd=0;for(let s=0;s<R;s++)if(p[s])for(let v=0;v<W[j].length;v++)if(dom[sc[j]]>>v&1){const t=s+W[j][v]-mins[j];if(t<R&&bw[t]){nd|=1<<v;nb[s]=1}}
      if(!nd)return null;if(nd!==dom[sc[j]])ch.push([sc[j],nd]);bw=nb}
    return ch;
  }
  return c.fn(dom);
}
// fast fixpoint. dirty: array of constraint ids or null for all. returns false on contradiction
function fix(model,dom,start,budget){let used=0;
  const cons=model.cons,inq=new Uint8Array(cons.length);let q;
  if(start){q=start.slice();for(const i of q)inq[i]=1}else{q=cons.map((_,i)=>i);inq.fill(1)}
  for(let h=0;h<q.length;h++){const ci=q[h];inq[ci]=0;if(cons[ci].off)continue;const ch=propagate(cons[ci],dom);if(!ch)return false;if(budget&&ch.length&&++used>budget)return true;
    for(const [v,nd] of ch){dom[v]&=nd;if(!dom[v])return false;for(const w of model.watch[v])if(!inq[w]){inq[w]=1;q.push(w)}}}
  return true;
}
function assign(model,dom,v,mask,budget){dom[v]&=mask;if(!dom[v])return false;return fix(model,dom,model.watch[v],budget)}
function unknownCells(model,dom){const u=[];for(let v=0;v<dom.length;v++)if(model.isCell[v]&&dom[v]===3)u.push(v);return u}
function solved(model,dom){for(let v=0;v<dom.length;v++)if(model.isCell[v]&&dom[v]===3)return false;return true}
// L1 + L2(probing) solver without trace. opts.l2:boolean, opts.maxL2
function solveFast(model,dom,opts={}){
  if(!fix(model,dom,null))return{ok:false,contra:true};
  let l2=0;
  while(!solved(model,dom)){
    if(!opts.l2)return{ok:false,l2};
    let prog=false;
    for(const v of unknownCells(model,dom)){if(dom[v]!==3)continue;
      for(let val=0;val<2;val++){const d=dom.slice();if(!assign(model,d,v,1<<val,opts.budget)){if(!assign(model,dom,v,1<<(1-val)))return{ok:false,contra:true};l2++;prog=true;break}}
      if(opts.maxL2!=null&&l2>opts.maxL2)return{ok:false,l2};
    }
    if(!prog)return{ok:false,l2};
  }
  return{ok:true,l2};
}
// complete search, counts solutions up to limit; leaf callback
function countSolutions(model,dom,limit,onSol,rng){
  let n=0;
  (function rec(d){if(n>=limit)return;let best=-1;for(let v=0;v<d.length;v++)if(model.isCell[v]&&d[v]===3){best=v;break}
    if(best<0){ // also need aux decided? cells decided is enough
      n++;if(onSol)onSol(d);return}
    const order=rng&&rng()<0.5?[1,0]:[0,1];
    for(const val of order){const e=d.slice();if(assign(model,e,best,1<<val))rec(e)}
  })(dom);
  return n;
}
function randomSolve(model,dom,rng,pInk=0.5,maxNodes=200000){
  let nodes=0;
  function rec(d){if(++nodes>maxNodes)return null;const u=unknownCells(model,d);if(!u.length)return d;
    const v=u[Math.floor(rng()*u.length)];const first=rng()<pInk?1:0;
    for(const val of[first,1-first]){const e=d.slice();if(assign(model,e,v,1<<val)){const r=rec(e);if(r)return r;if(nodes>maxNodes)return null}}
    return null}
  if(!fix(model,dom,null))return null;
  return rec(dom);
}
module.exports={rng32,bits,single,valOf,Model,propagate,fix,assign,unknownCells,solved,solveFast,countSolutions,randomSolve};
