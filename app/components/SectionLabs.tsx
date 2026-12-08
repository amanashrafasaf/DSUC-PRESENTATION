'use client';

import { useState } from 'react';
import type { ComponentType } from 'react';
import type { ChapterProps } from './Foundation';
import { Challenge, CImplementation, Conversion, MemoryLab, Reconstruction } from './Representation';
import { Conclusion, Quiz } from './Finale';

const representation = [
  ['Convert', Conversion],
  ['Practice', Challenge],
  ['Rebuild', Reconstruction],
] as const;
const implementation = [
  ['C program', CImplementation],
  ['Storage & uses', MemoryLab],
  ['Audience quiz', Quiz],
  ['Conclusion', Conclusion],
] as const;

function LabViews({views,chapter}:{views:readonly (readonly [string,ComponentType<ChapterProps>])[],chapter:ChapterProps}) {
  const [selected,setSelected]=useState(0);
  const [visited,setVisited]=useState([0]);
  return <div className="chapter-stack lab-views">
    <nav className="tabs lab-nav" aria-label="Demonstrations">{views.map(([label],i)=><button key={label} aria-pressed={selected===i}
      onClick={()=>{setVisited(previous=>previous.includes(i)?previous:[...previous,i]);setSelected(i);}}>{label}</button>)}</nav>
    {visited.map(i=>{
      const [label,Demo]=views[i];
      return <div key={label} hidden={selected!==i}><Demo {...chapter} active={chapter.active&&selected===i}/></div>;
    })}
  </div>;
}

export function RepresentationSection(chapter:ChapterProps) {
  return <LabViews views={representation} chapter={chapter}/>;
}
export function ImplementationSection(chapter:ChapterProps) {
  return <LabViews views={implementation} chapter={chapter}/>;
}
