'use client';

import { useState, type PointerEvent } from 'react';
import { Image, Map, Network, Star } from 'lucide-react';
import { edit, reshape, tripletArray, zeros } from '../math';
import { MatrixGrid, Panel, Table } from './Controls';

const positions=[[67,125],[147,59],[265,65],[336,142],[231,218],[112,212]];
const modes=['Social network','Recommendations','Digital image','Road network'] as const;
const sampleImage:number[]=Array.from({length:64},(_,i)=>[19,20,26,27,28,29,34,36,37,43,44].includes(i)?[27,28,36].includes(i)?4:9:0);
const ratingDefaults=[[0,4,0,0,0],[0,0,0,2,0],[5,0,0,0,0],[0,0,3,0,0]];
const socialNames=['A','B','C','D','E','F'];
const roadNames=['N','E','H','W','S','C'];

function Graph({road}:{road:boolean}) {
  const [nodes,setNodes]=useState(positions);
  const [edges,setEdges]=useState(road?[[0,1],[1,2],[2,3],[3,4],[4,5]]:[[0,1],[0,5],[1,2],[2,5],[3,4]]);
  const [selected,setSelected]=useState<number|null>(null);
  const [drag,setDrag]=useState<{i:number,x:number,y:number,moved:boolean}|null>(null);
  const names=road?roadNames:socialNames;
  const adjacency=zeros(6,6);
  edges.forEach(([a,b])=>{adjacency[a][b]=adjacency[b][a]=1;});
  function choose(i:number){
    if(selected===null||selected===i){setSelected(selected===i?null:i);return;}
    const [a,b]=[selected,i].sort((x,y)=>x-y);
    setEdges(prev=>adjacency[a][b]?prev.filter(([x,y])=>a!==x||b!==y):[...prev,[a,b]]);
    setSelected(null);
  }
  function move(e:PointerEvent<SVGSVGElement>){
    if(!drag||(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4))return;
    const point=e.currentTarget.createSVGPoint();
    point.x=e.clientX;point.y=e.clientY;
    const transform=e.currentTarget.getScreenCTM();
    if(!transform)return;
    const {x,y}=point.matrixTransform(transform.inverse());
    setNodes(prev=>prev.map((p,i)=>i===drag.i?[Math.max(22,Math.min(378,x)),Math.max(22,Math.min(236,y))]:p));
    if(!drag.moved)setDrag({...drag,moved:true});
  }
  return <div className="split">
    <Panel title={road?'Road map':'Connection map'} detail={`${edges.length} CONNECTIONS`}>
      <svg className="network" viewBox="0 0 400 258" onPointerMove={move} onPointerCancel={()=>setDrag(null)} onPointerUp={()=>{if(drag&&!drag.moved)choose(drag.i);setDrag(null);}} aria-label="Interactive undirected graph">
        {edges.map(([a,b])=><line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]}/>)}
        {nodes.map(([x,y],i)=><g key={i} role="button" aria-label={`Node ${names[i]}`} aria-pressed={selected===i} tabIndex={0} className={selected===i?'node-selected':''} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(i);}}} onPointerDown={e=>{e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);setDrag({i,x:e.clientX,y:e.clientY,moved:false});}}>
          <circle cx={x} cy={y} r={19}/><text x={x} y={y} dy=".34em" textAnchor="middle">{names[i]}</text>
        </g>)}
      </svg>
      <p>Drag nodes to rearrange them. Select two nodes to add or remove their connection.</p>
    </Panel>
    <Panel title="Adjacency matrix" detail={names.join(' · ')}><MatrixGrid m={adjacency} row={selected??-1} col={selected??-1} shade/><p>Each link is undirected, so both mirrored cells contain 1. These models use one integer per potential connection. Larger networks may also store direction, distance, or other information.</p></Panel>
  </div>;
}
function Ratings(){
  const [m,setM]=useState(ratingDefaults);
  const [i,setI]=useState(0);
  const count=m.flat().filter(Boolean).length;
  return <div className="split"><Panel title="Users × products" detail={`${count} OF 20 RATINGS`}><MatrixGrid m={m} id="rating" onSelect={setI} select={i} shade/></Panel><Panel title="Set a rating"><p>User {Math.floor(i/5)}, product {i%5}. Select a cell and choose a rating.</p><div className="tools">{[0,1,2,3,4,5].map(n=><button key={n} aria-pressed={m.flat()[i]===n} onClick={()=>setM(edit(m,i,n))}>{n===0?'Unrated':n}<Star size={14}/></button>)}</div><p>Zero indicates an unrecorded rating in this model. A recommendation system also needs a method for predicting preferences.</p></Panel></div>;
}
function Pixels(){
  const [pixels,setPixels]=useState(sampleImage);
  const [ink,setInk]=useState(9);
  const [paint,setPaint]=useState<number|null>(null);
  function pixel(i:number){setPixels(prev=>prev[i]===ink?prev:prev.map((v,j)=>j===i?ink:v));}
  function paintMove(e:PointerEvent<HTMLDivElement>){
    if(paint!==e.pointerId)return;
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-pixel]');
    if(hit&&e.currentTarget.contains(hit))pixel(Number(hit.dataset.pixel));
  }
  return <div className="split"><Panel title="Pixel canvas" detail="8 × 8 GRAYSCALE">
    <div className="pixel-grid" onPointerMove={paintMove} onLostPointerCapture={()=>setPaint(null)} onPointerUp={()=>setPaint(null)} onPointerCancel={()=>setPaint(null)}>{pixels.map((v,i)=><button key={i} data-pixel={i} aria-label={`Pixel ${Math.floor(i/8)}, ${i%8}, value ${v}`} style={{backgroundColor:`rgb(${v*28},${v*28},${v*28})`}} onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);setPaint(e.pointerId);pixel(i);}} onClick={e=>{if(e.detail===0)pixel(i);}}/>)}</div>
    <div className="tools">{[[9,'White'],[4,'Gray'],[0,'Erase']].map(([n,label])=><button key={n} aria-pressed={ink===n} onClick={()=>setInk(Number(n))}>{label}</button>)}<button onClick={()=>setPixels(Array(64).fill(0))}>Clear canvas</button></div>
  </Panel><Panel title="Stored coordinates"><Table rows={tripletArray(reshape(pixels,8))}/><p>Black has value 0. This example stores the positions and intensities of lit pixels. General-purpose image formats use different compression methods.</p></Panel></div>;
}
export function Applications(){
  const [mode,setMode]=useState(0);
  const icons=[Network,Star,Image,Map];
  return <div className="chapter-stack"><div className="tabs" aria-label="Sparse data examples">{modes.map((name,i)=>{const Icon=icons[i];return <button key={name} aria-pressed={mode===i} onClick={()=>setMode(i)}><Icon size={17}/>{name}</button>;})}</div>
    <div hidden={mode!==0}><Graph road={false}/></div><div hidden={mode!==1}><Ratings/></div><div hidden={mode!==2}><Pixels/></div><div hidden={mode!==3}><Graph road/></div>
  </div>;
}
