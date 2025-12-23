I will restore the missing `handleOpenJob` function, the associated states (`selectedJob`, `jobResults`), and the Results Modal UI in both `InstagramPage` and `GoogleMapsPage`. It appears these were accidentally overwritten during previous edits.

### Plan

1.  **Update `src/app/instagram/page.tsx`**:
    *   **Add Logic**: Insert `selectedJob`, `jobResults`, `loadingResults` states and the `handleOpenJob` function.
    *   **Add UI**: Re-insert the Results Modal JSX at the end of the component.
    *   **Cleanup**: Remove the duplicate `formatDate` function defined inside the component.

2.  **Update `src/app/google-maps/page.tsx`**:
    *   **Add Logic**: Insert `selectedJob`, `jobResults`, `loadingResults` states and the `handleOpenJob` function.
    *   **Add UI**: Re-insert the Results Modal JSX at the end of the component.

This will resolve the `ReferenceError: handleOpenJob is not defined` and ensure the "Ver Resultados" button works on both pages.
