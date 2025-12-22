export type JobsResponse = {
  items: Array<{ id: string; type: string; status: string; createdAt: string }>;
  total: number;
  page?: number;
  pageSize?: number;
  count?: number;
  hasNext?: boolean;
};

export interface IJobsService {
  list(accessToken: string, opts?: { status?: string; type?: string; page?: number; pageSize?: number }): Promise<JobsResponse>;
}
