import http from 'node:http';
import { HttpAgent } from '@ag-ui/client';
import { EventType } from '@ag-ui/core';

let receivedInput = null;

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    let input = {};
    try { input = JSON.parse(body || '{}'); } catch { /* 忽略 */ }
    receivedInput = input;

    if (req.url === '/broken') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write(`data: ${JSON.stringify({ type: EventType.RUN_ERROR, message: '模拟后端 429 限流' })}\n\n`);
      return res.end();
    }

    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    const threadId = input.threadId ?? 't1';
    const runId = input.runId ?? 'r1';
    const send = (e) => res.write(`data: ${JSON.stringify(e)}\n\n`);

    send({ type: EventType.RUN_STARTED, threadId, runId });
    send({ type: EventType.STATE_SNAPSHOT, snapshot: { step: 1, repo: 'ag-ui' } });
    const messageId = 'm1';
    send({ type: EventType.TEXT_MESSAGE_START, messageId, role: 'assistant' });
    for (const delta of ['今日榜第一是 Claude-BugHunter，', '但真正能跑通接口的是 ag-ui：', '事件流能按顺序抵达前端。']) {
      send({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta });
    }
    send({ type: EventType.TEXT_MESSAGE_END, messageId });
    send({ type: EventType.STATE_DELTA, delta: [{ op: 'replace', path: '/step', value: 2 }] });
    send({ type: EventType.RUN_FINISHED, threadId, runId, result: { ok: true } });
    res.end();
  });
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const collected = [];
const agent = new HttpAgent({ url: `${base}/agent`, agentId: 'demo-agent' });
const result = await agent.runAgent(
  { threadId: 't-demo', runId: 'r-demo', messages: [{ id: 'u1', role: 'user', content: '今天榜里哪个值得跑？' }] },
  { onEvent: ({ event }) => collected.push(event) }
);

console.log(JSON.stringify({
  port,
  sentToBackend: { threadId: receivedInput?.threadId, runId: receivedInput?.runId, messageCount: receivedInput?.messages?.length },
  eventCount: collected.length,
  eventTypes: collected.map(e => e.type),
  finalMessage: agent.messages.at(-1)?.content,
  state: agent.state,
  resultKeys: Object.keys(result ?? {}),
}, null, 2));

// 错误路径：后端返回 RUN_ERROR
const bad = new HttpAgent({ url: `${base}/broken`, agentId: 'demo-agent' });
try {
  await bad.runAgent({ threadId: 't-err', runId: 'r-err', messages: [{ id: 'u2', role: 'user', content: 'err' }] });
  console.log('错误路径：未抛错（意外）');
} catch (e) {
  console.log('错误路径：抛出 ->', e.constructor.name, '|', String(e.message).slice(0, 120));
}

server.close();
