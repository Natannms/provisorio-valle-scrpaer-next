I will refine the Google Shopping module with advanced processing and a dashboard.

### 1. Dependencies
*   Install `recharts` for the price history chart.

### 2. Backend Implementation
*   **Repository**: Create `src/repositories/market.ts`.
    *   Methods to save/update `scraper_market_searches` and `scraper_market_products`.
    *   Methods to add entries to the `history` subcollection.
*   **Processor**: Create `src/services/market/processor.ts`.
    *   `processShoppingResults(jobId, userId, query, results)`:
        *   Normalize prices (regex for "R$ 3.207,43" -> float).
        *   Outlier Detection: Calculate median price. Items < 20% of median are flagged as outliers (e.g., accessories).
        *   Persist Search: Save stats (min, avg, spread) to `scraper_market_searches`.
        *   Persist Products: Upsert products to `scraper_market_products` (using title/productId hash).
        *   Update History: Add price/timestamp to `history` subcollection if price changed.
*   **Service Integration**: Update `src/services/scrapers/googleShopping.ts`.
    *   Call `processShoppingResults` after the Apify run completes.

### 3. Frontend Implementation
*   **Server Actions**: Create `src/actions/market/analytics.ts` to fetch market data (metrics, history) for the frontend.
*   **Components**:
    *   `src/components/market/MarketMetrics.tsx`: Display cards for Min Price, Avg Price, Spread.
    *   `src/components/market/PriceChart.tsx`: Recharts component for price history.
*   **Integration**: Update `src/components/JobResultsModal.tsx`.
    *   When viewing Google Shopping results, fetch and display the `MarketMetrics` at the top.
    *   Allow clicking a product card to view its specific `PriceChart` (modal or expand).

### 4. Execution Plan
1.  Install `recharts`.
2.  Implement the Market Repository and Processor.
3.  Update the Google Shopping Scraper Service.
4.  Create the Server Actions and Frontend Components.
5.  Update the Results Modal to include the dashboard.
