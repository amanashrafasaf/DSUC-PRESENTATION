'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Lightbulb, Shuffle, Undo2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { coordinateRows, fields, consoleRows, cProgram, cTrace, example, randomMatrix, reconstruct, scan, storage, tripletArray, triplets, type Entry, type Matrix } from '../math';
import { Code, DragBoard, DropZone, MatrixGrid, NumberField, Panel, Range, Table, Token, Transport, usePlayer } from './Controls';
import { MatrixEditor, type ChapterProps } from './Foundation';

export function Conversion({active,noMotion,speed}:ChapterProps) {
  const [m,setM]=useState(example);
  const [layout,setLayout]=useState(0);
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
  const display:Entry[]=layout===2?[[m.length,m[0].length,all.length],...entries]:entries;
  const detected=useRef(0);
  // Callback refs measure the committed grid and table when the active scan cell changes.
  function measure(element:HTMLDivElement|null){
    if(!element||!current?.[2]||noMotion||!active||!source.current||!target.current||detected.current===player.step)return;
    const from=source.current.querySelector('.cell.selected');
    const to=target.current.querySelector(layout===1?'.coordinate-arrays>div:nth-child(2)>span:last-child':'tbody tr:last-child td:nth-child(3)');
    if(!from||!to)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),root=element.getBoundingClientRect();
    detected.current=player.step;
    setRoute({x:a.left+a.width/2-root.left,y:a.top+a.height/2-root.top,dx:b.left+b.width/2-(a.left+a.width/2),dy:b.top+b.height/2-(a.top+a.height/2)});
  }
  return <div className="chapter-stack">
    <div className="split conversion" ref={measure}>
      <div ref={source}><Panel title="Ordinary matrix" detail="SOURCE">
        <MatrixEditor m={m} id="source" position={selected} select={i=>{setInspected(i);if(player.step>0||player.playing){player.go(0);detected.current=0;}}} noMotion={noMotion} allowHighlight={false} change={next=>{setM(next);setInspected(-1);player.go(0);detected.current=0;}}/>
      </Panel></div>
      <div ref={target}><Panel title="Compact array" detail={`${entries.length} / ${all.length} ENTRIES`}>
        <div className="tools layout-switch" aria-label="Compact array layout">
          {['Three columns','Reference layout','With header'].map((name,i)=><button key={name} aria-pressed={layout===i} onClick={()=>{setLayout(i);setRoute(null);}}>{name}</button>)}
        </div>
        {layout===1?<div className="coordinate-arrays">{coordinateRows(entries).map((values,i)=><motion.div key={fields[i]} initial={noMotion?false:{y:8,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:noMotion?0:i*.045}}><b>{fields[i]}</b>{values.map((value,k)=><span className={current?.[2]&&k===entries.length-1?'selected':''} key={k}>{value}</span>)}</motion.div>)}</div>:<Table rows={display} header={layout===2} active={current?.[2]?display.length-1:-1}/>}
        <p>{layout===0?'Each non-zero entry fills one row. Keep the dimensions and entry count separately.':layout===1?'The reference puts the same entries in three rows. Each column holds one entry. Dimensions and count are separate.':'This alternative reserves the first row for the matrix dimensions and total non-zero count.'}</p>
        <p className="mono">Rows {m.length} · Columns {m[0].length} · Non-zero {all.length}</p>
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
  const [chosenCell,setChosenCell]=useState(-1);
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
    setM(next);setChosenCell(-1);setAnswers(blank(triplets(next).length));setHistory([]);setPick(null);setFeedback('Choose the first non-zero value in row-major order.');
  }
  return <div className="chapter-stack">
    <DragBoard drop={put}><div className="split">
      <Panel title="Source matrix"><MatrixGrid m={m} id="practice" shade select={chosenCell} onSelect={i=>{setChosenCell(i);const col=i%m[0].length;const row=Math.floor(i/m[0].length);const value=m[row][col];setFeedback(value===0?"Zero cells do not get an entry.":`Selected a[${row}][${col}]. Match its row, column and value in the table.`);}}/><div className="tools"><button onClick={()=>{const next=randomMatrix(3,4,.68);if(triplets(next).length===0)next[0][2]=4;reset(next);}}><Shuffle size={16}/> New challenge</button></div><div className="token-bank">{tokenFields.map((field,c)=><div key={field}><span className="mono">{field}</span><div className="tokens">{tokens.filter(code=>code.startsWith(`${c}:`)).map(code=><Token key={code} id={code} choose={()=>{setPick(code);setFeedback(`Selected ${field} ${code.split(':')[1]}. Choose a slot.`);}}>{code.split(':')[1]}</Token>)}</div></div>)}</div></Panel>
      <Panel title="Build the triplet table"><div className="table-scroll"><table className="triplets"><thead><tr><th>#</th>{tokenFields.map(field=><th key={field}>{field.toUpperCase()}</th>)}</tr></thead><tbody>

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

