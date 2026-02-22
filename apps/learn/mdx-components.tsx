import type { MDXComponents } from 'mdx/types';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Headings
    h1: ({ children }) => (
      <h1 
        className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mb-8" 
      >
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 
        className="text-2xl font-medium tracking-tighter text-black mb-6 mt-16" 
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-lg font-medium tracking-tighter text-black mt-8 mb-3">
        {children}
      </h3>
    ),
    
    // Paragraphs
    p: ({ children }) => (
      <p className="text-lg font-normal tracking-tighter text-black leading-relaxed mb-4">
        {children}
      </p>
    ),
    
    // Lists
    ul: ({ children }) => (
      <ul className="space-y-2 mb-4 list-disc list-inside">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-2 mb-4 list-decimal list-inside">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="text-lg font-normal tracking-tighter text-black leading-relaxed">
        {children}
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
      <blockquote 
        className="text-xl italic text-gray-600 my-6 pl-4 border-l-2 border-gray-200" 
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {children}
      </blockquote>
    ),
    
    // Code
    code: ({ children }) => (
      <code className="bg-gray-100 px-1.5 py-0.5 text-sm font-mono">
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre className="bg-gray-100 p-4 overflow-x-auto text-sm font-mono mb-4">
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
    
    // Horizontal rule
    hr: () => (
      <hr className="border-gray-100 my-12" />
    ),
    
    // Tables
    table: ({ children }) => (
      <div className="overflow-x-auto mb-8">
        <table className="w-full text-sm tracking-tighter border-collapse">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-gray-200">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-gray-100">{children}</tbody>
    ),
    tr: ({ children }) => (
      <tr>
        {children}
      </tr>
    ),
    th: ({ children }) => (
      <th style={{ textAlign: 'left', paddingLeft: 0 }} className="pr-6 py-3 font-semibold tracking-tighter text-black text-sm align-top">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td style={{ textAlign: 'left', paddingLeft: 0 }} className="pr-6 py-3 font-normal tracking-tighter text-black align-top leading-relaxed">
        {children}
      </td>
    ),
    
    ...components,
  };
}
