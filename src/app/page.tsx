'use client';
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, YoutubeLogo, InstagramLogo, GoogleLogo, ChartLineUp, MagnifyingGlass, Robot, CheckCircle, Database, Star, Quotes, PaperPlaneRight, TwitterLogo, LinkedinLogo, FacebookLogo, Spinner } from "@phosphor-icons/react";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { toast } from "sonner";
import SuccessModal from "@/components/ui/SuccessModal";

export default function Home() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleSubscribe = async () => {
    if (!email) return;
    setLoading(true);
    const res = await subscribeToNewsletter(email);
    setLoading(false);
    
    if (res.success) {
      setShowModal(true);
      setEmail("");
    } else {
      toast.error(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF9] overflow-x-hidden font-sans">
      <SuccessModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        title="Inscrição Confirmada!"
        message="Bem-vindo à nossa newsletter exclusiva."
        subMessage="Você receberá as melhores dicas de inteligência de dados diretamente no seu e-mail."
      />
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#FDFBF9]/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 bg-purple-600 rounded-lg text-white">
              <Database weight="fill" size={20} />
            </div>
            <span className="text-2xl font-bold text-purple-600">Curely</span>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
            <Link href="/" className="text-zinc-900">Home</Link>
            <Link href="#features" className="hover:text-purple-600 transition">Features</Link>
            <Link href="#pricing" className="hover:text-purple-600 transition">Pricing</Link>
            <Link href="/faq" className="hover:text-purple-600 transition">FAQ</Link>
            <Link href="mailto:hello@curely.ai" className="hover:text-purple-600 transition">Contact</Link>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/login" className="text-sm font-medium text-zinc-600 hover:text-purple-600 transition">
              Entrar
            </Link>
            <Link href="/register" className="flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition">
              Começar Grátis
              <ArrowRight weight="bold" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-20 relative">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-300/30 rounded-full blur-[100px]" />
          <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-orange-200/30 rounded-full blur-[100px]" />
        </div>

        <div className="mx-auto max-w-7xl px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-purple-200 bg-white shadow-sm mb-8">
            <span className="text-xs font-semibold text-purple-600 tracking-wide uppercase">Inteligência de Dados Automatizada</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold text-zinc-900 tracking-tight mb-6 leading-[1.1]">
            Pare de Adivinhar.<br />
            Comece a Saber.
          </h1>

          {/* Subheadline */}
          <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            A plataforma definitiva de inteligência competitiva. Acesse dados estruturados do Google Maps, YouTube, Instagram e E-commerce em segundos.
          </p>

          {/* Main CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link href="/register" className="flex items-center gap-3 bg-black text-white px-8 py-4 rounded-xl hover:bg-zinc-800 transition shadow-lg hover:shadow-xl group">
              <div className="text-left">
                <div className="text-sm font-medium opacity-80 leading-tight">Começar Teste Grátis</div>
                <div className="text-lg font-bold leading-tight">Sem Cartão de Crédito</div>
              </div>
              <ArrowRight weight="bold" className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="https://www.youtube.com/watch?v=L9fXjeHsn9Q" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-white text-zinc-900 border border-zinc-200 px-8 py-4 rounded-xl hover:bg-zinc-50 transition shadow-sm hover:shadow-md">
              <div className="text-left">
                <div className="text-sm font-medium opacity-80 leading-tight">Ver Demo Interativa</div>
                <div className="text-lg font-bold leading-tight">Como Funciona?</div>
              </div>
            </Link>
          </div>

          {/* Social Icons Animation Area */}
          <div className="relative mx-auto max-w-4xl h-[400px] mt-10 hidden md:block">
            
            {/* Center Hub */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="relative w-40 h-40 bg-white rounded-3xl shadow-2xl flex items-center justify-center border border-purple-100">
                <div className="absolute inset-0 bg-purple-500/5 rounded-3xl animate-pulse" />
                <Database size={64} weight="duotone" className="text-purple-600" />
                
                {/* Connecting Lines */}
                <div className="absolute top-1/2 left-full w-24 h-[2px] bg-gradient-to-r from-purple-200 to-transparent" />
                <div className="absolute top-1/2 right-full w-24 h-[2px] bg-gradient-to-l from-purple-200 to-transparent" />
                <div className="absolute left-1/2 bottom-full h-24 w-[2px] bg-gradient-to-t from-purple-200 to-transparent" />
              </div>
            </div>

            {/* Floating YouTube Card */}
            <div className="absolute left-[10%] top-[20%] z-30 bg-white p-4 rounded-2xl shadow-xl border border-zinc-100 animate-float-slow max-w-[240px]">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                        <YoutubeLogo weight="fill" size={24} />
                    </div>
                    <div>
                        <div className="font-bold text-sm text-zinc-900">YouTube Analysis</div>
                        <div className="text-xs text-zinc-500">Sentiment & Comments</div>
                    </div>
                </div>
                <div className="space-y-2">
                    <div className="h-2 bg-zinc-100 rounded w-3/4" />
                    <div className="h-2 bg-zinc-100 rounded w-1/2" />
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Positive</span>
                        <span className="text-[10px] text-zinc-400">98% Accuracy</span>
                    </div>
                </div>
            </div>

            {/* Floating Instagram Card */}
            <div className="absolute right-[10%] top-[30%] z-30 bg-white p-4 rounded-2xl shadow-xl border border-zinc-100 animate-float-delayed max-w-[240px]">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
                        <InstagramLogo weight="fill" size={24} />
                    </div>
                    <div>
                        <div className="font-bold text-sm text-zinc-900">Instagram Trends</div>
                        <div className="text-xs text-zinc-500">Viral Content</div>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="aspect-square bg-zinc-100 rounded-lg" />
                    <div className="aspect-square bg-zinc-100 rounded-lg" />
                    <div className="aspect-square bg-zinc-100 rounded-lg" />
                </div>
                <div className="flex justify-between items-center text-xs text-zinc-500">
                    <span>+24k Engajamento</span>
                </div>
            </div>

            {/* Floating Google Maps Card */}
            <div className="absolute left-[20%] bottom-[10%] z-30 bg-white p-4 rounded-2xl shadow-xl border border-zinc-100 animate-float max-w-[240px]">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                        <GoogleLogo weight="bold" size={24} />
                    </div>
                    <div>
                        <div className="font-bold text-sm text-zinc-900">Google Maps Leads</div>
                        <div className="text-xs text-zinc-500">B2B Extraction</div>
                    </div>
                </div>
                <div className="space-y-2 mb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-200" />
                        <div className="text-xs font-medium">Tech Solutions Inc.</div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-200" />
                        <div className="text-xs font-medium">Global Marketing</div>
                    </div>
                </div>
                <button className="w-full text-xs bg-blue-600 text-white py-1.5 rounded-lg font-medium">
                    Export to CSV
                </button>
            </div>

            {/* Floating AI Robot Card */}
            <div className="absolute right-[25%] bottom-[5%] z-20 flex items-center gap-3 bg-zinc-900 text-white px-4 py-3 rounded-2xl shadow-lg animate-float-slow">
                <div className="bg-zinc-800 p-2 rounded-lg text-purple-400">
                    <Robot size={24} weight="fill" />
                </div>
                <div>
                    <div className="text-xs font-bold text-zinc-400">AI Powered</div>
                    <div className="text-sm font-bold">Auto-Analysis</div>
                </div>
            </div>

          </div>
        </div>
      </main>

      {/* Features Grid Section (Second Fold) */}
      <section id="features" className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-6 text-center mb-16">
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight mb-4">
            Tudo o que você precisa.<br />
            Nada que você não precise.
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Uma suíte completa de ferramentas de inteligência de dados projetada com simplicidade e poder em mente.
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1: Google Maps (Large) */}
            <div className="col-span-1 md:col-span-2 bg-zinc-50 rounded-[32px] p-8 md:p-12 hover:shadow-lg transition-shadow border border-zinc-100 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 text-left">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                        <GoogleLogo weight="fill" size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-zinc-900 mb-3">Google Maps Lead Scraper</h3>
                    <p className="text-zinc-500 mb-6 leading-relaxed">
                        Encha seu CRM de Leads B2B Qualificados. Extraia contatos reais (telefone, site, endereço, e-mail) diretamente do Google Maps em qualquer região do mundo.
                    </p>
                    <Link href="#" className="inline-flex items-center text-sm font-semibold text-zinc-900 hover:text-blue-600 transition">
                        Saiba Mais <ArrowRight className="ml-2" />
                    </Link>
                </div>
                {/* Visual Representation */}
                <div className="w-full md:w-1/2 bg-white rounded-2xl shadow-sm border border-zinc-200 p-4 rotate-2 hover:rotate-0 transition-transform duration-500">
                    <div className="flex items-center gap-3 mb-4 border-b border-zinc-100 pb-3">
                        <div className="w-3 h-3 rounded-full bg-red-400"/>
                        <div className="w-3 h-3 rounded-full bg-yellow-400"/>
                        <div className="w-3 h-3 rounded-full bg-green-400"/>
                    </div>
                    <div className="space-y-3">
                        {[1,2,3].map(i => (
                            <div key={i} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-zinc-100 rounded-full" />
                                    <div>
                                        <div className="font-bold text-zinc-800">Business {i}</div>
                                        <div className="text-zinc-400">Sao Paulo, SP</div>
                                    </div>
                                </div>
                                <div className="text-green-600 bg-green-50 px-2 py-1 rounded">Verified</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Feature 2: YouTube (Small) */}
            <div className="col-span-1 bg-zinc-50 rounded-[32px] p-8 hover:shadow-lg transition-shadow border border-zinc-100 flex flex-col justify-between">
                <div>
                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-6">
                        <YoutubeLogo weight="fill" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 mb-3">YouTube Intelligence</h3>
                    <p className="text-zinc-500 text-sm mb-6">
                        Análise de sentimento com IA. Entenda o que seu público realmente pensa.
                    </p>
                </div>
                <Link href="#" className="inline-flex items-center text-sm font-semibold text-zinc-900 hover:text-red-600 transition">
                    Saiba Mais <ArrowRight className="ml-2" />
                </Link>
            </div>

            {/* Feature 3: Instagram (Small) */}
            <div className="col-span-1 bg-zinc-50 rounded-[32px] p-8 hover:shadow-lg transition-shadow border border-zinc-100 flex flex-col justify-between">
                <div>
                    <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center mb-6">
                        <InstagramLogo weight="fill" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 mb-3">Instagram Insights</h3>
                    <p className="text-zinc-500 text-sm mb-6">
                        Monitore tendências virais e encontre influenciadores engajados.
                    </p>
                </div>
                <Link href="#" className="inline-flex items-center text-sm font-semibold text-zinc-900 hover:text-pink-600 transition">
                    Saiba Mais <ArrowRight className="ml-2" />
                </Link>
            </div>

             {/* Feature 4: Shopping (Large - Center Visual) */}
             <div className="col-span-1 md:col-span-2 bg-zinc-50 rounded-[32px] p-8 md:p-12 hover:shadow-lg transition-shadow border border-zinc-100 flex flex-col md:flex-row-reverse items-center gap-8">
                <div className="flex-1 text-left">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
                        <ChartLineUp weight="fill" size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-zinc-900 mb-3">Shopping & Search Monitor</h3>
                    <p className="text-zinc-500 mb-6 leading-relaxed">
                        Acompanhe preços e posicionamento organicamente. Saiba quando seus concorrentes mudam estratégias.
                    </p>
                    <Link href="#" className="inline-flex items-center text-sm font-semibold text-zinc-900 hover:text-purple-600 transition">
                        Saiba Mais <ArrowRight className="ml-2" />
                    </Link>
                </div>
                 {/* Visual Representation */}
                 <div className="w-full md:w-1/2 bg-zinc-900 rounded-2xl shadow-xl p-6 -rotate-1 hover:rotate-0 transition-transform duration-500">
                    <div className="flex justify-between items-center mb-6">
                        <div className="text-white font-bold">Price Tracker</div>
                        <div className="text-xs text-zinc-400">Live Update</div>
                    </div>
                    {/* Fake Chart */}
                    <div className="h-32 flex items-end gap-2">
                        {[40, 60, 45, 70, 50, 80, 65].map((h, i) => (
                            <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-purple-500/50 rounded-t hover:bg-purple-500 transition-colors" />
                        ))}
                    </div>
                </div>
            </div>

        </div>
        
        <div className="mt-16 text-center">
            <Link href="/register" className="inline-flex items-center gap-2 bg-purple-600 text-white px-8 py-3 rounded-full font-medium hover:bg-purple-700 transition shadow-lg hover:shadow-purple-200">
                Explorar Todas as Features
                <ArrowRight weight="bold" />
            </Link>
        </div>
      </section>

      {/* How it Works Section (Third Fold) */}
      <section className="py-24 bg-white relative overflow-hidden">
        {/* Decorative Background Blurs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-purple-100/50 rounded-full blur-[100px]" />
            <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] bg-blue-100/50 rounded-full blur-[100px]" />
        </div>

        <div className="mx-auto max-w-7xl px-6 text-center mb-20 relative z-10">
          <span className="text-purple-600 font-semibold tracking-wide uppercase text-xs bg-purple-50 px-3 py-1 rounded-full mb-4 inline-block">Workflow</span>
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-6">
            Inteligência em 3 Passos
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto text-lg">
            Do dado bruto ao insight acionável. Veja como é simples começar.
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            {/* Step 1 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-[40px] p-8 md:p-10 shadow-2xl shadow-zinc-200/50 border border-white/50 group hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center mb-8 text-2xl font-bold shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                    1
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-4">Defina o Alvo</h3>
                <p className="text-zinc-500 leading-relaxed mb-10">
                    Insira a URL do canal, perfil ou termo de busca. Nossa plataforma reconhece automaticamente a fonte.
                </p>
                {/* Visual */}
                <div className="relative h-48 bg-gradient-to-b from-zinc-50 to-white rounded-3xl border border-zinc-100 overflow-hidden shadow-inner group-hover:shadow-md transition-shadow">
                    <div className="absolute top-6 left-6 right-6 bg-white rounded-xl shadow-lg border border-zinc-100 p-4 flex items-center gap-3 transform group-hover:scale-105 transition-transform duration-500">
                        <MagnifyingGlass className="text-purple-500" size={20} weight="bold" />
                        <div className="text-sm text-zinc-400 font-medium">youtube.com/@canal...</div>
                        <div className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    </div>
                     {/* Floating Elements */}
                     <div className="absolute top-24 left-8 bg-white px-3 py-1.5 rounded-lg shadow-md border border-zinc-50 text-xs font-semibold text-zinc-600 animate-float-delayed">
                        YouTube
                     </div>
                     <div className="absolute top-28 right-8 bg-white px-3 py-1.5 rounded-lg shadow-md border border-zinc-50 text-xs font-semibold text-zinc-600 animate-float">
                        Maps
                     </div>
                </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-[40px] p-8 md:p-10 shadow-2xl shadow-zinc-200/50 border border-white/50 group hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 text-white rounded-2xl flex items-center justify-center mb-8 text-2xl font-bold shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                    2
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-4">Coleta & IA</h3>
                <p className="text-zinc-500 leading-relaxed mb-10">
                    Nossos scrapers extraem os dados e o GPT-4 analisa sentimentos e padrões em tempo real.
                </p>
                {/* Visual */}
                <div className="relative h-48 bg-zinc-900 rounded-3xl overflow-hidden shadow-inner group-hover:shadow-lg transition-shadow">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500 blur-xl opacity-30 animate-pulse" />
                            <Robot size={48} weight="fill" className="text-white relative z-10 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                        </div>
                    </div>
                    {/* Data Streams */}
                    <div className="absolute bottom-4 left-4 right-4 flex justify-between px-4">
                         <div className="w-1 bg-gradient-to-t from-blue-500/0 via-blue-500 to-blue-500/0 h-12 opacity-50" />
                         <div className="w-1 bg-gradient-to-t from-purple-500/0 via-purple-500 to-purple-500/0 h-20 opacity-50 delay-75" />
                         <div className="w-1 bg-gradient-to-t from-cyan-500/0 via-cyan-500 to-cyan-500/0 h-16 opacity-50 delay-150" />
                    </div>
                </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white/60 backdrop-blur-sm rounded-[40px] p-8 md:p-10 shadow-2xl shadow-zinc-200/50 border border-white/50 group hover:-translate-y-2 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl flex items-center justify-center mb-8 text-2xl font-bold shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform duration-300">
                    3
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-4">Ação</h3>
                <p className="text-zinc-500 leading-relaxed mb-10">
                    Baixe relatórios prontos. Decisões baseadas em dados, não em palpites.
                </p>
                {/* Visual */}
                <div className="relative h-48 bg-gradient-to-b from-zinc-50 to-white rounded-3xl border border-zinc-100 overflow-hidden shadow-inner group-hover:shadow-md transition-shadow">
                     <div className="absolute top-6 left-6 right-6 space-y-3 transform group-hover:-translate-y-2 transition-transform duration-500">
                        <div className="bg-white p-3 rounded-xl shadow-sm border border-zinc-100 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-xs font-bold text-zinc-700">Leads Export</span>
                            </div>
                            <span className="text-xs text-zinc-400">CSV</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl shadow-sm border border-zinc-100 flex justify-between items-center opacity-80">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                                <span className="text-xs font-bold text-zinc-700">Sentiment Report</span>
                            </div>
                            <span className="text-xs text-zinc-400">PDF</span>
                        </div>
                     </div>
                     <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent z-10" />
                     <button className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg transform translate-y-8 group-hover:translate-y-0 transition-transform duration-300 z-20 flex items-center gap-2">
                        Download <ArrowRight weight="bold" />
                     </button>
                </div>
            </div>

        </div>
      </section>

      {/* Pricing Section (Fourth Fold) */}
      <section id="pricing" className="py-24 bg-white relative">
        <div className="mx-auto max-w-7xl px-6 text-center mb-16">
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight mb-4">
            Planos Flexíveis para Todos
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Comece grátis, faça upgrade a qualquer momento. Sem taxas ocultas.
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            
            {/* Basic Plan */}
            <div className="bg-white rounded-[32px] p-8 border border-zinc-200 hover:border-zinc-300 transition-colors">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600">
                        <Star weight="fill" size={16} />
                    </div>
                    <span className="font-bold text-zinc-900">Starter</span>
                </div>
                <div className="mb-2">
                    <span className="text-4xl font-bold text-zinc-900">Grátis</span>
                    <span className="text-zinc-400 text-sm ml-2 font-medium">(Para Sempre)</span>
                </div>
                
                <ul className="space-y-4 mt-8 mb-8 text-left">
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-zinc-300 flex-shrink-0" />
                        500 Créditos de Scraping/mês
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-zinc-300 flex-shrink-0" />
                        5 Análises de IA (GPT-4)
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-zinc-300 flex-shrink-0" />
                        Leads Google Maps (Básico)
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-zinc-300 flex-shrink-0" />
                        Exportação CSV Simples
                    </li>
                </ul>

                <Link href="/register?plan=free" className="block w-full py-3 px-6 rounded-xl border border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition text-center">
                    Começar Agora
                </Link>
            </div>

            {/* Pro Plan (Highlighted) */}
            <div className="bg-gradient-to-b from-purple-600 to-indigo-700 rounded-[32px] p-8 text-white shadow-2xl shadow-purple-900/20 transform scale-105 relative z-10">
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white">
                    Mais Popular
                </div>
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
                        <Star weight="fill" size={16} />
                    </div>
                    <span className="font-bold">Pro</span>
                </div>
                <div className="mb-2">
                    <span className="text-4xl font-bold">$49</span>
                    <span className="text-white/60 text-sm ml-2 font-medium">por mês</span>
                </div>
                
                <ul className="space-y-4 mt-8 mb-8 text-left">
                    <li className="flex items-start gap-3 text-sm">
                        <CheckCircle size={20} weight="fill" className="text-white flex-shrink-0" />
                        10.000 Créditos de Scraping
                    </li>
                    <li className="flex items-start gap-3 text-sm">
                        <CheckCircle size={20} weight="fill" className="text-white flex-shrink-0" />
                        100 Análises de IA (GPT-4)
                    </li>
                    <li className="flex items-start gap-3 text-sm">
                        <CheckCircle size={20} weight="fill" className="text-white flex-shrink-0" />
                        Leads Maps Completos (+Emails)
                    </li>
                    <li className="flex items-start gap-3 text-sm">
                        <CheckCircle size={20} weight="fill" className="text-white flex-shrink-0" />
                        YouTube Sentiment Dashboard
                    </li>
                    <li className="flex items-start gap-3 text-sm">
                        <CheckCircle size={20} weight="fill" className="text-white flex-shrink-0" />
                        Exportação Excel & JSON
                    </li>
                </ul>

                <Link href="/register?plan=pro" className="block w-full py-3 px-6 rounded-xl bg-white text-purple-700 font-bold hover:bg-purple-50 transition text-center shadow-lg">
                    Assinar Pro
                </Link>
            </div>

            {/* Business Plan */}
            <div className="bg-white rounded-[32px] p-8 border border-zinc-200 hover:border-zinc-300 transition-colors">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600">
                        <Star weight="fill" size={16} />
                    </div>
                    <span className="font-bold text-zinc-900">Business</span>
                </div>
                <div className="mb-2">
                    <span className="text-4xl font-bold">$149</span>
                    <span className="text-zinc-400 text-sm ml-2 font-medium">por mês</span>
                </div>
                
                <ul className="space-y-4 mt-8 mb-8 text-left">
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-purple-500 flex-shrink-0" />
                        50.000 Créditos de Scraping
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-purple-500 flex-shrink-0" />
                        Análises de IA Ilimitadas
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-purple-500 flex-shrink-0" />
                        Monitoramento de Múltiplos Canais
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-purple-500 flex-shrink-0" />
                        Suporte Gerente de Conta
                    </li>
                    <li className="flex items-start gap-3 text-sm text-zinc-600">
                        <CheckCircle size={20} weight="fill" className="text-purple-500 flex-shrink-0" />
                        Webhooks (Em Breve)
                    </li>
                </ul>

                <Link href="/register?plan=business" className="block w-full py-3 px-6 rounded-xl border border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition text-center">
                    Falar com Vendas
                </Link>
            </div>

        </div>
        
        <div className="mt-16 text-center">
             <button className="inline-flex items-center gap-2 text-purple-600 font-semibold hover:text-purple-700 transition">
                Comparar Todos os Planos
                <ArrowRight weight="bold" />
             </button>
        </div>
      </section>

      {/* Testimonials Section (Fifth Fold) */}
      <section className="py-24 bg-zinc-50 border-t border-zinc-200">
        <div className="mx-auto max-w-7xl px-6 text-center mb-16">
          <h2 className="text-4xl font-bold text-zinc-900 tracking-tight mb-4">
            Pessoas Reais. Resultados Reais.
          </h2>
          <p className="text-zinc-500 max-w-2xl mx-auto">
            Milhares de profissionais confiam na Curely para suas necessidades de dados.
          </p>
        </div>

        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
                {
                    name: "Jannatul Ferdous",
                    role: "Analista de Marketing",
                    text: "Nunca pensei que conseguir leads qualificados poderia ser tão fácil. O Curely tornou tudo simples e rápido!",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=1"
                },
                {
                    name: "Rafiq Ahmed",
                    role: "Gestor de E-commerce",
                    text: "Perfeito para monitorar os preços da concorrência e ajustar minha estratégia em um só lugar.",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=3"
                },
                {
                    name: "Sarah Khan",
                    role: "Criadora de Conteúdo",
                    text: "A análise de sentimento do YouTube me economizou horas. Entendo meu público muito melhor agora.",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=5"
                },
                {
                    name: "Tanvir Hassan",
                    role: "Vendas B2B",
                    text: "Extraí 500 leads de restaurantes em uma tarde. O ROI dessa ferramenta é absurdo.",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=8"
                },
                {
                    name: "Shabnam",
                    role: "Growth Hacker",
                    text: "Finalmente uma ferramenta que entrega dados limpos e estruturados sem precisar de código. Super útil!",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=9"
                },
                {
                    name: "Mahmud",
                    role: "Dono de Agência",
                    text: "A automação de relatórios salvou minha equipe de tarefas manuais repetitivas.",
                    rating: 5,
                    img: "https://i.pravatar.cc/100?img=11"
                }
            ].map((testimonial, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-100">
                            <img src={testimonial.img} alt={testimonial.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <div className="font-bold text-zinc-900 text-sm">{testimonial.name}</div>
                            <div className="text-zinc-500 text-xs">{testimonial.role}</div>
                        </div>
                    </div>
                    <p className="text-zinc-600 text-sm leading-relaxed mb-4">
                        "{testimonial.text}"
                    </p>
                    <div className="flex text-yellow-400 gap-0.5">
                        {[...Array(testimonial.rating)].map((_, j) => (
                            <Star key={j} weight="fill" size={14} />
                        ))}
                    </div>
                </div>
            ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111] text-white py-16">
        <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16 border-b border-zinc-800 pb-16">
                
                {/* Brand Column */}
                <div className="lg:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="flex items-center justify-center w-8 h-8 bg-purple-600 rounded-lg text-white">
                            <Database weight="fill" size={20} />
                        </div>
                        <span className="text-2xl font-bold text-white">Curely</span>
                    </div>
                    <p className="text-zinc-400 text-sm max-w-md mb-8 leading-relaxed">
                        Sua plataforma de inteligência de dados pessoal para uma vida mais organizada e estratégica. Transforme dados públicos em decisões de negócio.
                    </p>
                    
                    {/* Newsletter */}
                    <div>
                        <h4 className="font-bold text-white mb-4">Stay Updated</h4>
                        <div className="flex gap-2 max-w-md">
                            <input 
                                type="email" 
                                placeholder="Enter Your Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="bg-zinc-800 border-none rounded-lg px-4 py-3 text-sm text-white flex-1 focus:ring-2 focus:ring-purple-600 outline-none"
                            />
                            <button 
                                onClick={handleSubscribe}
                                disabled={loading}
                                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg text-sm font-bold flex items-center gap-2 transition"
                            >
                                {loading ? <Spinner className="animate-spin" /> : <>Subscribe <PaperPlaneRight weight="bold" /></>}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Links Column 1 */}
                <div>
                    <h4 className="font-bold text-white mb-6">Company</h4>
                    <ul className="space-y-4 text-sm text-zinc-400">
                        <li><Link href="/" className="hover:text-purple-400 transition">About</Link></li>
                        <li><Link href="#" className="hover:text-purple-400 transition">Blog</Link></li>
                        <li><Link href="#" className="hover:text-purple-400 transition">Press</Link></li>
                        <li><Link href="#" className="hover:text-purple-400 transition">Careers</Link></li>
                    </ul>
                </div>

                {/* Links Column 2 */}
                <div>
                    <h4 className="font-bold text-white mb-6">Help</h4>
                    <ul className="space-y-4 text-sm text-zinc-400">
                        <li><Link href="/support" className="hover:text-purple-400 transition">Support</Link></li>
                        <li><Link href="/privacy" className="hover:text-purple-400 transition">Privacy Policy</Link></li>
                        <li><Link href="/privacy" className="hover:text-purple-400 transition">Terms of Service</Link></li>
                        <li><Link href="/faq" className="hover:text-purple-400 transition">FAQ</Link></li>
                    </ul>
                </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex gap-4">
                    <a href="#" className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:bg-purple-600 hover:text-white transition">
                        <InstagramLogo size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:bg-purple-600 hover:text-white transition">
                        <FacebookLogo size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:bg-purple-600 hover:text-white transition">
                        <TwitterLogo size={20} />
                    </a>
                    <a href="#" className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:bg-purple-600 hover:text-white transition">
                        <LinkedinLogo size={20} />
                    </a>
                </div>
                <div className="text-zinc-500 text-sm">
                    © 2025 Curely Inc. All rights reserved.
                </div>
                <div className="text-zinc-500 text-sm flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-green-500"></span>
                     Systems Operational
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
}

// Helper Component for Phone Frame
