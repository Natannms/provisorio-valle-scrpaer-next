"use server";
import { FetchHttpClient } from "@/services/http";
import { HttpJobsService } from "@/services/impl/httpJobsService";
import type { JobsResponse } from "@/services/jobs";

export async function listJobsAction(accessToken: string, opts?: { status?: string; type?: string; page?: number; pageSize?: number }): Promise<JobsResponse> {
  const http = new FetchHttpClient();
  const jobs = new HttpJobsService(http);
  try {
    return await jobs.list(accessToken, opts);
  } catch (err: any) {
    console.warn("[jobs] list failed:", String(err?.message ?? err));
    return { items: [], total: 0, page: opts?.page ?? 1, pageSize: opts?.pageSize ?? 20, hasNext: false };
  }
}
