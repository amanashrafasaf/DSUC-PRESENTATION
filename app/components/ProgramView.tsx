'use client';

import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Play, RotateCcw } from 'lucide-react';
import { runProgram, source, type Program } from '../programs';

export function Pager({page,count,name,onPage}:{page:number;count:number;name:string;onPage:(page:number)=>void}) {
  if(count < 2) return null;
  return <div className="pager" aria-label={name}>
    <button aria-label={`Previous ${name.toLowerCase()} page`} disabled={page===0} onClick={()=>onPage(page-1)}><ChevronLeft size={17}/></button>
    <span>{page+1} of {count}</span>
    <button aria-label={`Next ${name.toLowerCase()} page`} disabled={page>=count-1} onClick={()=>onPage(page+1)}><ChevronRight size={17}/></button>
  </div>;
}

const tokens = /("(?:[^"\\]|\\.)*"|\/\/.*$|^#[a-z]+|\b(?:void|int|for|if|else|return|printf|scanf)\b|\b\d+\b)/g;
function Highlight({code}:{code:string}) {
  return <pre className="source-code" aria-label="C source code"><code>{code.split('\n').map((line,i)=><span className="source-line" key={i}>{line.split(tokens).map((value,k)=>k%2===0?value:<span key={k} className={value.startsWith('//')?'syntax-comment':value.startsWith('"')?'syntax-string':/^\d/.test(value)?'syntax-number':'syntax-keyword'}>{value}</span>)}{'\n'}</span>)}</code></pre>;
}

export function ProgramView({program,input,setInput}:{program:Program;input:string;setInput:(text:string)=>void}) {
  const inputId=useId();
  const guideId=useId();
  const [codePage,setCodePage]=useState(0);
  const [outputPage,setOutputPage]=useState(0);
  const [run,setRun]=useState<{input:string;output:string;error:boolean}|null>(null);
  const [copyStatus,setCopyStatus]=useState('');
  const current=run?.input===input?run:null;
  const outputLines=current?.output.match(/[^\n]*\n|[^\n]+$/g)??[];
  const sparseValues=current&&!current.error&&program.kind==='sparse'
    ? current.input.trim().split(/\s+/).slice(2).map(Number)
    : null;
  const zeroCount=sparseValues?.filter(value=>value===0).length??0;
  const codeLines=program.code.split('\n');
  const codePages=Math.ceil(codeLines.length/16);
  const outputPages=Math.max(1,Math.ceil(outputLines.length/5));
  function generate() {
    try { setRun({input,output:runProgram(program,input),error:false}); }
    catch(error) { setRun({input,output:error instanceof Error?error.message:'Check the input.',error:true}); }
    setOutputPage(0);
  }
  function loadExample() {
    setInput(program.example);setRun(null);setOutputPage(0);
  }
  return <div className="program-workspace">
    <section className="source-pane" aria-label={program.title}>
      <div className="program-heading"><h2>{program.title}</h2><button className="text-button" onClick={async()=>{
        try{await navigator.clipboard.writeText(source(program));setCopyStatus('Code copied.');}
        catch{setCopyStatus('Clipboard unavailable.');}
      }}><Copy size={17}/>Copy Code</button></div>
      <div className="code-step"><strong>C source</strong><Pager name="Code" page={codePage} count={codePages} onPage={setCodePage}/></div>
      <Highlight code={codeLines.slice(codePage*16,(codePage+1)*16).join('\n')}/>
      <span className="copy-feedback" role="status">{copyStatus}</span>
    </section>
    <section className="run-pane" aria-label="Program input and output">
      <div className="program-heading"><label htmlFor={inputId}>Input</label><button className="text-button" onClick={loadExample}>Load Example</button></div>
      <p id={guideId}>{program.kind==='list'?'Enter the length (1–10), then the values.':'Enter rows and columns (1–8), then the values in row order.'}</p>
      <textarea id={inputId} aria-describedby={guideId} rows={5} spellCheck={false} value={input} onChange={event=>{setInput(event.target.value);setRun(null);setOutputPage(0);}}/>
      <div className="program-actions">
        <button className="primary" data-step onClick={generate}><Play size={17}/>Generate Output</button>
        <button className="text-button" onClick={()=>{setInput(program.example);setCodePage(0);setOutputPage(0);setRun(null);setCopyStatus('');}}><RotateCcw size={16}/>Reset</button>
      </div>
      <div className="program-heading output-heading"><h2>Console output</h2><span>Simulated execution</span></div>
      {current?.error?<p className="program-error" role="alert">{current.output}</p>:<pre className="console-output" aria-label="Simulated output" aria-live="polite">{current?outputLines.slice(outputPage*5,(outputPage+1)*5).join(''):'Ready to run.'}</pre>}
      {sparseValues&&<p>Zeros: {zeroCount} · Non-zeros: {sparseValues.length-zeroCount}</p>}
      <Pager name="Output" page={outputPage} count={current?.error?1:outputPages} onPage={setOutputPage}/>
    </section>
  </div>;
}
