"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setAuth } from "@/lib/auth";
import { registerAndSubscribe } from "@/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const search = useSearchParams();
  const planParam = search.get("plan");
  const [tenantId, setTenantId] = useState("t1");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const value = planParam ? parseFloat(planParam) : 49.9;
      const auth = await registerAndSubscribe({ tenantId, name, email, cpfCnpj, password, planValue: value });
      setAuth(auth.access_token, auth.refresh_token, auth.user_id, auth.tenant_id);
      router.push("/dashboard");
    } catch (err: any) {
      let msg = String(err?.message ?? err);
      try {
        const parsed = JSON.parse(msg);
        if (parsed?.error) msg = parsed.error;
      } catch {}
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-xl px-6 py-10">
        <h1 className="text-2xl font-bold text-zinc-900">Cadastro e Assinatura</h1>
        <p className="mt-2 text-zinc-700">Plano selecionado: R$ {planParam ? Number(planParam).toFixed(2) : "49,90"}</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-800">Tenant ID</label>
            <input value={tenantId} onChange={(e) => setTenantId(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="t1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-800">Nome</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="Seu nome" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-800">E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="email@dominio" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-800">CPF/CNPJ</label>
            <input value={cpfCnpj} onChange={(e) => setCpfCnpj(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="Somente números" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-800">Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900 placeholder:text-zinc-400" placeholder="••••••" />
          </div>
          {error && <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button disabled={loading} className="inline-flex w-full justify-center rounded-md bg-black px-4 py-2 text-white disabled:opacity-60">
            {loading ? "Processando..." : "Criar conta e assinar"}
          </button>
        </form>
      </main>
    </div>
  );
}
