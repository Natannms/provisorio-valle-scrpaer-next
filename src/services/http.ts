export interface HttpClient {
  request<T>(method: "GET" | "POST", path: string, options?: { headers?: Record<string, string>; body?: any }): Promise<T>;
}

export class FetchHttpClient implements HttpClient {
  private base = process.env.API_BASE ?? process.env.NEXT_PUBLIC_API_BASE ?? "https://scraper-control-tower-536925599617.us-central1.run.app";

  async request<T>(method: "GET" | "POST", path: string, options?: { headers?: Record<string, string>; body?: any }): Promise<T> {
    const url = `${this.base}${path}`;
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers ?? {}),
      },
      body: method === "POST" ? JSON.stringify(options?.body ?? {}) : undefined,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text);
    }
    return res.json() as Promise<T>;
  }
}
