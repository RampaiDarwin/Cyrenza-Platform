import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useProgressiveText } from '@/hooks/useProgressiveText';
import { AssistantResponse } from '@/components/ui/chat/message-item/AssistantResponse';

let callbacks: Map<number, FrameRequestCallback>;
let clock: number;
beforeEach(() => {
  callbacks = new Map(); clock = 0;
  let identifier = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callbacks.set(++identifier, callback); return identifier; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => callbacks.delete(id));
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
function frame() {
  clock += 1000 / 60;
  const pending = [...callbacks.values()]; callbacks.clear();
  act(() => pending.forEach(callback => callback(clock)));
}

it('shows historical text immediately without replaying a typing animation', () => {
  const view = renderHook(() => useProgressiveText('Saved result.', false));
  expect(view.result.current).toEqual({ text: 'Saved result.', revealing: false });
  expect(callbacks.size).toBe(0);
});

it('absorbs a large delta and terminal event without dumping the remaining answer', () => {
  const content = 'A complete response with retained evidence. '.repeat(80) + '😀';
  const view = renderHook(({ text, live }) => useProgressiveText(text, live, 'controlled-large-response'), {
    initialProps: { text: '', live: true },
  });
  view.rerender({ text: content, live: true });
  frame();
  expect(view.result.current.text.length).toBeGreaterThan(0);
  view.rerender({ text: content, live: false });
  let previous = view.result.current.text.length;
  for (let i = 0; i < 12; i++) {
    frame();
    expect(view.result.current.text.length - previous).toBeLessThanOrEqual(6);
    previous = view.result.current.text.length;
  }
  expect(view.result.current.text.length).toBeLessThan(content.length / 2);
  expect(view.result.current.revealing).toBe(true);
  for (let i = 0; i < 3000 && callbacks.size; i++) frame();
  expect(view.result.current).toEqual({ text: content, revealing: false });
});

it('smooths even a response that finishes before its first React render', () => {
  const view = renderHook(() => useProgressiveText('A burst received with message_stop.', false, 'controlled-instant-response'));
  expect(view.result.current.text).toBe('');
  frame();
  expect(view.result.current.text.length).toBeGreaterThan(0);
  expect(view.result.current.text).not.toBe('A burst received with message_stop.');
});

it('holds layout during a pointer gesture without losing incoming text or bursting on release', () => {
  const content = 'Evidence and calculations remain available. '.repeat(40);
  const view = renderHook(({ text, live, paused }) => useProgressiveText(text, live, 'controlled-pointer-pause', paused), {
    initialProps: { text: content, live: true, paused: false },
  });
  frame();
  const held = view.result.current.text;
  view.rerender({ text: content, live: true, paused: true });
  for (let i = 0; i < 50; i++) frame();
  view.rerender({ text: content + ' Current revised conclusion.', live: false, paused: true });
  for (let i = 0; i < 50; i++) frame();
  expect(view.result.current).toEqual({ text: held, revealing: true });
  expect(callbacks.size).toBe(0);
  view.rerender({ text: content + ' Current revised conclusion.', live: false, paused: false });
  frame();
  expect(view.result.current.text.length - held.length).toBeLessThanOrEqual(6);
  for (let i = 0; i < 2000 && callbacks.size; i++) frame();
  expect(view.result.current).toEqual({ text: content + ' Current revised conclusion.', revealing: false });
});

it('does not strand a paused presentation when its tab becomes hidden', () => {
  const content = 'Current result. '.repeat(100);
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  const view = renderHook(() => useProgressiveText(content, false, 'controlled-hidden-pause', true));
  expect(view.result.current.revealing).toBe(true);
  hidden.mockReturnValue(true);
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(view.result.current).toEqual({ text: content, revealing: false });
  expect(callbacks.size).toBe(0);
});

it('keeps live prose visible outside Thinking, and splits public notes only after reveal', () => {
  const note = 'I compared the supplied fees.';
  const content = `${note}\n\nBeta costs less over the stated term.`;
  const presented = vi.fn();
  const view = render(<AssistantResponse content={content} isLive presentationKey="controlled-visible-prose" onPresented={presented} onCitationClick={vi.fn()} />);
  for (let i = 0; i < 10; i++) frame();
  expect(screen.getByText('Thinking')).toHaveClass('thinking-shimmer');
  const prose = view.container.querySelector('.streaming-text')!;
  expect(prose.textContent?.length).toBeGreaterThan(0);
  expect(prose.closest('details')).toBeNull();
  view.rerender(<AssistantResponse content={content} isLive={false} presentationKey="controlled-visible-prose" onPresented={presented} notes={[note]} durationMs={1000} onCitationClick={vi.fn()} />);
  expect(presented).not.toHaveBeenCalled();
  for (let i = 0; i < 300 && callbacks.size; i++) frame();
  expect(screen.getByText('Beta costs less over the stated term.')).toBeVisible();
  expect(screen.getByText(note).closest('details')).not.toHaveAttribute('open');
  expect(presented).toHaveBeenCalledWith('controlled-visible-prose');
});

it('cancels its queued display frames when the conversation unmounts', () => {
  const view = renderHook(() => useProgressiveText('Never show this in another conversation.', true, 'controlled-unmount'));
  expect(callbacks.size).toBe(1);
  view.unmount();
  expect(callbacks.size).toBe(0);
});
