'use client';

import { ArrowDownRight, ArrowRight, AudioLines, Crosshair, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { team } from '../chapters';
import ClickSpark from './ClickSpark';
import Magnet from './Magnet';

const marks: Record<number, number> = {2:7,16:4,25:9,39:2,42:6,54:8,68:3,71:5};
const dense = Array.from({length:80},(_,i)=>i%5===0?0:(i*37+11)%10);
const plates = [
  { color: 'cobalt', title: 'Row', notation: 'r', coordinates: '0 → 7' },
  { color: 'orange', title: 'Column', notation: 'c', coordinates: '0 → 9' },
  { color: 'violet', title: 'Value', notation: 'v', coordinates: 'a[r][c]' },
];

export function Intro({begin, noMotion,active}:{begin:()=>void,noMotion:boolean,active:boolean}) {
  const panel=useRef<HTMLDivElement>(null);
  const animation=useRef<gsap.core.Timeline|null>(null);
  const [playing,setPlaying]=useState(false);
  const settle=useCallback(()=>{
    animation.current?.revert();
    setPlaying(false);
  },[]);
  const replay=useCallback(()=>{
    if(noMotion) return;
    animation.current?.revert();
    setPlaying(true);
    const timeline=gsap.timeline({onComplete:()=>setPlaying(false)});
    animation.current=timeline;
    timeline.fromTo(panel.current!.querySelectorAll('.matrix-value'),{opacity:.5,y:11},{opacity:1,y:0,duration:.3,stagger:{amount:.55,from:'random'}})
      .to(panel.current!.querySelectorAll('.transient-number'),{opacity:0,duration:.22,stagger:{amount:.22}},'-.14')
      .fromTo(panel.current!.querySelectorAll('.is-mark'),{scale:.68},{scale:1,duration:.38,stagger:.035,ease:'back.out(2)'},'-.27')
      .fromTo(panel.current!.querySelectorAll('.matrix-plate'),{x:26,opacity:.4},{x:0,opacity:1,duration:.44,stagger:.055},'-.52')
      .fromTo('.hero-title',{opacity:.65,y:12},{opacity:1,y:0,duration:.4},'-.2');
  },[noMotion]);
  const auto=useRef(false);
  useEffect(()=>{
    if(active&&!noMotion&&!auto.current&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const timer=window.setTimeout(()=>{auto.current=true;replay();},260);
      return ()=>window.clearTimeout(timer);
    }
  },[active,noMotion,replay]);
  useEffect(()=>{
    if(!active||noMotion){
      const timer=window.setTimeout(settle,0);
      return ()=>window.clearTimeout(timer);
    }
    return ()=>{animation.current?.revert();};
  },[active,noMotion,settle]);
  return <div className="intro">
    <div className="hero">
      <div className="hero-copy">
        <div className="hero-kicker mono"><i/> DATA STRUCTURES USING C</div>
        <h1 className="hero-title" tabIndex={-1}>Beyond<br/><span>zero</span><span className="hero-period">.</span></h1>
        <p className="hero-subtitle">An interactive exploration of sparse matrices.</p>
        <p className="hero-topic">Sparse Matrix and its Representations Using Arrays</p>
        <div className="hero-actions">
          <ClickSpark sparkColor="#5440de" sparkRadius={21} disabled={noMotion} style={{width:"auto",height:"auto"}}>
            <button className="primary begin" onClick={()=>{settle();begin();}}>Begin Experience <ArrowRight size={18}/></button>
          </ClickSpark>
          <Magnet padding={12} magnetStrength={12} maxOffset={3} disabled={noMotion||!active}><button className="text-button replay" onClick={playing?settle:replay} disabled={noMotion}><RotateCcw size={15}/>{playing?'Skip intro':'Replay intro'}</button></Magnet>
        </div>
        <div className="hero-key mono"><kbd>→</kbd> OR PRESS RIGHT ARROW TO BEGIN</div>
      </div>
      <div className="hero-visual" ref={panel} onPointerLeave={event=>{
        event.currentTarget.style.removeProperty('--turn');
        event.currentTarget.style.removeProperty('--tilt');
      }} onPointerMove={event=>{
        if(noMotion || event.pointerType==='touch') return;
        const rect=event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--turn',`${((event.clientX-rect.left)/rect.width-.5)*13}deg`);
        event.currentTarget.style.setProperty('--tilt',`${(.5-(event.clientY-rect.top)/rect.height)*9}deg`);
      }}>
        <div className="matrix-exhibit">
          <div className="exhibit-orbit" aria-hidden="true"/>
          <div className="matrix-sculpture">
            {plates.map(({color,title,notation,coordinates})=><div key={color} aria-hidden="true" className={`matrix-plate plate-${color}`}>
              <span className="mono">{title}</span><b>{notation}</b><span className="mono">{coordinates}</span>
            </div>)}
            <div className="matrix-face">
              <div className="visual-top mono"><div><Crosshair size={15}/> MATRIX FIELD</div><span>8 × 10</span></div>
              <div className="hero-matrix-wrap">
                <div className="matrix-corner tl"/><div className="matrix-corner tr"/><div className="matrix-corner bl"/><div className="matrix-corner br"/>
                <div className="hero-axis-x mono">{Array.from({length:10},(_,i)=><span key={i}>{String(i).padStart(2,'0')}</span>)}</div>
                <div className="hero-axis-y mono">{Array.from({length:8},(_,i)=><span key={i}>{String(i).padStart(2,'0')}</span>)}</div>
                <div className="hero-matrix mono" role="img" aria-label="8 by 10 matrix with eight non-zero values and 90 percent sparsity">
                  {dense.map((n,i)=><div key={i} className={marks[i]?'is-mark':''}><span className="matrix-value">{marks[i]??0}</span>{!marks[i]&&<span aria-hidden className={`transient-number ${playing?'visible':''}`}>{n}</span>}</div>)}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="visual-stats">
          <div><small>ELEMENTS</small><strong>80</strong></div><div><small>NON-ZERO</small><strong>08</strong></div><div><small>SPARSITY</small><strong>90<span>%</span></strong></div>
        </div>
      </div>
    </div>
    <div className="credit-strip">
      <div className="credit-school"><ArrowDownRight size={18}/><span>Rajagiri College of Social Sciences</span></div>
      <div className="credit-team"><span className="mono">PRESENTED BY</span><span>{team.map((name,i)=>i===0?`${name} (Team Leader)`:name).join(' · ')}</span></div>
    </div>
    <button className="next-chapter" onClick={begin}><div><span className="mono"><AudioLines size={15}/> UP NEXT / CHAPTER 01</span><strong>What is an array?</strong></div><ArrowRight size={24}/></button>
  </div>;
}
