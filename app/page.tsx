'use client';

import { ArrowLeft, ArrowRight, ChevronDown, Command, Expand, Brackets, Menu, Minimize, Monitor, RotateCcw, Settings2, X } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { chapters } from './chapters';
import { Intro } from './components/Intro';
import { ArrayChapter, Matrices, Sparsity, TwoDimensions, type ChapterProps } from './components/Foundation';
import { Applications } from './components/Applications';
import { CImplementation, Challenge, Conversion, MemoryLab, Reconstruction, Representations } from './components/Representation';
import { Conclusion, Quiz } from './components/Finale';
import { Range } from './components/Controls';

const components: React.ComponentType<ChapterProps>[] = [ArrayChapter,TwoDimensions,Matrices,Sparsity,Applications,Conversion,Challenge,Reconstruction,Representations,MemoryLab,CImplementation,Quiz,Conclusion];
const last=chapters.length-1;
const format=(i:number)=>String(i).padStart(2,'0');

export default function Home(){
  const [current,setCurrent]=useState(0);
  const [visited,setVisited]=useState<number[]>([0]);
  const [reset,setReset]=useState<Record<number,number>>({});
  const [menu,setMenu]=useState(false);
  const [presenter,setPresenter]=useState(false);
  const [presentation,setPresentation]=useState(false);
  const [fullscreen,setFullscreen]=useState(false);
  const [fullMessage,setFullMessage]=useState('');
  const [reduced,setReduced]=useState(false);
  const [disable,setDisable]=useState(false);
  const [skip,setSkip]=useState(false);
  const [speed,setSpeed]=useState(1);
  const noMotion=reduced||disable;
  const container=useRef<HTMLElement>(null);
  const focusChapter=useRef(false);
  const chapter=chapters[current];
  const navigate=useCallback((value:number)=>{
    const next=Math.max(0,Math.min(last,value));
    focusChapter.current=next!==current;
    setCurrent(next);
    setVisited(prev=>prev.includes(next)?prev:[...prev,next]);
    setMenu(false);
    window.scrollTo(0,0);
  },[current]);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setReduced(media.matches);
    sync();
    media.addEventListener('change',sync);
    const full=()=>setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange',full);
    if('serviceWorker' in navigator && process.env.NODE_ENV==='production') {
      navigator.serviceWorker.register('/sw.js').catch(()=>{});
    }
    return ()=>{media.removeEventListener('change',sync);document.removeEventListener('fullscreenchange',full);};
  },[]);
  useEffect(()=>{
    if(focusChapter.current){
      container.current?.querySelector<HTMLElement>('section:not([hidden]) h1')?.focus({preventScroll:true});
      focusChapter.current=false;
    }
  },[current]);
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
      const element=e.target as HTMLElement|null;
      if(e.key==='Escape'){
        if(menu)setMenu(false);
        else if(presenter)setPresenter(false);
        else if(presentation&&!document.fullscreenElement)setPresentation(false);
        return;
      }
      if(element?.closest('input, textarea, select, [contenteditable=true], [aria-roledescription=draggable]'))return;
      if(menu||presenter)return;
      if(e.key==='ArrowLeft'){e.preventDefault();navigate(current-1);}
      if(e.key==='ArrowRight'){e.preventDefault();navigate(current+1);}
      if(e.key==='Home'){e.preventDefault();navigate(0);}
      if(e.key==='End'){e.preventDefault();navigate(last);}
      if(e.key===' '&&!element?.closest('button,a')){
        const step=container.current?.querySelector<HTMLButtonElement>('section:not([hidden]) [data-step]:not(:disabled)');
        if(step){e.preventDefault();step.click();}
      }
    }
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  },[current,menu,navigate,presenter,presentation]);
  async function full(){
    try{
      setFullMessage('');
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{setFullMessage('Fullscreen is unavailable in this browser window.');}
  }
  function togglePresentation(){
    setPresentation(!presentation);
    if(presentation===Boolean(document.fullscreenElement))void full();
  }
  function restart(){
    setReset(prev=>Object.fromEntries(chapters.map((_,i)=>[i,(prev[i]??0)+1])));
    focusChapter.current=current!==0;setVisited([0]);setCurrent(0);setMenu(false);setPresenter(false);window.scrollTo(0,0);
  }
  return <MotionConfig reducedMotion={noMotion?'always':'never'}>
    <div className={`site ${presentation?'presentation':''} ${noMotion?'no-motion':''}`}>
      <header className="site-header">
        <button className="brand" onClick={()=>navigate(0)} aria-label="Beyond Zero home"><span className="brand-icon"><Brackets size={19}/></span><span>beyond<span>zero.</span></span></button>
        <div className="header-course mono">DATA STRUCTURES USING C</div>
        <div className="header-actions">
          <button className="nav-menu" aria-expanded={menu} aria-controls="chapter-menu" onClick={()=>{setMenu(!menu);setPresenter(false);}}><Menu size={17}/><span>Chapters</span><ChevronDown className="chevron" size={13}/></button>
          <button className={`mode-toggle ${presentation?'on':''}`} aria-pressed={presentation} onClick={togglePresentation} title={presentation?'Switch to exploration mode':'Switch to presentation mode'}><Monitor size={16}/><span>{presentation?'Presentation':'Exploration'}</span></button>
          <button className="icon-button" aria-label={fullscreen?'Exit fullscreen':'Fullscreen'} title="Fullscreen" onClick={full}>{fullscreen?<Minimize size={18}/>:<Expand size={18}/>}</button>
          <button className="icon-button presenter-toggle" aria-label="Presenter panel" aria-expanded={presenter} title="Presenter panel" onClick={()=>{setPresenter(!presenter);setMenu(false);}}><Settings2 size={18}/></button>
        </div>
      </header>
      {fullMessage&&<div className="fullscreen-status" role="status">{fullMessage}</div>}
      <div className="progress-shell"><div className="progress-fill" style={{width:`${100*(current+1)/chapters.length}%`}}/></div>
      <div className="page-shell">
        <div className="chapter-bar mono"><div><span className="chapter-label">{current===0?'INTRODUCTION':current===last?'CONCLUSION':`CHAPTER ${format(current)}`}</span><span className="bar-divider"/> <span>{format(current+1)} / {format(chapters.length)}</span></div><div className="chapter-bar-right"><span>{chapter.tag.toUpperCase()}</span><button aria-label="Previous chapter" onClick={()=>navigate(current-1)} disabled={current===0}><ArrowLeft size={16}/></button><button aria-label="Next chapter" onClick={()=>navigate(current+1)} disabled={current===last}><ArrowRight size={16}/></button></div></div>
        <main ref={container} id="main-content">
          {visited.map(i=>{
            const Component=components[i-1];
            const info=chapters[i];
            return <section className="chapter" aria-label={info.title} key={`${i}-${reset[i]??0}`} hidden={i!==current}>
              <motion.div key="body" animate={{opacity:i===current?1:0,y:i===current?0:8}} initial={false} transition={{duration:noMotion?0:.24}}>
              {i===0?<Intro begin={()=>navigate(1)} noMotion={noMotion} active={i===current}/>:<>
                <div className="lesson-header"><div><div className="mono lesson-kicker">{info.tag.toUpperCase()}<span/> {i===last?'CONCLUSION':`CHAPTER ${format(i)}`}</div><h1 tabIndex={-1}>{info.title}</h1><p>{info.desc}</p></div><button className="text-button reset-chapter" title="Reset current demonstration" onClick={()=>setReset(prev=>({...prev,[i]:(prev[i]??0)+1}))}><RotateCcw size={16}/> Reset demo</button></div>
                <Component active={i===current} noMotion={noMotion} speed={speed} skipOptional={skip}/>
              </>}
              </motion.div>
            </section>;
          })}
        </main>
        <footer className="site-footer mono"><span><Command size={14}/> <span>← →</span> CHAPTERS <span>SPACE</span> STEP</span><span>BEYOND ZERO <i/> DATA STRUCTURES USING C</span></footer>
      </div>
      {menu&&<aside className="drawer" id="chapter-menu" aria-label="Chapters"><div className="drawer-header"><h2>Chapters</h2><button className="icon-button" aria-label="Close chapters" onClick={()=>setMenu(false)}><X size={19}/></button></div><nav className="chapter-list">{chapters.map((info,i)=><button key={info.title} aria-current={current===i?'step':undefined} onClick={()=>navigate(i)}><span className="mono">{format(i)}</span><strong>{info.title}</strong><ArrowRight size={16}/></button>)}</nav><button className="text-button" onClick={restart}><RotateCcw size={15}/> Restart entire presentation</button></aside>}
      {presenter&&<aside className="drawer" aria-label="Presenter panel"><div className="drawer-header"><h2>Presenter panel</h2><button className="icon-button" aria-label="Close presenter panel" onClick={()=>setPresenter(false)}><X size={19}/></button></div><p className="mono">CHAPTER {format(current)} / {format(last)}</p><h3>{chapter.title}</h3><p>{chapter.note}</p><p className="muted">About {chapter.time} min here · {chapters.reduce((sum,x)=>sum+x.time,0)-(skip?1:0)} min total</p><Range label="Global playback speed" min={.5} max={3} step={.5} value={speed} suffix="×" change={setSpeed}/><label className="check"><input type="checkbox" checked={disable} onChange={e=>setDisable(e.target.checked)}/> Disable animations</label><label className="check"><input type="checkbox" checked={skip} onChange={e=>setSkip(e.target.checked)}/> Skip optional CSR</label>
      <label className="check quick">Jump to chapter <select value={current} onChange={e=>{navigate(Number(e.target.value));setPresenter(false);}}>{chapters.map((info,i)=><option key={i} value={i}>{format(i)} · {info.title} ({info.time} min)</option>)}</select></label>
      {current===9&&<button onClick={()=>{navigate(10);setPresenter(false);}}>Continue to memory lab <ArrowRight size={16}/></button>}<button className="text-button" onClick={restart}><RotateCcw size={15}/> Restart entire presentation</button></aside>}
    </div>
  </MotionConfig>;
}
