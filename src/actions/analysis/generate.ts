"use server";

import { FirestoreAnalysesRepository } from "@/repositories/analyses";
import { YouTubeAnalysisService } from "@/services/analysis/youtubeAnalysis";

export async function generateAnalysisAction(jobId: string, videos: any[]) {
  try {
    const repo = new FirestoreAnalysesRepository();
    const service = new YouTubeAnalysisService(repo);
    
    const report = await service.generateOrGetReport(jobId, videos);
    return { success: true, report };
  } catch (error: any) {
    console.error("Erro na geração de análise:", error);
    return { success: false, error: error.message || "Erro desconhecido ao gerar análise." };
  }
}
