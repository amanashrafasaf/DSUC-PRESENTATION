'use client';

import { useRef, useState } from 'react';
import { Check, Copy, Lightbulb, Shuffle, Undo2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { csr, cProgram, cTrace, example, randomMatrix, reconstruct, scan, storage, tripletArray, triplets, type Entry, type Matrix } from '../math';
import { Code, DragBoard, DropZone, MatrixGrid, NumberField, Panel, Range, Table, Token, Transport, usePlayer } from './Controls';
import { MatrixEditor, type ChapterProps } from './Foundation';

export function Conversion({active,noMotion,speed}:ChapterProps) {
  const [m,setM]=useState(example);
  const [rate,setRate]=useState(1);
  const [route,setRoute]=useState<{x:number;y:number;dx:number;dy:number;}|null>(null);
  const [inspected,setInspected]=useState(-1);
  const source=useRef<HTMLDivElement>(null);
  const target=useRef<HTMLDivElement>(null);
  const cells=scan(m);
  const all=triplets(m);
  const player=usePlayer(cells.length,active,speed*rate);
  const current=cells[player.step-1];
  const selected=player.step>0?player.step-1:inspected;
  const entries=triplets(m,player.step);
  const display:Entry[]=[[m.length,m[0].length,all.length],...entries];
  const detected=useRef(0);
  // Callback refs measure the committed grid and table when the active scan cell changes.
  function measure(element:HTMLDivElement|null){
    if(!element||!current?.[2]||noMotion||!active||!source.current||!target.current||detected.current===player.step)return;
    const from=source.current.querySelector('.cell.selected');
    const to=target.current.querySelector('tbody tr:last-child td:nth-child(3)');
    if(!from||!to)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),root=element.getBoundingClientRect();
    detected.current=player.step;
    setRoute({x:a.left+a.width/2-root.left,y:a.top+a.height/2-root.top,dx:b.left+b.width/2-(a.left+a.width/2),dy:b.top+b.height/2-(a.top+a.height/2)});
  }
  return <div className="chapter-stack">
    <div className="split conversion" ref={measure}>
      <div ref={source}><Panel title="Ordinary matrix" detail="SOURCE">
        <MatrixEditor m={m} id="source" position={selected} select={setInspected} noMotion={noMotion} allowHighlight={false} change={next=>{setM(next);setInspected(-1);player.go(0);detected.current=0;}}/>
      </Panel></div>
      <div ref={target}><Panel title="Triplet array" detail="ROW / COLUMN / VALUE">
        <Table rows={display} active={current?.[2]?display.length-1:-1}/>
        <p>Header = <strong>{m.length} rows, {m[0].length} columns, {all.length} non-zero entries</strong>. Stored so far {entries.length} of {all.length}.</p>
      </Panel></div>
      <AnimatePresence>{!noMotion&&active&&current?.[2]&&route?<motion.div key={player.step} className="flight" style={{left:route.x,top:route.y}} initial={{x:0,y:0,opacity:1,scale:.85}} animate={{x:route.dx,y:route.dy,opacity:[1,1,1,0],scale:[.85,1,1,.9]}} exit={{opacity:0}} transition={{duration:.45/Math.sqrt(rate),ease:'easeInOut'}}>{current.map((v,i)=><span key={i}>{v}</span>)}</motion.div>:null}</AnimatePresence>
    </div>
    <Panel title={current? `Scan a[${current[0]}][${current[1]}] = ${current[2]}`:'Row-major scan'} detail={current?(current[2]?'APPEND ENTRY':'SKIP ZERO'):'READY'}>
      <Transport player={player} total={cells.length}/><Range label="Conversion speed" min={.5} max={3} step={.5} value={rate} suffix="×" change={setRate}/>
    </Panel>
  </div>;
}

