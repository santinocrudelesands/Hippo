import type { MemoryDecision, Scope } from './schemas.js';

// Narrow, local checks only. Unknown secret formats may still reach the classifier.
const secretPatterns = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\bBearer\s+[A-Za-z0-9._~+/=-]+/i,
  /(?:\b|_)(?:api[_-]?key|password|token|client[_-]?secret)["']?\s*[:=]\s*["']?[^\s"']+/i,
];

export function precheckSecret(input: { content: string; scope: Scope; project_id?: string; current_task?: string }): MemoryDecision | null {
  if (![input.content, input.project_id, input.current_task].some(value => value && secretPatterns.some(pattern => pattern.test(value)))) return null;
  return {
    decision: 'skip', backend: 'none', type: 'secret', sensitivity: 'secret', scope: input.scope,
    confidence: 1, canonical_memory: null, entities: [], conflict: false, conflict_policy: 'none', dedupe_key: null,
    reason: 'Rejected by local precheck: credential-like content. Classifier was not called.'
  };
}

export function validateDecision(d: MemoryDecision): MemoryDecision {
  if (d.sensitivity === 'secret' || d.type === 'secret') return { ...d, decision: 'skip', backend: 'none', canonical_memory: null, reason: 'Rejected by policy: secret or credential-like content.' };
  if (d.confidence < 0.7) return { ...d, decision: d.sensitivity === 'personal' ? 'ask' : 'skip', backend: 'none', reason: 'Rejected by policy: low classifier confidence.' };
  if (d.conflict && d.conflict_policy !== 'supersedes_existing') return { ...d, decision: 'ask', backend: 'none', reason: 'Requires review: memory conflicts with existing memory.' };
  if (d.type === 'temporary') return { ...d, decision: 'skip', backend: 'none', reason: 'Rejected by policy: temporary context should not be stored.' };
  if (d.type === 'unknown') return { ...d, decision: 'ask', backend: 'none', reason: 'Requires review: unknown memory type.' };
  if (d.decision !== 'store') return { ...d, backend: 'none' };
  if (!d.canonical_memory?.trim()) return { ...d, decision: 'skip', backend: 'none', reason: 'Rejected by policy: store decision lacks canonical memory.' };
  if ((d.type === 'preference' || d.type === 'user_profile') && d.backend !== 'mem0' && d.backend !== 'both') return { ...d, backend: 'mem0', reason: 'Backend corrected by policy: user-level memory belongs in mem0.' };
  if (['project_config', 'procedure', 'decision', 'bug_root_cause', 'entity_fact'].includes(d.type) && d.backend !== 'graphiti' && d.backend !== 'both') return { ...d, backend: 'graphiti', reason: 'Backend corrected by policy: project/entity memory belongs in Graphiti.' };
  if (d.backend === 'none') return { ...d, decision: 'skip', reason: 'Rejected by policy: no approved storage route.' };
  return d;
}
