import { IJobsRepository } from "@/repositories/jobs";
import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";
import { INotificationsRepository } from "@/repositories/notifications";
import { FirestoreMarketRepository } from "@/repositories/market";
import { MarketProcessorService } from "@/services/market/processor";

export type CreateGoogleShoppingJobRequest = {
  jobId: string;
  jobTitle?: string;
  tenantId: string;
  userId: string;
  payload: {
    country: string;
    date_range: string;
    language: string;
    max_pages: number;
    num: string;
    query: string;
    sponsored: boolean;
  };
};

export type CreateJobResponse = { id: string; status: string };

export class GoogleShoppingScraperService {
  private readonly ACTOR_ID = "F1ITW3XNjGuy7ZzcM";
  private marketProcessor: MarketProcessorService;

  constructor(
    private jobsRepo: IJobsRepository,
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService,
    private notificationsRepo: INotificationsRepository
  ) {
    const marketRepo = new FirestoreMarketRepository();
    this.marketProcessor = new MarketProcessorService(marketRepo);
  }

  async execute(request: CreateGoogleShoppingJobRequest): Promise<CreateJobResponse> {
    const { jobId, jobTitle, tenantId, userId, payload } = request;
    const now = Date.now();

    try {
      // 1. Create Job (QUEUED)
      await this.jobsRepo.create({
        id: jobId,
        createdAt: now,
        errorMessage: "",
        payload: payload,
        scraper: "GOOGLE_SHOPPING",
        status: "QUEUED",
        tenantId: tenantId || "",
        title: jobTitle || "",
        type: "SEARCH",
        updatedAt: now,
        userId: userId,
      });

      // 2. Call Apify
      const apifyResult = await this.apifyService.runActor(this.ACTOR_ID, payload);

      // 3. Process Market Data (Refinement)
      const processedItems = await this.marketProcessor.processShoppingResults(
        apifyResult.runId, 
        userId, 
        payload.query, 
        apifyResult.items
      );

      // 3.1 Calculate pricing info from Apify real usage
      const pricingInfo = apifyResult.usage?.computeUnits ? {
        computeUnits: apifyResult.usage.computeUnits,
        requestCost: apifyResult.usage.computeUnits, // Custo real em compute units
        createdAt: Date.now()
      } : undefined;

      // 4. Save Raw Result
      await this.resultsRepo.save({
        actorId: this.ACTOR_ID,
        createdAt: Date.now(),
        datasetId: apifyResult.datasetId,
        jobId: jobId,
        jobTitle: jobTitle || "Google Shopping Scraper",
        result: processedItems || apifyResult.items,
        runId: apifyResult.runId,
        status: "SUCCEEDED",
        type: "GOOGLE_SHOPPING_SEARCH",
        userId: userId,
        ...(pricingInfo ? { pricingInfo } : {}),
      });

      // 5. Update Job Status
      await this.jobsRepo.updateStatus(jobId, "SUCCEEDED");

      return { id: jobId, status: "SUCCEEDED" };
    } catch (error: any) {
      console.error("Error executing Google Shopping Scraper:", error);
      await this.jobsRepo.updateStatus(jobId, "FAILED", error.message);
      return { id: jobId, status: "FAILED" };
    }
  }
}
