export {};
const API_BASE = process.env.API_BASE || process.env.NEXT_PUBLIC_API_BASE || "https://scraper-control-tower-536925599617.us-central1.run.app";

function randEmail() {
  const n = Math.floor(Math.random() * 1e9);
  return `svc_user_${n}@example.com`;
}

describe("Auth endpoints (real API)", () => {
  it("chama /auth/register e /auth/login diretamente", async () => {
    const email = randEmail();
    const tenantId = "t1";
    const password = "123";

    const url1 = `${API_BASE}/auth/register`;
    const r1 = await fetch(url1, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, email, password }),
    });
    console.log("[services] register", url1, r1.status);
    expect(r1.status).toBe(201);

    const url2 = `${API_BASE}/auth/login`;
    const r2 = await fetch(url2, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    console.log("[services] login", url2, r2.status);
    expect(r2.status).toBe(200);
  }, 30000);
});
