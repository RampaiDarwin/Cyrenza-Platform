import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const workspace = process.cwd();
const read = (name: string) => readFileSync(path.resolve(workspace, name), 'utf8');

describe('workspace production image', () => {
  it('ships the PDF worker for the installed react-pdf version', () => {
    const requireFromWorkspace = createRequire(path.join(workspace, 'package.json'));
    const requireFromReactPdf = createRequire(requireFromWorkspace.resolve('react-pdf'));
    const worker = readFileSync(requireFromReactPdf.resolve('pdfjs-dist/build/pdf.worker.min.mjs'));
    expect(readFileSync(path.join(workspace, 'public/pdf.worker.min.mjs')).equals(worker)).toBe(true);
  });
  it('boots the actual traced Next server, not the retired static application', async () => {
    const { default: config } = await import('../../next.config.mjs');
    expect(config.output).toBe('standalone');
    expect(config.outputFileTracingRoot).toBe(path.resolve(workspace, '../..'));
    const docker = read('Dockerfile');
    expect(docker).toContain('apps/workspace/.next/standalone');
    expect(docker).toContain('apps/workspace/.next/static');
    expect(docker).toContain('CMD ["node", "apps/workspace/server.js"]');
    expect(docker).toContain('USER nextjs');
    expect(docker).not.toContain('apps/workspace/dist');
    expect(docker).not.toContain('express');
    expect(docker).not.toMatch(/COPY\s+\.\s+\./);
    expect(docker).not.toMatch(/COPY.*apps\/(admin|learn|marketing)/);
  });

  it('excludes nested secrets, cached builds and browser sessions from the build', () => {
    const ignore = read('../../.dockerignore');
    for (const pattern of ['**/.env*', '**/.auth', '**/.next', '**/node_modules', '**/test-results']) {
      expect(ignore.split('\n')).toContain(pattern);
    }
    expect(ignore.split('\n')).toContain('apps/admin');
    expect(ignore.split('\n')).toContain('apps/learn');
  });

  it('does not grant production browsers access to local or tunnel endpoints', async () => {
    const { buildContentSecurityPolicy } = await import('../../security-policy.mjs');
    const policy = buildContentSecurityPolicy({ nonce: 'controlled_nonce_1234' });
    expect(policy).not.toMatch(/localhost|127\.0\.0\.1|devtunnels|unsafe-eval/);
    expect(policy).toContain("connect-src 'self' https://*.cyrenza.com");
    const scripts = policy.split('; ').find((part: string) => part.startsWith('script-src'));
    expect(scripts).not.toContain('unsafe-inline');
    expect(scripts).toContain("'nonce-controlled_nonce_1234' 'strict-dynamic'");
    expect(() => buildContentSecurityPolicy()).toThrow('nonce');
    expect(() => buildContentSecurityPolicy({ nonce: "bad'; script-src *" })).toThrow('nonce');
  });
});
