// Opens a headless Chrome and talks to it directly, with nothing to install but Node 22 and a Chrome or Chromium.
import{spawn}from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const find=()=>{const c=[process.env.CHROME];for(const d of['/opt/pw-browsers',path.join(os.homedir(),'.cache/ms-playwright')])try{for(const x of fs.readdirSync(d).filter(x=>/^chromium-\d/.test(x)))c.push(`${d}/${x}/chrome-linux/chrome`,`${d}/${x}/chrome-linux64/chrome`)}catch{}
  c.push('/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');return c.find(x=>x&&fs.existsSync(x))};
export async function open(){const exe=find();if(!exe)throw Error('No Chrome found. Set CHROME=/path/to/chrome, or: npx playwright install chromium');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'krom-')),p=spawn(exe,['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=0','--user-data-dir='+dir,...(process.env.HTTPS_PROXY?['--proxy-server='+process.env.HTTPS_PROXY,'--proxy-bypass-list=127.0.0.1']:[]),'about:blank'],{stdio:'ignore'});
  const f=path.join(dir,'DevToolsActivePort');for(let i=0;i<100&&!(fs.existsSync(f)&&fs.readFileSync(f,'utf8').includes('\n'));i++)await new Promise(r=>setTimeout(r,100));
  const port=fs.readFileSync(f,'utf8').split('\n')[0],t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const wait=new Map,on=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){const[ok,no]=wait.get(d.id);wait.delete(d.id);d.error?no(Error(d.error.message)):ok(d.result)}else on.forEach(f=>f(d))};
  const s=(method,params={})=>new Promise((ok,no)=>{wait.set(++id,[ok,no]);ws.send(JSON.stringify({id,method,params}))});
  return{s,on:f=>on.push(f),js:async e=>{const r=await s('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value},end:()=>{ws.close();p.kill()}}}
