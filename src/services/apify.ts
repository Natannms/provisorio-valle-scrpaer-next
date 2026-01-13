import { ApifyClient, WebhookEventType } from "apify-client";
import fs from "fs";
import path from "path";

export type ApifyRunResult = {
  runId: string;
  datasetId: string;
  status: string;
  items: any[];
  usage?: any; // Apify ActorRunUsage type
  usageTotalUsd?: number;
  pricingInfo?: any; // Apify ActorRunPricingInfo type
};

export interface IApifyService {
  runActor(actorId: string, input: Record<string, any>): Promise<ApifyRunResult>;
}

export class ApifyService implements IApifyService {
  private client: ApifyClient;

  constructor(token?: string) {
    let t = token || process.env.APIFY_TOKEN;
    
    // Fallback: try reading from credentials.json
    if (!t) {
      try {
        const credentialsPath = path.resolve(process.cwd(), "credentials.json");
        if (fs.existsSync(credentialsPath)) {
          const fileContent = fs.readFileSync(credentialsPath, "utf-8");
          const credentials = JSON.parse(fileContent);
          if (credentials.APIFY_API_TOKEN) {
            t = credentials.APIFY_API_TOKEN;
          }
        }
      } catch (err) {
        console.warn("[ApifyService] Failed to read credentials.json:", err);
      }
    }

    if (!t) {
      console.warn("[ApifyService] APIFY_TOKEN is not defined.");
    }
    this.client = new ApifyClient({ token: t });
  }
  async registerWebHook(actorId: string){
    const baseUrl = process.env.WEBHOOK_APP_URL || "http://localhost:3000";
    const webhookUrl = `${baseUrl}/api/webhooks/apify`;
    const webhooks = !baseUrl.includes("localhost") ? [
        {
            eventTypes: ["ACTOR.RUN.SUCCEEDED", "ACTOR.RUN.FAILED"] as WebhookEventType[],
            requestUrl: webhookUrl,
        }
    ] : undefined;

    console.log(`[Apify] Starting actor ${actorId}...`);
    if (webhooks) {
        console.log(`[Apify] Registered ad-hoc webhook: ${webhookUrl}`);
    } else {
        console.log(`[Apify] Skipping webhook registration (localhost detected). Use a tunnel (ngrok) and set WEBHOOK_APP_URL for webhooks to work.`);
    }

    return webhooks;
  }

  async runActor(actorId: string, input: Record<string, any>): Promise<ApifyRunResult> {
    if (!this.client.token) {
      throw new Error("APIFY_TOKEN is missing. Cannot run actor.");
    }

    const webhooks = await this.registerWebHook(actorId);
    if (!webhooks) {
      throw new Error("Webhook registration failed.");
    }

    try {
      const run = await this.client.actor(actorId).call(input, { webhooks });
      console.log(`[Apify] Run finished. ID: ${run.id}, Status: ${run.status}`);

      const runWithPricing = run as any;
      
      // Conditional Debug Logging for Development
      if (process.env.NEXT_PUBLIC_AMBIENT?.includes("dev") && process.env.NEXT_PUBLIC_DEBUG_MODE?.includes("dev") && runWithPricing.pricingInfo) {
        console.log("---------------------------------------------------");
        console.log("[Apify - DEV DEBUG] Pricing Info (Initial):");
        console.log(JSON.stringify(runWithPricing.pricingInfo, null, 2));
        console.log("---------------------------------------------------");
      }

      const { items } = await this.client.dataset(run.defaultDatasetId).listItems();
      console.log(`[Apify] Fetched ${items.length} items from dataset ${run.defaultDatasetId}`);

      return {
        runId: run.id,
        datasetId: run.defaultDatasetId,
        status: run.status,
        items,
        usage: run.usage,
        // We return 0 here as the definitive cost will be handled by the webhook
        usageTotalUsd: 0, 
        pricingInfo: runWithPricing.pricingInfo, 
      };
    } catch (error) {
      console.error("[Apify] Error running actor:", error);
      throw error;
    }
  }
}
