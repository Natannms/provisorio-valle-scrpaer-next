I will upgrade the YouTube Channel Analysis to return structured JSON and render a dashboard with widgets.

### 1. Backend: Update Prompt to Request JSON
I will modify `src/services/analysis/youtubeAnalysis.ts` and `src/services/analysis/buildPrompt.ts` to request a strict JSON response.

**New JSON Schema:**
```json
{
  "summary": {
    "total_videos": 100,
    "total_views": 5000000,
    "avg_views": 50000,
    "engagement_rate": "5.2%"
  },
  "channel_diagnosis": "Text...",
  "content_performance": {
    "shorts": { "views": 1000, "engagement": "High", "analysis": "..." },
    "videos": { "views": 5000, "engagement": "Medium", "analysis": "..." },
    "lives": { "views": 10000, "engagement": "Low", "analysis": "..." }
  },
  "best_topics": ["Topic A", "Topic B"],
  "improvement_opportunities": [
    { "title": "Better Thumbnails", "impact": "High", "description": "..." }
  ]
}
```

### 2. Frontend: Create Dashboard Component
I will create a new reusable component `src/components/YoutubeAnalysisDashboard.tsx` (similar to the Instagram one) to render this data.

**Features:**
*   **KPI Cards**: Total Views, Avg Engagement, etc.
*   **Performance Grid**: Cards for Shorts vs Videos vs Lives.
*   **Opportunities List**: High-impact suggestions.
*   **Topic Tags**: Best performing subjects.

### 3. Frontend: Integrate into Job Details Page
I will update `src/app/youtube/[jobId]/page.tsx` to:
*   Parse the JSON report.
*   Use the new `YoutubeAnalysisDashboard` component instead of the simple text modal.
*   Keep backward compatibility for old text reports.