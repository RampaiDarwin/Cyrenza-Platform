(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/workspace/src/data/agentGradients.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "defaultAgentGradient",
    ()=>defaultAgentGradient,
    "getAgentGradient",
    ()=>getAgentGradient,
    "getAgentGradientById",
    ()=>getAgentGradientById,
    "getAgentGradientByIndustry",
    ()=>getAgentGradientByIndustry,
    "gradients",
    ()=>gradients
]);
/**
 * Agent Gradient Mapping
 * 
 * Maps each AI agent to their specific gradient avatar.
 * Each of the 80 agents has a unique gradient assigned.
 */ // All 80 unique gradient options
const gradients = [
    // Business (1-10)
    '/gradients/Gradient.v2/Alive.jpg',
    '/gradients/Gradient.v2/Azur%20Lane.jpg',
    '/gradients/Gradient.v2/Blue%20Raspberry.jpg',
    '/gradients/Gradient.v2/Blue%20Skies.jpg',
    '/gradients/Gradient.v2/Burning%20Orange.jpg',
    '/gradients/Gradient.v2/Chitty%20Chitty%20Bang%20Bang.jpg',
    '/gradients/Gradient.v2/Cinnamint.jpg',
    '/gradients/Gradient.v2/Citrus%20Peel.jpg',
    '/gradients/Gradient.v2/Coal.jpg',
    '/gradients/Gradient.v2/Compare%20Now.jpg',
    // Consulting (11-20)
    '/gradients/Gradient.v2/Crimson%20Tide.jpg',
    '/gradients/Gradient.v2/Crystal%20Clear.jpg',
    '/gradients/Gradient.v2/Delicate.jpg',
    '/gradients/Gradient.v2/Dull.jpg',
    '/gradients/Gradient.v2/Evening%20Night.jpg',
    '/gradients/Gradient.v2/Flare.jpg',
    '/gradients/Gradient.v2/Kye%20Meh.jpg',
    '/gradients/Gradient.v2/Kyoo%20Tah.jpg',
    '/gradients/Gradient.v2/Lawrencium.jpg',
    '/gradients/Gradient.v2/Lithium.jpg',
    // Finance (21-30)
    '/gradients/Gradient.v2/Margo.jpg',
    '/gradients/Gradient.v2/Metapolis.jpg',
    '/gradients/Gradient.v2/Mini.jpg',
    '/gradients/Gradient.v2/Ohhappiness.jpg',
    '/gradients/Gradient.v2/Orca.jpg',
    '/gradients/Gradient.v2/Pacific%20Dream.jpg',
    '/gradients/Gradient.v2/Purplepine.jpg',
    '/gradients/Gradient.v2/Quepal.jpg',
    '/gradients/Gradient.v2/Relaxing%20red.jpg',
    '/gradients/Gradient.v2/Sand%20to%20Blue.jpg',
    // Insurance (31-40)
    '/gradients/Gradient.v2/Scooter.jpg',
    '/gradients/Gradient.v2/Shifty.jpg',
    '/gradients/Gradient.v2/Sin%20City%20Red.jpg',
    '/gradients/Gradient.v2/Slight%20Ocean%20View.jpg',
    '/gradients/Gradient.v2/Socialive.jpg',
    '/gradients/Gradient.v2/Subu.jpg',
    '/gradients/Gradient.v2/Sulphur.jpg',
    '/gradients/Gradient.v2/Summer%20Dog.jpg',
    '/gradients/Gradient.v2/Sunkist.jpg',
    '/gradients/Gradient.v2/Telegram.jpg',
    // Residential Real Estate (41-50)
    '/gradients/Gradient.v2/Terminal.jpg',
    '/gradients/Gradient.v2/The%20Blue%20Lagoon.jpg',
    '/gradients/Gradient.v2/Venice.jpg',
    '/gradients/Gradient.v2/Very%20Blue.jpg',
    '/gradients/Gradient.v2/Visions%20of%20Grandeur.jpg',
    '/gradients/Gradient.v2/Witching%20Hour.jpg',
    '/gradients/003-desktop.jpg',
    '/gradients/004-desktop.jpg',
    '/gradients/006-desktop.jpg',
    '/gradients/010-desktop.jpg',
    // Commercial Real Estate (51-60)
    '/gradients/024-desktop.jpg',
    '/gradients/029-desktop.jpg',
    '/gradients/030-desktop.jpg',
    '/gradients/047-desktop.jpg',
    '/gradients/058-desktop.jpg',
    '/gradients/061-desktop.jpg',
    '/gradients/071-desktop.jpg',
    '/gradients/097-desktop.jpg',
    '/gradients/Gradient.v2/Bright%20Vault.jpg',
    '/gradients/Gradient.v2/Solid%20Vault.jpg',
    // Legal (61-70)
    '/gradients/Gradient.v2/Decent.jpg',
    '/gradients/Gradient.v2/Deep%20Sea%20Space.jpg',
    '/gradients/Gradient.v2/Disco.jpg',
    '/gradients/Gradient.v2/Ed%27s%20Sunset%20Gradient.jpg',
    '/gradients/Gradient.v2/Firewatch.jpg',
    '/gradients/Gradient.v2/Forest.jpg',
    '/gradients/Gradient.v2/Frost.jpg',
    '/gradients/Gradient.v2/Grapefruit%20Sunset.jpg',
    '/gradients/Gradient.v2/IIIT%20Delhi.jpg',
    '/gradients/Gradient.v2/Jupiter.jpg',
    // Marketing (71-80)
    '/gradients/Gradient.v2/Limeade.jpg',
    '/gradients/Gradient.v2/Love%20Couple.jpg',
    '/gradients/Gradient.v2/Lush.jpg',
    '/gradients/Gradient.v2/Mauve.jpg',
    '/gradients/Gradient.v2/Nepal.jpg',
    '/gradients/Gradient.v2/Nighthawk.jpg',
    '/gradients/Gradient.v2/Purple%20White.jpg',
    '/gradients/Gradient.v2/Royal.jpg',
    '/gradients/Gradient.v2/Sherbert.jpg',
    '/gradients/Gradient.v2/Sweet%20Morning.jpg'
];
// Map agent names to their gradient index (0-79)
const agentNameToIndex = {
    // Business (0-9)
    'Cy Business Intelligence & Ops Agent': 0,
    'Cy Operations Analysis & Execution Agent': 1,
    'Cy Process Improvement & Task Agent': 2,
    'Cy Compliance Intelligence & Filing Agent': 3,
    'Cy Vendor Risk & Documentation Agent': 4,
    'Cy Productivity Analysis & Reporting Agent': 5,
    'Cy Business Research & Output Agent': 6,
    'Cy Client Support Knowledge & Case Agent': 7,
    'Cy Procurement Research & Ops Agent': 8,
    'Cy Change Planning & Implementation Agent': 9,
    // Consulting (10-19)
    'Cy Market Research & Ops Agent': 10,
    'Cy Competitor Intelligence & Reporting Agent': 11,
    'Cy Transformation Research & Execution Agent': 12,
    'Cy Organizational Planning & Support Agent': 13,
    'Cy Benchmark Analysis & Ops Agent': 14,
    'Cy Stakeholder Research & Documentation Agent': 15,
    'Cy Strategy Synthesis & Framework Agent': 16,
    'Cy Due Diligence Research & Docs Agent': 17,
    'Cy ROI Modeling & Assessment Agent': 18,
    'Cy Executive Report & Presentation Agent': 19,
    // Finance (20-29)
    'Cy Financial Research & Analysis Agent': 20,
    'Cy Valuation Modeling & DCF Agent': 21,
    'Cy Investment Research & Analysis Agent': 22,
    'Cy Risk Assessment & Modeling Agent': 23,
    'Cy Credit Risk & Review Agent': 24,
    'Cy Treasury Research & Ops Agent': 25,
    'Cy Audit Support & Review Agent': 26,
    'Cy Cost Analysis & Ops Agent': 27,
    'Cy M&A Research & Transaction Agent': 28,
    'Cy Capital Markets & Research Agent': 29,
    // Insurance (30-39)
    'Cy Claims Research & Evaluation Agent': 30,
    'Cy Underwriting Analysis & Review Agent': 31,
    'Cy Policy Research & Compliance Agent': 32,
    'Cy Actuarial Modeling & Analysis Agent': 33,
    'Cy Fraud Intelligence & Investigation Agent': 34,
    'Cy Loss Control & Assessment Agent': 35,
    'Cy Renewal Research & Retention Agent': 36,
    'Cy Regulatory Compliance & Filing Agent': 37,
    'Cy Premium Audit & Review Agent': 38,
    'Cy Reinsurance Analysis & Placement Agent': 39,
    // Residential Real Estate (40-49)
    'Cy Property Research & Analysis Agent': 40,
    'Cy Comp Analysis & Valuation Agent': 41,
    'Cy Transaction Coordination & Docs Agent': 42,
    'Cy Listing Research & Marketing Agent': 43,
    'Cy Client Matching & Prospecting Agent': 44,
    'Cy Neighborhood Research & Report Agent': 45,
    'Cy Title Research & Closing Agent': 46,
    'Cy Inspection Report & Analysis Agent': 47,
    'Cy HOA Research & Documentation Agent': 48,
    'Cy Mortgage Analysis & Calculation Agent': 49,
    // Commercial Real Estate (50-59)
    'Cy Property Research & Analysis CRE Agent': 50,
    'Cy Lease Abstraction & Analysis Agent': 51,
    'Cy Tenant Research & Qualification Agent': 52,
    'Cy CRE Underwriting & Docs Agent': 53,
    'Cy CRE Capital Markets & Research Agent': 54,
    'Cy Tenant Research & Case Agent': 55,
    'Cy CRE Valuation & Reporting Agent': 56,
    'Cy Asset Management & Reporting Agent': 57,
    'Cy Property Acquisition & Pipeline Agent': 58,
    'Cy Zoning Research & Compliance Agent': 59,
    // Legal (60-69)
    'Cy Contract Analysis & Review Agent': 60,
    'Cy Legal Research & Citation Agent': 61,
    'Cy Litigation Support & Discovery Agent': 62,
    'Cy Regulatory Research & Compliance Agent': 63,
    'Cy IP Research & Portfolio Agent': 64,
    'Cy Corporate Governance & Filing Agent': 65,
    'Cy M&A Legal & Due Diligence Agent': 66,
    'Cy Employment Law & Policy Agent': 67,
    'Cy Real Estate Legal & Title Agent': 68,
    'Cy Bankruptcy Research & Claims Agent': 69,
    // Marketing (70-79)
    'Cy Content Strategy & Planning Agent': 70,
    'Cy Competitive Intelligence & Analysis Agent': 71,
    'Cy SEO Research & Optimization Agent': 72,
    'Cy Positioning Analysis & Docs Agent': 73,
    'Cy Performance Insights & Reporting Agent': 74,
    'Cy Trend Intelligence & Monitoring Agent': 75,
    'Cy Segmentation Research & Output Agent': 76,
    'Cy Campaign Planning & Optimization Agent': 77,
    'Cy Media Spend & ROI Analysis Agent': 78,
    'Cy Customer Journey & Conversion Insights Agent': 79
};
// Map industry/agent_type to gradient index range
const industryToGradientRange = {
    'business': [
        0,
        9
    ],
    'consulting': [
        10,
        19
    ],
    'finance': [
        20,
        29
    ],
    'insurance': [
        30,
        39
    ],
    'residential real estate': [
        40,
        49
    ],
    'residential_real_estate': [
        40,
        49
    ],
    'commercial real estate': [
        50,
        59
    ],
    'commercial_real_estate': [
        50,
        59
    ],
    'legal': [
        60,
        69
    ],
    'marketing': [
        70,
        79
    ]
};
function getAgentGradient(agentName) {
    const index = agentNameToIndex[agentName];
    if (index !== undefined) {
        return gradients[index];
    }
    // Fallback: use first gradient
    return gradients[0];
}
function getAgentGradientByIndustry(industry) {
    const normalizedIndustry = industry.toLowerCase().replace(/ /g, '_');
    const range = industryToGradientRange[normalizedIndustry] || industryToGradientRange['business'];
    // Return first gradient in the industry range
    return gradients[range[0]];
}
function getAgentGradientById(agentId) {
    const id = typeof agentId === 'string' ? parseInt(agentId, 10) : agentId;
    if (id >= 1 && id <= 80) {
        return gradients[id - 1];
    }
    // Fallback
    return gradients[0];
}
const defaultAgentGradient = gradients[0];
;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_workspace_src_data_agentGradients_ts_260dade0._.js.map