'use client';

import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { team } from '../chapters';
import { example, reshape, storage, tripletArray, triplets, type Matrix } from '../math';
import { DragBoard, DropZone, MatrixGrid, Panel, Table, Token, Transport, usePlayer } from './Controls';
import type { ChapterProps } from './Foundation';

type Question = { text:string; options:(number|string)[]; answer:number|string; explain:string; matrix?:Matrix; click?:boolean; match?:boolean };
const questions:Question[]=[
  {text:'What is the index of 30 in this array?',options:[0,1,2,3],answer:[10,20,30,40].indexOf(30),explain:'The first element is at index 0, so the third element is at index 2.',matrix:[[10,20,30,40]]},
  {text:'Select a[1][2] in this matrix.',options:[],answer:1*3+2,click:true,explain:'Row 1 is the second row. Column 2 is the third column. Their intersection holds 60.',matrix:[[10,20,30],[40,50,60]]},
  {text:'What is the order of the matrix?',options:['5 × 4','4 × 5','4 × 4','20 × 1'],answer:`${example.length} × ${example[0].length}`,explain:'Read the number of rows first, then the number of columns.',matrix:example},
  {text:'Which group usually produces a sparse adjacency matrix?',options:['Every person connected to everyone','Most people connected to just a few','Every cell assigned a positive distance'],answer:'Most people connected to just a few',explain:'Pairs with no connection become zeros, so a network with few edges has many zero entries.'},
  {text:'What percentage of this matrix is zero?',options:['20%','40%','75%','80%'],answer:`${100*(example.flat().length-triplets(example).length)/example.flat().length}%`,explain:'There are 16 zeros among 20 elements. Divide 16 by 20 and multiply by 100.',matrix:example},
  {text:'Match the first non-zero cell to its triplet.',options:['(0, 2, 5)','(2, 0, 5)','(0, 2, 0)'],answer:`(${triplets(example)[0].join(', ')})`,explain:'The first non-zero cell is 5, at row 0 and column 2 in row-major order.',matrix:example,match:true},
  {text:'Which uses fewer integers for a 3 × 3 matrix with all 9 values non-zero?',options:['Ordinary matrix','Triplet + header','Both are equal'],answer:storage(3,3,9,1)[0]<storage(3,3,9,1)[1]?'Ordinary matrix':'Triplet + header',explain:'Ordinary storage uses 9 integers. Triplet storage uses 3 × (9 + 1) = 30 integers.'}
];
export function Quiz(){
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState<string|number|null>(null);
  const [score,setScore]=useState(0);
  const [done,setDone]=useState(false);
  const [picked,setPicked]=useState('');
  const q=questions[index];
  function choose(value:string|number){
    if(answer!==null)return;
    setAnswer(value);
    if(value===q.answer)setScore(n=>n+1);
  }
  function next(){
    if(index===questions.length-1){setDone(true);return;}
    setIndex(index+1);setAnswer(null);setPicked('');
  }
  return <div className="chapter-stack"><progress max={questions.length} value={done?questions.length:index+Number(answer!==null)} aria-label="Quiz progress"/>
    {done?<Panel title="Challenge complete" detail="FINAL SCORE"><div className="quiz-score">{score}<span> / {questions.length}</span></div><button className="primary" onClick={()=>{setIndex(0);setAnswer(null);setScore(0);setDone(false);setPicked('');}}><RotateCcw size={16}/> Play again</button></Panel>:
    <div className="split quiz"><Panel title={q.text} detail={`QUESTION ${index+1} / ${questions.length}`}>
      {q.matrix&&<MatrixGrid m={q.matrix} id="quiz" onSelect={q.click?choose:undefined} select={q.click&&typeof answer==='number'?answer:-1} shade/>}
      {q.match?<DragBoard drop={from=>choose(from)}><div className="tools match-tokens">{q.options.map(option=><Token id={String(option)} key={option} choose={()=>setPicked(String(option))}>{option}</Token>)}</div><DropZone id="quiz-match" label="Match the first non-zero cell" choose={()=>{if(picked)choose(picked);}}>{answer??(picked?`Place ${picked}`:'Drop the matching triplet here')}</DropZone></DragBoard>:
        <div className="quiz-options">{q.options.map(option=><button key={option} aria-pressed={answer===option} disabled={answer!==null} onClick={()=>choose(option)}>{option}</button>)}</div>}
    </Panel><Panel title="Answer feedback" detail={`SCORE · ${score}`}>{answer===null?<p>Choose an answer to see the explanation.</p>:<><div className={`status ${answer===q.answer?'success':''}`} role="status">{answer===q.answer?<><Check size={17}/> Correct</>:'Take another look at the explanation.'}</div><p>{q.explain}</p><button className="primary" data-step onClick={next}>{index===questions.length-1?'See score':'Next question'}<ArrowRight size={16}/></button></>}</Panel></div>}
  </div>;
}

const finalM=reshape(Array.from({length:240},(_,i)=>[16,52,108,151,214].includes(i)?i%9+1:0),20);
const finalTable=tripletArray(finalM);
export function Conclusion({active,noMotion,speed}:ChapterProps){
  const player=usePlayer(finalTable.length,active,speed*2);
  return <div className="chapter-stack conclusion"><div className="split">
    <Panel title="The original matrix" detail="12 × 20 · 240 INTEGERS"><div className={`final-grid mono ${player.step>0?'faded':''}`}>{finalM.flat().map((v,i)=><span key={i} className={v?'nz':'z'}>{v}</span>)}</div></Panel>
    <Panel title="The compact representation" detail="18 INTEGERS AT COMPLETION"><motion.div initial={false} animate={{opacity:player.step?1:.38}} transition={{duration:noMotion?0:.2}}><Table rows={finalTable.slice(0,Math.max(1,player.step))}/></motion.div><Transport player={player} total={finalTable.length}/></Panel></div>
    <div className="closing-copy"><p>Arrays give values an order. Sparse representations use that order to store positions and values. When zeros are common enough, the result takes less space and can reconstruct every original cell.</p><div><strong>Rajagiri College of Social Sciences</strong><span>{team.map((name,i)=>i===0?`${name} (Team Leader)`:name).join(' · ')}</span></div></div>
  </div>;
}
