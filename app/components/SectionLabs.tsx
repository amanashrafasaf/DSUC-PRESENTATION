'use client';

import { useState } from 'react';
import type { ChapterProps } from './Foundation';
import { ArrayChapter, ArrayIntro, Matrices, Sparsity, TwoDimensions } from './Foundation';
import { Challenge, Conversion, MemoryLab, Reconstruction } from './Representation';
import { Conclusion, Quiz } from './Finale';
import { ProgramView } from './ProgramView';
import { programs } from '../programs';

const lessons = [
  { definition:'An array stores a fixed number of values of the same type under one name.', explanation:'Each value is an element. Its index tells us where to find it. In C, the first index is 0.', example:'a[0] = 10', worked:'In {10, 20, 30, 40, 50}, index 0 finds the first value, 10.', views:[['Demonstrate',ArrayIntro]] },
  { definition:'A one-dimensional array is an ordered list accessed with one index.', explanation:'The declaration gives the type, name and length. One loop can read the values, and another can display them.', example:'a[2] = 30', worked:'With five elements, the valid indices are 0 through 4. Index 2 selects the third value.', views:[['Demonstrate',ArrayChapter]] },
  { definition:'A two-dimensional array arranges values in rows and columns.', explanation:'Use the row index first and the column index second. An outer loop visits rows and an inner loop visits the columns in each row.', example:'a[1][2] = 60', worked:'In {{10, 20, 30}, {40, 50, 60}}, row 1 is the second row. Column 2 is its third position.', views:[['Demonstrate',TwoDimensions]] },
  { definition:'A matrix is a rectangular arrangement of numbers. Its order is rows × columns.', explanation:'A two-dimensional C array can store those entries. A square matrix has equal dimensions. A zero matrix has only zeros.', example:'2 × 4', worked:'Two rows with four entries each form a 2 × 4 matrix with eight positions.', views:[['Demonstrate',Matrices]] },
  { definition:'A sparse matrix is a matrix in which most entries are zero.', explanation:'For this introductory check, use a strict majority. A dense matrix has relatively many non-zero entries.', example:'14 of 20 are zero', worked:'Fourteen zeros make up 70% of a 4 × 5 matrix. Its ordinary array still contains 20 integers.', views:[['Demonstrate',Sparsity]] },
  { definition:'A compact representation stores the row index, column index, and value of each non-zero entry.', explanation:'Scan each row from left to right. The reference stores the three fields in separate rows of one array. The table can display the same data as one triplet per row.', example:'(0, 2, 3)', worked:'The first two cells are zero. The value 3 at row 0, column 2 gives the first triplet.', views:[['Convert',Conversion],['Practice',Challenge],['Rebuild',Reconstruction]] },
  { definition:'Compact storage is useful when it holds fewer integers than the original matrix.', explanation:'An ordinary array stores rows × columns integers. Triplets use three integers per non-zero entry, plus three more if a header is included.', example:'80 B · 72 B · 84 B', worked:'For 4 × 5 with six non-zero entries, these are the ordinary, headerless and header counts at four bytes per integer. Separate metadata and reserved space also matter.', views:[['Storage & uses',MemoryLab],['Audience quiz',Quiz],['Conclusion',Conclusion]] },
] as const;

export function TeachingSection({index,chapter}:{index:number;chapter:ChapterProps}) {
  const lesson=lessons[index];
  const program=programs[index];
  const [view,setView]=useState('Understand');
  const [visited,setVisited]=useState<string[]>(['Understand']);
  const [input,setInput]=useState(program.example);
  function open(label:string) {
    setView(label);
    setVisited(previous=>previous.includes(label)?previous:[...previous,label]);
  }
  return <div className="teaching-section">
    <nav className="tabs lab-nav" aria-label="Chapter views">
      {['Understand',...lesson.views.map(([label])=>label),'Program'].map(label=><button key={label} aria-pressed={view===label} onClick={()=>open(label)}>{label}</button>)}
    </nav>
    <div className="understand" hidden={view!=='Understand'}>
      <div><h2>{lesson.definition}</h2><p>{lesson.explanation}</p></div>
      <div className="worked-example"><h3>Worked example</h3><strong>{lesson.example}</strong><p>{lesson.worked}</p></div>
    </div>
    {lesson.views.map(([label,Demo])=>visited.includes(label)&&<div className="demo-view" key={label} hidden={view!==label}><Demo {...chapter} active={chapter.active&&view===label} onSample={setInput}/></div>)}
    {visited.includes('Program')&&<div hidden={view!=='Program'}><ProgramView program={program} input={input} setInput={setInput}/></div>}
  </div>;
}
