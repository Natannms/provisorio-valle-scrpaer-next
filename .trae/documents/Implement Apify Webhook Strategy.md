I will implement the recommended webhook strategy to handle Apify cost tracking reliably.

### 1. Revert Polling Logic in ApifyService
I will remove the recently added `_getRunCost` method and the polling loop in `runActor`. The service will revert to returning the immediate run result (which might have usage=0, but that's expected now as we rely on the webhook).

### 2. Create Webhook Endpoint
I will create a new API route at `src/app/api/webhooks/apify/route.ts` to handle incoming POST requests from Apify.
*   **Logic:**
    *   Parse the incoming JSON body.
    *   Extract `eventData` (specifically `actorRunId`).
    *   Use the `ApifyClient` (or fetch) to retrieve the full run details using `actorRunId`.
    *   Log the full run details (including `usageTotalUsd`) to the terminal as requested.

### 3. Register Ad-Hoc Webhook
I will modify `ApifyService.runActor` to include an ad-hoc webhook configuration when starting the actor.
*   **Configuration:**
    *   Event type: `ACTOR.RUN.SUCCEEDED` (and potentially `FAILED`).
    *   Request URL: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/apify` (I'll need to ensure this environment variable is available or use a ngrok/tunnel URL during development if localhost isn't reachable by Apify).
    *   *Note on Localhost:* Since Apify cannot call `localhost`, for this to work in local development, we typically need a tunnel (like ngrok). If the user doesn't have a public URL, I will add a comment/warning about this requirement. For now, I will assume `NEXT_PUBLIC_APP_URL` points to a reachable URL or the user is aware of this limitation.

### 4. Verification
The user requested to "print to terminal" when the webhook is received. I will ensure the webhook route does exactly this: fetches the run via ID and logs the cost.

This approach aligns with the "Fluxo recomendado" provided by the user.