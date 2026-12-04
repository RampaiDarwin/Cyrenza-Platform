import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Tooltip } from '@/components/ui/overlay/tooltip';

afterEach(() => { cleanup(); vi.useRealTimers(); });

it.each([
  ['top', '112px', '92px', 'translateX(-50%) translateY(-100%)'],
  ['top-start', '100px', '92px', 'translateY(-100%)'],
  ['top-end', '124px', '92px', 'translateX(-100%) translateY(-100%)'],
  ['bottom-start', '100px', '132px', ''],
  ['bottom-end', '124px', '132px', 'translateX(-100%)'],
] as const)('anchors the %s portal tooltip independently of its animation', (position, left, top, transform) => {
  vi.useFakeTimers();
  render(<Tooltip content="Controlled tooltip" usePortal position={position}><button>Target</button></Tooltip>);
  const wrapper = screen.getByRole('button', { name: 'Target' }).parentElement!;
  vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({ x: 100, y: 100, left: 100, top: 100, right: 124, bottom: 124, width: 24, height: 24, toJSON: () => ({}) });
  fireEvent.mouseEnter(wrapper);
  act(() => vi.advanceTimersByTime(300));
  expect(screen.getByRole('tooltip')).toHaveStyle({ left, top, transform });
});

it('cancels a pending tooltip when its icon unmounts', () => {
  vi.useFakeTimers();
  const view = render(<Tooltip content="Controlled tooltip" usePortal><button>Target</button></Tooltip>);
  fireEvent.mouseEnter(screen.getByRole('button', { name: 'Target' }).parentElement!);
  view.unmount();
  act(() => vi.advanceTimersByTime(300));
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});
