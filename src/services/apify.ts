import { ApifyClient } from "apify-client";

export type ApifyRunResult = {
  runId: string;
  datasetId: string;
  status: string;
  items: any[];
};

export interface IApifyService {
  runActor(actorId: string, input: Record<string, any>): Promise<ApifyRunResult>;
}

export class ApifyService implements IApifyService {
  private client: ApifyClient;

  constructor(token?: string) {
    const t = token || process.env.APIFY_TOKEN;
    if (!t) {
      console.warn("[ApifyService] APIFY_TOKEN is not defined.");
    }
    this.client = new ApifyClient({ token: t });
  }

  async runActor(actorId: string, input: Record<string, any>): Promise<ApifyRunResult> {
    if (!this.client.token) {
      throw new Error("APIFY_TOKEN is missing. Cannot run actor.");
    }

    console.log(`[Apify] Starting actor ${actorId}...`);
    try {
      const run = await this.client.actor(actorId).call(input);
      console.log(`[Apify] Run finished. ID: ${run.id}, Status: ${run.status}`);

      const { items } = await this.client.dataset(run.defaultDatasetId).listItems();
      console.log(`[Apify] Fetched ${items.length} items from dataset ${run.defaultDatasetId}`);

      return {
        runId: run.id,
        datasetId: run.defaultDatasetId,
        status: run.status,
        items,
      };
    } catch (error) {
      console.error("[Apify] Error running actor:", error);
      throw error;
    }
  }
}
