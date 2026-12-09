import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createMcpServer } from '../../hippo/dist/server.js';
import { preference, procedure, task, createFixtures } from './fixtures.mjs';

// Use the SDK installed by the application; the example has no package of its own.
const require = createRequire(new URL('../../hippo/package.json', import.meta.url));
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { InMemoryTransport } = require('@modelcontextprotocol/sdk/inMemory.js');
// Fail closed even if a regression makes Hippo fall back to a configured provider.
globalThis.fetch = () => { throw Error('Fixture demo does not allow network requests'); };
const { deps, memories, facts } = createFixtures();
const server = createMcpServer(deps);
const client = new Client({ name: 'routing-demo', version: '1' });
const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
async function call(name, args) {
  const result = await client.callTool({ name, arguments: args });
  assert.ok(!result.isError, `${name}: ${JSON.stringify(result.content)}`);
  return JSON.parse(result.content[0].text);
}

try {
  await server.connect(serverSide);
  await client.connect(clientSide);
  console.log('Fixture: two memories, one MCP server (no live services)');
  const cases = [[preference, 'mem0'], [procedure, 'graphiti']];
  for (const [input, backend] of cases) {
    const preview = await call('classify_memory', input);
    assert.equal(preview.would_store, true);
    assert.equal(preview.validated_decision.backend, backend);
    assert.equal(memories.length + facts.length, 0);
    console.log(`classify_memory: ${preview.validated_decision.type} -> ${backend} (no write)`);
  }
  const refs = {};
  for (const [input, backend] of cases) {
    const { status, writes } = await call('remember', input);
    assert.equal(status, 'stored');
    assert.deepEqual(Object.keys(writes), [backend]);
    const ref = writes[backend].id ?? writes[backend].uuid;
    assert.ok(ref);
    refs[backend] = ref;
    console.log(`remember: ${backend}/${ref}`);
  }
  assert.equal(memories.length, 1);
  assert.equal(facts.length, 1);
  assert.equal(memories[0].id, refs.mem0);
  assert.equal(memories[0].memory, preference.content);
  assert.equal(memories[0].metadata.scope, preference.scope);
  assert.equal(facts[0].group, procedure.project_id);
  assert.deepEqual(facts[0].episodes, [refs.graphiti]);
  const recall = await call('recall', task);
  assert.deepEqual(recall.backend_errors, {});
  assert.deepEqual(recall.route.included_backends, ['graphiti']);
  assert.deepEqual(recall.sources, [{ backend: 'graphiti', id: facts[0].uuid, content: procedure.content }]);
  assert.ok(recall.memory_brief.some(line => line.includes('npm run typecheck')));
  console.log(`recall [${task.project_id}]: ${task.query}`);
  console.log(recall.memory_brief.join('\n'));
  for (const s of recall.sources) console.log(`source: ${s.backend}/${s.id}`);
  const unrelated = await call('recall', { ...task, project_id: 'other-project' });
  assert.deepEqual(unrelated.backend_errors, {});
  assert.deepEqual(unrelated.sources, []);
  assert.deepEqual(unrelated.memory_brief, []);
  console.log('recall [other-project]: no sources');
} finally {
  await client.close();
  await server.close();
}
