import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('out');
const port = Number(process.env.PORT || 3000);
const types = { '.pdf':'application/pdf', '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8', '.json':'application/json' };
createServer(async (request,response)=>{
  try {
    const path=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    const file=resolve(root, '.'+(path.endsWith('/')?`${path}index.html`:path));
    if(!file.startsWith(root+sep)) throw new Error('Invalid file');
    const info=await stat(file);
    if(!info.isFile())throw new Error('Missing file');
    response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':info.size,'Cache-Control':path.startsWith('/_next/static/')?'public, max-age=31536000, immutable':'no-cache'});
    if(request.method==='HEAD') response.end();
    else createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404,{'Content-Type':'text/plain'});
    response.end('Page not found');
  }
}).listen(port,'0.0.0.0',()=>console.log(`Beyond Zero ready on http://localhost:${port}`));
