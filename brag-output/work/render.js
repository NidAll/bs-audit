// usage: node render.js <outdir> <spec> [workers]   spec: "0,30,60" or "a-b" ; env SUB=n for motion blur subframes list file
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'web');const mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jsonl':'text/plain','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(root)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)});
(async()=>{const [,,out,spec,nw='1']=process.argv;fs.mkdirSync(out,{recursive:true});
 let fr=[];spec.split(',').forEach(s=>{const m=s.match(/^(\d+)-(\d+)$/);if(m)for(let i=+m[1];i<=+m[2];i++)fr.push(i);else fr.push(+s)});
 const blur=process.env.BLUR?JSON.parse(fs.readFileSync(process.env.BLUR)):null;const N=+(process.env.SUBN||5),SHUT=.55;
 const jobs=[];fr.forEach(f=>{if(blur&&blur.some(([a,b])=>f>=a&&f<=b))for(let k=0;k<N;k++)jobs.push([f+SHUT*(k/(N-1)-.0),`${String(f).padStart(5,'0')}_${k}`]);else jobs.push([f,String(f).padStart(5,'0')])});
 await new Promise(r=>srv.listen(0,r));const url=`http://127.0.0.1:${srv.address().port}/index.html`;
 const n=Math.min(+nw,jobs.length),t0=Date.now();const chunk=Math.ceil(jobs.length/n);
 await Promise.all([...Array(n)].map(async(_,w)=>{const mine=jobs.slice(w*chunk,(w+1)*chunk);if(!mine.length)return;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});await p.goto(url);await p.evaluate(()=>boot());
  for(const [f,name] of mine){const o=path.join(out,name+'.jpg');if(process.env.SKIP&&fs.existsSync(o))continue;await p.evaluate(f=>renderFrame(f),f);await p.screenshot({path:o,type:'jpeg',quality:97})}await b.close()}));
 srv.close();console.log(jobs.length,'shots',((Date.now()-t0)/1000).toFixed(1)+'s')})();
