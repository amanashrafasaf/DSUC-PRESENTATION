'use client';

import { useState } from 'react';

export function CopyProgram({program}:{program:string}) {
  const [status,setStatus]=useState('');
  return <span className="copy-program"><button onClick={async()=>{
    try { await navigator.clipboard.writeText(program); setStatus('Program copied.'); }
    catch { setStatus('Select and copy the program below.'); }
  }}>Copy C program</button><span role="status">{status}</span></span>;
}
