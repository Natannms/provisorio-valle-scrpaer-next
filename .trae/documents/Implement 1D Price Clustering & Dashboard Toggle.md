I will implement the **1D Clustering Algorithm** to intelligently separate main products from accessories/outliers, and update the UI to allow toggling between them.

### Backend Implementation (`src/services/market/processor.ts`)
1.  **Refactor `processShoppingResults`**:
    *   First, normalize all prices and generate IDs for all items.
    *   Implement `identifyMainProductCluster(items)`:
        *   **Sort** items by price.
        *   **Split** into clusters when a price jump (`price[i+1] / price[i]`) exceeds **50%** (1.5x).
        *   **Select** the "Dominant Cluster" based on the rule: The cluster with the **highest average price** that contains at least **20%** of the total items.
    *   Mark items:
        *   Items in the dominant cluster get `isOutlier: false` (or `category: 'main'`).
        *   Items in other clusters get `isOutlier: true` (or `category: 'secondary'`).
    *   Calculate Market Metrics (Min, Avg, Spread) using **only** the Main Cluster.
    *   **Return** the fully processed/tagged items list to the caller.

### Service Layer (`src/services/scrapers/googleShopping.ts`)
1.  Update `execute` method to use the *processed items* returned by `marketProcessor`.
2.  Save these enriched items (containing the `isOutlier` flags) to the `scraper_results` database, ensuring the frontend receives this classification.

### Frontend (`src/components/JobResultsModal.tsx`)
1.  **State Management**: Add a state `viewMode`: `'main'` (default) vs `'all'`.
2.  **Toggle UI**: Add a switch/button "Ver Acessórios/Peças" next to the Market Analysis header.
3.  **Dynamic Filtering**:
    *   **Main Mode**: Show only items where `!isOutlier`. Metrics (Min/Avg) reflect the Main Cluster (loaded from DB).
    *   **All Mode**: Show all items. Recalculate and display Metrics on-the-fly based on the currently visible list.
4.  **Visual Feedback**: Distinctly mark outliers if shown (e.g., with a different border or tag).

This ensures the "Lowest Price" card shows the real product price (e.g., R$ 800) instead of a sticker (R$ 10), while still allowing the user to inspect the discarded items.