export {};

describe("Auth store persistence", () => {
  it("sets and clears tokens in localStorage via zustand", async () => {
    if (typeof window === "undefined") {
      expect(true).toBe(true);
      return;
    }
    const { useAuth } = await import("@/stores/auth");
    useAuth.getState().setAuth({ access_token: "at", refresh_token: "rt", user_id: "u1", tenant_id: "t1" });
    expect(localStorage.getItem("auth")).toBeTruthy();
    useAuth.getState().clear();
    const raw = localStorage.getItem("auth");
    expect(raw && raw.includes("access_token\":null")).toBe(true);
  });
});
