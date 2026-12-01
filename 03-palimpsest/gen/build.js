// Lays out the river, generates a solution for every tongue (with the folds pre-set to Braille),
// derives clue candidates, then strips clues while the whole thing stays logically solvable.
'use strict';
const fs=require('fs');const E=require('./engine');const{R,rc,A2}=require('./rules');
const SEED=+(process.argv[2]||1);const rng=E.rng32(SEED);
const ri=n=>Math.floor(rng()*n);const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const BR={P:[1,2,3,4],A:[1],R:[1,2,3,5],E:[1,5],I:[2,4],D:[1,4,5],O:[1,3,5],L:[1,2,3]};
const WORD='PAREIDOLIA';
const SPEC=[ // rule, w, h, inCorner, outCorner
  ['switch',6,6,null,'BR'],['drip',8,7,'TL','TR'],['conch',9,7,'BL','TR'],['duel',7,7,'BL','BR'],['dice',9,9,'TL','BR'],
  ['mirror',7,7,'TL','BL'],['petri',7,7,'TR','BR'],['chess',8,8,'TL','BL'],['mobile',7,7,'TR','BL'],['census',7,7,'TR','TL'],['music',8,8,'BR',null]];
function layout(){const grids=[],folds=[];let fx,fy;
  SPEC.forEach(([rule,w,h,inC,outC],i)=>{let x0=0,y0=0;if(inC){x0=inC[1]==='L'?fx:fx-(w-2);y0=inC[0]==='T'?fy:fy-(h-3)}
    grids.push({i,rule,w,h,x0,y0,S:{}});
    if(outC){fx=outC[1]==='L'?x0:x0+w-2;fy=outC[0]==='T'?y0:y0+h-3;folds.push({x:fx,y:fy,letter:WORD[i],a:i,b:i+1})}});
  const mx=Math.min(...grids.map(g=>g.x0)),my=Math.min(...grids.map(g=>g.y0));for(const g of grids){g.x0-=mx;g.y0-=my}for(const f of folds){f.x-=mx;f.y-=my}
  // sanity: only fold overlaps
  const owner=new Map();for(const g of grids)for(let r=0;r<g.h;r++)for(let c=0;c<g.w;c++){const k=(g.x0+c)+','+(g.y0+r);if(!owner.has(k))owner.set(k,[]);owner.get(k).push(g.i)}
  const foldCells=new Map();for(const f of folds)for(let dy=0;dy<3;dy++)for(let dx=0;dx<2;dx++){const dot=dx*3+dy+1;foldCells.set((f.x+dx)+','+(f.y+dy),BR[f.letter].includes(dot)?1:0)}
  for(const[k,o]of owner){if(o.length>2||(o.length===2&&!foldCells.has(k)))throw new Error('bad overlap at '+k+' '+o)}
  for(const k of foldCells.keys())if(owner.get(k).length!==2)throw new Error('fold not double '+k);
  return{grids,folds,foldCells}}
function localModel(G,cls,A){const M=new E.Model();G.v=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)G.v.push(M.addVar(`R${r}C${c}`,2,{cell:true}));
  R[G.rule].struct(M,G,cls||[]);for(const cl of cls||[]){if(cl.type==='given')M.table([rc(G,cl.r,cl.c)],[[cl.v]],{g:G.i,label:'given'});else if(A)R[G.rule].clue(M,G,cl,A)}return M}
