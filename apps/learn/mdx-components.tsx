import type { MDXComponents } from 'mdx/types';
import React from 'react';

// Wraps text inside "..." or \u201c...\u201d in <em> tags for italic styling
function italicizeQuotes(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      // Match straight quotes "..." and curly quotes \u201c...\u201d
      const parts = child.split(/("[^"]+"|"[^"\u201d]+\u201d|\u201c[^"\u201d]+"|\u201c[^"\u201d]+\u201d)/g);
      if (parts.length === 1) return child;
      return React.createElement(
        React.Fragment,
        null,
        ...parts.map((part, i) => {
          const isQuoted =
            (part.startsWith('"') && part.endsWith('"')) ||
            (part.startsWith('\u201c') && part.endsWith('\u201d')) ||
            (part.startsWith('\u201c') && part.endsWith('"')) ||
            (part.startsWith('"') && part.endsWith('\u201d'));
          return isQuoted
            ? React.createElement('em', { key: i, className: 'italic' }, part)
            : part;
        })
      );
    }
    return child;
  });
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Headings — forward id (set by rehype-slug) for in-section TOC anchors
    h1: ({ children, id, ...rest }) => (
      <h1
        id={id}
        {...rest}
        className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mb-6 md:mb-8 scroll-mt-24"
      >
        {children}
      </h1>
    ),
    h2: ({ children, id, ...rest }) => (
      <h2
        id={id}
        {...rest}
        className="text-2xl md:text-3xl font-bold tracking-[-0.07em] text-black mb-4 md:mb-6 mt-10 md:mt-16 scroll-mt-24"
      >
        {children}
      </h2>
    ),
    h3: ({ children, id, ...rest }) => (
      <h3
        id={id}
        {...rest}
        className="text-lg md:text-xl font-bold tracking-[-0.07em] text-black mt-8 md:mt-12 mb-3 md:mb-4 scroll-mt-24"
      >
        {children}
      </h3>
    ),
    h4: ({ children, id, ...rest }) => (
      <h4
        id={id}
        {...rest}
        className="text-base md:text-lg font-semibold tracking-[-0.07em] text-black mt-6 md:mt-8 mb-2 md:mb-3 scroll-mt-24"
      >
        {children}
      </h4>
    ),
    
    // Paragraphs
    p: ({ children }) => (
      <p className="text-base md:text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-4">
        {italicizeQuotes(children)}
      </p>
    ),
    
    // Lists
    ul: ({ children }) => (
      <ul className="space-y-1.5 mb-4 ml-5 list-disc">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-1.5 mb-4 ml-5 list-decimal">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="text-base md:text-lg font-normal tracking-[-0.07em] text-black leading-relaxed pl-1">
        {italicizeQuotes(children)}
      </li>
    ),
    
    // Emphasis
    strong: ({ children }) => (
      <strong className="font-semibold">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic">{children}</em>
    ),
    
    // Blockquote
    blockquote: ({ children }) => (
      <blockquote className="text-base md:text-lg italic text-gray-600 my-4 md:my-6 pl-4 md:pl-6 py-2 border-l-4 border-gray-300 bg-gray-50 rounded-r-lg">
        {children}
      </blockquote>
    ),
    
    // Code
    code: ({ children, ...props }) => {
      // If data-theme is present, it's a code block handled by rehype-pretty-code
      const isBlock = 'data-theme' in props || 'data-language' in props;
      if (isBlock) {
        return <code {...props}>{children}</code>;
      }
      // Inline code
      return (
        <code 
          className="bg-gray-100 text-gray-800 px-1.5 py-0.5 text-sm rounded border border-gray-200"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {children}
        </code>
      );
    },
    pre: ({ children, ...props }) => (
      <pre 
        {...props}
        className="rounded-lg p-4 overflow-x-auto text-sm mb-6 border border-gray-800"
        style={{ fontFamily: "'JetBrains Mono', monospace", backgroundColor: '#24292e' }}
      >
        {children}
      </pre>
    ),
    
    // Links
    a: ({ href, children }) => (
      <a 
        href={href} 
        className="underline underline-offset-4 hover:text-gray-600 transition-colors"
      >
        {children}
      </a>
    ),
    
    // Images
    img: ({ src, alt }) => (
      <figure className="my-8">
        <img 
          src={src} 
          alt={alt || ''} 
          className="rounded-lg border border-gray-200 w-full"
        />
        {alt && (
          <figcaption className="text-sm text-gray-500 mt-2 text-center tracking-[-0.07em]">
            {alt}
          </figcaption>
        )}
      </figure>
    ),

    // Horizontal rule
    hr: () => (
      <hr className="border-gray-200 my-12" />
    ),
    
    // Tables
    table: ({ children }) => (
      <div className="overflow-x-auto mb-8">
        <table className="w-full text-sm tracking-[-0.07em] border-collapse border border-gray-300">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-white">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="bg-white">{children}</tbody>
    ),
    tr: ({ children }) => (
      <tr className="bg-white">
        {children}
      </tr>
    ),
    th: ({ children }) => (
      <th className="px-4 py-3 text-left font-semibold tracking-[-0.07em] text-black text-sm align-top border border-gray-300">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 text-left font-normal tracking-[-0.07em] text-black align-top leading-relaxed border border-gray-300">
        {italicizeQuotes(children)}
      </td>
    ),
    
    ...components,
  };
}
