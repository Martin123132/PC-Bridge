import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { once } from 'node:events';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { BridgeCore } from '../src/core.mjs';
import { makeMcpApp } from '../src/mcp.mjs';

test('the loopback MCP transport lists the normal tools and returns bridge status', async t => {
  const dataDir = await realpath(await mkdtemp(path.join(os.tmpdir(), 'pcbridge-transport-')));
  const core = new BridgeCore({ dataDir });
  await core.init();
  core.chaffProtected = { latched: false, dispatch: (_name, args, operation) => operation(args) };
  const token = randomBytes(32).toString('hex');
  const listener = makeMcpApp(core, token).listen(0, '127.0.0.1');
  await once(listener, 'listening');
  t.after(async () => {
    await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));
    await rm(dataDir, { recursive: true, force: true });
  });
  const url = 'http://127.0.0.1:' + listener.address().port + '/mcp';
  const protocolVersion = '2025-11-25';
  const headers = {
    authorization: 'Bearer ' + token,
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    'mcp-protocol-version': protocolVersion
  };
  const denied = await fetch(url, { method: 'POST', headers: { ...headers, authorization: '' }, body: '{}' });
  assert.equal(denied.status, 403);
  await denied.text();
  async function rpc(id, method, params = {}) {
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) });
    const body = await res.text();
    assert.equal(res.status, 200, body);
    const message = res.headers.get('content-type').includes('text/event-stream')
      ? JSON.parse(body.split('\n').find(line => line.startsWith('data: ')).slice(6))
      : JSON.parse(body);
    assert.equal(message.id, id);
    assert.equal(message.error, undefined, JSON.stringify(message.error));
    return message.result;
  }
  const init = await rpc(1, 'initialize', { protocolVersion, capabilities: {}, clientInfo: { name: 'PC Bridge QA', version: '1.0.0' } });
  assert.equal(init.serverInfo.name, 'pc-bridge');
  const result = await rpc(2, 'tools/list');
  assert.equal(result.tools.length, 24);
  assert.ok(result.tools.some(tool => tool.name === 'bridge_run_project_task'));
  const status = await rpc(3, 'tools/call', { name: 'bridge_status', arguments: {} });
  assert.notEqual(status.isError, true, JSON.stringify(status.content));
  assert.equal(status.structuredContent.data.app, 'PC Bridge');
  assert.equal(status.structuredContent.data.access_enabled, false);
});
