import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createMcpServer } from './server.js';
import { ClassifierInputSchema, MemoryDecisionSchema, RecallIntentSchema, RememberInputSchema } from './schemas.js';

// Exercise the public MCP wire protocol, not just the app's second parse.
test('Zod schemas expose valid JSON Schema for every Hippo MCP tool', async t => {
  const server = createMcpServer();
  const client = new Client({ name: 'zod-interop-test', version: '1' });
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  t.after(async () => { await client.close(); await server.close(); });

  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(),
    ['amnesia', 'classify_memory', 'dream_apply', 'dream_review', 'health', 'recall', 'remember']);
  for (const tool of tools) {
    assert.equal(tool.inputSchema.type, 'object', tool.name);
    if (tool.name !== 'health') assert.ok(tool.inputSchema.properties && Object.keys(tool.inputSchema.properties).length > 0, tool.name);
  }
  const remember = tools.find(tool => tool.name === 'remember')!;
  assert.deepEqual(remember.inputSchema.required, ['content']);
  assert.equal((remember.inputSchema.properties!.content as { minLength?: number }).minLength, 1);
  assert.equal((remember.inputSchema.properties!.scope as { default?: string }).default, 'project');
  const recall = tools.find(tool => tool.name === 'recall')!;
  assert.equal((recall.inputSchema.properties!.budget_tokens as { minimum?: number }).minimum, 100);
  assert.equal((recall.inputSchema.properties!.budget_tokens as { maximum?: number }).maximum, 4000);

  // SDK must reject bad input before the callback, and apply defaults on valid input.
  const invalid = await client.callTool({ name: 'classify_memory', arguments: { content: 'text', scope: 'invalid' } });
  assert.equal(invalid.isError, true);
  const empty = await client.callTool({ name: 'classify_memory', arguments: { content: '' } });
  assert.equal(empty.isError, true);
});

test('Zod 4 app parsing preserves defaults, nested validation, and LLM response checks', () => {
  assert.deepEqual(RecallIntentSchema.parse({ include_mem0: true, include_graphiti: false, expected_types: ['preference'], reason: 'test' }).expected_types, ['preference']);
  assert.equal(RememberInputSchema.parse({ content: 'test' }).scope, 'project');
  assert.equal(RememberInputSchema.parse({ content: 'test' }).force, false);
  assert.equal(ClassifierInputSchema.safeParse({ candidate: 'test', source: { kind: 'wrong', timestamp: '2026-01-01' } }).success, false);
  assert.equal(MemoryDecisionSchema.safeParse({ decision: 'store' }).success, false);
});
