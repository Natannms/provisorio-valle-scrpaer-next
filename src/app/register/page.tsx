"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { registerAndSubscribe } from "@/actions/auth";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import Link from "next/link";
import { useAuth } from "@/stores/auth";

function RegisterForm() {
  const router = useRouter();
  const search = useSearchParams();
  const planParam = search.get("plan");
  const [tenantId, setTenantId] = useState("t1");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const value = planParam ? parseFloat(planParam) : 49.9;
      const auth = await registerAndSubscribe({ tenantId, name, email, cpfCnpj, password, planValue: value });
      // Update global store state
      useAuth.getState().setAuth({
        access_token: auth.access_token,
        refresh_token: auth.refresh_token,
        user_id: auth.user_id,
        tenant_id: auth.tenant_id
      });
      // Save user info for display
      useAuth.getState().setUserInfo(name, email);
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
    <div className="min-h-screen flex">
      {/* Left Side - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            {/* Network Icon */}
            <svg className="w-12 h-12" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Central circle */}
              <circle cx="50" cy="50" r="12" fill="url(#logoGradient1)" />
              
              {/* Top circle */}
              <circle cx="50" cy="20" r="7" fill="#5DADE2" />
              <line x1="50" y1="38" x2="50" y2="27" stroke="url(#lineGradient1)" strokeWidth="2.5" />
              
              {/* Top-left circle */}
              <circle cx="25" cy="30" r="6" fill="#4A90A4" />
              <line x1="44" y1="42" x2="30" y2="34" stroke="url(#lineGradient2)" strokeWidth="2.5" />
              
              {/* Top-right circle */}
              <circle cx="75" cy="30" r="6" fill="#5DADE2" />
              <line x1="56" y1="42" x2="70" y2="34" stroke="url(#lineGradient3)" strokeWidth="2.5" />
              
              {/* Left circle */}
              <circle cx="20" cy="55" r="7" fill="#34495E" />
              <line x1="38" y1="52" x2="27" y2="55" stroke="url(#lineGradient4)" strokeWidth="2.5" />
              
              {/* Bottom-left circle */}
              <circle cx="30" cy="75" r="7" fill="#2C3E50" />
              <line x1="43" y1="59" x2="34" y2="70" stroke="url(#lineGradient5)" strokeWidth="2.5" />
              
              {/* Bottom circle */}
              <circle cx="50" cy="82" r="7" fill="#34495E" />
              <line x1="50" y1="62" x2="50" y2="75" stroke="url(#lineGradient6)" strokeWidth="2.5" />
              
              <defs>
                {/* Main gradient for central circle */}
                <linearGradient id="logoGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667EEA" />
                  <stop offset="100%" stopColor="#764BA2" />
                </linearGradient>
                
                {/* Line gradients */}
                <linearGradient id="lineGradient1" x1="50" y1="38" x2="50" y2="27">
                  <stop offset="0%" stopColor="#764BA2" />
                  <stop offset="100%" stopColor="#5DADE2" />
                </linearGradient>
                <linearGradient id="lineGradient2" x1="44" y1="42" x2="30" y2="34">
                  <stop offset="0%" stopColor="#667EEA" />
                  <stop offset="100%" stopColor="#4A90A4" />
                </linearGradient>
                <linearGradient id="lineGradient3" x1="56" y1="42" x2="70" y2="34">
                  <stop offset="0%" stopColor="#764BA2" />
                  <stop offset="100%" stopColor="#5DADE2" />
                </linearGradient>
                <linearGradient id="lineGradient4" x1="38" y1="52" x2="27" y2="55">
                  <stop offset="0%" stopColor="#667EEA" />
                  <stop offset="100%" stopColor="#34495E" />
                </linearGradient>
                <linearGradient id="lineGradient5" x1="43" y1="59" x2="34" y2="70">
                  <stop offset="0%" stopColor="#667EEA" />
                  <stop offset="100%" stopColor="#2C3E50" />
                </linearGradient>
                <linearGradient id="lineGradient6" x1="50" y1="62" x2="50" y2="75">
                  <stop offset="0%" stopColor="#764BA2" />
                  <stop offset="100%" stopColor="#34495E" />
                </linearGradient>
              </defs>
            </svg>
            <span className="text-2xl font-bold text-gray-900">ScrapeMark</span>
          </div>

          {/* Welcome Text */}
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Crie sua conta</h1>
          <p className="text-gray-600 mb-8">
            Plano selecionado: <span className="font-semibold text-indigo-600">R$ {planParam ? Number(planParam).toFixed(2) : "49,90"}</span>
          </p>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Seu nome completo"
                required
              />
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="seu@email.com"
                required
              />
            </div>

            {/* CPF/CNPJ Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CPF/CNPJ
              </label>
              <input
                type="text"
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Somente números"
                required
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-12"
                  placeholder="Crie uma senha forte"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              {loading ? "Processando..." : "Criar conta e assinar"}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Já tem uma conta?{" "}
            <Link
              href="/login"
              className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              Faça login
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Marketing Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1a1d2e] relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12 text-white">
          {/* Floating Icons with connecting lines */}
          <div className="absolute inset-0 overflow-hidden">
            {/* YouTube Icon */}
            <div className="absolute top-[15%] right-[15%] w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl animate-float">
              <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </div>

            {/* Instagram Icon */}
            <div className="absolute top-[45%] left-[10%] w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl animate-float-delayed">
              <svg className="w-8 h-8 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </div>

            {/* Google Maps Icon */}
            <div className="absolute top-[35%] right-[12%] w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl animate-float">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#4285F4"/>
                <path d="M12 11.5c1.38 0 2.5-1.12 2.5-2.5S13.38 6.5 12 6.5 9.5 7.62 9.5 9s1.12 2.5 2.5 2.5z" fill="#EA4335"/>
                <path d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.27.43.57.85.91 1.27L12 22l4.69-6.89c.33-.42.63-.84.9-1.27C18.5 12.37 19 10.74 19 9c0-3.87-3.13-7-7-7z" fill="#FBBC04" opacity="0.3"/>
              </svg>
            </div>

            {/* Shopping Icon */}
            <div className="absolute bottom-[25%] right-[18%] w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl animate-float-delayed">
              <svg className="w-8 h-8 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
            </div>

            {/* Decorative flowing lines connecting the icons */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 1000" style={{ opacity: 0.6 }}>
              {/* Line from Instagram to YouTube */}
              <path
                d="M 150,450 Q 300,200 850,150"
                stroke="url(#gradient1)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 150,460 Q 320,220 850,160"
                stroke="url(#gradient1b)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              
              {/* Line from Instagram to Maps */}
              <path
                d="M 150,450 Q 500,380 850,350"
                stroke="url(#gradient2)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 150,470 Q 520,400 850,360"
                stroke="url(#gradient2b)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              
              {/* Line from Instagram to Shopping */}
              <path
                d="M 150,450 Q 400,600 850,750"
                stroke="url(#gradient3)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M 150,480 Q 420,620 850,760"
                stroke="url(#gradient3b)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              
              {/* Additional connecting lines between right icons */}
              <path
                d="M 850,160 Q 900,250 850,350"
                stroke="url(#gradient4)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                opacity="0.5"
              />
              <path
                d="M 850,360 Q 920,550 850,750"
                stroke="url(#gradient5)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                opacity="0.5"
              />
              
              <defs>
                {/* Instagram to YouTube - Purple to Red */}
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#e4405f", stopOpacity: 0.8 }} />
                  <stop offset="50%" style={{ stopColor: "#8b5cf6", stopOpacity: 0.9 }} />
                  <stop offset="100%" style={{ stopColor: "#ff0000", stopOpacity: 0.8 }} />
                </linearGradient>
                <linearGradient id="gradient1b" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#c13584", stopOpacity: 0.6 }} />
                  <stop offset="50%" style={{ stopColor: "#6366f1", stopOpacity: 0.7 }} />
                  <stop offset="100%" style={{ stopColor: "#ff0000", stopOpacity: 0.6 }} />
                </linearGradient>
                
                {/* Instagram to Maps - Purple to Blue/Green */}
                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#e4405f", stopOpacity: 0.8 }} />
                  <stop offset="50%" style={{ stopColor: "#6366f1", stopOpacity: 0.9 }} />
                  <stop offset="100%" style={{ stopColor: "#4285f4", stopOpacity: 0.8 }} />
                </linearGradient>
                <linearGradient id="gradient2b" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#c13584", stopOpacity: 0.6 }} />
                  <stop offset="50%" style={{ stopColor: "#8b5cf6", stopOpacity: 0.7 }} />
                  <stop offset="100%" style={{ stopColor: "#34a853", stopOpacity: 0.6 }} />
                </linearGradient>
                
                {/* Instagram to Shopping - Purple to Yellow/Green */}
                <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#e4405f", stopOpacity: 0.8 }} />
                  <stop offset="50%" style={{ stopColor: "#10b981", stopOpacity: 0.9 }} />
                  <stop offset="100%" style={{ stopColor: "#fbbc04", stopOpacity: 0.8 }} />
                </linearGradient>
                <linearGradient id="gradient3b" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: "#c13584", stopOpacity: 0.6 }} />
                  <stop offset="50%" style={{ stopColor: "#14b8a6", stopOpacity: 0.7 }} />
                  <stop offset="100%" style={{ stopColor: "#fbbf24", stopOpacity: 0.6 }} />
                </linearGradient>
                
                {/* Connecting right side icons */}
                <linearGradient id="gradient4" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: "#6366f1", stopOpacity: 0.6 }} />
                  <stop offset="100%" style={{ stopColor: "#14b8a6", stopOpacity: 0.6 }} />
                </linearGradient>
                <linearGradient id="gradient5" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: "#10b981", stopOpacity: 0.6 }} />
                  <stop offset="100%" style={{ stopColor: "#f59e0b", stopOpacity: 0.6 }} />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-lg text-center">
            <h2 className="text-5xl font-bold mb-6 leading-tight">
              Comece sua jornada<br />de dados hoje.
            </h2>
            <p className="text-lg text-gray-300 leading-relaxed">
              Junte-se a milhares de profissionais que confiam no ScrapeMark para automatizar sua coleta de dados.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float 3s ease-in-out infinite;
          animation-delay: 1.5s;
        }
      `}</style>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Carregando...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
