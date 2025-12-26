Yes, merging is the best option! I found the `Maps-scraper` branch.

## 1. Merge Strategy
-   Run `git merge Maps-scraper` into the current branch (`Analise-sentimento`).
-   This will restore `src/services/scrapers/googleMaps.ts` and `src/actions/scrapers/googleMaps.ts`.

## 2. Implement NPS AI Service (`src/services/ai/googleMapsAnalysis.ts`)
-   Create `GoogleMapsAiService`.
-   Implement `enrichResultsWithNps` using the requested prompt (Promoter/Passive/Detractor).

## 3. Integrate & Automate
-   Modify `src/services/scrapers/googleMaps.ts`:
    -   Inject `GoogleMapsAiService`.
    -   Call analysis **automatically** after fetching Apify results.
    -   Save enriched data to Firestore.

## 4. Frontend Visualization
-   Update `src/components/JobResultsModal.tsx`:
    -   Render NPS Category (Promoter/Passive/Detractor) badges.
    -   Show "Business Insight" and "Statistical Confidence".

I will start by merging the branch.
