import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

async function choose(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

async function read<T>(request: APIRequestContext, path: string): Promise<T> {
  const response = await request.get('/api/backend/v1' + path);
  expect(response.ok(), await response.text()).toBeTruthy();
  return response.json();
}

test('settings routes stay distinct and profile changes survive reload', async ({ page, request }) => {
  // Mutation acceptance is only for an explicitly designated disposable
  // identity. Never rename the founder's ordinary development/login account.
  const disposableUser = process.env.CYRENZA_E2E_DISPOSABLE_USER_ID;
  test.skip(!disposableUser, 'Profile mutation requires an explicit disposable test identity');
  const original = await read<{ user_id: string; profile: Record<string, unknown>; preferences: Record<string, unknown> }>(request, '/users/me');
  expect(original.user_id).toBe(disposableUser);
  expect(original.user_id).not.toBe('dev-user');
  const firstName = 'Integration ' + Date.now();
  try {
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
    await page.getByLabel('First name', { exact: true }).fill(firstName);
    await page.getByRole('button', { name: 'Save Profile', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Save Profile', exact: true })).toHaveCount(0);
    await page.reload();
    await page.getByRole('button', { name: 'Edit profile', exact: true }).click();
    await expect(page.getByLabel('First name', { exact: true })).toHaveValue(firstName);
    await expect(page.getByText('Working details', { exact: true })).toHaveCount(0);
    await page.goto('/firm-intelligence/standards');
    await page.getByRole('button', { name: 'Review proposed Standards', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Standards governance' })).toBeVisible();
    await expect(page.getByLabel('First name', { exact: true })).toHaveCount(0);
    await page.goto('/settings');
    await page.getByRole('tab', { name: 'Connected sources', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Google Drive', exact: true })).toBeVisible();
  } finally {
    const restored = await request.put('/api/backend/v1/users/me', { data: { profile: original.profile, preferences: original.preferences } });
    expect(restored.ok()).toBeTruthy();
  }
});

test('Tabular reopens its saved conversation and changing selection keeps it', async ({ page, request }) => {
  const workspaces = await read<Array<{ workspace_id: string; name: string }>>(request, '/workspaces');
  const workspace = workspaces.find((item) => item.name === 'Cyrenza Development — Full Product')!;
  const tables = await read<{ items: Array<{ id: string; title: string }> }>(request, '/tabular?workspace_id=' + workspace.workspace_id);
  const table = tables.items.find((item) => item.title === 'Lender comparison')!;
  const conversations = await read<Array<{ conversation_id: string }>>(request, `/conversations?workspace_id=${workspace.workspace_id}&tabular_id=${table.id}`);
  expect(conversations.length).toBeGreaterThan(0);
  const detail = await read<{ messages: Array<{ role: string; content: string }> }>(request, '/conversations/' + conversations[0].conversation_id);
  const userMessage = detail.messages.find((message) => message.role === 'user')!;
  let listCalls = 0;
  page.on('request', (req) => { if (req.url().includes('/conversations?') && req.url().includes('tabular_id=')) listCalls++; });
  await page.goto('/tabular/' + table.id);
  await expect(page.getByRole('table', { name: table.title })).toBeVisible();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  const assistant = page.getByRole('complementary', { name: 'Cyrenza assistant' });
  await expect(assistant.getByText(userMessage.content, { exact: true })).toBeVisible();
  const initialCalls = listCalls;
  const cells = page.getByRole('table', { name: table.title }).getByRole('button');
  await cells.nth(0).click();
  await expect(assistant.getByText(userMessage.content, { exact: true })).toBeVisible();
  await cells.nth(1).click();
  await expect(assistant.getByText(userMessage.content, { exact: true })).toBeVisible();
  expect(listCalls).toBe(initialCalls);
  await page.reload();
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  await expect(page.getByRole('complementary', { name: 'Cyrenza assistant' }).getByText(userMessage.content, { exact: true })).toBeVisible();
});

test('a synthetic table pages past 100 rows through the real grid API', async ({ page, request }) => {
  const workspaces = await read<Array<{ workspace_id: string; name: string }>>(request, '/workspaces');
  const workspace = workspaces.find((item) => item.name === 'Cyrenza Development — Full Product')!;
  const tables = await read<{ items: Array<{ id: string; title: string }> }>(request, '/tabular?workspace_id=' + workspace.workspace_id);
  const table = tables.items.find((item) => item.title === 'Synthetic paging acceptance — 105 subjects')!;
  expect(table, 'Run the explicit synthetic UI acceptance seeder').toBeTruthy();
  await page.goto('/tabular/' + table.id);
  await expect(page.getByRole('table', { name: table.title }).getByText('Synthetic subject 001', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Table pages' }).getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('table', { name: table.title }).getByText('Synthetic subject 105', { exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Table pages' })).toContainText('101–105 of 105');
  await page.getByRole('navigation', { name: 'Table pages' }).getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(page.getByRole('table', { name: table.title }).getByText('Synthetic subject 001', { exact: true })).toBeVisible();
});

test('out-of-date Assistant results remain visible with the backend warning', async ({ page, request }) => {
  const workspaces = await read<Array<{ workspace_id: string; name: string }>>(request, '/workspaces');
  const workspace = workspaces.find((item) => item.name === 'Cyrenza Development — Full Product')!;
  const conversations = await read<Array<{ conversation_id: string; title: string }>>(request, '/conversations?workspace_id=' + workspace.workspace_id);
  const conversation = conversations.find((item) => item.title === 'Synthetic stale-response acceptance')!;
  expect(conversation).toBeTruthy();
  await page.goto('/settings/workspaces');
  await choose(page, 'Workspace to manage', workspace.name);
  const switchButton = page.getByRole('button', { name: 'Switch to space', exact: true });
  if (await switchButton.count()) await switchButton.click();
  await page.goto('/home?conversation=' + conversation.conversation_id);
  await expect(page.getByText('This response is out of date.', { exact: true })).toBeVisible();
  await expect(page.getByText('This is a deliberately synthetic historical result.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('This response is out of date.', { exact: true })).toBeVisible();
});

test('the Assistant changes the same synthetic table and its result survives reload', async ({ page, request }) => {
  test.skip(process.env.CYRENZA_E2E_LIVE_ASSISTANT !== '1', 'Explicit live provider acceptance only');
  test.setTimeout(180_000);
  const workspaces = await read<Array<{ workspace_id: string; name: string }>>(request, '/workspaces');
  const workspace = workspaces.find((item) => item.name === 'Cyrenza Development — Full Product')!;
  const tables = await read<{ items: Array<{ id: string; title: string }> }>(request, '/tabular?workspace_id=' + workspace.workspace_id);
  const table = tables.items.find((item) => item.title === 'Lender comparison')!;
  const previousVersion = (await read<{ version: number }>(request, '/tabular/' + table.id)).version;
  await page.goto('/tabular/' + table.id);
  await page.getByRole('button', { name: 'Assistant', exact: true }).click();
  const assistant = page.getByRole('complementary', { name: 'Cyrenza assistant' });
  const composer = assistant.getByPlaceholder('Continue conversation...');
  await composer.fill('Complete the Proposal summary column in this existing lender comparison, adding it if missing. Summarize each proposal from its supplied term sheet in one sentence. Keep this same table.');
  await composer.press('Enter');
  await expect.poll(async () => (await read<{ version: number }>(request, '/tabular/' + table.id)).version, { timeout: 150_000 }).toBeGreaterThan(previousVersion);
  await expect(page.getByRole('table', { name: table.title }).getByRole('columnheader', { name: 'Proposal summary', exact: true })).toBeVisible({ timeout: 150_000 });
  await expect.poll(async () => {
    const grid = await read<{ columns: Array<{ id: string; label: string }>; cells: Array<{ column_id: string; execution_status: string; is_stale: boolean; display_value: string | null }> }>(request, '/tabular/' + table.id + '/grid');
    const column = grid.columns.find((item) => item.label === 'Proposal summary');
    return column ? grid.cells.filter((cell) => cell.column_id === column.id && cell.execution_status === 'completed' && !cell.is_stale && cell.display_value).length : 0;
  }, { timeout: 120_000 }).toBe(3);
  await expect(assistant.getByRole('button', { name: 'Stop generating', exact: true })).toHaveCount(0, { timeout: 150_000 });
  const conversations = await read<Array<{ conversation_id: string }>>(request, `/conversations?workspace_id=${workspace.workspace_id}&tabular_id=${table.id}`);
  const saved = await read<{ messages: Array<{ role: string; content: string; results: Array<{ presentation?: { reference?: { id: string } } }> }> }>(request, '/conversations/' + conversations[0].conversation_id);
  const answer = saved.messages.at(-1)!;
  expect(answer.role).toBe('assistant');
  expect(answer.results.some((result) => result.presentation?.reference?.id === table.id)).toBe(true);
  const finished = await read<{ columns: Array<{ id: string; label: string }>; cells: Array<{ column_id: string; display_value: string }> }>(request, '/tabular/' + table.id + '/grid');
  const summaryColumn = finished.columns.find((column) => column.label === 'Proposal summary')!;
  for (const cell of finished.cells.filter((item) => item.column_id === summaryColumn.id)) {
    await expect(page.getByRole('table', { name: table.title }).getByRole('button', { name: cell.display_value, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('table', { name: table.title }).getByText('Out of date', { exact: true })).toHaveCount(0);
  const liveText = await page.getByRole('table', { name: table.title }).innerText();
  await page.reload();
  await expect(page.getByRole('table', { name: table.title }).getByRole('columnheader', { name: 'Proposal summary', exact: true })).toBeVisible();
  await expect.poll(() => page.getByRole('table', { name: table.title }).innerText()).toBe(liveText);
});
