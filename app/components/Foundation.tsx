'use client';
import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Shuffle, ArrowRight } from 'lucide-react';
import { edit, randomMatrix, reshape, resize, swap, zeros, example, arrayValues as tokens, gridValues, type Matrix } from '../math';
import { DragBoard, DropZone, MatrixGrid, NumberField, Panel, Range, Token, Transport, usePlayer } from './Controls';

import { Pager } from './ProgramView';
import Squares from './Squares';
import { arrayInput, matrixExample, matrixInput } from '../programs';

export type ChapterProps={active:boolean; noMotion:boolean; speed:number; theory?:ReactNode; onSample?:(input:string)=>void};

export function ArrayIntro({active,noMotion,onSample,theory}:ChapterProps) {
  const [slots,setSlots]=useState<(number|null)[]>(Array(5).fill(null));
  const [selected,setSelected]=useState<number|null>(null);
  function place(value:number,index:number){
    setSlots(previous=>previous.map((old,i)=>i===index?value:old===value?null:old));
    setSelected(null);
    onSample?.(String(index));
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

export function ArrayChapter({noMotion,onSample,theory}:ChapterProps) {
  const [values,setValues]=useState(tokens);
  const [selected,setSelected]=useState(0);
  function update(next:number[],index:number) {
    setValues(next);
    setSelected(index);
    onSample?.(arrayInput(next));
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
export function TwoDimensions({active,noMotion,speed,onSample,theory}:ChapterProps) {
  const [m,setM]=useState(gridValues);
  const [linear,setLinear]=useState(true);
  const [selected,setSelected]=useState(0);
  const [highlight,setHighlight]=useState('');
  const player=usePlayer(m.length*m[0].length,active,speed);
  const i=player.step>0?player.step-1:selected;
  const row=Math.floor(i/m[0].length),col=i%m[0].length;
  const update=(next:Matrix)=>{setM(next);player.go(0);onSample?.(matrixInput(next));};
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
  Rectangular: matrixExample,
  Zero: [[0,0,0],[0,0,0]]
};
export function Matrices({noMotion,onSample,theory}:ChapterProps) {
  const [m,setM]=useState(examples.Rectangular);
  const [kind,setKind]=useState('Rectangular');
  function update(next:Matrix){setM(next);onSample?.(matrixInput(next));}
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

const total = example.flat().length;
const order = Array.from({length:total},(_,i)=>(i*7+11)%total);
const dense = example.map((row,r)=>row.map((value,c)=>value||((r+c)%9+1)));

export function Sparsity({onSample,theory,noMotion}:ChapterProps) {
  const [m,setM]=useState(example);
  const [editing,setEditing]=useState(false);
  const z=m.flat().filter(n=>n===0).length;
  const sparse=100*z/total;
  function update(next:Matrix){setM(next);onSample?.(matrixInput(next));}
  const change=(i:number,v:number)=>update(edit(m,i,v));
  return <div className="sparsity-lesson editorial-sparsity">
    {theory}
    <div className="split sparsity-pair">
      <Panel title="Dense example"><MatrixGrid m={dense}/></Panel>
      <Panel title={z>total/2?'Sparse example':'Your matrix'} >
        {editing?<DragBoard drop={(from,to)=>update(reshape(swap(m.flat(),Number(from.split('-').at(-1)),Number(to.split('-').at(-1))),5))}><MatrixGrid m={m} id="sparsity" shade animate={!noMotion} change={change}/></DragBoard>:<MatrixGrid m={m} id="sparsity" shade animate={!noMotion} onSelect={i=>change(i,m.flat()[i]===0?dense.flat()[i]:0)}/>}
        <div className="tools"><button aria-pressed={editing} onClick={()=>setEditing(!editing)}>{editing?'Toggle zeros':'Edit values'}</button><button onClick={()=>update(randomMatrix(4,5))}>New example</button><button onClick={()=>{update(example);setEditing(false);}}>Reset matrix</button></div>
      </Panel>
    </div>
    <div className="sparsity-readout">
      <Range label="Zero entries" value={z} max={total} change={n=>update(reshape(dense.flat().map((v,i)=>order[i]<n?0:m.flat()[i]||v),5))}/>
      <div className="metrics"><div><span>Total</span><strong>{total}</strong></div><div><span>Zero</span><strong>{z}</strong></div><div><span>Non-zero</span><strong>{total-z}</strong></div><div><span>Percent zero</span><strong>{sparse}%</strong></div></div>

    </div>
  </div>;
}