type ChallengeState=(number|null)[][];
const blank=(count:number):ChallengeState=>Array.from({length:count},()=>[null,null,null]);
const tokenFields=['row','column','value'];
export function Challenge({noMotion}:ChapterProps){
  const [m,setM]=useState(example);
  const solution=triplets(m);
  const [answers,setAnswers]=useState<ChallengeState>(()=>blank(solution.length));
  const [history,setHistory]=useState<ChallengeState[]>([]);
  const [pick,setPick]=useState<string|null>(null);
  const [feedback,setFeedback]=useState('Pick a token, then choose a slot, or drag it directly.');
  const perfect=answers.every((entry,r)=>entry.every((v,c)=>v===solution[r][c]));
  const tokens=Array.from(new Set(solution.flatMap(entry=>entry.map((v,c)=>`${c}:${v}`))));
  function put(from:string,to:string){
    const [field,v]=from.split(':').map(Number);
    const [r,c]=to.split(':').map(Number);
    if(c!==field||solution[r]?.[c]!==v){setFeedback(`Try again. Entry ${r+1} needs a different ${tokenFields[c]} token.`);return;}
    if(answers[r][c]===v)return;
    setHistory([...history,answers]);
    setAnswers(answers.map((entry,i)=>entry.map((old,j)=>i===r&&j===c?v:old)));
    setFeedback(`Correct. ${tokenFields[c]} ${v} belongs in entry ${r+1}.`);
    setPick(null);
  }
  function reset(next:Matrix){
    setM(next);setAnswers(blank(triplets(next).length));setHistory([]);setPick(null);setFeedback('Choose the first non-zero value in row-major order.');
  }
  return <div className="chapter-stack">
    <DragBoard drop={put}><div className="split">
      <Panel title="Source matrix"><MatrixGrid m={m} shade/><div className="tools"><button onClick={()=>{const next=randomMatrix(3,4,.68);if(triplets(next).length===0)next[0][2]=4;reset(next);}}><Shuffle size={16}/> New challenge</button></div><div className="token-bank">{tokenFields.map((field,c)=><div key={field}><span className="mono">{field}</span><div className="tokens">{tokens.filter(code=>code.startsWith(`${c}:`)).map(code=><Token key={code} id={code} choose={()=>{setPick(code);setFeedback(`Selected ${field} ${code.split(':')[1]}. Choose a slot.`);}}>{code.split(':')[1]}</Token>)}</div></div>)}</div></Panel>
      <Panel title="Build the triplet table"><div className="table-scroll"><table className="triplets"><thead><tr><th>#</th>{tokenFields.map(field=><th key={field}>{field.toUpperCase()}</th>)}</tr></thead><tbody>
        <tr className="table-header"><th>HEADER</th><td>{m.length}</td><td>{m[0].length}</td><td>{solution.length}</td></tr>
        {answers.map((entry,r)=><tr key={r}><th>{r+1}</th>{entry.map((v,c)=><td key={c}><DropZone id={`${r}:${c}`} label={`Entry ${r+1} ${tokenFields[c]}`} choose={()=>{if(pick)put(pick,`${r}:${c}`);else setFeedback('Choose a token before choosing a slot.');}}>{v??'+'}</DropZone></td>)}</tr>)}
      </tbody></table></div></Panel>
    </div></DragBoard>
    <div className="tools">
      <button onClick={()=>{const i=answers.findIndex(entry=>entry.includes(null));if(i>=0){const c=answers[i].indexOf(null);setFeedback(`Hint for entry ${i+1}. Use ${tokenFields[c]} ${solution[i][c]}.`);}}} disabled={perfect}><Lightbulb size={16}/> Hint</button>
      <button disabled={!history.length} onClick={()=>{setAnswers(history.at(-1)!);setHistory(history.slice(0,-1));setFeedback('Last change undone.');}}><Undo2 size={16}/> Undo</button>
      <button onClick={()=>reset(m)}>Reset table</button>
      <button disabled={perfect} onClick={()=>{setHistory([...history,answers]);setAnswers(solution);setFeedback('Solution revealed.');}}>Reveal solution</button>
    </div>
    <motion.div className={`status ${perfect?'success':''}`} key={String(perfect)} initial={noMotion?false:{scale:.98,opacity:.6}} animate={{scale:1,opacity:1}} role="status">{perfect&&<Check size={18}/>} {perfect?'Every entry matches the source matrix. ':null}{feedback}</motion.div>
  </div>;
}

