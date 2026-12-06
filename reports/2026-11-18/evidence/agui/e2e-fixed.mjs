import http from 'node:http';
import { HttpAgent } from '@ag-ui/client';
import { EventType } from '@ag-ui/core';

let got = null;
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    got = JSON.parse(body || '{}');
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    const send = e => res.write(`data: ${JSON.stringify(e)}\n\n`);
    send({ type: EventType.RUN_STARTED, threadId: got.threadId, runId: got.runId });
    send({ type: EventType.TEXT_MESSAGE_START, messageId: 'm9', role: 'assistant' });
    send({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: 'm9', delta: `收到 ${got.messages?.length ?? 0} 条历史` });
    send({ type: EventType.TEXT_MESSAGE_END, messageId: 'm9' });
    send({ type: EventType.RUN_FINISHED, threadId: got.threadId, runId: got.runId });
    res.end();
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const agent = new HttpAgent({ url: `http://127.0.0.1:${port}/agent`, agentId: 'demo', threadId: 't-fixed' });
console.log('addMessage 是否存在:', typeof agent.addMessage);
if (typeof agent.addMessage === 'function') {
  agent.addMessage({ id: 'u1', role: 'user', content: '今天榜里哪个值得跑？' });
} else {
  agent.messages.push({ id: 'u1', role: 'user', content: '今天榜里哪个值得跑？' });
}
await agent.runAgent({ runId: 'r-fixed' });
console.log(JSON.stringify({
  backendSaw: { threadId: got?.threadId, runId: got?.runId, messages: got?.messages?.length, firstContent: got?.messages?.[0]?.content },
  reply: agent.messages.at(-1)?.content,
}, null, 2));
server.close();
