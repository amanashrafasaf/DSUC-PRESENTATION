'use client';
import { useState } from 'react';
import { Shuffle, ArrowRight } from 'lucide-react';
import { cArray, edit, randomMatrix, reshape, resize, swap, zeros, example, arrayValues as tokens, gridValues, type Matrix } from '../math';
import { Code, DragBoard, DropZone, MatrixGrid, NumberField, Panel, Range, Token, Transport, usePlayer } from './Controls';

export type ChapterProps={active:boolean; noMotion:boolean; speed:number};

export function ArrayIntro() {
  const [slots,setSlots]=useState<(number|null)[]>(Array(5).fill(null));
  const [selected,setSelected]=useState<number|null>(null);
  function place(value:number,index:number){
    setSlots(previous=>previous.map((old,i)=>i===index?value:old===value?null:old));
    setSelected(null);
  }
  return <div className="array-intro">
    <DragBoard drop={(from,to)=>place(Number(from.slice(6)),Number(to.slice(5)))}>
      <div className="token-landscape">{tokens.map(value=><Token key={value} id={`loose-${value}`} choose={()=>setSelected(value)}>{value}</Token>)}</div>
      <p className="instruction" aria-live="polite">{selected===null?'Drag a number into a position, or choose a number and then a position.':`Choose a position for ${selected}.`}</p>
      <div className="intro-slots">{slots.map((value,i)=><div key={i}><span className="mono">a[{i}]</span><DropZone id={`slot-${i}`} label={`Index ${i}${value===null?', empty':`, value ${value}`}`} choose={()=>{if(selected!==null)place(selected,i);}}>{value??'·'}</DropZone></div>)}</div>
    </DragBoard>
    <div className="array-intro-caption"><span>One name, five positions, one type: <strong>int</strong>.</span><button className="text-button" onClick={()=>{setSlots([...tokens]);setSelected(null);}}>Show example <ArrowRight size={16}/></button></div>
  </div>;
}

export function ArrayChapter() {
  const [values,setValues]=useState<(number|null)[]>(tokens);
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
      <Panel title="Read and display the values"><Code>{`for (int i = 0; i < ${values.length}; i++) {
    scanf("%d", &a[i]);
}
for (int i = 0; i < ${values.length}; i++) {
    printf("%d ", a[i]);
}`}</Code><p>The first loop reads each value. The second visits indices 0 through {values.length-1} and prints them in order.</p></Panel>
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
  const [m,setM]=useState(gridValues);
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
  <div className="split"><Panel title="C declaration"><Code>{cArray(m)+`\n\na[${row}][${col}] = ${m[row]?.[col]??0}`}</Code><p>The layout shows two ways to organize the same sequence. A declared C array keeps the type and dimensions specified in the program.</p></Panel><Panel title="Loop through rows and columns"><Code>{`for (int i = 0; i < ${m.length}; i++)\n    for (int j = 0; j < ${m[0].length}; j++)\n        printf("%d ", a[i][j]);`}</Code><p>The inner loop visits each column of row {row}. After the last column, the outer loop moves to the next row.</p></Panel></div></div>;
}

const examples: Record<string,Matrix> = {
  Square: [[3,5],[2,4]],
  Rectangular: [[2,4,1,5],[7,8,-2,3]],
  Zero: [[0,0,0],[0,0,0]]
};
export function Matrices({noMotion}:ChapterProps) {
  const [m,setM]=useState(examples.Rectangular);
  const [kind,setKind]=useState('Rectangular');
  const nextNonzero=m.flat().findIndex(value=>value!==0);
  return <div className="split matrix-lesson"><Panel title="Matrix playground" detail={`ORDER · ${m.length} × ${m[0].length}`}>
    <MatrixEditor m={m} change={next=>{setM(next);setKind('');}} id="matrix" noMotion={noMotion} extra={<><button data-step disabled={nextNonzero<0} onClick={()=>{setM(edit(m,nextNonzero,0));setKind('');}}>Replace a value with zero</button><button onClick={()=>{setM(zeros(m.length,m[0].length));setKind('Zero');}}>Clear matrix</button></>}/>
    </Panel><Panel title="Matrix families"><div className="preset-grid">{Object.keys(examples).map(name=><button key={name} aria-pressed={kind===name} onClick={()=>{setKind(name);setM(examples[name]);}}>{name}<ArrowRight size={13}/></button>)}</div><p><strong>{m.length} rows × {m[0].length} columns.</strong> The order always lists the number of rows first. A C array with this order is declared as <code>int a[{m.length}][{m[0].length}];</code></p></Panel></div>;
}

const total = example.flat().length;
const order = Array.from({length:total},(_,i)=>(i*7+11)%total);
const dense = example.map((row,r)=>row.map((value,c)=>value||((r+c)%9+1)));

export function Sparsity() {
  const [m,setM]=useState(example);
  const [editing,setEditing]=useState(false);
  const z=m.flat().filter(n=>n===0).length;
  const sparse=100*z/total;
  const change=(i:number,v:number)=>setM(previous=>edit(previous,i,v));
  return <div className="chapter-stack sparsity-lesson">
    <div className="split sparsity-pair">
      <Panel title="Dense example" detail="4 × 5"><MatrixGrid m={dense}/><p>All 20 positions contain a number other than zero.</p></Panel>
      <Panel title={z>total/2?'Sparse example':'Your matrix'} detail="4 × 5">
        {editing?<DragBoard drop={(from,to)=>setM(reshape(swap(m.flat(),Number(from.split('-').at(-1)),Number(to.split('-').at(-1))),5))}><MatrixGrid m={m} id="sparsity" shade change={change}/></DragBoard>:<MatrixGrid m={m} id="sparsity" shade onSelect={i=>change(i,m.flat()[i]===0?dense.flat()[i]:0)}/>}
        <div className="tools"><button aria-pressed={editing} onClick={()=>setEditing(!editing)}>{editing?'Toggle zeros':'Edit values'}</button><button onClick={()=>setM(randomMatrix(4,5))}>New example</button><button onClick={()=>{setM(example);setEditing(false);}}>Reset matrix</button></div>
      </Panel>
    </div>
    <div className="sparsity-readout">
      <Range label="Zero entries" value={z} max={total} change={n=>setM(reshape(dense.flat().map((v,i)=>order[i]<n?0:m.flat()[i]||v),5))}/>
      <div className="metrics"><div><span>TOTAL</span><strong>{total}</strong></div><div><span>ZERO</span><strong>{z}</strong></div><div><span>NON-ZERO</span><strong>{total-z}</strong></div><div><span>PERCENT ZERO</span><strong>{sparse}%</strong></div></div>
      <p>Both ordinary arrays still store all {total} integers. A different layout is needed to save space.</p>
    </div>
  </div>;
}