export function Reconstruction({active,speed}:ChapterProps){
  const [m,setM]=useState(example);
  const [reverse,setReverse]=useState(true);
  const table=tripletArray(m);
  const cells=scan(m);
  const total=reverse?table.length+1:cells.length;
  const player=usePlayer(total,active,speed);
  const restored=reconstruct(table,Math.max(0,player.step-2));
  const equal=JSON.stringify(restored)===JSON.stringify(m);
  const current=reverse?(player.step>2?table[player.step-2]:undefined):cells[player.step-1];
  const selected=current?current[0]*m[0].length+current[1]:-1;
  const description=reverse?(player.step===0?'Read the triplet header':player.step===1?`Dimensions read: ${m.length} × ${m[0].length}`:player.step===2?'Initialize all cells to zero':`Write ${current?.[2]} to (${current?.[0]}, ${current?.[1]})`):(current?`Read (${current[0]}, ${current[1]}) = ${current[2]}`:'Scan the source in row-major order');
  return <div className="chapter-stack">
    <div className="tabs"><button aria-pressed={!reverse} onClick={()=>{setReverse(false);player.go(0);}}>Compress</button><button aria-pressed={reverse} onClick={()=>{setReverse(true);player.go(0);}}>Reconstruct</button><button onClick={()=>{setM(randomMatrix(4,5));player.go(0);}}>New example</button></div>
    <div className="split"><Panel title="Original matrix"><MatrixGrid m={m} select={reverse?-1:selected} shade/></Panel>
      {reverse?<Panel title="Reconstructed matrix" detail={player.step===total&&equal?'MATCH VERIFIED':player.step>=2?'PLACING ENTRIES':'AWAITING INITIALIZATION'}><MatrixGrid m={player.step>=2?restored:m.map(row=>row.map(()=>null))} select={selected} shade/></Panel>:<Panel title="Compressed matrix"><Table rows={[table[0],...triplets(m,player.step)]}/></Panel>}
    </div>
    <div className="split"><Panel title={description}><Transport player={player} total={total}/>{reverse&&player.step===total&&<p role="status">{equal?'Equality verified. All dimensions and cell values match.':'The matrices differ.'}</p>}</Panel>
      {reverse&&<Panel title="Read from triplet array"><Table rows={table} active={player.step>2?player.step-2:player.step>0?0:-1}/></Panel>}
    </div>
  </div>;
}

export function Representations({active,speed,noMotion,skipOptional}:ChapterProps){
  const [mode,setMode]=useState(0);
  const [m,setM]=useState(example);
  const view=skipOptional&&mode===2?0:mode;
  const table=tripletArray(m);
  const {values,columns,pointers}=csr(m);
  const player=usePlayer(m.length,active&&view===2,speed);
  const row=Math.max(0,player.step-1);
  const from=pointers[row],to=pointers[row+1];
  return <div className="chapter-stack">
    <div className="tabs">{['Triplet table','Separate arrays','CSR · optional'].map((label,i)=>skipOptional&&i===2?null:<button key={label} aria-pressed={view===i} onClick={()=>{setMode(i);player.go(0);}}>{label}</button>)}<button onClick={()=>{setM(randomMatrix(4,5,.75));player.go(0);}}>Random matrix</button><button onClick={()=>{setM(example);player.go(0);}}>Empty-row example</button></div>
    <div className="split">
    <Panel title="Source matrix" detail={view===2?`ROW ${row}`:`${table[0][2]} STORED ENTRIES`}><MatrixGrid m={m} row={view===2?row:-1} shade/></Panel>
    <Panel title={['Three-column array','Three coordinate arrays','Compressed Sparse Row'][view]} detail={view===2?'OPTIONAL · ADVANCED':undefined}>
      {view===0?<><Table rows={table}/><p>A two-dimensional C array holds all three fields of each entry in one row. The first row holds dimensions and the entry count.</p></>:null}
      {view===1?<><div className="coordinate-arrays">{tokenFields.map((field,c)=><motion.div key={field} initial={noMotion?false:{x:-20*(c+1),opacity:0}} animate={{x:0,opacity:1}} transition={{delay:noMotion?0:c*.08}}><b>{field}s</b>{table.slice(1).map((entry,i)=><span key={i}>{entry[c]}</span>)}</motion.div>)}</div><p>Row indices, column indices, and values form three parallel arrays. At any index <em>k</em>, the three fields describe the same entry. Dimensions and count are stored separately.</p></>:null}
      {view===2?<><div className="coordinate-arrays">{[['values',values],['columns',columns],['row_ptr',pointers]].map(([label,items],i)=><div key={String(label)}><b>{label}</b>{(items as number[]).map((n,k)=><span className={(i===2?k===row||k===row+1:k>=from&&k<to)?'selected':''} key={k}>{n}</span>)}</div>)}</div><Code>{`Row ${row}: positions [${from}, ${to})\n${from===to?'Equal pointers indicate an empty row.':`${to-from} stored entr${to-from===1?'y':'ies'} in this row.`}`}</Code><Transport player={player} total={m.length}/></>:null}
    </Panel></div>
  </div>;
}