function genGrid(G,foldCells){const fixed=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){const k=(G.x0+c-1)+','+(G.y0+r-1);if(foldCells.has(k))fixed.push({type:'given',r,c,v:foldCells.get(k)})}
  const fx=(r,c)=>{const f=fixed.find(f=>f.r===r&&f.c===c);return f?f.v:-1};
  const rule=R[G.rule];
  if(G.rule==='mirror'){G.S.orient=[];for(let r=1;r<=G.h;r++){G.S.orient[r]=[];for(let c=1;c<=G.w;c++)G.S.orient[r][c]=rng()<0.5?'/':'\\'}}
  if(G.rule==='conch'){G.S.up=true;G.S.mir=false}
  if(G.rule==='census'){const mk=()=>{const p=shuffle([...Array(G.w).keys()]);return[null].concat(p)};G.S.rowLab=mk();G.S.colLab=mk()}
  if(G.rule==='chess'){const spots=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)if(fx(r,c)<0)spots.push([r,c]);shuffle(spots);const types=shuffle(['Q','R','R','B','B','N','N','K','Q','B']).slice(0,9);const chosen=[];
    for(const[r,c]of spots){if(chosen.length>=types.length)break;if(chosen.some(p=>Math.abs(p.r-r)+Math.abs(p.c-c)<3))continue;chosen.push({type:'piece',t:types[chosen.length],r,c})}
    G.S.pieces=chosen;const M=localModel(G,fixed.concat(chosen));const d=E.randomSolve(M,M.init(),rng,rule.genP,60000);if(!d)return null;return A2(G,d)}
  if(rule.free!=null){const A=[];for(let r=1;r<=G.h;r++){A[r]=[];for(let c=1;c<=G.w;c++){const f=fx(r,c);A[r][c]=f>=0?f:(rng()<rule.free?1:0)}}return A}
  if(G.rule==='mobile'){const A=[];G.S.pivot=[];for(let r=1;r<=G.h;r++){let ok=false;for(let t=0;t<2000&&!ok;t++){const row=[0];let n=0,s=0;for(let c=1;c<=G.w;c++){const f=fx(r,c);const x=f>=0?f:(rng()<0.42?1:0);row.push(x);n+=x;s+=x*c}
        if(n<2||n>5)continue;const P=2*s/n;if(!Number.isInteger(P))continue;if(row[P/2]===1&&n<3)continue;A[r]=row;G.S.pivot[r]=P;ok=true}if(!ok)return null}return A}
  const M=localModel(G,fixed);const d=E.randomSolve(M,M.init(),rng,rule.genP,60000);if(!d)return null;return A2(G,d)}
function quality(G,A){let n=0;for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++)n+=A[r][c];const dens=n/(G.w*G.h);
  if(G.rule==='petri')return dens>=0.36;if(G.rule==='conch')return dens>0.38&&dens<0.62;if(G.rule==='duel')return true;
  if(G.rule==='dice'){const v=new Set();for(let b=0;b<9;b++)v.add(R.dice.val(A,b));return v.size>=5}
  if(G.rule==='drip'){const hs=[];for(let c=1;c<=G.w;c++){let k=0;while(k<G.h&&A[k+1][c])k++;hs.push(k)}return Math.max(...hs)>=6&&new Set(hs).size>=5&&n>=22}
  if(G.rule==='chess')return dens>=0.25;
  if(G.rule==='mobile'){const pv=new Set(G.S.pivot.slice(1));return pv.size>=4}
  return true}
function buildModel(P,clues,opts={}){const M=new E.Model();const vmap=new Map();
  for(const G of P.grids){G.v=[];for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){const k=(G.x0+c-1)+','+(G.y0+r-1);if(!vmap.has(k))vmap.set(k,M.addVar(k,2,{cell:true}));G.v.push(vmap.get(k))}}
  M.vmap=vmap;M.byClue=new Map();
  for(const G of P.grids){const cls=clues.filter(c=>c.g===G.i);cls.filter(c=>c.type==='beam').forEach((c,i)=>c.sym=String.fromCharCode(65+i));const n0=M.cons.length;R[G.rule].struct(M,G,cls);for(let i=n0;i<M.cons.length;i++)M.cons[i].structural=true;
    for(const cl of cls){const n1=M.cons.length;if(cl.type==='given')M.table([rc(G,cl.r,cl.c)],[[cl.v]],{g:G.i,label:`Given: R${cl.r}C${cl.c} is printed ${cl.v?'ink':'paper'}`});else R[G.rule].clue(M,G,cl,P.sol[G.i]);
      const ids=[];for(let i=n1;i<M.cons.length;i++)ids.push(i);M.byClue.set(cl,ids)}}
  return M}
