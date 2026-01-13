I will modify `src/app/wallet/page.tsx` to align with the requirements in `docs/proximo.md`.

### 1. Remove Deprecated Dependencies
*   I will remove the usage of `useScraperPricing` and the `pricingData` state, as we are now calculating everything directly from the raw transactions in `valle_scrapers_apify_results`.
*   I will remove the "Mais Utilizado" calculation and card.
*   I will remove the "Gastos por Scraper" section.

### 2. Update Data Fetching and Calculations
*   I will keep the `onSnapshot` listener on `valle_scrapers_apify_results` (filtered by `userId`), as this is the correct source of truth.
*   **Update Cost Extraction**: Inside the snapshot loop, I will update how `cost` is extracted.
    *   **Old**: `const cost = typeof pricingInfo.requestCost === "number" ? pricingInfo.requestCost : 0;`
    *   **New**: `const cost = typeof d.usageTotalUsd === "number" ? d.usageTotalUsd : 0;` (prioritizing the new field, falling back to 0 if missing).
*   **Calculate Totals Dynamically**:
    *   `totalSpent`: Sum of `cost` for all transactions.
    *   `totalJobs`: Length of the `transactions` array.
    *   `avgCostPerJob`: `totalSpent / totalJobs` (if `totalJobs > 0`).

### 3. Update UI
*   **Cards**:
    *   **Total Gasto**: Update to display the new calculated `totalSpent` with "USD" label (or maintain "CUs" if that's still the desired label, but the field implies USD). The user asked for `usageTotalUsd`, so "USD" is more appropriate.
    *   **Total de Tarefas**: Update to display `totalJobs`.
    *   **Custo Médio**: Update to display `avgCostPerJob`.
    *   **Mais Utilizado**: Remove this card entirely.
*   **Gastos por Scraper**: Remove this entire `div` section.
*   **Transaction Table**:
    *   Ensure the "Custo" column displays the value from the new `usageTotalUsd` field (which is already mapped to `tx.cost`).
    *   Update the `formatCost` function to format as currency (e.g., `$0.0027`) instead of "CUs".

### 4. Verification
I will ensure all calculations are strictly based on the `userId` filter applied in the query, satisfying requirement #14.

**Note**: Since `usageTotalUsd` is a new field, older records might have it missing (undefined). The code will handle this by defaulting to 0, ensuring the UI doesn't break. The webhook logic implemented previously ensures new records will have this field populated.