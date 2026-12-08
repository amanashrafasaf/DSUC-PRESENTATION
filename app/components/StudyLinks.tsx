'use client';

import { useState } from 'react';
import { ArrowUpRight, Download, Link2 } from 'lucide-react';
import Image from 'next/image';
import { notesPath, pdfPath, publicWebsite, qrPath } from '../public-links';

export function StudyLinks({className=''}:{className?:string}) {
  return <div className={`study-links ${className}`}>
    <a href={notesPath}>Study notes <ArrowUpRight size={15}/></a>
    <a href={pdfPath} download>Download Notes <Download size={15}/></a>
  </div>;
}

export function ShareContent() {
  const [message,setMessage]=useState('');
  const url=publicWebsite();
  return <div className="share-content">
    {url?<><Image src={qrPath} unoptimized width={220} height={220} alt="QR code for the public Beyond Zero website"/>
      <a className="public-url" href={url}>{url}</a>
      <button className="text-button" onClick={async()=>{
        try{await navigator.clipboard.writeText(url);setMessage('Website link copied.');}
        catch{setMessage('Select the website address above to copy it.');}
      }}><Link2 size={16}/> Copy website link</button>
      <p role="status">{message}</p>
    </>:<p>A public QR code will appear when a production website URL is configured.</p>}
    <StudyLinks/>
  </div>;
}
