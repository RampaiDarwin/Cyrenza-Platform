import * as React from "react";
import { cn } from "@/lib/utils";

// URL detection regex - matches http(s) URLs and www. prefixed URLs
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/g;

// Email detection regex
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export interface RichTextInputProps {
  value: string;
  onChange: (value: string) => void;
  onInput?: (e: React.FormEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onPaste?: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  showRing?: boolean;
  style?: React.CSSProperties;
  minHeight?: string;
  maxHeight?: string;
}

/**
 * RichTextInput - Renders links immediately while typing
 * Uses a textarea for input with a rich display overlay
 */
const RichTextInput = React.forwardRef<HTMLDivElement, RichTextInputProps>(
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
      showRing: _showRing = true,
      style,
      minHeight = "28px",
      maxHeight = "200px",
    },
    ref
  ) => {
    void _showRing;
    
    const containerRef = React.useRef<HTMLDivElement>(null);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const displayRef = React.useRef<HTMLDivElement>(null);

    // Expose container ref
    React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

    // Convert plain text to rich HTML with clickable links
    const textToRichHTML = React.useCallback((text: string): React.ReactNode[] => {
      if (!text) return [];

      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      let key = 0;

      // Combined regex for URLs and emails
      const combinedRegex = new RegExp(
        `(${URL_REGEX.source})|(${EMAIL_REGEX.source})`,
        'gi'
      );

      let match;
      while ((match = combinedRegex.exec(text)) !== null) {
        // Add text before the match
        if (match.index > lastIndex) {
          parts.push(
            <span key={key++}>{text.slice(lastIndex, match.index)}</span>
          );
        }

        const matchedText = match[0];
        const isUrl = match[1] !== undefined;

        if (isUrl) {
          const href = matchedText.startsWith('http') ? matchedText : `https://${matchedText}`;
          parts.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors pointer-events-auto"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {matchedText}
            </a>
          );
        } else {
          // Email
          parts.push(
            <a
              key={key++}
              href={`mailto:${matchedText}`}
              className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors pointer-events-auto"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {matchedText}
            </a>
          );
        }

        lastIndex = match.index + matchedText.length;
      }

      // Add remaining text
      if (lastIndex < text.length) {
        parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
      }

      return parts;
    }, []);

    // Handle textarea change
    const handleChange = React.useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
      },
      [onChange]
    );

    // Sync scroll between textarea and display layer
    const handleScroll = React.useCallback(() => {
      if (textareaRef.current && displayRef.current) {
        displayRef.current.scrollTop = textareaRef.current.scrollTop;
        displayRef.current.scrollLeft = textareaRef.current.scrollLeft;
      }
    }, []);

    // Auto-resize textarea to fit content
    React.useEffect(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      
      // Reset height to get proper scrollHeight
      textarea.style.height = minHeight;
      const scrollHeight = textarea.scrollHeight;
      const maxHeightNum = parseInt(maxHeight, 10);
      
      if (scrollHeight > maxHeightNum) {
        textarea.style.height = maxHeight;
        textarea.style.overflowY = 'auto';
      } else {
        textarea.style.height = `${scrollHeight}px`;
        textarea.style.overflowY = 'hidden';
      }
    }, [value, minHeight, maxHeight]);

    // Only hide placeholder when there's actual content
    const showPlaceholder = !value;

    return (
      <div
        ref={containerRef}
        className={cn("relative", containerClassName)}
        style={{ minHeight, maxHeight }}
      >
        {/* Actual textarea - handles input and sizing */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onInput={onInput}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onScroll={handleScroll}
          disabled={disabled}
          className={cn(
            "w-full",
            "bg-transparent text-body-small",
            "font-normal tracking-[-0.07em]",
            "outline-none focus:outline-none focus-visible:outline-none",
            "focus:ring-0 focus-visible:ring-0",
            "resize-none",
            "whitespace-pre-wrap break-words",
            "caret-black dark:caret-white",
            "scrollbar-minimal",
            disabled && "cursor-not-allowed",
            className
          )}
          style={{
            minHeight,
            maxHeight,
            // Text is transparent so rich display shows through, but cursor is visible
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
            ...style,
          }}
          placeholder=""
          aria-label={placeholder}
        />

        {/* Display layer - shows rich content, positioned exactly over textarea */}
        <div
          ref={displayRef}
          className={cn(
            "absolute top-0 left-0 w-full h-full",
            "bg-transparent text-body-small",
            "font-normal tracking-[-0.07em]",
            "whitespace-pre-wrap break-words",
            "pointer-events-none overflow-y-auto scrollbar-hide",
            disabled && "cursor-not-allowed opacity-50",
            className
          )}
          style={{
            ...style,
          }}
          aria-hidden="true"
        >
          {value ? textToRichHTML(value) : null}
        </div>

        {/* Placeholder */}
        {showPlaceholder && placeholder && (
          <div
            className={cn(
              "absolute top-0 left-0 text-body-small",
              "font-normal tracking-[-0.07em] pointer-events-none",
              className,
              // Gray color AFTER className to override any text color
              "!text-gray-400 dark:!text-gray-500"
            )}
            style={style}
          >
            {placeholder}
          </div>
        )}
      </div>
    );
  }
);

RichTextInput.displayName = "RichTextInput";

export { RichTextInput };
