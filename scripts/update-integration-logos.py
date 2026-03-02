#!/usr/bin/env python3
"""
Update integration logos on all 8 solution pages.
- Replaces industry-specific tool arrays with specified integrations
- Changes data model from domain (favicon API) to logo (direct URLs)
- Uses local SVGs where available, Wikipedia CDN for Google apps, favicon API for others
"""

import os

BASE_PATH = "/Users/tumelorampai/Cyrenza-Platform-Vite/apps/marketing/src/views/solutions"

# ─── Common tool entries ───────────────────────────────────────────────────────

GOOGLE_WORKSPACE = [
    "{ name: 'Google Docs', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg', category: 'Google Workspace', description: 'Document creation, editing, and real-time collaboration with version history.', tags: ['Documents', 'Collaboration'] }",
    "{ name: 'Google Sheets', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg', category: 'Google Workspace', description: 'Spreadsheet analysis, formulas, and shared data management with live editing.', tags: ['Spreadsheets', 'Data'] }",
    "{ name: 'Google Slides', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_2020_Logo.svg', category: 'Google Workspace', description: 'Presentation creation with templates, media embedding, and team collaboration.', tags: ['Presentations', 'Design'] }",
    "{ name: 'Google Drive', logo: '/Logos/drive.svg', category: 'Google Workspace', description: 'Cloud file storage, sharing, and organization with granular access controls.', tags: ['Storage', 'Sharing'] }",
    "{ name: 'Google Calendar', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg', category: 'Google Workspace', description: 'Scheduling, event management, and shared calendars for team coordination.', tags: ['Scheduling', 'Events'] }",
    "{ name: 'Gmail', logo: '/Logos/gmail.svg', category: 'Google Workspace', description: 'Email communication with labels, filters, and integrated workspace tools.', tags: ['Email', 'Communication'] }",
]

MICROSOFT_365 = [
    "{ name: 'Microsoft Word', logo: '/Logos/microsoft-word.svg', category: 'Microsoft 365', description: 'Professional document drafting with templates, review tools, and co-authoring.', tags: ['Documents', 'Drafting'] }",
    "{ name: 'Microsoft Excel', logo: '/Logos/microsoft-excel.svg', category: 'Microsoft 365', description: 'Advanced spreadsheet modeling, pivot tables, and financial analysis tools.', tags: ['Spreadsheets', 'Analysis'] }",
    "{ name: 'Microsoft PowerPoint', logo: '/Logos/microsoft-powerpoint.svg', category: 'Microsoft 365', description: 'Slide decks and presentations with design templates and media support.', tags: ['Presentations', 'Decks'] }",
    "{ name: 'Microsoft Outlook', logo: '/Logos/microsoft-outlook.svg', category: 'Microsoft 365', description: 'Email, calendar, and contact management with integrated scheduling.', tags: ['Email', 'Calendar'] }",
    "{ name: 'Microsoft Teams', logo: '/Logos/microsoft-teams.svg', category: 'Microsoft 365', description: 'Team messaging, video calls, and workspace collaboration with file sharing.', tags: ['Messaging', 'Video'] }",
]

# Individual tools
SLACK = "{ name: 'Slack', logo: 'https://www.google.com/s2/favicons?domain=slack.com&sz=128', category: 'Communication', description: 'Channel-based messaging with integrations, file sharing, and workflow automation.', tags: ['Messaging', 'Channels'] }"
SALESFORCE = "{ name: 'Salesforce', logo: '/Logos/salesforce.svg', category: 'CRM', description: 'Customer relationship management with pipeline tracking and revenue analytics.', tags: ['CRM', 'Pipeline'] }"
HUBSPOT = "{ name: 'HubSpot', logo: 'https://www.google.com/s2/favicons?domain=hubspot.com&sz=128', category: 'CRM & Marketing', description: 'Inbound marketing, sales CRM, and customer service platform with automation.', tags: ['Inbound', 'Automation'] }"
STRIPE = "{ name: 'Stripe', logo: 'https://www.google.com/s2/favicons?domain=stripe.com&sz=128', category: 'Payments', description: 'Payment processing, subscription billing, and financial reporting APIs.', tags: ['Payments', 'Billing'] }"
NOTION = "{ name: 'Notion', logo: 'https://www.google.com/s2/favicons?domain=notion.so&sz=128', category: 'Productivity', description: 'All-in-one workspace for notes, docs, wikis, and project management.', tags: ['Notes', 'Wiki'] }"
AIRTABLE = "{ name: 'Airtable', logo: '/Logos/airtable.svg', category: 'Database', description: 'Flexible database with spreadsheet interface, automations, and custom views.', tags: ['Database', 'Automation'] }"
DOCUSIGN = "{ name: 'DocuSign', logo: 'https://www.google.com/s2/favicons?domain=docusign.com&sz=128', category: 'E-Signature', description: 'Electronic signature workflows with audit trails and agreement management.', tags: ['E-Signature', 'Contracts'] }"
DROPBOX = "{ name: 'Dropbox', logo: '/Logos/dropbox.svg', category: 'Storage', description: 'Cloud file storage and sharing with sync, backup, and team collaboration.', tags: ['Storage', 'Sync'] }"
JIRA = "{ name: 'Jira', logo: 'https://www.google.com/s2/favicons?domain=jira.atlassian.com&sz=128', category: 'Project Management', description: 'Issue tracking, sprint planning, and agile project management for teams.', tags: ['Issues', 'Agile'] }"
CONFLUENCE = "{ name: 'Confluence', logo: 'https://www.google.com/s2/favicons?domain=confluence.atlassian.com&sz=128', category: 'Knowledge Base', description: 'Team wiki and documentation platform with structured collaboration spaces.', tags: ['Wiki', 'Documentation'] }"
ZOOM = "{ name: 'Zoom', logo: 'https://www.google.com/s2/favicons?domain=zoom.us&sz=128', category: 'Communication', description: 'Video conferencing, webinars, and virtual meeting rooms with recording.', tags: ['Video', 'Meetings'] }"

