'use client';

import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { ArrowLeft, ArrowRight, FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { integer, type Entry } from '../math';

export function NumberField({label,value,onChange,min=1,max=8}:{label:string,value:number,onChange:(value:number)=>void,min?:number,max?:number}) {
  const [draft,setDraft]=useState<string|null>(null);
  function update(text:string){
    setDraft(text);
    const number=Number(text);
    if(text!==''&&Number.isInteger(number)&&number>=min&&number<=max)onChange(number);
  }
  return <label className="field"><span>{label}</span><input aria-label={label} type="number" value={draft??value} min={min} max={max} onChange={e=>update(e.target.value)} onBlur={()=>setDraft(null)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label>;
}
export function IntegerInput({label,value,change}:{label:string,value:number|null,change:(v:number)=>void}) {
  const [draft,setDraft]=useState<string|null>(null);
  return <input aria-label={label} inputMode="text" style={{width:'100%'}} value={draft??value??''}
    onChange={e=>{const text=e.target.value;if(/^[-+]?\d{0,4}$/.test(text)){setDraft(text);if (/^[-+]?\d+$/.test(text)) change(integer(text));}}}
    onBlur={()=>{if(draft==='')change(0);setDraft(null);}}
    onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/>;
}
export function DragBoard({children,drop}:{children:ReactNode,drop:(from:string,to:string)=>void}) {
  const sensors=useSensors(useSensor(MouseSensor,{activationConstraint:{distance:5}}),useSensor(TouchSensor,{activationConstraint:{distance:5}}),useSensor(KeyboardSensor,{keyboardCodes:{start:['Space'],cancel:['Escape'],end:['Space','Enter','Tab']}}));
  const [drag,setDrag]=useState<ReactNode>(null);
  return <DndContext sensors={sensors} onDragStart={({active})=>setDrag(active.data.current?.preview)} onDragCancel={()=>setDrag(null)} onDragEnd={({active,over})=>{setDrag(null);if(over)drop(String(active.id),String(over.id));}}>
    {children}<DragOverlay dropAnimation={null}>{drag!=null&&<div className="drag-preview">{drag}</div>}</DragOverlay>
  </DndContext>;
}
export function Token({id,children,choose}:{id:string,children:ReactNode,choose?:()=>void}) {
  const {setNodeRef,listeners,attributes}=useDraggable({id,data:{preview:children}});
  return <button type="button" className="token" ref={setNodeRef} {...listeners} {...attributes} onClick={choose}>{children}</button>;
}
export function DropZone({id,children,choose,label}:{id:string,children:ReactNode,choose:()=>void,label:string}) {
  const {setNodeRef,isOver}=useDroppable({id});
  return <button type="button" className={`drop-zone ${isOver?'over':''}`} ref={setNodeRef} aria-label={label} onClick={choose}>{children}</button>;
}
function Cell({id,value,selected,highlight,editable,onSelect,onChange,interactive,label,animate}:{id:string,value:number|null,selected:boolean,highlight:boolean,editable:boolean,onSelect:()=>void,onChange:(v:number)=>void,interactive:boolean,label:string,animate:boolean}) {
  const {setNodeRef:setDragNode,listeners,attributes}=useDraggable({id,data:{preview:value},disabled:!editable});
  const {setNodeRef:setDropNode,isOver}=useDroppable({id,disabled:!editable});
  return <motion.div layout={animate} ref={el=>{setDropNode(el);setDragNode(el);}} className={`cell ${selected?'selected':''} ${highlight?'highlight':''} ${isOver?'over':''} ${!value?'zero':''}`}>
    {editable?<><div onFocus={onSelect} className="cell-input"><IntegerInput label={label} value={value} change={onChange}/></div><button className="grip" aria-label={`Drag ${label}`} {...attributes} {...listeners}>⠿</button></>:interactive?<button type="button" aria-label={label} onClick={onSelect}>{value??'·'}</button>:<span aria-label={label}>{value??'·'}</span>}
  </motion.div>;
}
export function MatrixGrid({m,select=-1,row=-1,col=-1,change,onSelect,linear=false,axes=true,animate=false,id='cell',shade=false}:{m:(number|null)[][],select?:number,row?:number,col?:number,change?:(i:number,v:number)=>void,onSelect?:(i:number)=>void,linear?:boolean,axes?:boolean,animate?:boolean,id?:string,shade?:boolean}) {
  const sourceCols=m[0].length;
  const cols=linear?m.length*sourceCols:sourceCols;
  const activeCol=select<0?-1:linear?select:select%sourceCols;
  const activeRow=select<0?-1:Math.floor(select/sourceCols);
  return <div className={`matrix-scroll ${shade?'shade':''}`}><div className="matrix-grid" style={{gridTemplateColumns:`${axes?'25px ':''}repeat(${cols}, minmax(${cols>10?29:38}px,1fr))`}}>
    {axes&&<><div className="axis">↘</div>{Array.from({length:cols},(_,c)=><div className={`axis ${col===c||activeCol===c?'active-axis':''}`} key={`ax-${c}`}>{c}</div>)}</>}
    {m.flatMap((values,r)=>[
      axes&&!linear?<div className={`axis ${row===r||activeRow===r?'active-axis':''}`} key={`row-${r}`}>{r}</div>:null,
      ...values.map((value,c)=>{
        const i=r*sourceCols+c;
        return <Cell key={i} id={`${id}-${i}`} value={value} label={linear?`${id} index ${i}`:`${id} row ${r} column ${c}`} selected={i===select} highlight={r===row||c===col} editable={!!change} interactive={!!onSelect} onSelect={()=>onSelect?.(i)} onChange={v=>change?.(i,v)} animate={animate}/>;
      })
    ])}
    {axes&&linear&&<div className="axis linear-origin">0</div>}
  </div></div>;
}
export function Table({rows,active=-1,header=true}:{rows:Entry[],active?:number,header?:boolean}) {
  return <div className="table-scroll"><table className="triplets"><thead><tr><th scope="col">{header?'#':'ENTRY'}</th><th scope="col">ROW</th><th scope="col">COLUMN</th><th scope="col">VALUE</th></tr></thead><tbody>{rows.map((entry,i)=><tr key={i} className={`${header&&i===0?'table-header':''} ${active===i?'table-active':''}`}><th scope="row">{header&&i===0?'HEADER':header?i:i+1}</th>{entry.map((value,c)=><td key={c}>{value}</td>)}</tr>)}</tbody></table></div>;
}
export function usePlayer(total:number,active:boolean,speed:number) {
  const [step,setStep]=useState(0);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    if(!active||!playing||step>=total) return;
    const timer=window.setTimeout(()=>{setStep(step+1);if(step+1>=total)setPlaying(false);}, Math.max(45,620/speed));
    return ()=>window.clearTimeout(timer);
  },[active,playing,step,total,speed]);
  function go(next:number){setPlaying(false);setStep(Math.max(0,Math.min(total,next)));}
  return {step,playing,go,toggle:()=>{if(step>=total)setStep(0);setPlaying(!playing);}};
}
export function Transport({player,total}:{player:ReturnType<typeof usePlayer>,total:number}) {
  return <><div className="tools transport">
    <button title="Restart" aria-label="Restart steps" onClick={()=>player.go(0)}><RotateCcw size={16}/></button>
    <button title="Previous step" aria-label="Previous step" disabled={player.step===0} onClick={()=>player.go(player.step-1)}><ArrowLeft size={16}/></button>
    <button className="primary" onClick={player.toggle}>{player.playing?<><Pause size={16}/> Pause</>:<><Play size={16}/> Play</>}</button>
    <button title="Next step" aria-label="Next step" data-step disabled={player.step>=total} onClick={()=>player.go(player.step+1)}><ArrowRight size={16}/></button>
    <button title="Complete" aria-label="Complete instantly" disabled={player.step>=total} onClick={()=>player.go(total)}><FastForward size={16}/> Complete</button>
    <output className="mono">{player.step} / {total}</output>
  </div><progress aria-label="Step progress" value={player.step} max={Math.max(1,total)}/></>;
}
export function Panel({title,detail,children,className=''}:{title:string,detail?:string,children:ReactNode,className?:string}) {
  return <section className={`panel ${className}`}><div className="panel-heading"><h3>{title}</h3>{detail&&<span className="mono">{detail}</span>}</div>{children}</section>;
}
export function Code({children}:{children:ReactNode}) { return <pre className="code"><code>{children}</code></pre>; }
export function Range({label,value,min=0,max=100,step=1,change,suffix=''}:{label:string,value:number,min?:number,max?:number,step?:number,change:(v:number)=>void,suffix?:string}) {
  return <label className="range"><span>{label}<output>{value}{suffix}</output></span><input type="range" aria-label={label} value={value} min={min} max={max} step={step} onChange={e=>change(Number(e.target.value))}/></label>;
}
