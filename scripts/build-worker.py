from pathlib import Path
import base64,json,mimetypes,shutil
src=Path('static-src');dst=Path('dist');out=Path('worker')
assets={}
for f in src.rglob('*'):
 if f.is_file():
  p='/'+str(f.relative_to(src)); data=f.read_bytes();mime=mimetypes.guess_type(str(f))[0] or 'application/octet-stream';assets[p]={'mime':mime,'data':base64.b64encode(data).decode('ascii')}
if '/guide.js' not in assets:
 assets['/guide.js']={'mime':'text/javascript','data':base64.b64encode(b'const fullGuide=[]; const guideFigures={};').decode('ascii')}
worker=Path('worker/news.mjs').read_text()
worker+='\nconst assets='+json.dumps(assets,separators=(',',':'))+';\n'
worker+='''
export default {async fetch(request,env,ctx){let p=new URL(request.url).pathname;if(p==='/api/briefing'){try{let n=await news();return Response.json(n,{headers:{'Cache-Control':'no-store'}})}catch(e){return Response.json({items:[],fetchedAt:new Date().toISOString(),coverage:[]},{status:503})}}if(p==='/')p='/index.html';let item=assets[p];if(!item)return new Response('Not found',{status:404});let bytes=Uint8Array.from(atob(item.data),c=>c.charCodeAt(0));return new Response(request.method==='HEAD'?null:bytes,{headers:{'content-type':item.mime+(item.mime.startsWith('text/')||item.mime.includes('javascript')?'; charset=utf-8':''),'cache-control':p==='/index.html'?'no-cache':'private, max-age=300','content-length':String(bytes.length)}})}};
'''
if dst.exists():shutil.rmtree(dst)
(dst/'server').mkdir(parents=True);(dst/'server'/'index.js').write_text(worker)
if Path('.openai/hosting.json').exists():
 (dst/'.openai').mkdir();shutil.copy('.openai/hosting.json',dst/'.openai/hosting.json')
print('Embedded',len(assets),'files; worker bytes',len(worker.encode()))
