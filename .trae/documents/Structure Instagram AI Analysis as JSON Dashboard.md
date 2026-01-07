I will modify the Instagram AI analysis to strictly return JSON and render a structured dashboard instead of a text block.

### 1. Backend (AI Service)
I will update `src/services/ai/instagramAnalysis.ts` to enforce a JSON schema for the Profile Analysis (SWOT).

**New JSON Schema:**
```json
{
  "swot": {
    "strengths": ["..."],
    "weaknesses": ["..."],
    "opportunities": ["..."],
    "threats": ["..."]
  },
  "growth_opportunities": [
    { "title": "...", "description": "..." }
  ],
  "content_strategy": [
    { "week": 1, "focus": "...", "ideas": ["..."] }
  ]
}
```

### 2. Frontend (UI Component)
I will update `src/components/AiAnalysisModal.tsx` to:
1.  **Parse the JSON content** for `PROFILE_SWOT` analyses.
2.  **Render a Structured Dashboard**:
    *   **SWOT Matrix**: A 2x2 grid (Green/Red/Blue/Yellow cards) for Strengths, Weaknesses, Opportunities, and Threats.
    *   **Growth Section**: Cards highlighting the 3 main growth opportunities.
    *   **Content Calendar**: A timeline view for the 30-day content strategy.
3.  **Backward Compatibility**: Keep the Markdown renderer as a fallback for old analyses that were already generated as text.

This will transform the current text block into a professional, organized dashboard.