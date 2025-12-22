export function setAuth(at: string, rt: string, userId: string, tenantId: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("access_token", at);
  localStorage.setItem("refresh_token", rt);
  localStorage.setItem("user_id", userId);
  localStorage.setItem("tenant_id", tenantId);
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}
