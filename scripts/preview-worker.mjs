import http from 'node:http';
import worker from '../dist/server/index.js';
const i=process.argv.indexOf('--port');const port=Number(i>=0?process.argv[i+1]:process.env.PORT||3000);
http.createServer(async(req,res)=>{try{let request=new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers});let r=await worker.fetch(request,{},{});res.writeHead(r.status,Object.fromEntries(r.headers.entries()));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('Preview error')}}).listen(port,'0.0.0.0',()=>console.log('MarketCraft preview on '+port))
