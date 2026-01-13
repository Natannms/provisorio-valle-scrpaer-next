I will fix the `ApifyService` to correctly capture and return the `usageTotalUsd` from the fetched run details, ensuring the cost is not 0.

### 1. Update Apify Service Wrapper (`src/services/apify.ts`)
I will modify `runActor` to:
*   Use the `fullRun` object (fetched via `client.run().get()`) as the source of truth for `usageTotalUsd` and `usage` if available.
*   Update the `ApifyRunResult` type definition to include `usageTotalUsd`.
*   Include `usageTotalUsd` in the returned object, prioritizing the value from `fullRun`.
*   Fix the logging statement `console.log("Total Cost (USD): ${fullRun}");` to correctly access the property `fullRun.usageTotalUsd`.

### 2. Verify Scraper Services (Mental Check)
Once `ApifyService` returns `usageTotalUsd`, the scraper services (`instagram.ts`, `youtubeChannel.ts`, etc.) will have access to this field. I don't need to change them yet as the user asked to "implement without adding to the collection first, but with a print in the terminal". The update to `ApifyService` covers the terminal printing part correctly (with the fix) and prepares the data payload.

**Refined Plan:**
1.  **Update Interface:** Add `usageTotalUsd?: number;` to `ApifyRunResult`.
2.  **Update Implementation:**
    *   Fix the console log.
    *   Ensure the return object uses `fullRun?.usageTotalUsd` if available.
    *   Ensure the return object uses `fullRun?.usage` if available (it's often more detailed).
    *   Ensure the return object uses `fullRun?.pricingInfo` (cast as any) if available, as a fallback or primary source depending on what Apify returns.

This aligns with the user's request to "implement without adding to collection first, but with a print". The print is already there (but broken/incomplete), so fixing it satisfies the request.