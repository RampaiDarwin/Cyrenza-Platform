import { readFileSync, existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { publicMessageMetadata } from '@/lib/api/chat';

it('preserves public limitations and recovery without accepting legacy execution metadata', () => {
  const metadata = publicMessageMetadata({
    stale: true, stale_reason: 'The proposal changed.', stop_reason: 'end_turn',
    safety_warnings: [{ type: 'missing_evidence', message: 'The fee remains unconfirmed.' }],
    reasoning: 'PRIVATE THOUGHT', tool_calls: [{ output: 'PRIVATE TOOL' }],
    orchestration_state: { phase: 'PRIVATE PHASE' }, provider_switch: { model: 'PRIVATE MODEL' },
    segments: [{ type: 'reasoning', reasoning_id: 'secret' }], chat_review: { issues: ['PRIVATE REVIEW'] },
  });
  expect(metadata).toEqual({ stale: true, stale_reason: 'The proposal changed.', stop_reason: 'end_turn',
    safety_warnings: [{ type: 'missing_evidence', message: 'The fee remains unconfirmed.' }] });
});

it.each([{ stack: 'PRIVATE STACK', output: 'PRIVATE TOOL OUTPUT' }, ['PRIVATE LOG'], 500])(
  'does not turn a legacy error record into customer-visible JSON', (error) => {
    const metadata = publicMessageMetadata({ error, stop_reason: 'error', partial: true });
    expect(metadata.error).toBe('This response could not be completed.');
    expect(JSON.stringify(metadata)).not.toContain('PRIVATE');
  },
);

it('retains the public error explanation and does not invent an error from null', () => {
  expect(publicMessageMetadata({ error: 'The source could not be read.' }).error).toBe('The source could not be read.');
  expect(publicMessageMetadata({ error: null }).error).toBeNull();
  expect(readFileSync('src/components/workspace/Session.tsx', 'utf8').includes('JSON.stringify(msg.metadata.error)')).toBe(false);
});

it('removes—not merely hides—the retired execution renderers and their Session callers', () => {
  const session = readFileSync('src/components/workspace/Session.tsx', 'utf8');
  for (const marker of ['MessageItemWorkingLog', 'ThinkingBlock', 'PhaseProgress', 'ProviderSwitchBadge', 'currentThought', 'displayToolCalls']) {
    expect(session).not.toContain(marker);
  }
  for (const file of ['message-item/WorkingLog', 'working-log', 'thinking-block', 'tool-call-card', 'phase-progress', 'provider-switch-badge', 'reasoning-disclosure', 'vault-search-results', 'vault-fetch-result']) {
    expect(existsSync(`src/components/ui/chat/${file}.tsx`)).toBe(false);
  }
  expect(existsSync('src/components/ui/chat/vault-tool-parse.ts')).toBe(false);
});

it('keeps genuine user choices without reviving the retired Follow-on/Stage presentation', () => {
  const session = readFileSync('src/components/workspace/Session.tsx', 'utf8');
  const messageTypes = readFileSync('src/stores/chat/types.ts', 'utf8');
  expect(session).toContain('<ChoicePicker');
  for (const marker of ['followup_status', 'parent_message_id', 'stage_index', 'Follow-on pending', 'Stage {']) {
    expect(session).not.toContain(marker);
    expect(messageTypes).not.toContain(marker);
  }
});
