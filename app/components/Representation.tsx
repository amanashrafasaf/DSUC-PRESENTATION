'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, Lightbulb, Shuffle, Undo2 } from 'lucide-react';
import { motion } from 'motion/react';
import { coordinateRows, fields, example, randomMatrix, reconstruct, scan, storage, tripletArray, triplets, type Entry, type Matrix } from '../math';
import { DragBoard, DropZone, MatrixGrid, NumberField, Panel, Range, Table, Token, Transport, usePlayer } from './Controls';
import { MatrixEditor, type ChapterProps } from './Foundation';
import { matrixInput } from '../programs';
import { Pager } from './ProgramView';

export function Conversion({active,noMotion,speed,onSample,theory}:ChapterProps) {
  const [m,setM]=useState(example);
  const [layout,setLayout]=useState(0);
  const [rate,setRate]=useState(1);
  const [browse,setBrowse]=useState<{count:number;page:number}>();
  const [flight,setFlight]=useState<{step:number;layout:number;x:number;y:number;targets:{x:number;y:number}[]}|null>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [inspected,setInspected]=useState(-1);
  const source=useRef<HTMLDivElement>(null);
  const target=useRef<HTMLDivElement>(null);
  const cells=scan(m);
  const all=triplets(m);
  const player=usePlayer(cells.length,active,speed*rate);
  const current=cells[player.step-1];
  const selected=player.step>0?player.step-1:inspected;
  const entries=triplets(m,player.step);
  const referencePage=browse?.count===entries.length?browse.page:Math.max(0,Math.floor((entries.length-1)/8));
  const referenceEntries=entries.slice(referencePage*8,referencePage*8+8);
  const display:Entry[]=layout===2?[[m.length,m[0].length,all.length],...entries]:entries;
  const value=current?.[2]??0;
  useLayoutEffect(()=>{
    if(!active||noMotion||!value)return;
    const frame=requestAnimationFrame(()=>{
      const origin=source.current?.querySelector('.cell.selected')?.getBoundingClientRect();
      const root=stage.current?.getBoundingClientRect();
      const fields=target.current?.querySelectorAll(layout===1?'.coordinate-arrays .selected':'tr.table-active td');
      if(!origin||!root||fields?.length!==3)return;
      const x=origin.left+origin.width/2-root.left;
      const y=origin.top+origin.height/2-root.top;
      setFlight({step:player.step,layout,x,y,targets:Array.from(fields,field=>{
        const rect=field.getBoundingClientRect();
        return {x:rect.left+rect.width/2-root.left-x,y:rect.top+rect.height/2-root.top-y};
      })});
    });
    return ()=>cancelAnimationFrame(frame);
  },[active,noMotion,value,layout,player.step]);
  const moving=active&&!noMotion&&value!==0&&flight?.step===player.step&&flight.layout===layout;
  return <div className="editorial-conversion">
    {theory}
    <Panel title={current? `Scan a[${current[0]}][${current[1]}] = ${current[2]}`:'Row-major scan'} detail={current?(current[2]?'Store this entry':'Skip zero'):undefined} className="conversion-playback">
      <div><Transport player={player} total={cells.length}/></div><Range label="Conversion speed" min={.5} max={3} step={.5} value={rate} suffix="×" change={setRate}/>
    </Panel>
    <div className="split conversion" ref={stage}>
      <div ref={source}><Panel title="Ordinary matrix">
        <MatrixEditor m={m} id="source" pageSize={5} position={selected} select={i=>{setInspected(i);if(player.step>0||player.playing){player.go(0);setFlight(null);}}} noMotion={noMotion} allowHighlight={false} change={next=>{setM(next);onSample?.(matrixInput(next));setInspected(-1);player.go(0);setFlight(null);}}/>
      </Panel>
      </div>
      <div ref={target} className="conversion-output">
        <Panel title="Compact array" detail={`${entries.length} / ${all.length} entries`}>
        <div className="tools layout-switch" aria-label="Compact array layout">
          {['Three columns','Reference layout','With header'].map((name,i)=><button key={name} aria-pressed={layout===i} onClick={()=>{setLayout(i);setFlight(null);}}>{name}</button>)}
        </div>
        {layout===1?<div className="coordinate-arrays">{coordinateRows(referenceEntries).map((values,i)=><motion.div key={fields[i]} initial={noMotion?false:{y:8,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:noMotion?0:i*.045}}><b>{fields[i]}</b>{values.map((value,k)=><span className={current?.[2]&&referencePage*8+k===entries.length-1?'selected':''} key={k}>{value}</span>)}</motion.div>)}<Pager name="Coordinates" page={referencePage} count={Math.ceil(entries.length/8)} onPage={page=>setBrowse({count:entries.length,page})}/></div>:<Table followEnd rows={display} header={layout===2} active={current?.[2]?display.length-1:-1}/>}
        <p>{layout===0?'One triplet per row. Dimensions and count are separate.':layout===1?'The reference stores one triplet per column.':'The header holds the matrix dimensions and non-zero count.'}</p>

      </Panel></div>
      {moving&&current&&flight.targets.map((end,i)=><motion.span key={[player.step,layout,i].join('-')} className="flight-value" aria-hidden="true" style={{left:flight.x,top:flight.y}}
        initial={{x:(i-1)*13,y:0,opacity:1}} animate={{x:end.x,y:end.y,opacity:[1,1,0]}}
        transition={{duration:.52/Math.sqrt(rate),delay:i*.035,ease:'easeInOut'}}>{current[i]}</motion.span>)}

    </div>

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
  const [page,setPage]=useState(0);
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
    setM(next);setPage(0);setChosenCell(-1);setAnswers(blank(triplets(next).length));setHistory([]);setPick(null);setFeedback('Choose the first non-zero value in row-major order.');
  }
  return <div className="chapter-stack">
    <DragBoard drop={put}><div className="split">
      <Panel title="Source matrix"><MatrixGrid m={m} id="practice" shade select={chosenCell} onSelect={i=>{setChosenCell(i);const col=i%m[0].length;const row=Math.floor(i/m[0].length);const value=m[row][col];setFeedback(value===0?"Zero cells do not get an entry.":`Selected a[${row}][${col}]. Match its row, column and value in the table.`);}}/><div className="tools"><button onClick={()=>{const next=randomMatrix(3,4,.68);if(triplets(next).length===0)next[0][2]=4;reset(next);}}><Shuffle size={16}/> New challenge</button></div><div className="token-bank">{tokenFields.map((field,c)=><div key={field}><span className="mono">{field}</span><div className="tokens">{tokens.filter(code=>code.startsWith(`${c}:`)).map(code=><Token key={code} id={code} choose={()=>{setPick(code);setFeedback(`Selected ${field} ${code.split(':')[1]}. Choose a slot.`);}}>{code.split(':')[1]}</Token>)}</div></div>)}</div></Panel>
      <Panel title="Build the triplet table" className="practice-table"><div className="table-scroll"><table className="triplets"><thead><tr><th>#</th>{tokenFields.map(field=><th key={field}>{field[0].toUpperCase()+field.slice(1)}</th>)}</tr></thead><tbody>

        {answers.slice(page*6,page*6+6).map((entry,i)=>{const r=page*6+i;return <tr key={r}><th>{r+1}</th>{entry.map((v,c)=><td key={c}><DropZone id={`${r}:${c}`} label={`Entry ${r+1} ${tokenFields[c]}`} choose={()=>{if(pick)put(pick,`${r}:${c}`);else setFeedback('Choose a token before choosing a slot.');}}>{v??'+'}</DropZone></td>)}</tr>;})}
      </tbody></table></div><Pager name="Answer table" page={page} count={Math.ceil(answers.length/6)} onPage={setPage}/>    <div className="tools">
      <button onClick={()=>{const i=answers.findIndex(entry=>entry.includes(null));if(i>=0){const c=answers[i].indexOf(null);setFeedback(`Hint for entry ${i+1}. Use ${tokenFields[c]} ${solution[i][c]}.`);}}} disabled={perfect}><Lightbulb size={16}/> Hint</button>
      <button disabled={!history.length} onClick={()=>{setAnswers(history.at(-1)!);setHistory(history.slice(0,-1));setFeedback('Last change undone.');}}><Undo2 size={16}/> Undo</button>
      <button onClick={()=>reset(m)}>Reset table</button>
      <button disabled={perfect} onClick={()=>{setHistory([...history,answers]);setAnswers(solution);setFeedback('Solution revealed.');}}>Reveal solution</button>
    </div>
    <motion.div className={`status ${perfect?'success':''}`} key={String(perfect)} initial={noMotion?false:{scale:.98,opacity:.6}} animate={{scale:1,opacity:1}} role="status">{perfect&&<Check size={18}/>} {perfect?'Every entry matches the source matrix. ':null}{feedback}</motion.div></Panel>
    </div></DragBoard>

  </div>;
}

