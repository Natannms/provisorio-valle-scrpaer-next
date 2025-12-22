export {};
const API_BASE = process.env.API_BASE || process.env.NEXT_PUBLIC_API_BASE || "https://scraper-control-tower-536925599617.us-central1.run.app";

function randEmail() {
  const n = Math.floor(Math.random() * 1e9);
  return `full_user_${n}@example.com`;
}

describe("Fluxo completo (real API)", () => {
  it("executa register, login, customer e subscription na sequência", async () => {
    const email = randEmail();
    const tenantId = "t1";
    const password = "123";
    const cpfCnpj = "12345678909";

    const url1 = `${API_BASE}/auth/register`;
    const r1 = await fetch(url1, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, email, password }),
    });
    console.log("[full] register", url1, r1.status);
    expect(r1.status).toBe(201);

    const url2 = `${API_BASE}/auth/login`;
    const r2 = await fetch(url2, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    console.log("[full] login", url2, r2.status);
    expect(r2.status).toBe(200);
    const loginJson = await r2.json();
    const at = loginJson.access_token;

    const url3 = `${API_BASE}/billing/customer`;
    const r3 = await fetch(url3, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ name: "Cliente Teste", email, cpfCnpj }),
    });
    console.log("[full] customer", url3, r3.status);
    expect([200, 400, 403]).toContain(r3.status);

    const url4 = `${API_BASE}/billing/subscription`;
    const r4 = await fetch(url4, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${at}` },
      body: JSON.stringify({ value: 99.0, cycle: "MONTHLY" }),
    });
    console.log("[full] subscription", url4, r4.status);
    expect([200, 400, 403]).toContain(r4.status);
  }, 30000);
});
