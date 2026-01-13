I will remove the polling logic as requested and update the logging to display the correct `usageTotalUsd`. The user indicated that the issue was due to formatting/truncation (displaying 0 instead of 0.0027) rather than timing, and requested to revert the polling mechanism while ensuring the correct value is printed.

### 1. Update Apify Service Wrapper (`src/services/apify.ts`)
I will modify `runActor` to:
*   Remove the `while` loop and the retry/polling logic.
*   Fetch `fullRun` exactly once using `this.client.run(run.id).get()`.
*   Assign `usageTotalUsd` from `fullRun` (even if it's 0.0027 or similar small number).
*   Ensure the `console.log` prints the raw number or formatted correctly to avoid confusion (though `console.log` usually handles small floats fine, I will ensure it prints exactly what is returned).
*   Return the fetched `usageTotalUsd` in the result object.

This simplifies the code back to the direct fetch approach but keeps the crucial part of actually *using* the fetched cost data instead of the initial `run` object.