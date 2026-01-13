I will decouple the cost retrieval logic and implement a robust polling and fallback strategy to ensure the `usageTotalUsd` is correctly captured.

### 1. Extract and Enhance Cost Retrieval Logic
I will create a private method `_getRunCost` in `ApifyService` (`src/services/apify.ts`) that:
*   **Polls** the Apify API (using `this.client.run(runId).get()`) for a short duration (e.g., up to 5 attempts with a 1-second delay).
*   **Checks** if `usageTotalUsd > 0`.
*   **Calculates Fallback:** If the polling times out and the cost is still 0, it will attempt to calculate the cost manually using `pricingInfo` (specifically `eventPriceUsd` * `itemsCount`) if available.
*   **Returns** the best available cost.

### 2. Update `runActor`
I will modify `runActor` to:
*   Call `_getRunCost` *after* fetching the items (since the fallback calculation might depend on the item count).
*   Use the returned cost in the final `ApifyRunResult`.

### 3. Clean Up
I will remove the inline fetch/polling code currently in `runActor` to keep the method clean and focused on orchestration.

This addresses the "eventual consistency" of the Apify billing system and ensures we have a reliable cost figure for our records.