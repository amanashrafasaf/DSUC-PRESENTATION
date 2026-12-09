'use client';
import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Shuffle, ArrowRight } from 'lucide-react';
import { edit, randomMatrix, reshape, resize, swap, zeros, example, arrayValues as tokens, gridValues, type Matrix } from '../math';
import { DragBoard, DropZone, MatrixGrid, NumberField, Panel, Token, Transport, usePlayer } from './Controls';

import { arrayInput, matrixInput } from '../programs';
import { Pager } from './ProgramView';
import Squares from './Squares';

export type ChapterProps={active:boolean; noMotion:boolean; speed:number; theory?:ReactNode; onSample?:(input:string)=>void};

export function ArrayIntro({active,noMotion,theory}:ChapterProps) {
  const [slots,setSlots]=useState<(number|null)[]>(Array(5).fill(null));
  const [selected,setSelected]=useState<number|null>(null);
  function place(value:number,index:number){
    setSlots(previous=>previous.map((old,i)=>i===index?value:old===value?null:old));
    setSelected(null);
  }
  return <div className="array-intro editorial-array-intro">
    {theory}
    <div className="array-construction">
    <DragBoard drop={(from,to)=>place(Number(from.slice(6)),Number(to.slice(5)))}>
      <div className="token-landscape">{active&&!noMotion&&<div className="array-grid-effect"><Squares speed={.15} squareSize={42} borderColor="#c3b3da" direction="diagonal"/></div>}{tokens.map(value=><Token key={value} id={`loose-${value}`} choose={()=>setSelected(value)}>{value}</Token>)}</div>
      <p className="instruction" aria-live="polite">{selected===null?'Drag a number into a position, or choose a number and then a position.':`Choose a position for ${selected}.`}</p>
      <div className="intro-slots">{slots.map((value,i)=><div key={i}><span className="mono">a[{i}]</span><DropZone id={`slot-${i}`} label={`Index ${i}${value===null?', empty':`, value ${value}`}`} choose={()=>{if(selected!==null)place(selected,i);}}>{value===null?'·':<motion.span key={value} initial={noMotion?false:{y:-12,opacity:.3}} animate={{y:0,opacity:1}} transition={{type:'spring',bounce:.23,duration:.38}}>{value}</motion.span>}</DropZone></div>)}</div>
    </DragBoard>
    <div className="array-intro-caption"><button className="text-button" onClick={()=>{setSlots([...tokens]);setSelected(null);}}>Show example <ArrowRight size={16}/></button></div>
    </div>
  </div>;
}

export function ArrayChapter({noMotion,theory,onSample}:ChapterProps) {
  const [values,setValues]=useState(tokens);
  const [selected,setSelected]=useState(0);
  function update(next:number[],index:number) {
    setValues(next);
    onSample?.(arrayInput(next));
    setSelected(index);
  }
  function size(n:number) {
    update(Array.from({length:n},(_,i)=>values[i]??0),Math.min(selected,n-1));
  }
  return <div className="editorial-array">
    <div className="array-demo">
    <DragBoard drop={(from,to)=>{
      const target=Number(to.split('-').at(-1));
      update(swap(values,Number(from.split('-').at(-1)),target),target);
    }}>
      <MatrixGrid m={[values]} id="array" linear animate={!noMotion} select={selected} change={(i,v)=>update(values.map((old,j)=>j===i?v:old),i)} onSelect={setSelected}/>
    </DragBoard>
    <div className="tools"><NumberField label="Array size" value={values.length} min={1} max={10} onChange={size}/>
      <button onClick={()=>update(randomMatrix(1,values.length,0)[0],selected)}>Randomize</button>
    </div>
    </div>
    <div className="array-summary">{theory}<div className="array-readout"><code>int a[{values.length}] = {'{'}{values.join(', ')}{'}'};</code><code>a[{selected}] = {values[selected]}</code></div></div>
  </div>;
}

