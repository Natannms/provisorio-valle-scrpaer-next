"use client";

import Sidebar from "@/components/Sidebar";
import { useState } from "react";
import { MagnifyingGlass, Cpu, Sun, Moon, Globe, Factory, Warning } from "@phosphor-icons/react";
import UserAvatar from "@/components/UserAvatar";
import { useTheme } from "@/hooks/useTheme";
import DeepSearchModal from "@/components/DeepSearchModal";

export default function DeepSearchPage() {
  const { theme, toggleTheme } = useTheme();
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [sector, setSector] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchData, setSearchData] = useState({ companyName: "", website: "", sector: "" });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    
    setSearchData({ companyName, website, sector });
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">DeepSearch</h1>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center gap-1 uppercase tracking-wider">
              <Cpu size={14} weight="fill" />
              Powered by Sonar
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <UserAvatar />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex p-4 rounded-3xl bg-blue-600/10 text-blue-600 dark:text-blue-400 mb-2">
                <Cpu size={48} weight="fill" className="animate-pulse" />
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                Inteligência Comercial Profunda
              </h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
                Descubra decisores, analise dores digitais e obtenha insights estratégicos 
                para suas abordagens B2B em segundos.
              </p>
            </div>

            {/* Search Card */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-8 shadow-xl shadow-blue-500/5 transition-all">
              <form onSubmit={handleSearch} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">
                      Nome da Empresa (Obrigatório)
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <MagnifyingGlass size={20} />
                      </div>
                      <input
                        required
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Ex: Tesla Inc. ou Nome da Empresa Local"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border-0 ring-1 ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">
                      Website (Opcional)
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <Globe size={20} />
                      </div>
                      <input
                        type="text"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="tesla.com"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border-0 ring-1 ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">
                      Setor (Opcional)
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <Factory size={20} />
                      </div>
                      <input
                        type="text"
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        placeholder="Automobilístico / Energia"
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border-0 ring-1 ring-gray-200 dark:ring-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={!companyName.trim()}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-800 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group"
                  >
                    <Cpu size={24} weight="fill" className="group-hover:rotate-12 transition-transform" />
                    Iniciar Pesquisa Sonar
                  </button>
                </div>
              </form>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: "Sonar Search", desc: "Varredura em tempo real por decisores e notícias.", icon: <Globe size={24} /> },
                { title: "Dor Digital", desc: "Identifica falhas em sites, redes e presença online.", icon: <Warning size={24} /> },
                { title: "Dossiê B2B", desc: "Gera um roteiro pronto para sua abordagem de vendas.", icon: <Factory size={24} /> },
              ].map((item, idx) => (
                <div key={idx} className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm">
                  <div className="text-blue-500 dark:text-blue-400 mb-3">{item.icon}</div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </main>

        <DeepSearchModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={searchData}
        />
      </div>
    </div>
  );
}