export function Reconstruction({active,speed,noMotion}:ChapterProps){
  const [m,setM]=useState(example);
  const [original,setOriginal]=useState(false);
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
      <Panel title={original?"Original matrix":"Reconstructed matrix"}><MatrixGrid m={original?m:player.step>=2?restored:m.map(row=>row.map(()=>null))} select={original?-1:selected} animate={!noMotion} shade/>
        {player.step===total&&<p role="status">{equal?'Verified. The rebuilt matrix matches the original.':'The matrices differ.'}</p>}
        <button className="text-button" onClick={()=>setOriginal(!original)}>{original?"See rebuilt matrix":"See original matrix"}</button>
      </Panel>
    </div>
    <Panel title={description}><Transport player={player} total={total}/></Panel>
  </div>;
}

export function MemoryLab({onSample,theory}:ChapterProps){
  const [[rows,cols,nnz],setValues]=useState([4,5,6]);
  function update(r:number,c:number,n:number){
    const next=Math.min(n,r*c);
    setValues([r,c,next]);
    onSample?.(`${r} ${c} ${next}`);
  }
  const max=rows*cols;
  const used=storage(rows,cols,nnz);
  const greatest=Math.max(...used);
  const labels=['Ordinary matrix','Triplets without a header','Triplets with a header'];
  const formulas=[`${rows} × ${cols}`,`3 × ${nnz}`,`3 × (${nnz} + 1)`];
  const difference=used[0]-used[1];
  return <div className="editorial-memory">
    <div className="split memory-lab"><aside className="memory-narrative">{theory}<div className="tools">
      <NumberField label="Rows" max={10} value={rows} onChange={n=>update(n,cols,nnz)}/><NumberField label="Columns" max={10} value={cols} onChange={n=>update(rows,n,nnz)}/>
      <NumberField label="Non-zero entries" min={0} max={max} value={nnz} onChange={n=>update(rows,cols,n)}/>
    </div><Range label="Non-zero elements" value={nnz} max={max} change={n=>update(rows,cols,n)}/>
    <div className="tools"><button onClick={()=>update(rows,cols,Math.round(max*.1))}>Sparse example</button><button onClick={()=>update(rows,cols,max)}>Dense example</button></div>
    </aside>
    <Panel title="Storage comparison" detail="4 bytes per integer">
      <div className="bars">{used.map((n,i)=><div key={i} className={i===1?'triplet-bar':''}><div><strong>{labels[i]}</strong><span>{n} B</span></div><div className="bar-track"><i style={{width:`${100*n/greatest}%`,'--unit':(400/Math.max(n,4))+'%'} as CSSProperties}/></div><small>{formulas[i]} = {n/4} integers</small></div>)}</div>
      <p role="status">{difference===0?'The headerless triplets and ordinary matrix store the same number of integers.':<>The headerless triplets use <strong>{Math.abs(difference)} bytes {difference>0?'less':'more'}</strong> than the ordinary matrix, before counting separate information.</>}</p>
    </Panel></div>
    <div className="takeaways">
      <div><h3>Advantages</h3><p>Visit the stored values directly and save space when few cells are non-zero.</p></div>
      <div><h3>Limitations</h3><p>Two extra indices per entry can outweigh the savings. Finding a cell may require a search.</p></div>
      <div><h3>Applications</h3><p>Store only lit pixels in a mostly black image, or only words present in a document.</p></div>
    </div>
  </div>;
}