export function MemoryLab(){
  const [rows,setRows]=useState(8),[cols,setCols]=useState(10),[nnz,setNnz]=useState(8),[bytes,setBytes]=useState(4);
  const max=rows*cols;
  const used=storage(rows,cols,nnz,bytes);
  const greatest=Math.max(...used);
  const labels=['Ordinary matrix','Triplet + header','Separate coordinate arrays','Compressed Sparse Row'];
  const formulas=[`${rows} × ${cols}`,`3 × (${nnz} + 1)`,`3 × ${nnz}`,`2 × ${nnz} + ${rows} + 1`];
  return <div className="split memory-lab"><Panel title="Set the matrix"><div className="tools">
    <NumberField label="Rows" max={100} value={rows} onChange={n=>{setRows(n);setNnz(Math.min(nnz,n*cols));}}/><NumberField label="Columns" max={100} value={cols} onChange={n=>{setCols(n);setNnz(Math.min(nnz,n*rows));}}/>
    <NumberField label="Non-zero entries" min={0} max={max} value={nnz} onChange={setNnz}/><NumberField label="Bytes per integer" max={16} value={bytes} onChange={setBytes}/>
  </div><Range label="Sparsity" value={Math.round(100*(max-nnz)/max)} suffix="%" change={n=>setNnz(Math.round(max*(100-n)/100))}/>
  <div className="tools"><button onClick={()=>setNnz(Math.round(max*.1))}>Sparse example</button><button onClick={()=>setNnz(max)}>Dense example</button></div><p>Fixed-size C arrays may reserve more space than these populated-entry totals. The coordinate arrays require separate metadata. The CSR total excludes separate dimension metadata and uses equally sized indices and values.</p></Panel>
  <Panel title="Storage comparison" detail={`${bytes} BYTES / INTEGER`}>
  <div className="bars">{used.map((n,i)=><div key={i} className={i===1?'triplet-bar':''}><div><strong>{labels[i]}</strong><span>{n.toLocaleString('en-US')} B</span></div><div className="bar-track"><i style={{width:`${100*n/greatest}%`}}/></div><small>{formulas[i]} integers</small></div>)}</div>
  <p role="status">Triplet storage uses <strong>{Math.abs(used[0]-used[1]).toLocaleString('en-US')} bytes {used[1]===used[0]?'difference':used[1]>used[0]?'more':'less'}</strong> than ordinary storage.</p>
  </Panel></div>;
}

export function CImplementation({active,speed}:ChapterProps){
  const [m,setM]=useState(example);
  const [copy,setCopy]=useState('');
  const trace=cTrace(m);
  const lines=cProgram(m);
  const player=usePlayer(trace.length-1,active,speed*1.5);
  const state=trace[player.step];
  const selected=state.entry&&state.entry[1]>=0?state.entry[0]*m[0].length+state.entry[1]:-1;
  const header=tripletArray(m)[0];
  const entries=triplets(m,state.processed);
  const finalHeader=player.step+state.k>=trace.length-1;
  return <div className="chapter-stack"><div className="split c-lab">
    <Panel title="Conversion program" detail="SIMULATED EXECUTION">
      <div className="program" tabIndex={0} aria-label="C source code">{lines.map((line,i)=><div key={i} className={line.trim().startsWith(state.line)?'executing':''}><span>{i+1}</span><code>{line||' '}</code></div>)}</div>
      <div className="tools"><button onClick={async()=>{try{await navigator.clipboard.writeText(lines.join('\n'));setCopy('Program copied.');}catch{setCopy('Clipboard unavailable. Select and copy the program text.');}}}><Copy size={16}/> Copy program</button><output>{copy}</output></div>
    </Panel>
    <Panel title="Runtime state" detail="SIMULATION"><MatrixEditor m={m} change={next=>{setM(next);player.go(0);}} id="C matrix" allowHighlight={false} position={selected} max={6}/>
      <Code>{`i = ${state.entry?.[0]??'—'}    j = ${state.entry&&state.entry[1]>=0?state.entry[1]:'—'}    k = ${state.k}`}</Code>
      <Table rows={[[header[0],header[1],finalHeader?header[2]:0],...entries]}/>
      <p className="mono">SIMULATED CONSOLE</p><Code>{state.printed?[header,...entries].slice(0,state.printed).map(row=>row.join(' ')).join('\n'):'Output appears when printf executes.'}</Code>
    </Panel>
  </div><Panel title="Execution controls"><Transport player={player} total={trace.length-1}/></Panel></div>;
}
