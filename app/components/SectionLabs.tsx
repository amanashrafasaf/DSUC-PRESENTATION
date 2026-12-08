'use client';

import { useId, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Code2, RotateCcw } from 'lucide-react';
import type { ChapterProps } from './Foundation';
import { ArrayChapter, ArrayIntro, Matrices, Sparsity, TwoDimensions } from './Foundation';
import { Challenge, Conversion, MemoryLab, Reconstruction } from './Representation';
import { Conclusion, Quiz } from './Finale';
import { ProgramView } from './ProgramView';
import { sparseProgram } from '../programs';

const lessons = [
  {
    definition: 'An array keeps values of the same type together under one name.',
    explanation: 'Each value is an element. Its index tells you where it belongs. C starts counting at 0.',
    views: [['Build an array', ArrayIntro]],
  },
  {
    definition: 'One index selects one value.',
    explanation: 'The declaration gives the type, name and size. Edit a value or drag it to a different position to see the C expression change.',
    views: [['Array editor', ArrayChapter]],
  },
  {
    definition: 'Two indices locate a cell.',
    explanation: 'The first index selects the row. The second selects the column. During traversal, the inner loop finishes a row before the outer loop moves on.',
    views: [['Reshape', TwoDimensions]],
  },
  {
    definition: 'A matrix is a rectangular arrangement of numbers.',
    explanation: 'Its order is rows × columns. In C, a two-dimensional array can store the entries.',
    views: [['Matrix editor', Matrices]],
  },
  {
    definition: 'A matrix is sparse when most of its entries are zero.',
    explanation: 'The ordinary array still holds every position.',
    views: [['Compare matrices', Sparsity]],
  },
  {
    definition: 'Keep each non-zero value and its row and column.',
    explanation: 'Scan each row left to right. The 3 at (0, 2) becomes (0, 2, 3).',
    views: [['Convert', Conversion], ['Practice', Challenge], ['Rebuild', Reconstruction]],
  },
  {
    definition: 'Ordinary arrays store every cell. Triplets store three integers for each non-zero cell.',
    explanation: 'Compare the layouts at four bytes per integer. These counts represent populated data. A C array can reserve more space.',
    views: [['Storage & uses', MemoryLab], ['Audience quiz', Quiz], ['Conclusion', Conclusion]],
  },
] as const;

export function TeachingSection({index,title,reset,chapter}:{index:number;title:string;reset:()=>void;chapter:ChapterProps}) {
  const lesson=lessons[index];
  const [view,setView]=useState(0);
  const [visited,setVisited]=useState([0]);
  const [programOpen,setProgramOpen]=useState(false);
  const [programVisited,setProgramVisited]=useState(false);
  const [input,setInput]=useState(sparseProgram.example);
  const programId=useId();
  const theory=<div className="lesson-theory">
    <h2>{lesson.definition}</h2>
    <p>{lesson.explanation}</p>
  </div>;
  function openView(next:number) {
    setView(next);
    setVisited(previous=>previous.includes(next)?previous:[...previous,next]);
  }
  return <div className="teaching-section">
    <div className="lesson-header editorial-header">
      <h1 tabIndex={-1}>{title}</h1>
      <div className="lesson-actions">
        {!programOpen&&<button className="text-button reset-chapter" aria-label="Reset demo" title="Reset current demonstration" onClick={reset}><RotateCcw size={16}/> Reset</button>}
        <button className="program-toggle" aria-expanded={programOpen} aria-controls={programVisited?programId:undefined} onClick={()=>{setProgramVisited(true);setProgramOpen(!programOpen);}}>
          {programOpen?<><ArrowLeft size={17}/> Back to lesson</>:<><Code2 size={18}/> C program <ArrowUpRight size={15}/></>}
        </button>
      </div>
    </div>
    <div className="lesson-composition" hidden={programOpen}>
      {lesson.views.length>1&&<nav className="chapter-activities" aria-label="Chapter views">
        {lesson.views.map(([label],i)=><button key={label} aria-pressed={i===view} onClick={()=>openView(i)}>{label}</button>)}
      </nav>}
      {lesson.views.map(([label,Demo],i)=>visited.includes(i)&&<div className="demo-view" key={label} hidden={view!==i}>
        <Demo {...chapter} active={chapter.active&&!programOpen&&view===i} theory={i===0?theory:undefined} onSample={Demo===Conversion?setInput:undefined}/>
      </div>)}
    </div>
    {programVisited&&<div id={programId} className="expanded-program" hidden={!programOpen}>
      <ProgramView program={sparseProgram} input={input} setInput={setInput}/>
    </div>}
  </div>;
}