export function Reconstruction({active,speed,noMotion}:ChapterProps){
  const [m,setM]=useState(example);
  const table=tripletArray(m);
  const entries=table.slice(1);
  const total=entries.length+2;
  const player=usePlayer(total,active,speed);
  const written=Math.max(0,player.step-2);
  const restored=reconstruct(table,written);
  const equal=JSON.stringify(restored)===JSON.stringify(m);
  const current=entries[written-1];
  const selected=current?current[0]*m[0].length+current[1]:-1;
  const description=player.step===0?'Read the separately stored dimensions':player.step===1?`Rows ${m.length} · Columns ${m[0].length}`:player.step===2?'Fill all positions with zero':`Write ${current[2]} at (${current[0]}, ${current[1]})`;
  return <div className="chapter-stack">
    <div className="split rebuild">
      <Panel title="Stored entries" detail={`${m.length} × ${m[0].length}`}><Table rows={entries} header={false} active={written-1}/><div className="tools"><button onClick={()=>{setM(randomMatrix(4,5));player.go(0);}}>New example</button></div></Panel>
      <Panel title="Reconstructed matrix"><MatrixGrid m={player.step>=2?restored:m.map(row=>row.map(()=>null))} select={selected} animate={!noMotion} shade/>
        {player.step===total&&<p role="status">{equal?'Verified. The rebuilt matrix matches the original.':'The matrices differ.'}</p>}
        <details><summary>See original matrix</summary><MatrixGrid m={m} shade/></details>
      </Panel>
    </div>
    <Panel title={description}><Transport player={player} total={total}/></Panel>
  </div>;
}

