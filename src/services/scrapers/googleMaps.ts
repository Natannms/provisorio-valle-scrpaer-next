import { IJobsRepository } from "@/repositories/jobs";
import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";
import { INotificationsRepository } from "@/repositories/notifications";
import { GoogleMapsAiService } from "@/services/ai/googleMapsAnalysis";

export type CreateGoogleMapsJobRequest = {
  jobId: string;
  jobTitle?: string;
  tenantId: string;
  userId: string;
  payload: any;
};

export type CreateJobResponse = { id: string; status: string };

export class GoogleMapsScraperService {
  private readonly ACTOR_ID = "nwua9Gu5YrADL7ZDj";
  private aiService: GoogleMapsAiService;

  constructor(
    private jobsRepo: IJobsRepository,
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService,
    private notificationsRepo: INotificationsRepository
  ) {
    this.aiService = new GoogleMapsAiService();
  }

  async execute(request: CreateGoogleMapsJobRequest): Promise<CreateJobResponse> {
    const { jobId, jobTitle, tenantId, userId, payload } = request;
    const now = Date.now();

    try {
      // 1. Create Job (QUEUED)
      await this.jobsRepo.create({
        id: jobId,
        createdAt: now,
        errorMessage: "",
        payload: payload,
        scraper: "GOOGLE_MAPS",
        status: "QUEUED",
        tenantId: tenantId || "",
        title: jobTitle || "",
        type: "SEARCH",
        updatedAt: now,
        userId: userId,
      });

      // 2. Call Apify
      const apifyResult = await this.apifyService.runActor(this.ACTOR_ID, payload);

      // 2.1 Enrich with AI NPS (Auto)
      const enrichedItems = await this.aiService.enrichResultsWithNps(apifyResult.items);

      // 2.2 Calculate pricing info from Apify real usage
      const pricingInfo = apifyResult.usage?.computeUnits ? {
        computeUnits: apifyResult.usage.computeUnits,
        requestCost: apifyResult.usage.computeUnits, // Custo real em compute units
        createdAt: Date.now()
      } : undefined;

      // 3. Save Result
      await this.resultsRepo.save({
        actorId: this.ACTOR_ID,
        createdAt: Date.now(),
        datasetId: apifyResult.datasetId,
        jobId: jobId,
        jobTitle: jobTitle || "Google Maps Scraper",
        result: enrichedItems,
        runId: apifyResult.runId,
        status: "SUCCEEDED",
        type: "GOOGLE_MAPS_SEARCH",
        userId: userId,
        ...(pricingInfo ? { pricingInfo } : {}),
      });

      // 4. Update Job Status (SUCCEEDED)
      await this.jobsRepo.updateStatus(jobId, "SUCCEEDED");

      // 5. Create Notification (SUCCESS)
      await this.notificationsRepo.create({
        id: `notif_${jobId}_success`,
        userId,
        tenantId,
        title: "Google Maps Job Concluído",
        message: `O job "${jobTitle || jobId}" foi concluído com sucesso.`,
        type: "SUCCESS",
        read: false,
        createdAt: Date.now(),
        metadata: { jobId, scraper: "GOOGLE_MAPS" }
      });

      return { id: jobId, status: "SUCCEEDED" };
    } catch (error: any) {
      console.error("Error in GoogleMapsScraperService.execute:", error);

      // Update Job Status (FAILED)
      try {
        await this.jobsRepo.updateStatus(jobId, "FAILED", String(error?.message || error));

        // Create Notification (ERROR)
        await this.notificationsRepo.create({
            id: `notif_${jobId}_failed`,
            userId,
            tenantId,
            title: "Google Maps Job Falhou",
            message: `O job "${jobTitle || jobId}" falhou: ${String(error?.message || error)}`,
            type: "ERROR",
            read: false,
            createdAt: Date.now(),
            metadata: { jobId, scraper: "GOOGLE_MAPS" }
        });

      } catch (e) {
        console.error("Failed to update job status or create notification:", e);
      }

      return { id: jobId, status: "FAILED" };
    }
  }
}
