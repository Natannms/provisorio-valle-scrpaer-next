import { HttpClient } from "../http";
import type { IJobsService, JobsResponse } from "../jobs";

export class HttpJobsService implements IJobsService {
  constructor(private http: HttpClient) {}

  async list(accessToken: string, opts?: { status?: string; type?: string; page?: number; pageSize?: number }): Promise<JobsResponse> {
    const params = new URLSearchParams();
    if (opts?.status) params.set("status", String(opts.status));
    if (opts?.type) params.set("type", String(opts.type));
    if (opts?.page) params.set("page", String(opts.page));
    if (opts?.pageSize) params.set("pageSize", String(opts.pageSize));
    const path = params.toString() ? `/jobs?${params.toString()}` : "/jobs";
    const out = await this.http.request<JobsResponse>("GET", path, { headers: { Authorization: `Bearer ${accessToken}` } });
    // server-side log for debugging (visible in Next server terminal)
    // data originates from valle_scrapers_jobs collection in the API
    console.log("[jobs] valle_scrapers_jobs count", out.items?.length ?? 0);
    if (out.items?.length) console.log("[jobs] sample", out.items[0]);
    return out;
  }
}
