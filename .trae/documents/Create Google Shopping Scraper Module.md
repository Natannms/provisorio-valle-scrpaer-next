I will create a new "E-commerce Scraper" (Google Shopping) module.

### 1. Backend Implementation
*   **Service**: Create `src/services/scrapers/googleShopping.ts`.
    *   It will implement the `GoogleShoppingScraperService` class.
    *   It will interact with `JobsRepository`, `ScraperResultsRepository`, `ApifyService`, and `NotificationsRepository`.
    *   It will use the Apify actor `F1ITW3XNjGuy7ZzcM`.
*   **Server Action**: Create `src/actions/scrapers/googleShopping.ts`.
    *   It will expose a `createGoogleShoppingJob` function to be called from the frontend.
    *   It will accept the payload: `{ country, date_range, language, max_pages, num, query, sponsored }`.

### 2. Frontend Implementation
*   **Sidebar**: Update `src/components/Sidebar.tsx` to include a new "Google Shopping" menu item that links to `/google-shopping`.
*   **Page**: Create `src/app/google-shopping/page.tsx`.
    *   It will list existing jobs (filtered by `GOOGLE_SHOPPING` type).
    *   It will include a "New Job" modal form with fields matching the payload requirements.
    *   It will use the `JobResultsModal` to display results.
*   **Results Modal**: Update `src/components/JobResultsModal.tsx`.
    *   Add logic to detect `isGoogleShopping` (based on job type or result structure).
    *   Implement a specific card layout for products, showing:
        *   Image (left or top)
        *   Title
        *   Price (highlighted)
        *   Source/Seller
        *   Rating (if available)
        *   "View Product" link

### 3. Execution Plan
1.  Create the service and action files.
2.  Update the Sidebar component.
3.  Create the Google Shopping page.
4.  Update the JobResultsModal component.
