import { useLayoutEffect, useRef, useState } from 'react';

// Only locally created responses get a presentation key. Reopening saved work
// should show it immediately. Bound the session cache so long histories do not
// retain every message identity indefinitely.
const mountedResponses = new Set<string>();

function characters(text: string): string[] {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), item => item.segment);
  }
  return Array.from(text);
}

/** Presentation only: the store always retains the complete authoritative text. */
export function useProgressiveText(content: string, isLive: boolean, presentationKey?: string, paused = false) {
  const animate = useRef(isLive || Boolean(presentationKey && !mountedResponses.has(presentationKey)));
  const visible = useRef(animate.current ? '' : content);
  const [output, setOutput] = useState(() => ({ text: visible.current, revealing: animate.current && content.length > 0 }));
  const frame = useRef<number | null>(null);
  const lastFrame = useRef<number | null>(null);
  const credit = useRef(0);

  useLayoutEffect(() => {
    if (!presentationKey) return;
    mountedResponses.add(presentationKey);
    if (mountedResponses.size > 512) mountedResponses.delete(mountedResponses.values().next().value!);
  }, [presentationKey]);

  useLayoutEffect(() => {
    if (isLive) animate.current = true;
    const reducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showImmediately = () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      lastFrame.current = null;
      credit.current = 0;
      visible.current = content;
      setOutput({ text: content, revealing: false });
    };
    if (document.hidden) {
      showImmediately();
      return;
    }

    const target = characters(content);
    const shown = characters(visible.current);
    let position = 0;
    while (position < target.length && position < shown.length && target[position] === shown[position]) position++;
    if (position !== shown.length) {
      visible.current = target.slice(0, position).join('');
    }
    if (position >= target.length) {
      setOutput({ text: visible.current, revealing: false });
      lastFrame.current = null;
      credit.current = 0;
      return;
    }
    // Do not move a result or citation under an interacting pointer.
    // Only presentation waits: incoming text and authoritative store state
    // continue normally. Reset frame credit so releasing never creates a burst.
    if (paused) {
      lastFrame.current = null;
      credit.current = 0;
      setOutput({ text: visible.current, revealing: true });
      const onVisibilityChange = () => { if (document.hidden) showImmediately(); };
      document.addEventListener('visibilitychange', onVisibilityChange);
      return () => document.removeEventListener('visibilitychange', onVisibilityChange);
    }
    if (!animate.current || reducedMotion) {
      showImmediately();
      return;
    }
    setOutput({ text: visible.current, revealing: true });

    const reveal = (time: number) => {
      frame.current = null;
      const elapsed = lastFrame.current === null ? 1 / 60 : Math.min(Math.max(0, (time - lastFrame.current) / 1000), 0.05);
      lastFrame.current = time;
      const remaining = target.length - position;
      // Even a whole answer delivered at once is revealed in small increments.
      // No large-buffer or message_stop path may bypass this display cadence.
      const rate = remaining > 1600 ? 240 : remaining > 400 ? 150 : 90;
      credit.current += elapsed * rate;
      const count = Math.min(6, Math.floor(credit.current), remaining);
      if (count > 0) {
        credit.current -= count;
        visible.current += target.slice(position, position + count).join('');
        position += count;
        setOutput({ text: visible.current, revealing: position < target.length });
      }
      if (position < target.length) frame.current = requestAnimationFrame(reveal);
      else { lastFrame.current = null; credit.current = 0; }
    };
    frame.current = requestAnimationFrame(reveal);
    const onVisibilityChange = () => { if (document.hidden) showImmediately(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [content, isLive, paused]);

  return output;
}
