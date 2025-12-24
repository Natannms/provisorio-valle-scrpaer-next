import { IJobsRepository } from "@/repositories/jobs";
import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";

export type InstagramResultsType = "details" | "comments";

export type CreateInstagramJobRequest = {
  jobId: string;
  jobTitle?: string;
  tenantId: string;
  userId: string;
  payload: {
    // Para profile (details)
    usernames?: string[];
    // Para comments
    directUrls?: string[];
    // Comum
    resultsType?: InstagramResultsType;
    resultsLimit?: number;
  };
};

export type CreateJobResponse = { id: string; status: string };

export class InstagramScraperService {
  private readonly ACTOR_ID = "shu8hvrXbJbY3Eb9W";

  constructor(
    private jobsRepo: IJobsRepository,
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService
  ) {}

  /**
   * Transforma o payload da UI para o formato esperado pelo Apify (Profile/Details)
   */
  private buildProfilePayload(usernames: string[], resultsLimit: number = 200): Record<string, unknown> {
    // Converte usernames para URLs do Instagram
    const directUrls = usernames.map((username) => {
      // Remove @ se existir e constrói a URL
      const cleanUsername = username.replace(/^@/, "").trim();
      // Se já é uma URL, usa diretamente
      if (cleanUsername.startsWith("http")) {
        return cleanUsername;
      }
      return `https://www.instagram.com/${cleanUsername}/`;
    });

    return {
      addParentData: false,
      directUrls,
      resultsLimit,
      resultsType: "details",
      searchLimit: 1,
      searchType: "hashtag",
    };
  }

  /**
   * Monta o payload para extração de comentários
   */
  private buildCommentsPayload(directUrls: string[], resultsLimit: number = 200): Record<string, unknown> {
    return {
      addParentData: false,
      directUrls,
      resultsLimit,
      resultsType: "comments",
      searchLimit: 1,
      searchType: "hashtag",
    };
  }

  async execute(request: CreateInstagramJobRequest): Promise<CreateJobResponse> {
    const { jobId, jobTitle, tenantId, userId, payload } = request;
    const now = Date.now();

    // Determina o tipo de extração
    const isComments = payload.resultsType === "comments";
    const jobType = isComments ? "COMMENTS" : "PROFILE";
    const resultType = isComments ? "INSTAGRAM_COMMENTS" : "INSTAGRAM_PROFILE";

    // Transforma o payload para o formato do Apify
    let apifyPayload: Record<string, unknown>;
    
    if (isComments) {
      // Para comments, usa directUrls diretamente
      const urls = payload.directUrls || [];
      apifyPayload = this.buildCommentsPayload(urls, payload.resultsLimit);
    } else {
      // Para profile, converte usernames para URLs
      const usernames = payload.usernames || [];
      apifyPayload = this.buildProfilePayload(usernames, payload.resultsLimit);
    }

    try {
      // 1. Create Job (QUEUED) - salva o payload original da UI
      await this.jobsRepo.create({
        id: jobId,
        createdAt: now,
        errorMessage: "",
        payload: payload,
        scraper: "INSTAGRAM",
        status: "QUEUED",
        tenantId: tenantId || "",
        title: jobTitle || "",
        type: jobType,
        updatedAt: now,
        userId: userId,
      });

      // 2. Call Apify com o payload transformado
      const apifyResult = await this.apifyService.runActor(this.ACTOR_ID, apifyPayload);

      // 3. Save Result
      await this.resultsRepo.save({
        actorId: this.ACTOR_ID,
        createdAt: Date.now(),
        datasetId: apifyResult.datasetId,
        jobId: jobId,
        jobTitle: jobTitle || "Instagram Scraper",
        result: apifyResult.items,
        runId: apifyResult.runId,
        status: "SUCCEEDED",
        type: resultType,
        userId: userId,
      });

      // 4. Update Job Status (SUCCEEDED)
      await this.jobsRepo.updateStatus(jobId, "SUCCEEDED");

      return { id: jobId, status: "SUCCEEDED" };
    } catch (error: any) {
      console.error("Error in InstagramScraperService.execute:", error);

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
