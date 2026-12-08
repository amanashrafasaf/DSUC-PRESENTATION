'use client';
import { useState } from 'react';
import { Shuffle, ArrowRight, ArrowDownRight, Layers2 } from 'lucide-react';
import { cArray, edit, randomMatrix, reshape, resize, swap, transpose, zeros, type Matrix } from '../math';
import { Code, DragBoard, MatrixGrid, NumberField, Panel, Range, Token, Transport, usePlayer } from './Controls';

export type ChapterProps={active:boolean; noMotion:boolean; speed:number; skipOptional?:boolean};

const tokens=[10,20,30,40,50];
export function ArrayChapter() {
  const [values,setValues]=useState<(number|null)[]>(Array(5).fill(null));
  const [selected,setSelected]=useState(0);
  const [indices,setIndices]=useState(true);
  const [picked,setPicked]=useState<number|null>(null);
  function size(n:number) {
    setValues(Array.from({length:n},(_,i)=>values[i]??null));
    setSelected(Math.min(selected,n-1));
    if(picked!==null&&picked>=n)setPicked(null);
  }
  function assign(i:number,value:number|null){setValues(prev=>prev.map((old,c)=>c===i?value:old));setSelected(i);}
  function drop(from:string,to:string) {
    const target=Number(to.split('-').at(-1));
    if(from.startsWith('token-'))assign(target,Number(from.slice(6)));
    else {setValues(swap(values,Number(from.split('-').at(-1)),target));setSelected(target);}
  }
  return <div className="chapter-stack">
    <Panel title="Array playground" detail="ONE DIMENSION">
      <DragBoard drop={drop}>
        <div className="tools"><span className="muted">Drag a number, or select a cell and choose a token.</span><div className="tokens">{tokens.map(n=><Token id={`token-${n}`} key={n} choose={()=>assign(selected,n)}>{n}</Token>)}</div></div>
        <MatrixGrid m={[values]} id="array" linear axes={indices} select={selected} change={(i,v)=>assign(i,v)} onSelect={setSelected}/>
      </DragBoard>
      <div className="tools"><NumberField label="Array size" value={values.length} min={1} max={10} onChange={size}/>
        <button onClick={()=>size(values.length+1)} disabled={values.length===10}>Add cell</button>
        <button onClick={()=>size(values.length-1)} disabled={values.length===1}>Remove last</button>
        <button onClick={()=>assign(selected,null)}>Clear selected</button>
        <button onClick={()=>{if(picked===null)setPicked(selected);else{setValues(swap(values,picked,selected));setPicked(null);}}}>{picked===null?'Mark for swap':`Swap with index ${picked}`}</button>
        <button onClick={()=>{setValues(randomMatrix(1,values.length,0)[0]);setPicked(null);}}><Shuffle size={15}/> Randomize</button>
        <button aria-pressed={indices} onClick={()=>setIndices(!indices)}>Indices</button>
      </div>
    </Panel>
    <div className="split">
      <Panel title="Declaration and indexing"><Code>{`int a[${values.length}] = { ${values.map(n=>n??0).join(', ')} };\n\na[${selected}] = ${values[selected]??0}`}</Code><p>Declare the type and length, then initialize the values inside braces. Empty playground slots appear as 0 in the C example. The first index is 0.</p></Panel>
      <Panel title="Consecutive memory" detail="ILLUSTRATIVE · 4 BYTES / INT"><div className="memory-strip">{values.map((v,i)=><button key={i} className={i===selected?'selected':''} onClick={()=>setSelected(i)}><b>{v??0}</b><small>{1000+4*i}</small></button>)}</div><p>C stores array elements next to each other. With a base address of 1000 and four bytes per integer, index {selected} is at address {1000+4*selected}.</p></Panel>
    </div>
  </div>;
}

