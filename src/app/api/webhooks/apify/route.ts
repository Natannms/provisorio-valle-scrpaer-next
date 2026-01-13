import { NextRequest, NextResponse } from "next/server";
import { ApifyClient } from "apify-client";
import path from "path";
import fs from "fs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";

// Initialize Apify Client (Similar to ApifyService but isolated for the API route)
const getApifyClient = () => {
    let token = process.env.APIFY_TOKEN;
    if (!token) {
        try {
            const credentialsPath = path.resolve(process.cwd(), "credentials.json");
            if (fs.existsSync(credentialsPath)) {
                const fileContent = fs.readFileSync(credentialsPath, "utf-8");
                const credentials = JSON.parse(fileContent);
                if (credentials.APIFY_API_TOKEN) {
                    token = credentials.APIFY_API_TOKEN;
                }
            }
        } catch (err) {
            console.warn("[ApifyWebhook] Failed to read credentials.json:", err);
        }
    }
    
    if (!token) {
        console.error("[ApifyWebhook] APIFY_TOKEN missing");
        return null;
    }
    return new ApifyClient({ token });
};

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { eventType, eventData } = body;

        if (!eventData || !eventData.actorRunId) {
            return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
        }

        console.log(`[ApifyWebhook] Received event: ${eventType} for Run ID: ${eventData.actorRunId}`);

        if (eventType === "ACTOR.RUN.SUCCEEDED" || eventType === "ACTOR.RUN.FAILED") {
            const client = getApifyClient();
            if (client) {
                // Fetch full run details to get the final cost
                const run = await client.run(eventData.actorRunId).get();
                
                if (run) {
                    console.log("---------------------------------------------------");
                    console.log("[ApifyWebhook - FINAL COST REPORT]");
                    console.log(`Run ID: ${run.id}`);
                    console.log(`Status: ${run.status}`);
                    console.log(`Total Cost (USD): ${run.usageTotalUsd}`);
                    console.log(`Finished At: ${run.finishedAt}`);
                    console.log("---------------------------------------------------");

                    // Update cost in database if successful
                    if (run.status === "SUCCEEDED" && run.usageTotalUsd !== undefined) {
                        const resultsRepo = new FirestoreScraperResultsRepository();
                        await resultsRepo.updateCost(run.id, run.usageTotalUsd);
                    }
                } else {
                    console.warn(`[ApifyWebhook] Run ${eventData.actorRunId} not found.`);
                }
            }
        }

        return NextResponse.json({ message: "Webhook processed" }, { status: 200 });

    } catch (error) {
        console.error("[ApifyWebhook] Error processing webhook:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