function main(){const P=layout();
  for(const G of P.grids){let A=null;for(let t=0;t<4000&&!A;t++){A=genGrid(G,P.foldCells);if(A&&!quality(G,A))A=null}if(!A)throw new Error('gen failed '+G.rule);(P.sol=P.sol||[])[G.i]=A}
  // candidates
  let clues=[];
  for(const G of P.grids){const A=P.sol[G.i];for(const cl of R[G.rule].candidates(G,A))clues.push(Object.assign(cl,{g:G.i}));
    if(G.rule==='chess')clues=clues.concat(G.S.pieces.map(p=>Object.assign({},p,{g:G.i})));
    for(let r=1;r<=G.h;r++)for(let c=1;c<=G.w;c++){const k=(G.x0+c-1)+','+(G.y0+r-1);if(P.foldCells.has(k))continue; // folds are never given
      if(G.rule==='duel'&&r===c)continue;if(G.rule==='chess'&&clues.some(p=>p.g===G.i&&p.type==='piece'&&p.r===r&&p.c===c))continue;
      clues.push({type:'given',g:G.i,r,c,v:A[r][c]})}}
  // verify full solution against validators
  const chk=cl=>{for(const G of P.grids){const cls=cl.filter(c=>c.g===G.i).map(c=>c.type==='piece'?Object.assign({},c,{n:R.chess.mob(G,P.sol[G.i],c,cl.filter(q=>q.g===G.i&&q.type==='piece'))}):c);if(!R[G.rule].validate(G,P.sol[G.i],cls))throw new Error('validator rejects '+G.rule)}};chk(clues);
  const L2=+(process.argv[3]||0);
  const test=(M)=>{const d=M.init();return E.solveFast(M,d,{l2:L2>0,maxL2:L2,budget:+(process.argv[5]||0)}).ok};
  let M=buildModel(P,clues);if(!test(M))throw new Error('full clue set not solvable?!');
  const active=new Set(clues);
  const tryRemove=(cl)=>{if(cl.type==='piece'){active.delete(cl);let valid=true;try{chk([...active])}catch(e){valid=false}const M2=valid&&buildModel(P,[...active]);if(valid&&test(M2)){M=M2;return true}active.add(cl);return false}
    const ids=M.byClue.get(cl);for(const i of ids)M.cons[i].off=true;if(test(M)){active.delete(cl);return true}for(const i of ids)M.cons[i].off=false;return false};
  const t0=Date.now();
  const givens=shuffle(clues.filter(c=>c.type==='given'));let rem=0;for(const cl of givens)if(tryRemove(cl))rem++;
  console.error(`givens removed ${rem}/${givens.length} in ${Date.now()-t0}ms`);
  M=buildModel(P,[...active]);
  for(const cl of shuffle(clues.filter(c=>c.type==='piece')))tryRemove(cl);
  M=buildModel(P,[...active]);
  for(const cl of shuffle(clues.filter(c=>c.type!=='given'&&c.type!=='piece')))tryRemove(cl);
  // second pass on givens
  M=buildModel(P,[...active]);for(const cl of shuffle([...active].filter(c=>c.type==='given')))tryRemove(cl);
  const fin=[...active];chk(fin);
  const stat={};for(const cl of fin){const k=P.grids[cl.g].rule+':'+cl.type;stat[k]=(stat[k]||0)+1}console.error(stat);
  for(const cl of fin)if(cl.type==='piece')cl.n=R.chess.mob(P.grids[cl.g],P.sol[cl.g],cl,fin.filter(q=>q.g===cl.g&&q.type==='piece'));
  const out={seed:SEED,word:WORD,grids:P.grids.map(g=>({i:g.i,rule:g.rule,w:g.w,h:g.h,x0:g.x0,y0:g.y0,S:g.S})),folds:P.folds,clues:fin,sol:P.sol.map(A=>A.slice(1).map(r=>r.slice(1).join('')))};
  fs.writeFileSync(process.argv[4]||`puzzle_${SEED}.json`,JSON.stringify(out));
  console.error('done',Date.now()-t0,'ms');}
module.exports={buildModel,layout,BR};
if(require.main===module)main();
