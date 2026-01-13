import { IJobsRepository } from "@/repositories/jobs";
import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";
import { CreateChannelJobRequest, CreateJobResponse } from "./youtube";
import { v4 as uuidv4 } from "uuid";

export interface IYouTubeChannelScraperService {
  execute(request: CreateChannelJobRequest): Promise<CreateJobResponse>;
}

export class YouTubeChannelScraperService implements IYouTubeChannelScraperService {
  private readonly ACTOR_ID = "h7sDV53CddomktSi5";

  constructor(
    private jobsRepo: IJobsRepository,
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService
  ) {}

  async execute(request: CreateChannelJobRequest): Promise<CreateJobResponse> {
    const { jobId, jobTitle, tenantId, userId, payload } = request;
    const now = Date.now();

    try {
      // 1. Create Job (QUEUED)
      await this.jobsRepo.create({
        id: jobId,
        createdAt: now,
        errorMessage: "",
        payload: payload,
        scraper: "YOUTUBE",
        status: "QUEUED",
        tenantId: tenantId || "",
        title: jobTitle,
        type: "CHANNEL",
        updatedAt: now,
        userId: userId,
      });

      // 2. Call Apify
      const apifyResult = await this.apifyService.runActor(this.ACTOR_ID, payload);

      // 2.1 Get pricing info directly from Apify result
      const pricingInfo = apifyResult.pricingInfo;

      // 2.2 Inject Internal ID for each video to allow linking comments analysis later
      const enrichedItems = apifyResult.items.map((item: any) => ({
        ...item,
        internalVideoId: uuidv4()
      }));

      // 3. Save Result
      await this.resultsRepo.save({
        actorId: this.ACTOR_ID,
        createdAt: Date.now(),
        datasetId: apifyResult.datasetId,
        jobId: jobId,
        jobTitle: jobTitle,
        result: enrichedItems,
        runId: apifyResult.runId,
        status: "SUCCEEDED",
        type: "YOUTUBE_CHANNEL",
        userId: userId,
        ...(pricingInfo ? { pricingInfo } : {}),
      });

      // 4. Update Job Status (SUCCEEDED)
      await this.jobsRepo.updateStatus(jobId, "SUCCEEDED");

      return { id: jobId, status: "SUCCEEDED" };
    } catch (error: any) {
      console.error("Error in YouTubeChannelScraperService.execute:", error);

      // Update Job Status (FAILED)
      try {
        await this.jobsRepo.updateStatus(jobId, "FAILED", String(error?.message || error));
      } catch (e) {
        console.error("Failed to update job status to FAILED:", e);
      }

      return { id: jobId, status: "FAILED" };
    }
  }
}
