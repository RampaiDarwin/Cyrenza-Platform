import * as React from 'react';

import { cn } from '@/lib/utils';

export interface RichTextInputProps {
  value: string;
  onChange: (value: string) => void;
  onInput?: (event: React.FormEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste?: (event: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  showRing?: boolean;
  style?: React.CSSProperties;
  minHeight?: string;
  maxHeight?: string;
}

/** A native, auto-growing textarea with predictable selection and caret behaviour. */
const RichTextInput = React.forwardRef<HTMLTextAreaElement, RichTextInputProps>(
  (
    {
      value,
      onChange,
      onInput,
      onKeyDown,
      onPaste,
      placeholder,
      disabled = false,
      className,
      containerClassName,
      showRing = true,
      style,
      minHeight = '28px',
      maxHeight = '200px',
    },
    forwardedRef,
  ) => {
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    React.useImperativeHandle(forwardedRef, () => textareaRef.current as HTMLTextAreaElement);

    React.useLayoutEffect(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const resize = () => {
        textarea.style.height = minHeight;
        const minimumHeight = Number.parseInt(minHeight, 10);
        const maximumHeight = Number.parseInt(maxHeight, 10);
        const nextHeight = Math.min(textarea.scrollHeight, maximumHeight);
        textarea.style.height = `${Math.max(nextHeight, minimumHeight)}px`;
        textarea.style.overflowY = textarea.scrollHeight > maximumHeight ? 'auto' : 'hidden';
      };

      resize();

      // Docked surfaces can mount while their width is still animating from
      // zero. Re-measure when that width settles; otherwise an empty textarea
      // can retain the 200px height calculated in the zero-width frame.
      if (typeof ResizeObserver === 'undefined') return;

      let observedWidth = textarea.getBoundingClientRect().width;
      let resizeFrame: number | undefined;
      const observer = new ResizeObserver(([entry]) => {
        const nextWidth = entry?.contentRect.width ?? textarea.getBoundingClientRect().width;
        if (Math.abs(nextWidth - observedWidth) < 0.5) return;
        observedWidth = nextWidth;
        // Height writes inside the observer can trigger another layout
        // notification in the same delivery cycle as SidePeek resizes.
        if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
          resizeFrame = undefined;
          resize();
        });
      });
      observer.observe(textarea);

      return () => {
        observer.disconnect();
        if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame);
      };
    }, [value, minHeight, maxHeight]);

    return (
      <div
        className={cn('relative w-full', containerClassName)}
        style={{ minHeight, maxHeight }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onInput={onInput}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={placeholder}
          data-no-focus-ring={!showRing ? 'true' : undefined}
          className={cn(
            'block w-full resize-none bg-transparent font-normal tracking-[-0.025em] text-foreground',
            'placeholder:text-muted-foreground/65 caret-foreground outline-none',
            'focus:outline-none focus-visible:outline-none',
            showRing && 'focus-visible:ring-1 focus-visible:ring-ring/30',
            !showRing && 'no-focus-ring',
            'whitespace-pre-wrap break-words scrollbar-minimal',
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          style={{
            minHeight,
            maxHeight,
            ...(!showRing && {
              appearance: 'none',
              WebkitAppearance: 'none',
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
            }),
            ...style,
          }}
        />
      </div>
    );
  },
);

RichTextInput.displayName = 'RichTextInput';

export { RichTextInput };
