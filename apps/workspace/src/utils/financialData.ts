// Sample financial data for document generation
export const sampleFinancialData = {
  revenue: {
    total: 2847392,
    quarterlyGrowth: 24.3,
    yearOverYear: 31.7,
    sources: {
      platformSubscriptions: { amount: 1892450, percentage: 66.4 },
      professionalServices: { amount: 543290, percentage: 19.1 },
      enterpriseLicensing: { amount: 411652, percentage: 14.5 }
    },
    metrics: {
      retentionRate: 94,
      customerAcquisitionCost: 245,
      customerLifetimeValue: 3890,
      monthlyRecurringRevenue: 157704,
      averageRevenuePerUser: 289
    }
  },
  expenses: {
    total: 1654891,
    grossMargin: 41.9,
    operatingMargin: 22.1,
    categories: {
      researchDevelopment: { amount: 634250, percentage: 38.3 },
      salesMarketing: { amount: 412890, percentage: 24.9 },
      generalAdmin: { amount: 298670, percentage: 18.1 },
      infrastructure: { amount: 187450, percentage: 11.3 },
      professionalServices: { amount: 121631, percentage: 7.4 }
    },
    deductible: {
      businessMeals: 23450,
      travelConferences: 45670,
      softwareSubscriptions: 89230,
      professionalDevelopment: 31890
    }
  },
  tax: {
    estimatedLiability: 298450,
    effectiveRate: 25.1,
    quarterlyPayments: 275000,
    remainingBalance: 23450,
    credits: {
      researchDevelopment: 47890,
      acceleratedDepreciation: 23450,
      section199A: 15670,
      internationalPlanning: 8930
    }
  },
  compliance: {
    quarterlyFilings: true,
    employmentTax: true,
    stateTax: true,
    internationalReporting: true,
    depreciationSchedules: true
  }
};

export const generateFinancialReport = (companyName: string = "Cyrenza Platform") => {
  const data = sampleFinancialData;
  
  return {
    executiveSummary: `
FINANCIAL ANALYSIS REPORT

${companyName} - Current Financial Position

This comprehensive financial analysis has been prepared for submission to the Tax Officer in accordance with regulatory requirements. The report encompasses our current financial position, revenue analysis, expense breakdown, and tax implications for the current fiscal period.

Key findings indicate strong operational performance with revenue growth of ${data.revenue.yearOverYear}% year-over-year, while maintaining disciplined cost management. Our tax position remains compliant with all applicable regulations, with optimized strategies resulting in effective tax planning.

This document provides detailed supporting documentation and analysis to facilitate the tax filing process and demonstrate our organization's financial transparency and compliance commitment.`,

    revenueAnalysis: `
REVENUE BREAKDOWN AND ANALYSIS

Total Revenue: $${data.revenue.total.toLocaleString()}
Quarterly Growth: ${data.revenue.quarterlyGrowth}%
Year-over-Year Growth: ${data.revenue.yearOverYear}%

Revenue Sources:
• Platform Subscriptions: $${data.revenue.sources.platformSubscriptions.amount.toLocaleString()} (${data.revenue.sources.platformSubscriptions.percentage}%)
• Professional Services: $${data.revenue.sources.professionalServices.amount.toLocaleString()} (${data.revenue.sources.professionalServices.percentage}%)
• Enterprise Licensing: $${data.revenue.sources.enterpriseLicensing.amount.toLocaleString()} (${data.revenue.sources.enterpriseLicensing.percentage}%)

The platform subscription revenue demonstrates strong recurring income stability, with a ${data.revenue.metrics.retentionRate}% retention rate among existing customers. Professional services revenue has increased by 45% due to expanded AI consulting offerings.

Key performance indicators:
• Customer Acquisition Cost: $${data.revenue.metrics.customerAcquisitionCost}
• Customer Lifetime Value: $${data.revenue.metrics.customerLifetimeValue.toLocaleString()}
• Monthly Recurring Revenue: $${data.revenue.metrics.monthlyRecurringRevenue.toLocaleString()}
• Average Revenue Per User: $${data.revenue.metrics.averageRevenuePerUser}

Revenue recognition follows GAAP standards with appropriate deferrals for multi-year contracts. All income has been properly categorized and documented for tax reporting purposes.`,

    expenseAnalysis: `
OPERATIONAL EXPENSES AND COST STRUCTURE

Total Operating Expenses: $${data.expenses.total.toLocaleString()}
Gross Margin: ${data.expenses.grossMargin}%
Operating Margin: ${data.expenses.operatingMargin}%

Expense Categories:
• Research & Development: $${data.expenses.categories.researchDevelopment.amount.toLocaleString()} (${data.expenses.categories.researchDevelopment.percentage}%)
• Sales & Marketing: $${data.expenses.categories.salesMarketing.amount.toLocaleString()} (${data.expenses.categories.salesMarketing.percentage}%)
• General & Administrative: $${data.expenses.categories.generalAdmin.amount.toLocaleString()} (${data.expenses.categories.generalAdmin.percentage}%)
• Infrastructure & Technology: $${data.expenses.categories.infrastructure.amount.toLocaleString()} (${data.expenses.categories.infrastructure.percentage}%)
• Professional Services: $${data.expenses.categories.professionalServices.amount.toLocaleString()} (${data.expenses.categories.professionalServices.percentage}%)

R&D expenses primarily consist of AI model development, platform enhancement, and innovation initiatives. These investments position us for continued market leadership and technological advancement.

Deductible expenses have been properly categorized:
• Business meals and entertainment: $${data.expenses.deductible.businessMeals.toLocaleString()}
• Travel and conferences: $${data.expenses.deductible.travelConferences.toLocaleString()}
• Software and subscriptions: $${data.expenses.deductible.softwareSubscriptions.toLocaleString()}
• Professional development: $${data.expenses.deductible.professionalDevelopment.toLocaleString()}

All expenses are supported by appropriate documentation and receipts, with proper business purpose justification for tax compliance.`,

    taxImplications: `
TAX POSITION AND REGULATORY COMPLIANCE

Estimated Tax Liability: $${data.tax.estimatedLiability.toLocaleString()}
Effective Tax Rate: ${data.tax.effectiveRate}%
Quarterly Payments Made: $${data.tax.quarterlyPayments.toLocaleString()}
Remaining Balance Due: $${data.tax.remainingBalance.toLocaleString()}

Tax Optimization Strategies Implemented:
• Research & Development Tax Credits: $${data.tax.credits.researchDevelopment.toLocaleString()}
• Accelerated Depreciation on Technology Assets: $${data.tax.credits.acceleratedDepreciation.toLocaleString()}
• Section 199A Deduction Eligibility: $${data.tax.credits.section199A.toLocaleString()}
• International Tax Planning: $${data.tax.credits.internationalPlanning.toLocaleString()}

Compliance Status:
✓ All quarterly estimated payments submitted on time
✓ Employment tax filings current and accurate
✓ State tax registrations and filings up to date
✓ International reporting requirements satisfied
✓ Depreciation schedules properly maintained

Supporting Documentation:
• General ledger detail by account
• Bank statements and reconciliations
• Accounts receivable aging reports
• Fixed asset registers and depreciation schedules
• Payroll registers and tax remittances
• Contract documentation for revenue recognition

Recommendations:
1. Continue quarterly estimated payment strategy
2. Maximize R&D credit opportunities
3. Consider additional retirement plan contributions
4. Evaluate timing of equipment purchases for depreciation benefits

This analysis ensures full compliance with tax regulations while optimizing our tax position through legitimate planning strategies.`
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};
