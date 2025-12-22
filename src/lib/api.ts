export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "https://scraper-control-tower-536925599617.us-central1.run.app";

type LoginResponse = {
  access_token: string;
  refresh_token: string;
  user_id: string;
  tenant_id: string;
};

type RegisterResponse = { id: string };

type EnsureCustomerResponse = { asaasCustomerId: string };

type CreateSubscriptionResponse = { status: string; asaasSubscriptionId: string };

type JobsResponse = { items: Array<{ id: string; type: string; status: string; createdAt: string }>; total: number; page?: number; pageSize?: number; count?: number; hasNext?: boolean };

async function handle(res: Response) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text);
  }
  return res.json();
}

export async function register(tenantId: string, email: string, password: string): Promise<RegisterResponse> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tenantId, email, password }),
  });
  return handle(res);
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function ensureCustomer(accessToken: string, name: string, email: string, cpfCnpj: string): Promise<EnsureCustomerResponse> {
  const res = await fetch(`${API_BASE}/billing/customer`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ name, email, cpfCnpj }),
  });
  return handle(res);
}

export async function createSubscription(accessToken: string, value: number, cycle: string): Promise<CreateSubscriptionResponse> {
  const res = await fetch(`${API_BASE}/billing/subscription`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ value, cycle }),
  });
  return handle(res);
}

export async function listJobs(
  accessToken: string,
  opts?: { status?: string; type?: string; page?: number; pageSize?: number }
): Promise<JobsResponse> {
  const q = new URLSearchParams();
  if (opts?.status) q.set("status", String(opts.status));
  if (opts?.type) q.set("type", String(opts.type));
  if (opts?.page) q.set("page", String(opts.page));
  if (opts?.pageSize) q.set("pageSize", String(opts.pageSize));
  const url = q.toString() ? `${API_BASE}/jobs?${q.toString()}` : `${API_BASE}/jobs`;
  const res = await fetch(url, { method: "GET", headers: { Authorization: `Bearer ${accessToken}` } });
  return handle(res);
}
