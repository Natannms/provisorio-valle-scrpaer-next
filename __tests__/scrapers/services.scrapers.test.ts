export {};
const API_BASE = process.env.API_BASE || process.env.NEXT_PUBLIC_API_BASE || "https://scraper-control-tower-536925599617.us-central1.run.app";
const FIXED_EMAIL = "scr_svc_970985624@example.com";
const FIXED_PASSWORD = "123";

async function getToken() {
  const r2 = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: FIXED_EMAIL, password: FIXED_PASSWORD }),
  });
  console.log("[svc] login email", FIXED_EMAIL, r2.status);
  expect(r2.status).toBe(200);
  const j = await r2.json();
  return j.access_token as string;
}

describe("Services Scrapers (real API via fetch)", () => {
  it("posta YouTube job", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scraper/youtube`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { startUrls: [{ url: "https://www.youtube.com/@canal" }] } }),
    });
    console.log("[svc] youtube job", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("posta Instagram job", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scraper/instagram`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { username: "perfil" } }),
    });
    console.log("[svc] instagram job", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("posta Google Maps job", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scraper/google-maps`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { query: "pizza" } }),
    });
    console.log("[svc] maps job", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("publica YouTube channel", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scrapers/youtube/channel`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { startUrls: [{ url: "https://www.youtube.com/@canal" }] } }),
    });
    console.log("[svc] yt channel", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("publica YouTube comments", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scrapers/youtube/commentsAn`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { videoId: "abc123" } }),
    });
    console.log("[svc] yt comments", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("publica YouTube shorts", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scrapers/youtube/shorts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { startUrls: [{ url: "https://www.youtube.com/shorts/XYZ" }] } }),
    });
    console.log("[svc] yt shorts", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);

  it("publica YouTube video", async () => {
    const at = await getToken();
    const r = await fetch(`${API_BASE}/scrapers/youtube/video`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ payload: { id: "abc123" } }),
    });
    console.log("[svc] yt video", r.status);
    expect([202, 403]).toContain(r.status);
  }, 30000);
});
