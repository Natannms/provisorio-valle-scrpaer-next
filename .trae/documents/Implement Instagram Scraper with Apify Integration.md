I will implement the Instagram Scraper integration following the `DOCS_APIFY_INTEGRATION.md` architecture.

### Plan:

1.  **Create Domain Service**: `src/services/scrapers/instagram.ts`
    *   Define `InstagramScraperService` class.
    *   Implement `execute` method to:
        *   Create a job in `valle_scrapers_jobs` (Status: `QUEUED`, Scraper: `INSTAGRAM`, Type: `PROFILE`).
        *   Call Apify Actor `shu8hvrXbJbY3Eb9W` with the provided payload.
        *   Save the results in `valle_scrapers_apify_results` (Type: `INSTAGRAM_PROFILE`).
        *   Update job status to `SUCCEEDED` or `FAILED`.

2.  **Create Server Action**: `src/actions/scrapers/instagram.ts`
    *   Implement `createInstagramJob` function.
    *   Inject dependencies (`FirestoreJobsRepository`, `FirestoreScraperResultsRepository`, `ApifyService`) and call the service.

3.  **Verification**:
    *   Review the code to ensure it matches the user's field requirements and the existing pattern in `youtubeChannel.ts`.