type EditorProps={m:Matrix;change:(m:Matrix)=>void;id:string;noMotion?:boolean;position?:number;select?:(i:number)=>void;extra?:React.ReactNode;allowHighlight?:boolean;max?:number};
export function MatrixEditor({m,change,id,noMotion=true,position,select,extra,allowHighlight=true,max=8}:EditorProps) {
  const [local,setLocal]=useState(-1);
  const [row,setRow]=useState(-1);
  const [col,setCol]=useState(-1);
  const [swapIndex,setSwapIndex]=useState<number|null>(null);
  const selected=position??local;
  function choose(i:number){setLocal(i);select?.(i);}
  function setDimensions(rows:number,cols:number){
    change(resize(m,rows,cols));choose(-1);setRow(-1);setCol(-1);setSwapIndex(null);
  }
  return <>
    <DragBoard drop={(from,to)=>{const a=Number(from.split('-').at(-1)),b=Number(to.split('-').at(-1));change(reshape(swap(m.flat(),a,b),m[0].length));choose(b);}}>
      <MatrixGrid m={m} id={id} select={selected} row={row} col={col} change={(i,v)=>change(edit(m,i,v))} onSelect={choose} animate={!noMotion}/>
    </DragBoard>
    <div className="tools">
      <NumberField label="Rows" max={max} value={m.length} onChange={n=>setDimensions(n,m[0].length)}/>
      <NumberField label="Columns" max={max} value={m[0].length} onChange={n=>setDimensions(m.length,n)}/>
      <button onClick={()=>change(randomMatrix(m.length,m[0].length))}><Shuffle size={15}/> Randomize</button>
      {allowHighlight&&<><button disabled={selected<0||selected>=m.length*m[0].length} onClick={()=>setRow(row===Math.floor(selected/m[0].length)?-1:Math.floor(selected/m[0].length))}>Highlight row</button>
      <button disabled={selected<0||selected>=m.length*m[0].length} onClick={()=>setCol(col===selected%m[0].length?-1:selected%m[0].length)}>Highlight column</button></>}
      <button disabled={selected<0||selected>=m.length*m[0].length} onClick={()=>{if(swapIndex===null||swapIndex>=m.length*m[0].length)setSwapIndex(selected);else{change(reshape(swap(m.flat(),swapIndex,selected),m[0].length));setSwapIndex(null);}}}>{swapIndex===null?'Mark for swap':`Swap with cell ${swapIndex}`}</button>
      {extra}
    </div>
  </>;
}
export function TwoDimensions({active,noMotion,speed}:ChapterProps) {
  const [m,setM]=useState([[10,20,30],[40,50,60]]);
  const [linear,setLinear]=useState(true);
  const [selected,setSelected]=useState(0);
  const [highlight,setHighlight]=useState('');
  const [swapIndex,setSwapIndex]=useState<number|null>(null);
  const player=usePlayer(m.length*m[0].length,active,speed);
  const i=player.step>0?player.step-1:selected;
  const row=Math.floor(i/m[0].length),col=i%m[0].length;
  const update=(next:Matrix)=>{setM(next);player.go(0);};
  const resizeTo=(rows:number,cols:number)=>{update(resize(m,rows,cols));setSelected(0);setSwapIndex(null);};
  return <div className="chapter-stack"><Panel title="Reshape the sequence" detail={linear?'LINEAR VIEW':`${m.length} × ${m[0].length}`}>
    <div className="tools"><button className={linear?'primary':''} onClick={()=>setLinear(true)}>Linear sequence</button><button className={!linear?'primary':''} onClick={()=>setLinear(false)}>Two-dimensional grid</button><NumberField label="Rows" max={6} value={m.length} onChange={n=>resizeTo(n,m[0].length)}/><NumberField label="Columns" max={8} value={m[0].length} onChange={n=>resizeTo(m.length,n)}/></div>
    <DragBoard drop={(a,b)=>{const to=Number(b.split('-').at(-1));update(reshape(swap(m.flat(),Number(a.split('-').at(-1)),to),m[0].length));setSelected(to);}}>
      <MatrixGrid m={m} linear={linear} id="2D array" change={(i,v)=>update(edit(m,i,v))} onSelect={i=>{setSelected(i);player.go(0);}} select={i} row={highlight==='row'?row:-1} col={highlight==='col'?col:-1} animate={!noMotion}/>
    </DragBoard>
    <div className="tools"><button onClick={()=>{setLinear(false);setHighlight(highlight==='row'?'':'row');}}>Highlight row</button><button onClick={()=>{setLinear(false);setHighlight(highlight==='col'?'':'col');}}>Highlight column</button><button onClick={()=>{if(swapIndex===null)setSwapIndex(selected);else{update(reshape(swap(m.flat(),swapIndex,selected),m[0].length));setSwapIndex(null);}}}>{swapIndex===null?'Mark for swap':`Swap with index ${swapIndex}`}</button></div>
    <Transport player={player} total={m.length*m[0].length}/>
  </Panel>
  <div className="split"><Panel title="C declaration"><Code>{cArray(m)+`\n\na[${row}][${col}] = ${m[row]?.[col]??0}`}</Code><p>The layout shows two ways to organize the same sequence. A declared C array keeps the type and dimensions specified in the program.</p></Panel><Panel title="Row-major memory"><Code>{`for (int i = 0; i < ${m.length}; i++)\n    for (int j = 0; j < ${m[0].length}; j++)\n        printf("%d ", a[i][j]);`}</Code><p>C stores each whole row before the next. At coordinate ({row}, {col}), the offset in elements is {row} × {m[0].length} + {col} = <strong>{i}</strong>.</p></Panel></div></div>;
}

