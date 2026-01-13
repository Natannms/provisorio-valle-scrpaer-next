I will implement the requested filtering and sorting features on the Wallet page.

### 1. State Management
I will add state variables to manage the new filters:
*   `selectedScraperType` (string | null): To filter transactions by scraper type.
*   `dateRange` ({ start: string, end: string }): To filter transactions by date range.
*   `sortOrder` ("newest" | "oldest" | "cost_desc" | "cost_asc"): To handle sorting logic.

### 2. Filtering Logic
I will implement a `useMemo` hook (`filteredTransactions`) to process the raw `transactions` based on the active filters:
*   **Scraper Type**: Filter `tx.scraper` (or the raw `type` field if mapped) matching `selectedScraperType`.
*   **Date Range**: Filter `tx.date` within the start and end range.
*   **Sorting**: Sort the filtered list based on `sortOrder` (date or cost).

### 3. UI Updates
*   **Filters Section**: Add a control bar above the "Histórico de Transações" table containing:
    *   A dropdown for Scraper Type (populated dynamically from available types in transactions).
    *   Date inputs for Start/End date.
    *   A sorting dropdown (Cost High/Low, Date New/Old).
*   **Conditional Cost Summary**:
    *   Modify the "Total Gasto" card logic or add a new dynamic card.
    *   **Requirement**: "no canto superior esquerdo mostre o custo por scraper que so deve aparcer se foi filtrado algum tipo".
    *   I will add a specific card (or update the main one) to show the total cost of the *filtered* transactions when a specific scraper type is selected. If no type is selected, it shows the global total.

### 4. Implementation Steps
1.  **Modify `WalletPage` component**: Add state and filter logic.
2.  **Add Filter Controls**: Implement the UI inputs.
3.  **Update Table**: Use `filteredTransactions` instead of `transactions` for pagination and display.
4.  **Update Summary Cards**: Ensure the "Total Gasto" reflects the filtered view if a scraper type is selected (as per requirement), or keep global totals and add a specific "Filtered Cost" indicator. The requirement says "show cost per scraper... if filtered", implying a specific display for that context.

I will proceed with editing `src/app/wallet/page.tsx`.