import http from 'node:http';
import { HttpAgent } from '@ag-ui/client';
import { EventType } from '@ag-ui/core';
const server = http.createServer((req,res)=>{
  req.resume(); req.on('end',()=>{
    res.writeHead(200,{'Content-Type':'text/event-stream'});
    const send=e=>res.write(`data: ${JSON.stringify(e)}\n\n`);
    send({type:EventType.RUN_STARTED,threadId:'t',runId:'r'});
    send({type:EventType.RUN_ERROR,message:'rate limited',code:'429'});
    res.end();
  });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const agent=new HttpAgent({url:`http://127.0.0.1:${server.address().port}/a`,agentId:'d',threadId:'t'});
let threw=false;
try { await agent.runAgent({runId:'r'}); } catch(e){ threw=true; console.log('抛错:',e.message); }
console.log('Promise 是否抛错:', threw ? '是' : '否 —— runAgent 正常 resolve');
server.close();
