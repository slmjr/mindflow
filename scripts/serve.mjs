import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),port=Number(process.argv[2])||8781;
const server=createServer(async(req,res)=>{try{const file=req.url==='/'?'index.html':req.url.replace(/^\//,'');if(file.includes('..'))throw new Error('invalid path');const body=await readFile(new URL(file,root));const type=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.svg')?'image/svg+xml':'application/octet-stream';res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body)}catch{res.writeHead(404);res.end('Not found')}});
server.listen(port,'127.0.0.1',()=>console.log(`Mindflow: http://127.0.0.1:${port}`));
