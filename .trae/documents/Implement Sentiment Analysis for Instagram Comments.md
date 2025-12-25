I will implement the AI Sentiment Analysis feature for Instagram Comments.

## Backend Implementation
1.  **Repository Update (`src/repositories/aiAnalysis.ts`)**:
    -   Add optional `analysisType` field to `AiAnalysisModel` to distinguish between "PROFILE_SWOT" (Markdown) and "COMMENTS_SENTIMENT" (JSON).
2.  **Service Update (`src/services/ai/instagramAnalysis.ts`)**:
    -   Add `analyzeCommentsJob(jobId: string)` method.
    -   Fetch comments from `scraperResults`.
    -   Map data to the simplified structure (text, likesCount, ownerUsername, timestamp).
    -   Call OpenAI with the specific Prompt provided by the user.
    -   Use `response_format: { type: "json_object" }` for structured output.
    -   Save result with `analysisType: 'COMMENTS_SENTIMENT'`.
3.  **Server Action Update (`src/actions/ai/instagram.ts`)**:
    -   Add `generateInstagramCommentsAnalysis(jobId: string)` action.

## Frontend Implementation
1.  **`JobResultsModal.tsx`**:
    -   Add "Análise de Sentimento" button visible only for `isInstagramComments` jobs.
    -   Call `generateInstagramCommentsAnalysis` when clicked.
2.  **`AiAnalysisModal.tsx`**:
    -   Update to accept `analysisType` prop (or infer from content).
    -   If `analysisType` is `COMMENTS_SENTIMENT`, render a Dashboard UI (Charts/Cards) instead of the Markdown `pre` block.
    -   I will create a nice visualization for:
        -   Overview (Score, Total).
        -   Sentiment Distribution (Progress bars).
        -   Clusters (Tags).
        -   Insights (List).
        -   Influential Comments (Cards).
3.  **`InstagramPage.tsx`**:
    -   Update the existing analysis check to also flag comments jobs that have analysis.
    -   Ensure the "Análise" button appears for comments jobs too.

## Verification
-   Mock a comments job (or assume existing structure).
-   Trigger analysis.
-   Verify Firestore persistence.
-   Verify Dashboard rendering in Modal.
