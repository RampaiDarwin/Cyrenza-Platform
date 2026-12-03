import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RichTextInput } from '@/components/ui/primitives/rich-text-input';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('coalesces width changes outside ResizeObserver delivery and cancels pending work on unmount', () => {
  let callback!: ResizeObserverCallback;
  const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    constructor(onResize: ResizeObserverCallback) { callback = onResize; }
    observe() {}
    disconnect = disconnect;
  });
  const frame = vi.fn().mockReturnValueOnce(1).mockReturnValueOnce(2);
  const cancel = vi.fn();
  vi.stubGlobal('requestAnimationFrame', frame);
  vi.stubGlobal('cancelAnimationFrame', cancel);
  const view = render(<RichTextInput value="" onChange={() => {}} />);
  const emit = (width: number) => callback([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
  emit(300);
  emit(350);
  emit(350);
  expect(frame).toHaveBeenCalledTimes(2);
  expect(cancel).toHaveBeenCalledWith(1);
  view.unmount();
  expect(cancel).toHaveBeenCalledWith(2);
  expect(disconnect).toHaveBeenCalled();
});
