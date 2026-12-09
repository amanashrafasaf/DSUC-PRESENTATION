'use client';

import { useId, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Code2, RotateCcw } from 'lucide-react';
import type { ChapterProps } from './Foundation';
import { ArrayChapter, ArrayIntro, Matrices, Sparsity, TwoDimensions } from './Foundation';
import { Conclusion } from './Finale';
import { ProgramView } from './ProgramView';
import { programs } from '../programs';

const lessons = [
  {
    definition: 'An array keeps values of the same type together under one name.',
    explanation: 'Each value is an element. Its index tells you where it belongs. C starts counting at 0.',
    Demo: ArrayIntro,
  },
  {
    definition: 'One index selects one value.',
    explanation: 'The declaration gives the type, name and size. Edit a value or drag it to a different position to see the C expression change.',
    Demo: ArrayChapter,
  },
  {
    definition: 'Two indices locate a cell.',
    explanation: 'The first index selects the row. The second selects the column. During traversal, the inner loop finishes a row before the outer loop moves on.',
    Demo: TwoDimensions,
  },
  {
    definition: 'A matrix is a rectangular arrangement of numbers.',
    explanation: 'Its order is rows × columns. In C, a two-dimensional array can store the entries.',
    Demo: Matrices,
  },
  {
    definition: 'A matrix is sparse when most of its entries are zero.',
    explanation: 'The ordinary array still holds every position.',
    Demo: Sparsity,
  },
  {
    definition: 'Zeros can tell us which relationships are absent.',
    explanation: 'Sparse matrices occur in maps, recommendations and scientific models.',
    Demo: Applications,
  },
  {
    definition: 'Count the zeros to identify a sparse matrix.',
    explanation: 'Arrays organize values. Two indices locate a matrix entry. If zeros outnumber non-zeros, the matrix is sparse.',
    Demo: Conclusion,
  },
] as const;

function Applications({theory}:ChapterProps) {
  return <div className="editorial-memory">{theory}<div className="takeaways">
    <div><h3>Maps</h3><p>A zero can mean there is no direct road between two places.</p></div>
    <div><h3>Recommendations</h3><p>Customers usually rate only a few of the available items.</p></div>
    <div><h3>Advantages</h3><p>Knowing where zeros occur can help suitable algorithms skip work. Storage savings depend on how the data is stored.</p></div>
  </div></div>;
}

export function TeachingSection({index,title,reset,chapter}:{index:number;title:string;reset:()=>void;chapter:ChapterProps}) {
  const lesson=lessons[index];
  const {Demo}=lesson;
  const program=index===1?programs[0]:index===2?programs[1]:index===4?programs[2]:undefined;
  const [programOpen,setProgramOpen]=useState(false);
  const [programVisited,setProgramVisited]=useState(false);
  const [input,setInput]=useState(program?.example??'');
  const programId=useId();
  const theory=<div className="lesson-theory">
    <h2>{lesson.definition}</h2>
    <p>{lesson.explanation}</p>
  </div>;
  return <div className="teaching-section">
    <div className="lesson-header editorial-header">
      <h1 tabIndex={-1}>{title}</h1>
      <div className="lesson-actions">
        {!programOpen&&<button className="text-button reset-chapter" aria-label="Reset demo" title="Reset current demonstration" onClick={reset}><RotateCcw size={16}/> Reset</button>}
        {program&&<button className="program-toggle" aria-expanded={programOpen} aria-controls={programVisited?programId:undefined} onClick={()=>{setProgramVisited(true);setProgramOpen(!programOpen);}}>
          {programOpen?<><ArrowLeft size={17}/> Back to lesson</>:<><Code2 size={18}/> C program <ArrowUpRight size={15}/></>}
        </button>}
      </div>
    </div>
    <div className="lesson-composition" hidden={programOpen}>
      <Demo {...chapter} active={chapter.active&&!programOpen} theory={theory} onSample={program?setInput:undefined}/>
    </div>
    {program&&programVisited&&<div id={programId} className="expanded-program" hidden={!programOpen}>
      <ProgramView program={program} input={input} setInput={setInput}/>
    </div>}
  </div>;
}
