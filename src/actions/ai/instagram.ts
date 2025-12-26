"use server";

import { FirestoreAiAnalysisRepository } from "@/repositories/aiAnalysis";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { InstagramAiService } from "@/services/ai/instagramAnalysis";

export async function generateInstagramAnalysis(jobId: string) {
  try {
    const aiRepo = new FirestoreAiAnalysisRepository();
    const resultsRepo = new FirestoreScraperResultsRepository();
    const service = new InstagramAiService(aiRepo, resultsRepo);

    const analysisId = await service.analyzeJob(jobId);
    return { success: true, analysisId };
  } catch (error: any) {
    console.error("Error generating analysis:", error);
    return { success: false, error: error.message };
  }
}

export async function generateInstagramCommentsAnalysis(jobId: string) {
  try {
    const aiRepo = new FirestoreAiAnalysisRepository();
    const resultsRepo = new FirestoreScraperResultsRepository();
    const service = new InstagramAiService(aiRepo, resultsRepo);

    const analysisId = await service.analyzeCommentsJob(jobId);
    return { success: true, analysisId };
  } catch (error: any) {
    console.error("Error generating comments analysis:", error);
    return { success: false, error: error.message };
  }
}

export async function getInstagramAnalysis(jobId: string) {
  try {
    const aiRepo = new FirestoreAiAnalysisRepository();
    const analysis = await aiRepo.getByJobId(jobId);
    return { success: true, analysis };
  } catch (error: any) {
    console.error("Error getting analysis:", error);
    return { success: false, error: error.message };
  }
}

export async function checkInstagramAnalysis(jobId: string) {
  try {
    const aiRepo = new FirestoreAiAnalysisRepository();
    const exists = await aiRepo.existsByJobId(jobId);
    return { success: true, exists };
  } catch (error: any) {
    console.error("Error checking analysis:", error);
    return { success: false, error: error.message };
  }
}

