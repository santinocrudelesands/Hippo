// Synthetic inputs adapted from docs/examples/. None of these records persist.
export const preference = {
  content: 'User prefers concise, direct answers.',
  scope: 'global', project_id: 'global', source: 'user_message'
};
export const procedure = {
  content: 'In Paper Kite, TypeScript checks run from hippo/ with npm run typecheck.',
  scope: 'project', project_id: 'paper-kite', source: 'assistant_summary'
};
export const task = {
  query: 'Before changing the parser, how do I check the types in Paper Kite?',
  scope: 'project', project_id: procedure.project_id
};

export function createFixtures() {
  const memories = [];
  const facts = [];
  return {
    memories, facts,
    deps: {
      memoryClassifier: {
        async classifyMemory({ candidate, source }) {
          const isPreference = candidate === preference.content;
          if (!isPreference && candidate !== procedure.content) throw Error('Not a fixture input');
          return {
            decision: 'store', backend: isPreference ? 'mem0' : 'graphiti',
            type: isPreference ? 'preference' : 'procedure', confidence: 1,
            canonical_memory: candidate, scope: source.scope_hint, entities: [],
            sensitivity: 'safe', conflict: false, conflict_policy: 'none', dedupe_key: null,
            reason: 'Deterministic fixture decision.'
          };
        }
      },
      recallClassifier: {
        async classifyRecallBackend() { return 'g'; },
        async classifyRecallIntent() {
          return { include_mem0: false, include_graphiti: true, expected_types: ['procedure'], reason: 'Project procedure.' };
        }
      },
      mem0: {
        async remember(decision, project_id, scope) {
          const id = `memory-${memories.length + 1}`;
          memories.push({ id, memory: decision.canonical_memory, metadata: { project_id, scope } });
          return { id };
        },
        async recall(_query, _max, projectId) {
          return { results: memories.filter(m => m.metadata.project_id === projectId) };
        }
      },
      graphiti: {
        async remember(decision, group) {
          const episode = `episode-${facts.length + 1}`;
          facts.push({ group, uuid: `fact-${facts.length + 1}`, episodes: [episode], fact: decision.canonical_memory });
          return { uuid: episode };
        },
        async recall(_query, group) {
          return { facts: { result: { facts: facts.filter(f => f.group === group) } } };
        }
      }
    }
  };
}
