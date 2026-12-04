import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Checkbox } from '@/components/ui/primitives/checkbox';
import { SendButton } from '@/components/ui/chat/chat-input/SendButton';

afterEach(cleanup);

it('uses one icon family throughout workspace source', () => {
  for (const directory of ['src/components', 'app']) {
    for (const file of readdirSync(directory, { recursive: true }) as string[]) {
      if (!/\.tsx?$/.test(file)) continue;
      const source = readFileSync(path.join(directory, file), 'utf8');
      expect(source, file).not.toMatch(/from\s+['"](?:lucide-react|@tabler\/icons-react|react-icons(?:\/[^'"]+)?)['"]/);
    }
  }
});

it('preserves the small checkbox indicators and accessible states', () => {
  const { rerender } = render(<Checkbox aria-label="Select row" checked />);
  const checkbox = screen.getByRole('checkbox', { name: 'Select row' });
  expect(checkbox).toBeChecked();
  const checkPath = checkbox.querySelector('path')?.getAttribute('d');
  expect(checkbox.querySelector('svg')).toHaveAttribute('width', '8');
  expect(checkbox.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  rerender(<Checkbox aria-label="Select row" checked="indeterminate" />);
  expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
  expect(checkbox.querySelector('svg')).toHaveAttribute('width', '8');
  expect(checkbox.querySelector('path')?.getAttribute('d')).not.toBe(checkPath);
});

it('keeps send and stop at their existing sizes with a solid stop symbol', () => {
  const props = { isStreaming: false, disabled: false, hasText: true, sendActive: true, compact: true, onSend: vi.fn(), onStop: vi.fn() };
  const { rerender } = render(<SendButton {...props} />);
  const send = screen.getByRole('button', { name: 'Send message' });
  expect(send.querySelector('svg')).toHaveClass('w-4', 'h-4');
  expect(send.querySelector('svg')).not.toHaveClass('stroke-current');
  rerender(<SendButton {...props} isStreaming />);
  const stop = screen.getByRole('button', { name: 'Stop generating' });
  expect(stop.querySelector('svg')).toHaveClass('w-3', 'h-3');
  expect(stop.querySelector('svg')).toHaveAttribute('viewBox', '0 0 256 256');
  expect(stop.querySelector('path')).toBeInTheDocument();
});
