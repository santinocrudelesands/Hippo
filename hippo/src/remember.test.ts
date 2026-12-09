import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { Mem0Backend } from './backends/mem0.js';
import { GraphitiBackend } from './backends/graphiti.js';
import { createMcpServer } from './server.js';
import type { MemoryDecision } from './schemas.js';

const safe: MemoryDecision = {
  decision: 'store', backend: 'mem0', type: 'preference', confidence: 1,
  canonical_memory: 'Use short summaries.', scope: 'project', entities: [], sensitivity: 'safe',
  conflict: false, conflict_policy: 'none', dedupe_key: null, reason: 'Fixture preference.'
};

async function setup(t: TestContext) {
  let decision = safe;
  const classifyMemory = t.mock.fn(async () => decision);
  const mem0 = new Mem0Backend('https://invalid.example');
  const graphiti = new GraphitiBackend('https://invalid.example');
  const fail = async () => { throw Error('Fixture write failed'); };
  const memWrite = t.mock.method(mem0, 'remember', fail);
  const graphWrite = t.mock.method(graphiti, 'remember', fail);
  const server = createMcpServer({ memoryClassifier: { classifyMemory }, mem0, graphiti });
  const client = new Client({ name: 'remember-test', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  await client.connect(b);
  t.after(async () => { await client.close(); await server.close(); });
  const call = (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args });
  async function read(name: string, args: Record<string, unknown>) {
    const response = await call(name, args);
    assert.ok(!response.isError);
    const content = response.content as { type: string; text: string }[];
    assert.equal(content[0].type, 'text');
    return JSON.parse(content[0].text);
  }
  return { call, read, classifyMemory, memWrite, graphWrite, decide: (d: Partial<MemoryDecision>) => { decision = { ...safe, ...d }; } };
}

test('secret precheck covers all free text fields before either tool calls the classifier', async t => {
  const h = await setup(t);
  for (const fields of [
    { content: 'Authorization: Bearer synthetic-example' },
    { content: '-----BEGIN PRIVATE KEY-----' },
    { project_id: 'DEMO_API_KEY=synthetic-example' },
    { current_task: '{"password":"synthetic-example"}' }
  ]) {
    for (const name of ['classify_memory', 'remember']) {
      const r = await h.read(name, { content: 'Use short summaries.', ...fields, ...(name === 'remember' && { force: true }) });
      assert.equal(r.raw_decision, null);
      assert.equal(r.validated_decision.type, 'secret');
      assert.equal(r.validated_decision.canonical_memory, null);
      if (name === 'remember') assert.equal(r.status, 'skipped');
      else assert.equal(r.would_store, false);
    }
  }
  for (const spy of [h.classifyMemory, h.memWrite, h.graphWrite]) assert.equal(spy.mock.callCount(), 0);
});

test('force does not promote an unapproved route, empty memory or classifier-identified secret', async t => {
  const h = await setup(t);
  const cases: [Partial<MemoryDecision>, string][] = [
    [{ decision: 'ask' }, 'needs_confirmation'], [{ decision: 'skip' }, 'skipped'],
    [{ type: 'session', backend: 'none' }, 'skipped'], [{ sensitivity: 'secret' }, 'skipped'],
    [{ backend: 'graphiti', canonical_memory: '   ' }, 'skipped']
  ];
  for (const [decision, status] of cases) {
    h.decide(decision);
    const r = await h.read('remember', { content: 'Use short summaries.', force: true });
    assert.equal(r.status, status);
    assert.equal(r.validated_decision.backend, 'none');
    assert.equal(r.writes, undefined);
  }
  assert.equal(h.memWrite.mock.callCount() + h.graphWrite.mock.callCount(), 0);
  assert.equal(h.classifyMemory.mock.callCount(), cases.length);
});

test('approved route does not report stored when its write fails', async t => {
  const h = await setup(t);
  const r = await h.call('remember', { content: 'Use short summaries.', force: true });
  assert.equal(r.isError, true);
  assert.equal(h.memWrite.mock.callCount(), 1);
});