# Marketing-specific tools
GOOGLE_ADS = "{ name: 'Google Ads', logo: 'https://www.google.com/s2/favicons?domain=ads.google.com&sz=128', category: 'Advertising', description: 'Search, display, video, and shopping ads with conversion tracking and bid optimization.', tags: ['Search Ads', 'PPC'] }"
META_ADS = "{ name: 'Meta Ads', logo: 'https://www.google.com/s2/favicons?domain=business.facebook.com&sz=128', category: 'Advertising', description: 'Social advertising across Facebook and Instagram with audience targeting.', tags: ['Social Ads', 'Targeting'] }"
SEMRUSH = "{ name: 'Semrush', logo: 'https://www.google.com/s2/favicons?domain=semrush.com&sz=128', category: 'SEO & Content', description: 'SEO toolkit with keyword research, competitor analysis, and site audit.', tags: ['SEO', 'Keywords'] }"
AHREFS = "{ name: 'Ahrefs', logo: 'https://www.google.com/s2/favicons?domain=ahrefs.com&sz=128', category: 'SEO & Content', description: 'Backlink analysis, keyword research, content exploration, and SERP tracking.', tags: ['Backlinks', 'SERP'] }"
KLAVIYO = "{ name: 'Klaviyo', logo: 'https://www.google.com/s2/favicons?domain=klaviyo.com&sz=128', category: 'Email Marketing', description: 'Email and SMS marketing with segmentation, flows, and predictive analytics.', tags: ['Email', 'SMS'] }"
WORDPRESS = "{ name: 'WordPress', logo: 'https://www.google.com/s2/favicons?domain=wordpress.com&sz=128', category: 'CMS', description: 'Content management system with SEO plugins, analytics, and publishing workflows.', tags: ['CMS', 'Publishing'] }"

# ─── Per-page integration lists ───────────────────────────────────────────────

PAGES = {
    "Finance.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, SALESFORCE, HUBSPOT, STRIPE, NOTION, AIRTABLE],
    "Legal.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, DOCUSIGN, SALESFORCE, NOTION, DROPBOX],
    "Insurance.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, SALESFORCE, NOTION, JIRA],
    "Business.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, SALESFORCE, HUBSPOT, JIRA, NOTION, AIRTABLE],
    "Consulting.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, NOTION, CONFLUENCE, SALESFORCE, HUBSPOT],
    "CommercialRealEstate.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, SALESFORCE, NOTION, DROPBOX],
    "RealEstate.tsx": GOOGLE_WORKSPACE + MICROSOFT_365 + [SLACK, DOCUSIGN, NOTION, ZOOM],
    "Marketing.tsx": [GOOGLE_ADS, META_ADS, HUBSPOT, SALESFORCE, SEMRUSH, AHREFS, KLAVIYO, WORDPRESS, SLACK, NOTION],
}

# ─── Processing ────────────────────────────────────────────────────────────────

def process_file(filename, tools):
    filepath = os.path.join(BASE_PATH, filename)
    
    with open(filepath, 'r') as f:
        content = f.read()
    
    lines = content.split('\n')
    
    # Find the tools array boundaries
    # Look for the grid div, then {[ on the next line, then ].map(
    array_start = None
    array_end = None
    
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped == '{[' and array_start is None:
            # Verify this is in the integrations section by checking nearby lines
            for j in range(max(0, i - 5), i):
                if 'grid grid-cols' in lines[j]:
                    array_start = i
                    break
        
        if array_start is not None and '].map((tool, index) => (' in line:
            array_end = i
            break
    
    if array_start is None or array_end is None:
        print(f"  ERROR: Could not find array bounds in {filename}")
        print(f"    array_start={array_start}, array_end={array_end}")
        return False
    
    # Build new tools array lines
    indent = "              "
    new_tool_lines = ["            {["]
    for tool in tools:
        new_tool_lines.append(f"{indent}{tool},")
    new_tool_lines.append("            ].map((tool, index) => (")
    
    # Splice in new array
    new_lines = lines[:array_start] + new_tool_lines + lines[array_end + 1:]
    
    # Join and replace img src pattern
    new_content = '\n'.join(new_lines)
    
    old_src = "src={`https://www.google.com/s2/favicons?domain=${tool.domain}&sz=128`}"
    new_src = "src={tool.logo}"
    
    if old_src in new_content:
        new_content = new_content.replace(old_src, new_src)
    else:
        print(f"  WARNING: img src pattern not found in {filename} (may already be updated)")
    
    with open(filepath, 'w') as f:
        f.write(new_content)
    
    print(f"  OK: {filename} — {len(tools)} integrations (replaced lines {array_start}-{array_end})")
    return True


def main():
    print("Updating integration logos on solution pages...\n")
    
    success_count = 0
    for filename, tools in PAGES.items():
        if process_file(filename, tools):
            success_count += 1
    
    print(f"\nDone: {success_count}/{len(PAGES)} files updated successfully.")


if __name__ == "__main__":
    main()
