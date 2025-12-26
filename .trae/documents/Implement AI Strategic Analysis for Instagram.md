I will implement the AI Strategic Analysis feature for Instagram profiles.

## Backend Implementation
1.  **Repository**: Create `src/repositories/aiAnalysis.ts` to manage Firestore operations for the `valle_scrapers_ai_analise` collection.
2.  **Service**: Create `src/services/ai/instagramAnalysis.ts` to integrate with the OpenAI API (GPT-4o or GPT-4-turbo as GPT-5 is not yet available via API, assuming the user meant the latest capable model) and generate the SWOT/Content plan.
3.  **Server Action**: Create `src/actions/ai/instagram.ts` to expose the analysis generation and retrieval logic to the frontend.

## Frontend Implementation
1.  **Update `JobResultsModal`**: Add a "Análise Estratégica" button for Instagram Profile jobs. This button will trigger the AI analysis.
2.  **Update `InstagramPage`**:
    - Add a "Ver Análise" button in the jobs table for jobs that have an analysis.
    - Implement a new Modal or view to display the analysis results (SWOT, Content Plan).

## Verification
- I will verify the flow by mocking a job (or using an existing one), triggering the analysis, and ensuring the data is saved to Firestore and displayed correctly in the UI.
