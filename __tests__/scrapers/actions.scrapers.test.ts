export {};
const API_BASE = process.env.API_BASE || process.env.NEXT_PUBLIC_API_BASE || "https://scraper-control-tower-536925599617.us-central1.run.app";
import {
  publishYoutubeJob,
  publishInstagramJob,
  publishGoogleMapsJob,
  publishYoutubeChannel,
  publishYoutubeComments,
  publishYoutubeShorts,
  publishYoutubeVideo,
} from "@/actions/scrapers";

const FIXED_EMAIL = "scr_svc_970985624@example.com";
const FIXED_PASSWORD = "123";

async function getToken() {
  const r2 = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: FIXED_EMAIL, password: FIXED_PASSWORD }),
  });
  console.log("[act] login email", FIXED_EMAIL, r2.status);
  expect(r2.status).toBe(200);
  const j = await r2.json();
  return j.access_token as string;
}

describe("Server Actions Scrapers (real API)", () => {
  it("YouTube job via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishYoutubeJob(at, { startUrls: [{ url: "https://www.youtube.com/@canal" }] });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("Instagram job via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishInstagramJob(at, { username: "perfil" });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("Google Maps job via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishGoogleMapsJob(at, { query: "pizza" });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("YouTube channel via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishYoutubeChannel(at, { startUrls: [{ url: "https://www.youtube.com/@canal" }] });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("YouTube comments via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishYoutubeComments(at, { videoId: "abc123" });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("YouTube shorts via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishYoutubeShorts(at, { startUrls: [{ url: "https://www.youtube.com/shorts/XYZ" }] });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);

  it("YouTube video via server action", async () => {
    const at = await getToken();
    try {
      const out: any = await publishYoutubeVideo(at, { id: "abc123" });
      expect(out.status).toBeDefined();
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      expect(msg).toContain("subscription_required");
    }
  }, 30000);
});