const examples:Record<string,Matrix> = {
  Row:[[3,1,4,2]], Column:[[3],[1],[4]], Square:[[3,5],[2,4]],
  Rectangular:[[2,4,0,5],[7,0,-2,3]], Zero:[[0,0,0],[0,0,0]], Diagonal:[[2,0,0],[0,-3,0],[0,0,7]], Identity:[[1,0,0],[0,1,0],[0,0,1]]
};
export function Matrices({noMotion}:ChapterProps) {
  const [m,setM]=useState(examples.Rectangular);
  const [kind,setKind]=useState('Rectangular');
  return <div className="split matrix-lesson"><Panel title="Matrix playground" detail={`ORDER · ${m.length} × ${m[0].length}`}>
    <MatrixEditor m={m} change={next=>{setM(next);setKind('');}} id="matrix" noMotion={noMotion} extra={<><button onClick={()=>{setM(transpose(m));setKind('');}}>Transpose <ArrowDownRight size={15}/></button><button onClick={()=>{setM(zeros(m.length,m[0].length));setKind('Zero');}}>Clear matrix</button></>}/>
    </Panel><Panel title="Matrix families"><div className="preset-grid">{Object.keys(examples).map(name=><button key={name} aria-pressed={kind===name} onClick={()=>{setKind(name);setM(examples[name]);}}><Layers2 size={15}/>{name}<ArrowRight size={13}/></button>)}</div><p><strong>{m.length} rows × {m[0].length} columns.</strong> The order always lists the number of rows first. A transpose exchanges the row and column of every entry.</p></Panel></div>;
}

const sparsityOrder=Array.from({length:80},(_,i)=>(i*37+11)%80);
const makeSparsity=(z:number)=>reshape(Array.from({length:80},(_,i)=>sparsityOrder[i]<z?0:(i*19)%9+1),10);
export function Sparsity() {
  const [m,setM]=useState(()=>makeSparsity(24));
  const z=m.flat().filter(n=>n===0).length;
  const sparse=(100*z/80).toFixed(1);
  return <div className="split sparsity-lesson"><Panel title="The zero field" detail="8 ROWS × 10 COLUMNS">
    <MatrixGrid m={m} id="sparsity" shade onSelect={i=>setM(edit(m,i,m.flat()[i]===0?i%9+1:0))}/>
    <p>Click a matrix cell to change whether it contains a zero.</p>
  </Panel><Panel title="Sparsity controls">
    <Range label="Zero entries" value={z} max={80} change={n=>setM(makeSparsity(n))}/>
    <div className="tools">{[['Dense',0],['Moderate',40],['Highly sparse',72],['All zeros',80]].map(([name,n])=><button key={name} aria-pressed={z===n} onClick={()=>setM(makeSparsity(Number(n)))}>{name}</button>)}</div>
    <div className="metrics"><div><span>SPARSITY</span><strong>{sparse}%</strong></div><div><span>DENSITY</span><strong>{(100*(80-z)/80).toFixed(1)}%</strong></div><div><span>ZERO / NON-ZERO</span><strong>{z} / {80-z}</strong></div><div><span>ORDINARY STORAGE</span><strong>80 ints</strong><small>320 bytes at 4 bytes each</small></div></div>
    <Code>{`Sparsity = (${z} / 80) × 100 = ${sparse}%`}</Code><p>Sparsity is the proportion of zero elements. The percentage worth compressing depends on the application and storage layout.</p>
  </Panel><blockquote className="lesson-quote">Why store every zero when we can represent the matrix using only its non-zero entries and their positions?</blockquote></div>;
}