export function MemoryLab(){
  const [rows,setRows]=useState(4),[cols,setCols]=useState(5),[nnz,setNnz]=useState(6);
  const max=rows*cols;
  const used=storage(rows,cols,nnz);
  const greatest=Math.max(...used);
  const labels=['Ordinary matrix','Triplets without a header','Triplets with a header'];
  const formulas=[`${rows} × ${cols}`,`3 × ${nnz}`,`3 × (${nnz} + 1)`];
  const difference=used[0]-used[1];
  return <div className="chapter-stack">
    <div className="split memory-lab"><Panel title="Count the integers"><div className="tools">
      <NumberField label="Rows" max={10} value={rows} onChange={n=>{setRows(n);setNnz(Math.min(nnz,n*cols));}}/><NumberField label="Columns" max={10} value={cols} onChange={n=>{setCols(n);setNnz(Math.min(nnz,n*rows));}}/>
      <NumberField label="Non-zero entries" min={0} max={max} value={nnz} onChange={setNnz}/>
    </div><Range label="Non-zero elements" value={nnz} max={max} change={setNnz}/>
    <div className="tools"><button onClick={()=>setNnz(Math.round(max*.1))}>Sparse example</button><button onClick={()=>setNnz(max)}>Dense example</button></div>
    <p>Assume 4 bytes per integer. A C array may reserve more integers than it fills. The headerless count excludes the separately stored dimensions and entry count.</p></Panel>
    <Panel title="Storage comparison">
      <div className="bars">{used.map((n,i)=><div key={i} className={i===1?'triplet-bar':''}><div><strong>{labels[i]}</strong><span>{n} B</span></div><div className="bar-track"><i style={{width:`${100*n/greatest}%`}}/></div><small>{formulas[i]} = {n/4} integers</small></div>)}</div>
      <p role="status">{difference===0?'The headerless triplets and ordinary matrix store the same number of integers.':<>The headerless triplets use <strong>{Math.abs(difference)} bytes {difference>0?'less':'more'}</strong> than the ordinary matrix, before counting separate information.</>}</p>
    </Panel></div>
    <div className="takeaways">
      <div><h3>Advantages</h3><p>With far fewer non-zero entries, the compact array can be smaller. You can also visit the stored values directly.</p></div>
      <div><h3>Limitations</h3><p>Each value needs two indices. Finding a specific cell can require a search. A dense matrix is usually better stored in full.</p></div>
      <div><h3>Applications</h3><p>A mostly black image can store only its lit pixels. A table of words per document can store only the counts that are present.</p></div>
    </div>
  </div>;
}

export function CImplementation({active,speed,noMotion}:ChapterProps){
  const [m,setM]=useState(example);
  const [copy,setCopy]=useState('');
  const [inspected,setInspected]=useState(-1);
  const trace=cTrace(m);
  const lines=cProgram(m);
  const player=usePlayer(trace.length-1,active,speed*1.5);
  const state=trace[player.step];
  const selected=state.entry&&state.entry[1]>=0?state.entry[0]*m[0].length+state.entry[1]:player.step===0?inspected:-1;
  const entries=triplets(m,state.processed);
  const program=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!active)return;
    const container=program.current;
    const line=container?.querySelector<HTMLElement>('.executing');
    if(!container||!line)return;
    const top=line.offsetTop;
    if(top<container.scrollTop||top+line.offsetHeight>container.scrollTop+container.clientHeight){
      container.scrollTo({top:Math.max(0,top-container.clientHeight/2),behavior:noMotion?'instant':'smooth'});
    }
  },[state.line,active,noMotion]);
  return <div className="chapter-stack"><div className="split c-lab">
    <Panel title="Conversion program" detail="SIMULATED EXECUTION">
      <div className="program" ref={program} tabIndex={0} aria-label="C source code">{lines.map((line,i)=><div key={i} className={i===state.line?'executing':''}><span>{i+1}</span><code>{line||' '}</code></div>)}</div>
      <div className="tools"><button onClick={async()=>{try{await navigator.clipboard.writeText(lines.join('\n'));setCopy('Program copied.');}catch{setCopy('Clipboard unavailable. Select and copy the program text.');}}}><Copy size={16}/> Copy program</button><output>{copy}</output></div>
    </Panel>
    <Panel title="Input and simulation"><p>Enter the grid values below. Step through the conversion after the input has been read.</p><MatrixEditor m={m} change={next=>{setM(next);player.go(0);}} id="C matrix" allowHighlight={false} position={selected} select={i=>{setInspected(i);if(player.step>0||player.playing)player.go(0);}} max={6}/>
      <Code>{`i = ${state.entry?.[0]??'—'}    j = ${state.entry&&state.entry[1]>=0?state.entry[1]:'—'}    k = ${state.k}`}</Code>
      <Table rows={entries} header={false}/>
      <p className="mono">SIMULATED CONSOLE</p><Code>{state.printed?consoleRows(entries.slice(0,state.printed)):player.step===trace.length-1?'No non-zero entries to print.':'Output appears when printf executes.'}</Code>
    </Panel>
  </div><Panel title="Execution controls"><Transport player={player} total={trace.length-1}/></Panel></div>;
}
