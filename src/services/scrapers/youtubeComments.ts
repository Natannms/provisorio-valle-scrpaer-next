import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";
import { CommentsAnalysisService } from "@/services/analysis/commentsAnalysis";

export interface IYouTubeCommentsScraperService {
  execute(jobId: string, videoId: string, videoUrl: string, userId: string): Promise<{ status: string; analysis?: any }>;
}

export class YouTubeCommentsScraperService implements IYouTubeCommentsScraperService {
  private readonly ACTOR_ID = "p7UMdpQnjKmmpR21D"; // YouTube Comments Scraper ID

  constructor(
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService,
    private commentsAnalysisService: CommentsAnalysisService
  ) {}

  async execute(jobId: string, videoId: string, videoUrl: string, userId: string): Promise<{ status: string; analysis?: any }> {
    const payload = {
      startUrls: [{ url: videoUrl }],
      maxComments: 50,
      sortingOrder: "Top comments"
    };

    try {
      // 1. Call Apify (Directly, no new Job created)
      console.log(`[YouTubeComments] Running Apify for ${videoUrl} (Job: ${jobId}, Video: ${videoId})`);
      const apifyResult = await this.apifyService.runActor(this.ACTOR_ID, payload);

      // 1.1 Get pricing info directly from Apify result
      const pricingInfo = apifyResult.pricingInfo;

      // 2. Save Raw Result
      // We save it associated with the parent Job, but marked as specific video comments
      await this.resultsRepo.save({
        actorId: this.ACTOR_ID,
        createdAt: Date.now(),
        datasetId: apifyResult.datasetId,
        jobId: jobId,
        jobTitle: `Comments: ${videoUrl}`,
        result: {
          videoId,
          videoUrl,
          comments: apifyResult.items
        },
        runId: apifyResult.runId,
        status: "SUCCEEDED",
        type: "YOUTUBE_VIDEO_COMMENTS_RESULT",
        userId,
        ...(pricingInfo ? { pricingInfo } : {}),
      });

      // 3. Generate Analysis (IA)
      console.log(`[YouTubeComments] Apify returned ${apifyResult.items?.length || 0} comments for video ${videoId}`);
      console.log(`[YouTubeComments] Generating AI Analysis for video ${videoId}`);
      // Pass videoUrl AND videoId to save/lookup correctly
      // Note: We use the composite key logic inside the repo, but here we pass metadata
      // The analysis service and repo have been updated to handle videoUrl, we should ensure they handle videoId too if needed.
      // But for now, since we query by videoUrl in frontend, passing videoUrl is critical.
      // Ideally, we should update generateOrGetAnalysis to accept videoId too, but let's stick to the plan:
      // "Update YouTube Comments Scraper Service to remove Job creation and use videoId"
      // The repo uses videoUrl for lookup.
      const analysis = await this.commentsAnalysisService.generateOrGetAnalysis(jobId, apifyResult.items, videoUrl);

      return { status: "ANALYZED", analysis };

    } catch (error: any) {
      console.error("Error in YouTubeCommentsScraperService.execute:", error);
      throw error;
    }
  }
}
