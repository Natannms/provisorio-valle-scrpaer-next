"use server";

import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { FirestoreCommentsAnalysesRepository } from "@/repositories/commentsAnalyses";
import { ApifyService } from "@/services/apify";
import { CommentsAnalysisService } from "@/services/analysis/commentsAnalysis";
import { YouTubeCommentsScraperService } from "@/services/scrapers/youtubeComments";

export async function analyzeVideoCommentsAction(jobId: string, videoId: string, videoUrl: string) {
  const userId = "temp-user-id"; // TODO: Get from auth context

  try {
    // Instantiate dependencies
    // We don't need jobsRepo anymore since we attach to existing job
    const resultsRepo = new FirestoreScraperResultsRepository();
    const commentsRepo = new FirestoreCommentsAnalysesRepository();
    
    const apifyService = new ApifyService();
    const analysisService = new CommentsAnalysisService(commentsRepo);

    const scraperService = new YouTubeCommentsScraperService(
      resultsRepo,
      apifyService,
      analysisService
    );

    // Execute directly
    // This will run Apify, Save Result (linked to jobId+videoId), and Save Analysis (linked to jobId+videoUrl/videoId)
    const result = await scraperService.execute(jobId, videoId, videoUrl, userId);

    return { success: true, result };
  } catch (error: any) {
    console.error("Error in analyzeVideoCommentsAction:", error);
    return { success: false, error: error.message };
  }
}
