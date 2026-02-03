/**
 * Component Demo Page
 * Preview streaming UI components
 */

import { useState } from 'react';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import { CitationMarker } from '@/components/ui/chat/citation-marker';
import type { CitationReference } from '@/lib/streaming/types';

// Mock citations
const mockCitations = new Map<string, CitationReference>([
  ['[1]', {
    marker: '[1]',
    source_id: 'doc-001',
    title: 'Q3 Financial Report 2025',
    source_type: 'document',
    location: { text_excerpt: 'Revenue increased by 23% year-over-year.' }
  }],
  ['[2]', {
    marker: '[2]',
    source_id: 'web-002',
    title: 'Market Analysis - Tech Sector',
    source_type: 'web',
    location: { text_excerpt: 'The technology sector continues to show strong growth.' }
  }],
]);

// Sample markdown content - matches what Records/Encyclopedia would display
const sampleMarkdown = `# Q3 2025 Financial Report

## Financial Analysis Summary

Based on the quarterly report [1], the company has demonstrated strong performance across all key metrics.

### Key Findings

The analysis reveals several important trends that warrant attention from stakeholders [2].

#### Revenue Growth

Revenue increased significantly this quarter.

**Performance Highlights:**
- Revenue growth of 23% YoY
- Expansion into 3 new markets
- Customer retention rate of 94%

1. First quarter exceeded targets
2. Second quarter maintained momentum
3. Third quarter set new records

> "The outlook remains positive as we continue to execute on our strategic priorities." — CEO Report

## Quarterly Data

| Quarter | Revenue | Growth | Status |
|---------|---------|--------|--------|
| Q1 2025 | $2.4M | +18% | Complete |
| Q2 2025 | $2.8M | +21% | Complete |
| Q3 2025 | $3.2M | +23% | Complete |
| Q4 2025 | $3.6M | +25% | Projected |

Visit our website: [Cyrenza Platform](https://cyrenza.com) or contact support@cyrenza.com

Here's some \`inline code\` example:

\`\`\`javascript
const growth = calculateGrowth(current, previous);
console.log(growth);
\`\`\`
`;

export default function ComponentDemo() {
  const [selectedCitation, setSelectedCitation] = useState<CitationReference | null>(null);

  return (
    <div className="h-screen overflow-y-auto bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-medium tracking-tighter text-foreground">Component Demo</h1>
          <p className="text-sm text-muted-foreground mt-1">Preview streaming UI components</p>
        </div>

        {/* Citation Marker */}
        <section className="space-y-3">
          <h2 className="text-lg font-medium tracking-tighter text-foreground">Citation Marker</h2>
          <div className="p-4 rounded-lg border border-border bg-white">
            <p className="text-sm font-normal tracking-tighter leading-relaxed text-foreground">
              Inline citation example: 
              <CitationMarker 
                marker="[1]" 
                citation={mockCitations.get('[1]')!} 
                onClick={setSelectedCitation} 
              /> 
              appears within text.
            </p>
            {selectedCitation && (
              <div className="mt-3 p-2 bg-muted rounded text-xs">
                Clicked: {selectedCitation.title}
              </div>
            )}
          </div>
        </section>

        {/* Markdown Renderer */}
        <section className="space-y-3">
          <h2 className="text-lg font-medium tracking-tighter text-foreground">Markdown Renderer</h2>
          <p className="text-xs text-muted-foreground">Uses react-markdown with same styling as Records/Encyclopedia</p>
          <div className="p-6 rounded-lg border border-border bg-white">
            <MarkdownRenderer
              content={sampleMarkdown}
              citations={mockCitations}
              onCitationClick={setSelectedCitation}
            />
          </div>
        </section>

      </div>
    </div>
  );
}
