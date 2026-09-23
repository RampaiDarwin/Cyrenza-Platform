import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';

const workspaceRoot = process.cwd();
const configuredSource =
  process.env.CYRENZA_OPENAPI_SOURCE || 'openapi/cyrenza-openapi.json';
const source = /^(https?:)?\/\//.test(configuredSource) || isAbsolute(configuredSource)
  ? configuredSource
  : resolve(workspaceRoot, configuredSource);
const generated = resolve(
  workspaceRoot,
  'src/lib/api/generated/cyrenza-openapi.ts',
);
const temporaryDirectory = mkdtempSync(join(tmpdir(), 'cyrenza-openapi-'));
const candidate = join(temporaryDirectory, 'cyrenza-openapi.ts');
const executable = resolve(
  workspaceRoot,
  'node_modules/.bin/openapi-typescript',
);

try {
  execFileSync(
    executable,
    [source, '--default-non-nullable', 'false', '-o', candidate],
    { cwd: workspaceRoot, stdio: 'inherit' },
  );

  if (!readFileSync(candidate).equals(readFileSync(generated))) {
    console.error(
      'Generated frontend API types have drifted from the reviewed backend contract snapshot. Run pnpm contract:generate and review the diff.',
    );
    process.exitCode = 1;
  }
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}
