import * as React from "react";

// URL detection regex - matches http(s) URLs and www. prefixed URLs
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/g;

// Email detection regex
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

interface RichTextProps {
  children: string;
  className?: string;
}

/**
 * RichText - Renders text with clickable links and emails
 * For displaying content (not editing)
 */
export function RichText({ children, className }: RichTextProps) {
  const parts = React.useMemo(() => {
    if (!children) return [];

    const result: React.ReactNode[] = [];
    let lastIndex = 0;
    let key = 0;

    // Combined regex for URLs and emails
    const combinedRegex = new RegExp(
      `(${URL_REGEX.source})|(${EMAIL_REGEX.source})`,
      'gi'
    );

    let match;
    while ((match = combinedRegex.exec(children)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        result.push(
          <span key={key++}>{children.slice(lastIndex, match.index)}</span>
        );
      }

      const matchedText = match[0];
      const isUrl = match[1] !== undefined;

      if (isUrl) {
        const href = matchedText.startsWith('http') ? matchedText : `https://${matchedText}`;
        result.push(
          <a
            key={key++}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"
          >
            {matchedText}
          </a>
        );
      } else {
        // Email
        result.push(
          <a
            key={key++}
            href={`mailto:${matchedText}`}
            className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground transition-colors"
          >
            {matchedText}
          </a>
        );
      }

      lastIndex = match.index + matchedText.length;
    }

    // Add remaining text
    if (lastIndex < children.length) {
      result.push(<span key={key++}>{children.slice(lastIndex)}</span>);
    }

    return result;
  }, [children]);

  return <span className={className}>{parts.length > 0 ? parts : children}</span>;
}
