"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAndPersist } from "@/client/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginAndPersist(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(String(err?.message ?? err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-xl px-6 py-10">
        <h1 className="text-2xl font-bold text-zinc-900">Login</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-800">E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="email@dominio" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-800">Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="••••••" />
          </div>
          {error && <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button disabled={loading} className="inline-flex w-full justify-center rounded-md bg-black px-4 py-2 text-white disabled:opacity-60">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </main>
    </div>
  );
}
