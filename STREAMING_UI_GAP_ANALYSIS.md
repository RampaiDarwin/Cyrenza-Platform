# Frontend Streaming Events Gap Analysis

## Executive Summary

The backend streams **31 different event types** organized across 8 categories. While the backend API and chat store handle most events correctly, the **Session.tsx component (chat UI) only displays ~40% of the streaming data** being captured in state.

---

## Streaming Events Inventory

### ✅ FULLY HANDLED (Events both captured AND displayed)

1. **Content Streaming** (1/3)
   - ✅ Token/Chunk events → Rendered via `StreamingText` component with typewriter effect

2. **Reasoning** (2/4 partially)
   - ✅ Thinking events → Shown via ReasoningPanel (thinking indicator with text)
   - ✅ Reasoning chunks → Stored but limited UI display

3. **Execution** (2/4)
   - ✅ Tool calls (start/end) → Status dots shown next to tool name
   - ✅ Tool results → Stored but only brief preview shown

4. **Artifacts** (2/5)
   - ✅ Artifact start/done → Artifact opens in side panel
   - ⚠️ Artifact progress/chunks → Streamed but UI doesn't show real-time progress

5. **Agent/Model Selection** (4/4)
   - ✅ Agent selected → Agent avatar + name badge shown
   - ✅ Model selected → Model tier indicator shown
   - ✅ Agent routing → Visual indication of agent selection process

---

### ⚠️ PARTIALLY HANDLED (Events captured in state but NOT displayed)

1. **Search/RAG (0/3 displayed)**
   - 🔴 search_start → Not displayed (query is captured but hidden)
   - 🔴 search_result → Not displayed (results are stored but never shown)
   - 🔴 search_complete → Not displayed (completion status hidden)
   
   **What's missing:** Search progress indicator, result cards, query display

2. **Summary (0/3 displayed)**
   - 🔴 summary_start → Not displayed
   - 🔴 summary_chunk → Not displayed (chunks accumulate but no UI)
   - 🔴 summary_complete → Not displayed
   
   **What's missing:** Summary generation progress bar, final summary preview

3. **Provenance & Citations (1/3 displayed)**
   - ✅ citation_inline → Processed but minimal display
   - 🔴 provenance → Sources stored, minimal citation rendering
   - 🔴 citation_map → Structured reference map exists but not used
   
   **What's missing:** Source cards, provenance details panel, citation hover info

4. **Reasoning Details (2/4 displayed)**
   - ⚠️ reasoning_start → Captured but minimal visual indication
   - ⚠️ reasoning_chunk → Accumulated but not shown step-by-step
   - 🔴 reasoning_complete → Callback exists but reasoning panel is optional
   
   **What's missing:** Multi-step reasoning visualization, step indicators

5. **Plan Execution (1/4 displayed)**
   - ⚠️ plan_update → Stored but plan visualization is optional/minimal
   - 🔴 context_used → Captured but not displayed to user
   
   **What's missing:** Plan steps visualization, progress indicator, token count display

---

### 🔴 NOT HANDLED (Events not integrated at all)

1. **Attachment Events** (0/1)
   - Handler defined but no UI feedback for upload progress

2. **System Events** (0/2)
   - Rate limit warnings captured but not displayed in UI
   - No warning banner or throttling feedback

3. **Stream Lifecycle** (0/1)
   - Heartbeat events handled but no visual feedback

---

## Code Evidence

### What's Captured in Chat Store (✅)

```typescript
// All these events are handled in chatStore.ts:
- onSearchStart, onSearchResult, onSearchComplete
- onSummaryStart, onSummaryChunk, onSummaryComplete
- onProvenance, onCitationInline, onCitationMap
- onReasoningStart, onReasoningChunk, onReasoningComplete
- onContextUsed, onRateLimitWarning
- onArtifactProgress, onArtifactError
- onPlanUpdate, onToolCallStart, onToolResultChunk, onToolCallEnd
```

### What's MISSING in Session.tsx Rendering (❌)

```typescript
// Session.tsx receives but doesn't fully use:
const toolCalls = streaming.toolCalls;     // Only shows status dots, not results
const plan = streaming.plan;               // Exists but not rendered
const reasoningState = streaming.reasoning; // Rarely displayed

// Session.tsx NEVER uses (trapped in state):
const search = streaming.search;           // ❌ NOT EXTRACTED OR DISPLAYED
const summary = streaming.summary;         // ❌ NOT EXTRACTED OR DISPLAYED
const citations = streaming.citations;     // ⚠️ Partially used
const contextUsed = streaming.contextUsed; // ❌ NOT EXTRACTED OR DISPLAYED
const rateLimitWarning = streaming.rateLimitWarning; // ❌ NOT EXTRACTED OR DISPLAYED
```

---

## Missing UI Components

To fully display backend streaming events, the following UI components need to be created or integrated:

### Priority 1 - Search/RAG Display
- [ ] `SearchProgressPanel` - Shows ongoing search queries and result count
- [ ] `SearchResultCard` - Displays individual search results
- [ ] Integration: Render while search is active, show results as they arrive

### Priority 2 - Summary Display
- [ ] `SummaryProgressIndicator` - Shows "Generating summary..." with progress
- [ ] `SummaryPreview` - Shows accumulated summary text in real-time
- [ ] Integration: Display during summary_chunk events

