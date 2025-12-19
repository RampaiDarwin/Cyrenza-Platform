import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface AIEmployeeDocumentCreationSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName: string;
  taskTitle: string;
  taskDescription: string;
  documentType: 'financial-report' | 'tax-document' | 'analysis' | 'proposal' | 'general';
}

interface DocumentSection {
  id: string;
  title: string;
  content: string;
  isComplete: boolean;
  wordCount: number;
}

interface TypingState {
  isTyping: boolean;
  currentSection: number;
  currentPosition: number;
  speed: number; // words per minute
  isPaused: boolean;
}

export function AIEmployeeDocumentCreationSidePeek({ 
  isOpen, 
  onClose, 
  employeeName,
  taskTitle,
  taskDescription,
  documentType
}: AIEmployeeDocumentCreationSidePeekProps) {
  
  // Document creation state
  const [documentSections, setDocumentSections] = useState<DocumentSection[]>([]);
  const [typingState, setTypingState] = useState<TypingState>({
    isTyping: false,
    currentSection: 0,
    currentPosition: 0,
    speed: 150, // words per minute
    isPaused: false
  });
  
  // Refs for typing animation
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const documentRef = useRef<HTMLDivElement>(null);

  // Initialize document sections based on document type
  useEffect(() => {
    if (!isOpen) return;

    const sections = getDocumentTemplate(documentType, taskTitle);
    setDocumentSections(sections);
    
    // Start typing animation
    startTypingAnimation(sections);
  }, [isOpen, documentType, taskTitle]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  const getDocumentTemplate = (type: string, title: string): DocumentSection[] => {
    switch (type) {
      case 'financial-report':
        return [
          {
            id: 'header',
            title: 'Document Header',
            content: `FINANCIAL ANALYSIS REPORT

Prepared by: ${employeeName}
Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
Subject: ${title}

EXECUTIVE SUMMARY

This comprehensive financial analysis has been prepared for submission to the Tax Officer in accordance with regulatory requirements. The report encompasses our current financial position, revenue analysis, expense breakdown, and tax implications for the current fiscal period.

Our analysis indicates strong operational performance with total revenue of $2,847,392, representing a growth of 24% year-over-year. The company has maintained disciplined cost management practices while investing strategically in research and development initiatives.

Key Performance Indicators:
• Total Revenue: $2,847,392
• Operating Expenses: $1,654,891
• Net Income: $1,192,501
• Effective Tax Rate: 25.1%
• Year-over-Year Growth: 24.3%`,
            isComplete: false,
            wordCount: 0
          },
          {
            id: 'revenue-analysis',
            title: 'Revenue Analysis',
            content: `

REVENUE BREAKDOWN AND ANALYSIS

1. TOTAL REVENUE SUMMARY
   Total Revenue: $2,847,392
   Quarterly Growth: 24.3%
   Year-over-Year Growth: 31.7%

2. REVENUE SOURCES
   • Platform Subscriptions: $1,892,450 (66.4%)
     - Monthly recurring revenue model
     - 94% customer retention rate
     - Average contract value: $12,890

   • Professional Services: $543,290 (19.1%)
     - AI consulting and implementation
     - Custom solution development
     - Training and support services

   • Enterprise Licensing: $411,652 (14.5%)
     - Multi-year licensing agreements
     - Volume-based pricing tiers
     - Premium feature access

3. PERFORMANCE METRICS
   • Customer Acquisition Cost: $245
   • Customer Lifetime Value: $3,890
   • Monthly Recurring Revenue: $157,704
   • Average Revenue Per User: $289
   • Gross Revenue Retention: 98%

4. REVENUE RECOGNITION
   All revenue has been recognized in accordance with GAAP standards. Multi-year contracts are appropriately deferred and recognized over the contract term. Professional services revenue is recognized upon delivery of services or achievement of specified milestones.

5. TAX IMPLICATIONS
   All revenue streams have been properly categorized for tax reporting purposes. Sales tax compliance is maintained across all applicable jurisdictions. International revenue follows transfer pricing guidelines.`,
            isComplete: false,
            wordCount: 0
          },
          {
            id: 'expense-analysis',
            title: 'Expense Analysis',
            content: `

OPERATIONAL EXPENSES AND COST STRUCTURE

1. TOTAL EXPENSE SUMMARY
   Total Operating Expenses: $1,654,891
   Gross Margin: 41.9%
   Operating Margin: 22.1%

2. EXPENSE CATEGORIES

   Research & Development: $634,250 (38.3%)
   • AI model development and enhancement
   • Platform feature development
   • Innovation and experimentation
   • Technical infrastructure improvements
   • Software development tools and licenses

   Sales & Marketing: $412,890 (24.9%)
   • Digital marketing and advertising
   • Sales team compensation and commissions
   • Marketing technology and analytics tools
   • Trade shows and industry events
   • Content creation and brand development

   General & Administrative: $298,670 (18.1%)
   • Executive compensation
   • Legal and professional services
   • Office rent and utilities
   • Insurance premiums
   • Administrative staff salaries

   Infrastructure & Technology: $187,450 (11.3%)
   • Cloud computing and hosting costs
   • Software subscriptions and licenses
   • Security and compliance tools
   • Data storage and backup services
   • Network and telecommunications

   Professional Services: $121,631 (7.4%)
   • Legal and compliance consulting
   • Accounting and audit services
   • Tax preparation and planning
   • Business consulting and advisory
   • Specialized technical consulting

3. DEDUCTIBLE BUSINESS EXPENSES
   • Business meals and entertainment: $23,450
   • Travel and conferences: $45,670
   • Software and technology subscriptions: $89,230
   • Professional development and training: $31,890
   • Office supplies and equipment: $18,750

4. EXPENSE MANAGEMENT
   All expenses are supported by proper documentation including receipts, invoices, and business purpose justification. Expense policies ensure compliance with tax regulations while optimizing deductible expenses.`,
            isComplete: false,
            wordCount: 0
          },
          {
            id: 'tax-compliance',
            title: 'Tax Compliance',
            content: `

TAX POSITION AND REGULATORY COMPLIANCE

1. TAX LIABILITY SUMMARY
   Estimated Annual Tax Liability: $298,450
   Effective Tax Rate: 25.1%
   Quarterly Estimated Payments Made: $275,000
   Remaining Balance Due: $23,450

2. TAX OPTIMIZATION STRATEGIES
   • Research & Development Tax Credits: $47,890
     Applied for qualifying R&D activities including software development,
     algorithm improvement, and innovation initiatives.

   • Accelerated Depreciation: $23,450
     Utilizing Section 179 and bonus depreciation for technology assets
     and equipment purchases.

   • Section 199A Deduction: $15,670
     Qualified Business Income deduction for eligible activities.

   • International Tax Planning: $8,930
     Transfer pricing optimization for international operations.

3. COMPLIANCE STATUS
   ✓ All quarterly estimated payments submitted timely
   ✓ Employment tax filings current and accurate
   ✓ State tax registrations and filings up to date
   ✓ International reporting requirements satisfied
   ✓ Depreciation schedules properly maintained
   ✓ Sales tax compliance across all jurisdictions

4. SUPPORTING DOCUMENTATION
   • Detailed general ledger by account classification
   • Bank statements and monthly reconciliations
   • Accounts receivable aging and collection reports
   • Fixed asset registers with depreciation schedules
   • Payroll registers and tax remittance records
   • Contract documentation for revenue recognition
   • Expense receipts and business purpose documentation

5. RECOMMENDATIONS FOR TAX YEAR 2025
   • Continue quarterly estimated payment strategy
   • Maximize available R&D credit opportunities
   • Consider additional qualified retirement plan contributions
   • Evaluate timing of equipment purchases for depreciation benefits
   • Review and update transfer pricing documentation

This comprehensive analysis ensures full compliance with all applicable tax regulations while implementing legitimate tax planning strategies to optimize the company's overall tax position.

---
End of Report

Prepared by: ${employeeName}
Review Date: ${new Date().toLocaleDateString()}
Status: Complete and Ready for Submission`,
            isComplete: false,
            wordCount: 0
          }
        ];
      
      case 'tax-document':
        return [
          {
            id: 'tax-filing',
            title: 'Tax Filing Document',
            content: `CORPORATE TAX RETURN SUMMARY
Tax Year 2024

Entity Information:
Business Name: Cyrenza Platform Inc.
Federal EIN: 12-3456789
Business Address: [Corporate Address]
Filing Status: C Corporation

Income Summary:
Gross Receipts: $2,847,392
Total Income: $2,847,392
Total Deductions: $1,654,891
Taxable Income: $1,192,501

Tax Calculation:
Federal Income Tax: $298,125
State Income Tax: $59,625
Total Tax Liability: $357,750

Payments and Credits:
Estimated Tax Payments: $330,000
R&D Tax Credits: $47,890
Overpayment: $20,140

Schedule of Deductions:
• Business Operations: $1,456,890
• Research & Development: $634,250
• Professional Services: $89,670
• Depreciation: $123,450
• Other Allowable Deductions: $34,560

All calculations verified and supporting documentation attached.

Prepared by: ${employeeName}
Date: ${new Date().toLocaleDateString()}`,
            isComplete: false,
            wordCount: 0
          }
        ];
        
      default:
        return [
          {
            id: 'document-content',
            title: 'Professional Document',
            content: `${title.toUpperCase()}

Prepared by: ${employeeName}
Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

EXECUTIVE SUMMARY

${taskDescription}

This document provides comprehensive analysis and recommendations based on current data and industry best practices. The following sections detail our findings, methodology, and strategic recommendations.

ANALYSIS AND FINDINGS

Our comprehensive review has identified key areas requiring attention and presenting opportunities for improvement. The analysis combines quantitative metrics with qualitative assessments to provide actionable insights.

Key findings include:
• Systematic evaluation of current processes and operational efficiency
• Identification of improvement opportunities and optimization strategies
• Risk assessment with appropriate mitigation recommendations
• Implementation roadmap with clear timelines and responsibilities

STRATEGIC RECOMMENDATIONS

Based on our analysis, we recommend the following priority actions:

1. IMMEDIATE ACTIONS (0-30 days)
   • Implementation of critical process improvements
   • Resource allocation for high-priority initiatives
   • Establishment of monitoring and measurement systems

2. SHORT-TERM INITIATIVES (1-6 months)
   • Development of comprehensive implementation timeline
   • Training and capacity building programs
   • Technology enhancement and automation opportunities

3. LONG-TERM STRATEGIC GOALS (6+ months)
   • Strategic alignment with organizational objectives
   • Continuous improvement processes and optimization
   • Regular review cycles and adaptation mechanisms

CONCLUSION

These recommendations provide a strategic roadmap for achieving desired outcomes while maintaining operational excellence. Implementation should be phased to ensure minimal disruption while maximizing value creation.

---
Document Status: Complete
Prepared by: ${employeeName}
Review Required: Yes
Distribution: Internal Management Team`,
            isComplete: false,
            wordCount: 0
          }
        ];
    }
  };

  const startTypingAnimation = (sections: DocumentSection[]) => {
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }

    setTypingState(prev => ({ ...prev, isTyping: true, currentSection: 0, currentPosition: 0 }));

    // Calculate typing speed in milliseconds per character
    const charsPerMinute = typingState.speed * 5; // Assuming 5 chars per word
    const msPerChar = 60000 / charsPerMinute;

    typingIntervalRef.current = setInterval(() => {
      setDocumentSections(prevSections => {
        const newSections = [...prevSections];
        const currentSectionIndex = typingState.currentSection;
        const currentSection = newSections[currentSectionIndex];

        if (!currentSection || typingState.isPaused) return prevSections;

        const fullContent = sections[currentSectionIndex].content;
        const nextPosition = typingState.currentPosition + 1;

        if (nextPosition <= fullContent.length) {
          // Update current section content
          newSections[currentSectionIndex] = {
            ...currentSection,
            content: fullContent.substring(0, nextPosition),
            wordCount: fullContent.substring(0, nextPosition).split(/\s+/).filter(Boolean).length
          };

          setTypingState(prev => ({ ...prev, currentPosition: nextPosition }));
        } else {
          // Section complete, move to next section
          newSections[currentSectionIndex] = {
            ...currentSection,
            isComplete: true,
            content: fullContent,
            wordCount: fullContent.split(/\s+/).filter(Boolean).length
          };

          if (currentSectionIndex + 1 < sections.length) {
            setTypingState(prev => ({ 
              ...prev, 
              currentSection: currentSectionIndex + 1, 
              currentPosition: 0 
            }));
          } else {
            // All sections complete
            setTypingState(prev => ({ ...prev, isTyping: false }));
            if (typingIntervalRef.current) {
              clearInterval(typingIntervalRef.current);
            }
          }
        }

        return newSections;
      });
    }, msPerChar);
  };

  if (!isOpen) return null;

  return (
    <div className="w-[600px] h-full bg-white flex flex-col border-l border-gray-200">
      {/* Minimal Header with Close Button */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        <div className="text-lg font-semibold text-gray-900">Document Creation</div>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Document Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6" ref={documentRef}>
          <div className="space-y-6">
            {documentSections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${
                  section.isComplete ? 'opacity-100' : 
                  index === typingState.currentSection ? 'opacity-100' : 
                  'opacity-60'
                }`}
              >
                <div className="prose prose-sm max-w-none text-gray-800">
                  <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed p-4 bg-gray-50 rounded border">
                    {section.content}
                    {index === typingState.currentSection && typingState.isTyping && !typingState.isPaused && (
                      <motion.span
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="ml-1 text-blue-600 font-bold"
                      >
                        |
                      </motion.span>
                    )}
                  </pre>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