type EditorProps={m:Matrix;change:(m:Matrix)=>void;id:string;noMotion?:boolean;position?:number;select?:(i:number)=>void;extra?:React.ReactNode;allowHighlight?:boolean;max?:number;pageSize?:number};
export function MatrixEditor({m,change,id,noMotion=true,position,select,extra,allowHighlight=true,max=8,pageSize=8}:EditorProps) {
  const [local,setLocal]=useState(-1);
  const [row,setRow]=useState(-1);
  const [col,setCol]=useState(-1);
  const selected=position??local;
  const [browse,setBrowse]=useState<{selected:number;page:number}>();
  const pageCount=Math.ceil(m.length/pageSize);
  const follow=Math.floor(Math.max(0,selected)/m[0].length/pageSize);
  const page=Math.min(pageCount-1,browse?.selected===selected?browse.page:follow);
  const rowOffset=page*pageSize;
  const visibleRows=m.slice(rowOffset,rowOffset+pageSize);
  function choose(i:number){setLocal(i);select?.(i);}
  function setDimensions(rows:number,cols:number){
    change(resize(m,rows,cols));choose(-1);setRow(-1);setCol(-1);setBrowse(undefined);
  }
  return <>
    <DragBoard drop={(from,to)=>{const a=Number(from.split('-').at(-1)),b=Number(to.split('-').at(-1));change(reshape(swap(m.flat(),a,b),m[0].length));choose(b);}}>
      <MatrixGrid m={visibleRows} rowOffset={rowOffset} id={id} select={selected} row={row} col={col} change={(i,v)=>change(edit(m,i,v))} onSelect={choose} animate={!noMotion}/>
    </DragBoard>
    <Pager name="Matrix rows" page={page} count={pageCount} onPage={next=>setBrowse({selected,page:next})}/>
    <div className="tools">
      <NumberField label="Rows" max={max} value={m.length} onChange={n=>setDimensions(n,m[0].length)}/>
      <NumberField label="Columns" max={max} value={m[0].length} onChange={n=>setDimensions(m.length,n)}/>
      <button onClick={()=>change(randomMatrix(m.length,m[0].length))}><Shuffle size={15}/> Randomize</button>
      {allowHighlight&&<><button disabled={selected<0||selected>=m.length*m[0].length} onClick={()=>setRow(row===Math.floor(selected/m[0].length)?-1:Math.floor(selected/m[0].length))}>Highlight row</button>
      <button disabled={selected<0||selected>=m.length*m[0].length} onClick={()=>setCol(col===selected%m[0].length?-1:selected%m[0].length)}>Highlight column</button></>}
      {extra}
    </div>
  </>;
}
export function TwoDimensions({active,noMotion,speed,theory,onSample}:ChapterProps) {
  const [m,setM]=useState(gridValues);
  const [linear,setLinear]=useState(true);
  const [selected,setSelected]=useState(0);
  const [highlight,setHighlight]=useState('');
  const player=usePlayer(m.length*m[0].length,active,speed);
  const i=player.step>0?player.step-1:selected;
  const row=Math.floor(i/m[0].length),col=i%m[0].length;
  const update=(next:Matrix)=>{setM(next);onSample?.(matrixInput(next));player.go(0);};
  const resizeTo=(rows:number,cols:number)=>{update(resize(m,rows,cols));setSelected(0);};
  return <div className="reshape-demo">
    <Panel title="Reshape the sequence" detail={linear?'Linear sequence':`${m.length} × ${m[0].length}`}>
      <DragBoard drop={(a,b)=>{const to=Number(b.split('-').at(-1));update(reshape(swap(m.flat(),Number(a.split('-').at(-1)),to),m[0].length));setSelected(to);}}>
        <MatrixGrid m={m} linear={linear} id="2D array" change={(i,v)=>update(edit(m,i,v))} onSelect={i=>{setSelected(i);player.go(0);}} select={i} row={highlight==='row'?row:-1} col={highlight==='col'?col:-1} animate={!noMotion}/>
      </DragBoard>
    </Panel>
    <aside className="reshape-controls">
      {theory}
      <div className="tools"><button aria-pressed={linear} onClick={()=>setLinear(true)}>Linear sequence</button><button aria-pressed={!linear} onClick={()=>setLinear(false)}>Two-dimensional grid</button></div>
      <div className="tools"><NumberField label="Rows" max={6} value={m.length} onChange={n=>resizeTo(n,m[0].length)}/><NumberField label="Columns" max={8} value={m[0].length} onChange={n=>resizeTo(m.length,n)}/></div>
      <div className="tools"><button onClick={()=>{setLinear(false);setHighlight(highlight==='row'?'':'row');}}>Highlight row</button><button onClick={()=>{setLinear(false);setHighlight(highlight==='col'?'':'col');}}>Highlight column</button></div>
      <p><code>a[{row}][{col}] = {m[row]?.[col]??0}</code></p>
      <Transport player={player} total={m.length*m[0].length}/>
    </aside>
  </div>;
}

const examples: Record<string,Matrix> = {
  Square: [[3,5],[2,4]],
  Rectangular: [[2, 4, 1, 5], [7, 8, -2, 3]],
  Zero: [[0,0,0],[0,0,0]]
};
export function Matrices({noMotion,theory}:ChapterProps) {
  const [m,setM]=useState(examples.Rectangular);
  const [kind,setKind]=useState('Rectangular');
  function update(next:Matrix){setM(next);}
  return <div className="matrix-lesson editorial-matrix">
    <aside className="matrix-narrative">
      {theory}
      <p className="matrix-order"><strong>{m.length} × {m[0].length}</strong><span>Order</span></p>
      <div className="matrix-presets tools">{Object.keys(examples).map(name=><button key={name} aria-pressed={kind===name} onClick={()=>{setKind(name);update(examples[name]);}}>{name}</button>)}</div>
    </aside>
    <div className="matrix-stage">
      <MatrixEditor m={m} change={next=>{update(next);setKind('');}} id="matrix" noMotion={noMotion} pageSize={6} allowHighlight={false} extra={<button onClick={()=>{update(zeros(m.length,m[0].length));setKind('Zero');}}>Clear matrix</button>}/>
    </div>
  </div>;
}

export function Sparsity({theory,noMotion,active,speed,onSample}:ChapterProps) {
  const [m,setM]=useState(example);
  const values=m.flat();
  const total=values.length;
  const player=usePlayer(total,active,speed);
  const counted=player.step>0?values.slice(0,player.step):values;
  const z=counted.filter(value=>value===0).length;
  const nz=counted.length-z;
  function update(next:Matrix){
    setM(next);
    onSample?.(matrixInput(next));
    player.go(0);
  }
  return <div className="sparsity-lesson editorial-sparsity">
    {theory}
    <div className="split sparsity-pair">
      <Panel title="Edit the matrix">
        <MatrixGrid m={m} id="sparsity" shade animate={!noMotion} select={player.step-1} change={(i,v)=>update(edit(m,i,v))}/>
        <div className="tools"><button onClick={()=>update(randomMatrix(4,5))}>New example</button></div>
      </Panel>
      <aside className="sparse-count">
        <div className="metrics"><div><span>Total</span><strong>{total}</strong></div><div><span>Zeros</span><strong>{z}</strong></div><div><span>Non-zeros</span><strong>{nz}</strong></div></div>
        <h3 aria-live="polite">{counted.length<total?'Counting entries…':z>nz?'The matrix is sparse':'The matrix is not sparse'}</h3>
        <Transport player={player} total={total}/>
      </aside>
    </div>
  </div>;
}
