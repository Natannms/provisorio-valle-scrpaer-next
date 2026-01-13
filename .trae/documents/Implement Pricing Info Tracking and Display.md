I will implement the `pricingInfo` tracking to ensure the cost of each scraper run is properly cataloged and displayed.

### 1. Update Apify Service Wrapper
I will modify `src/services/apify.ts` to:
*   Capture the `pricingInfo` returned by `client.actor(id).call(input)`.
*   Include this `pricingInfo` in the returned `ApifyRunResult`.
*   Log the `pricingInfo` to the terminal as requested.

### 2. Update Scraper Services
I will verify that the scraper services are passing this `pricingInfo` from the `ApifyRunResult` to the `resultsRepo.save()` method.
*   **Instagram:** `src/services/scrapers/instagram.ts`
*   **Google Maps:** `src/services/scrapers/googleMaps.ts`
*   **Google Shopping:** `src/services/scrapers/googleShopping.ts`

(Note: I previously added conditional `pricingInfo` saving to these files, so I will ensure the data is now flowing correctly from the Apify service).

### 3. Update Wallet Page
I will modify `src/app/wallet/page.tsx` to correctly extract the cost from the `pricingInfo` object.
*   Currently, it tries to access `d.pricingInfo.requestCost`, but based on the user's example, the structure is more complex.
*   I will parse `pricingInfo.pricingPerEvent.actorChargeEvents.result` (or similar fields) to calculate the actual total cost if `minimalMaxTotalChargeUsd` is not the direct cost, or use `minimalMaxTotalChargeUsd` as a fallback/primary indicator depending on the exact structure.
*   **Correction:** The user provided example shows `{ minimalMaxTotalChargeUsd: 0.0027, ... }`. I will use `minimalMaxTotalChargeUsd` (or check if there's a more specific field like `actualCost` in a real run, but `minimalMaxTotalChargeUsd` is a safe bet for the estimated upper bound if the run is finished). I'll also check `pricingPerEvent`.

**Refined Plan for Wallet Cost Calculation:**
I'll update the cost extraction logic in `WalletPage` to look for:
`pricingInfo?.minimalMaxTotalChargeUsd` (as per the user's example) instead of the previous `requestCost`.