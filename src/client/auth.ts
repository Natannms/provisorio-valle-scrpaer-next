"use client";
import { FetchHttpClient } from "@/services/http";
import { HttpAuthService } from "@/services/impl/httpAuthService";
import { useAuth } from "@/stores/auth";

export async function loginAndPersist(email: string, password: string) {
  const http = new FetchHttpClient();
  const auth = new HttpAuthService(http);
  const res = await auth.login(email, password);
  useAuth.getState().setAuth(res);
  return res;
}

export function logoutAndRedirect() {
  useAuth.getState().clear();
  window.location.href = "/login";
}