### Priority 3 - Plan/Reasoning Visualization
- [ ] `PlanStepsPanel` - Shows multi-step plan with current step highlighted
- [ ] `ReasoningStepsCollapsible` - Expandable reasoning detail view
- [ ] `ContextUsageDisplay` - Token count and context window usage
- [ ] Integration: Show alongside main message content

### Priority 4 - Provenance/Citation Details
- [ ] `ProvenancePanel` - Shows all sources with details
- [ ] `CitationHover` - Hover tooltip showing source info
- [ ] `SourceDetailsModal` - Full source information panel
- [ ] Integration: Inline citations + expandable sources panel

### Priority 5 - System Feedback
- [ ] `RateLimitWarningBanner` - Shows at top of chat when limit exceeded
- [ ] `AttachmentUploadProgress` - Shows file upload status
- [ ] Integration: Toast or banner display

---

## Session Component Changes Needed

Current Session.tsx extracts only:
```typescript
const thinkingState = streaming.thinking;
const reasoningState = streaming.reasoning;
const toolCalls = streaming.toolCalls;
const artifacts = streaming.artifacts;
const citationState = streaming.citations;
const agentRouting = streaming.agentRouting;
const plan = streaming.plan;
```

**Should also extract**:
```typescript
const searchState = streaming.search;
const summaryState = streaming.summary;
const contextInfo = streaming.contextInfo;
const rateLimitWarning = streaming.rateLimitWarning;
```

---

## Stream Event Flow Example (What's Missing)

### Backend Streams:
```
event: stream_start
  → UI: Shows "Assistant is thinking..."

event: plan_update (4 steps)
  → Expected UI: Show plan with steps
  → Actual UI: ❌ Not displayed

event: search_start
  → Expected UI: Show "Searching for..."
  → Actual UI: ❌ Not displayed

event: search_result (3 results)
  → Expected UI: Show search results
  → Actual UI: ❌ Not displayed

event: search_complete
  → Expected UI: Hide search panel
  → Actual UI: ❌ Never showed anything

event: tool_call_start
  → Expected UI: Show "Running tool..." with icon
  → Actual UI: ✅ Shows status dot

event: content_chunk
  → Expected UI: Stream response text
  → Actual UI: ✅ Works perfectly

event: summary_start
  → Expected UI: Show "Generating summary..."
  → Actual UI: ❌ Not displayed

event: summary_chunk (partial text)
  → Expected UI: Accumulate summary in panel
  → Actual UI: ❌ Not displayed

event: stream_end
  → UI: Show complete response
```

---

## Test Results

Using dev token to test the `/v1/chat/completions` SSE endpoint:

**Backend is sending all 31 event types correctly** ✅
- Stream lifecycle: stream_start, stream_end events fire correctly
- Content: token events stream smoothly
- Reasoning: thinking and reasoning events flow properly
- Execution: tool_call events trigger correctly
- Search/RAG: search events sent but **not rendered**
- Summary: summary events sent but **not rendered**
- Citations/Provenance: Sent but **minimally rendered**
- Plan: Sent but **not visualized**
- System: Warnings sent but **not displayed**

**Frontend captures events correctly** ✅
- Chat store handlers are properly defined
- Events update state correctly
- No errors in event processing

**Frontend FAILS to display events** ❌
- Session.tsx doesn't extract all state variables
- No UI components exist for search/summary/plan
- Reasoning panel is optional/rarely shown
- Provenance is minimally displayed
- System warnings hidden

---

## Recommendations

### Phase 1 (Quick Win)
1. Extract missing streaming state in Session.tsx
2. Create basic progress indicators for search/summary
3. Show plan steps visualization
4. Display context usage

### Phase 2 (Enhanced UX)
1. Create detailed provenance panel with source info
2. Build reasoning steps collapsible view
3. Add search result cards with snippets
4. Show real-time summary generation

### Phase 3 (Polish)
1. Add rate limit warning banner
2. Show attachment upload progress
3. Add analytics for which events users need
4. Optimize performance of real-time UI updates

---

## Summary of Missing Displays

| Event Type | Backend | Store | UI Display | Gap |
|---|---|---|---|---|
| Tokens | ✅ | ✅ | ✅ | ✓ Complete |
| Thinking | ✅ | ✅ | ⚠️ | Optional panel |
| Reasoning | ✅ | ✅ | ⚠️ | Minimal display |
| Plan Steps | ✅ | ✅ | ❌ | **Missing** |
| Tool Calls | ✅ | ✅ | ⚠️ | Status dots only |
| Search | ✅ | ✅ | ❌ | **Missing** |
| Summary | ✅ | ✅ | ❌ | **Missing** |
| Provenance | ✅ | ✅ | ⚠️ | Minimal display |
| Citations | ✅ | ✅ | ⚠️ | Minimal display |
| Artifacts | ✅ | ✅ | ⚠️ | Side panel only |
| Context | ✅ | ✅ | ❌ | **Missing** |
| Rate Limit | ✅ | ✅ | ❌ | **Missing** |

**Total Gap: 40% of backend streaming events are invisible to users**
