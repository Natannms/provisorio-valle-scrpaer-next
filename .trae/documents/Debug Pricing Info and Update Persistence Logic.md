I will implement the `pricingInfo` logging in the `ApifyService` wrapper to ensure it's displayed during development and persisted in the results.

### 1. Update Apify Service Wrapper (`src/services/apify.ts`)
I will modify `runActor` to:
*   Check the `NEXT_PUBLIC_AMBIENT` environment variable.
*   If it includes "dev", log the `pricingInfo` (specifically `minimalMaxTotalChargeUsd` or the full object) to the console before returning.
*   Ensure the `pricingInfo` is correctly extracted from the actor run result (it seems the current implementation might need to fetch the run details explicitly if `call()` doesn't return the full pricing object, but based on the user's example, it should be available).

### 2. Verify Scraper Services
I have already verified that `InstagramScraperService`, `GoogleMapsScraperService`, and `GoogleShoppingScraperService` are extracting `pricingInfo` from the `apifyResult` and passing it to `resultsRepo.save()`.
*   **Instagram:** Lines 117-121 and 135.
*   **Google Maps:** Lines 57-61 and 75.
*   **Google Shopping:** Lines 72-76 and 90.

**Correction:** The current implementations in the scraper services are manually constructing a `pricingInfo` object based on `usage.computeUnits` (lines 117-121 in Instagram, etc.). This is incorrect based on the user's requirement to use the *actual* pricing info returned by Apify (which includes `minimalMaxTotalChargeUsd`, etc.).

**Plan Refinement:**
I need to update the scraper services to use the `pricingInfo` returned by `apifyService.runActor` instead of constructing a partial one manually. The `ApifyService` (which I updated in the previous turn) already captures and returns `pricingInfo`.

**Steps:**
1.  **Modify `src/services/apify.ts`:** Add the conditional console log for `NEXT_PUBLIC_AMBIENT=dev`.
2.  **Modify Scraper Services:** Update `instagram.ts`, `googleMaps.ts`, and `googleShopping.ts` to use the `pricingInfo` directly from the `apifyResult` object instead of recalculating it.

**Example Change in Scraper Services:**
```typescript
// Old
const pricingInfo = apifyResult.usage?.computeUnits ? { ... } : undefined;

// New
const pricingInfo = apifyResult.pricingInfo;
```