import { expect, test } from '@playwright/test';

test('reloaded Assistant explanation is visible without legacy thinking or execution panels', async ({ page }) => {
  // Controlled reads only; no customer conversation is created or changed.
  const explanation = 'Beta costs less over the stated 24-month term because its lower fee outweighs the higher interest rate. The comparison excludes repayment of principal.';
  await page.route('**/api/backend/v1/conversations/explanation-proof**', async (route) => {
    if (route.request().url().endsWith('/artifacts')) return route.fulfill({ json: [] });
    return route.fulfill({ json: {
      conversation_id: 'explanation-proof', title: 'Supported explanation', total_messages: 1, pending_user_action: null,
      messages: [{ message_id: 'explained-answer', role: 'assistant', content: explanation,
        created_at: '2026-09-21T10:00:00Z', results: [], metadata: {
          reasoning: 'PRIVATE_REASONING_MUST_NOT_RENDER',
          provider_switch: { from_provider: 'PRIVATE_PROVIDER', to_provider: 'OTHER_PRIVATE_PROVIDER' },
          orchestration_state: { current_phase: 'PRIVATE_EXECUTION_PHASE' },
          tool_calls: [{ tool_name: 'private_tool', display_label: 'PRIVATE_TOOL_LABEL', status: 'completed' }],
          segments: [{ type: 'reasoning', reasoning_id: 'r1' }],
          stale: true, stale_reason: 'A revised proposal is awaiting comparison.',
        } }],
    } });
  });
  await page.goto('/home?conversation=explanation-proof');
  await expect(page.getByText(explanation, { exact: true })).toBeVisible();
  await expect(page.getByText('This response is out of date.')).toBeVisible();
  await expect(page.getByText('A revised proposal is awaiting comparison.', { exact: false })).toBeVisible();
  for (const text of ['PRIVATE_REASONING_MUST_NOT_RENDER', 'PRIVATE_PROVIDER', 'PRIVATE_EXECUTION_PHASE', 'PRIVATE_TOOL_LABEL']) {
    await expect(page.getByText(text, { exact: false })).toHaveCount(0);
  }
  await page.reload();
  await expect(page.getByText(explanation, { exact: true })).toBeVisible();
  await expect(page.getByLabel('Assistant activity')).toHaveCount(0);
});
