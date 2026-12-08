// Gerüst für die Messungen: kleiner Webserver für das Repository + Chrome ohne Bildschirm, gesteuert über das DevTools-Protokoll (Node 22+)
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import { spawn } from 'node:child_process';import os from 'node:os';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function open(ROOT,{headless=true,port=8765,dbg=9333,w=1280,h=800,dpr=1}={}){
 const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4'};
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(port);
 const prof=process.env.PROFIL||path.join(os.tmpdir(),'quasar-benchmark-profil'); // eigenes Chrome-Profil
 const args=[...(headless?['--headless=new']:[]),'--remote-debugging-port='+dbg,'--user-data-dir='+prof,'--no-first-run','--enable-unsafe-webgpu','--window-size='+w+','+h,'about:blank'];
 const ch=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args,{stdio:'ignore'});
 let L;for(let i=0;i<150;i++){try{L=await(await fetch('http://127.0.0.1:'+dbg+'/json/list')).json();if(L.find(t=>t.type==='page'))break}catch{}await sleep(200)}
 const ws=new WebSocket(L.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend=new Map(),errs=[],logs=[];
 ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);return}
  if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))logs.push(m.params.args.map(a=>a.value??a.description).join(' '))};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async(e,to=60000)=>{const r=await Promise.race([send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true}),sleep(to).then(()=>({result:{result:{value:'TIMEOUT'}}}))]);return r.result?.exceptionDetails?'EVALERR '+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text):r.result?.result?.value};
 await send('Runtime.enable');await send('Page.enable');
 if(headless)await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile:false});
 const go=async(u,ms=3000)=>{await send('Page.navigate',{url:'about:blank'});await sleep(300);await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/'+u});await sleep(ms)};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))};
 const close=()=>{try{ch.kill()}catch{}srv.close()};
 return {send,ev,go,shot,close,errs,logs};
}
