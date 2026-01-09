"use client";
import {
  House,
  Wallet,
  ShoppingCart,
  Gear,
  SignOut,
  YoutubeLogo,
  GoogleLogo,
  InstagramLogo,
  CaretLeft,
  CaretRight,
  Cpu,
} from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { logoutAndRedirect } from "@/client/auth";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeMenu, setActiveMenu] = useState("home");
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (pathname?.includes("/youtube")) setActiveMenu("youtube");
    else if (pathname?.includes("/instagram")) setActiveMenu("instagram");
    else if (pathname?.includes("/google-maps")) setActiveMenu("maps");
    else if (pathname?.includes("/google-shopping")) setActiveMenu("shopping");
    else if (pathname?.includes("/wallet")) setActiveMenu("wallet");
    else if (pathname?.includes("/deep-search")) setActiveMenu("deep-search");
    else if (pathname?.includes("/dashboard")) setActiveMenu("home");
    else setActiveMenu("home");
  }, [pathname]);

  const menuItems: Array<{ id: string; label: string; icon: any; badge?: number }> = [
    { id: "home", label: "Home", icon: House },
    { id: "wallet", label: "Carteira", icon: Wallet },
    { id: "deep-search", label: "DeepSearch", icon: Cpu },
  ];

  const salesItems = [
    { id: "youtube", label: "Youtube", icon: YoutubeLogo },
    { id: "maps", label: "Google Maps", icon: GoogleLogo },
    { id: "instagram", label: "Instagram", icon: InstagramLogo },
    { id: "shopping", label: "E-commerce", icon: ShoppingCart },
  ];

  return (
    <div className={`${isExpanded ? 'w-64' : 'w-20'} min-h-screen h-full bg-[#1a2332] dark:bg-gray-900 flex flex-col transition-all duration-300 relative`}>
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-3 top-8 w-6 h-6 bg-[#3b82f6] rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-colors z-50 shadow-lg"
      >
        {isExpanded ? <CaretLeft size={14} weight="bold" /> : <CaretRight size={14} weight="bold" />}
      </button>

      {/* Logo */}
      <div className="p-6 flex items-center gap-3">
        <svg className={`${isExpanded ? 'w-10 h-10' : 'w-8 h-8'} flex-shrink-0 transition-all duration-300`} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Central circle */}
          <circle cx="50" cy="50" r="12" fill="url(#sidebarLogoGradient1)" />
          
          {/* Top circle */}
          <circle cx="50" cy="20" r="7" fill="#5DADE2" />
          <line x1="50" y1="38" x2="50" y2="27" stroke="url(#sidebarLineGradient1)" strokeWidth="2.5" />
          
          {/* Top-left circle */}
          <circle cx="25" cy="30" r="6" fill="#4A90A4" />
          <line x1="44" y1="42" x2="30" y2="34" stroke="url(#sidebarLineGradient2)" strokeWidth="2.5" />
          
          {/* Top-right circle */}
          <circle cx="75" cy="30" r="6" fill="#5DADE2" />
          <line x1="56" y1="42" x2="70" y2="34" stroke="url(#sidebarLineGradient3)" strokeWidth="2.5" />
          
          {/* Left circle */}
          <circle cx="20" cy="55" r="7" fill="#34495E" />
          <line x1="38" y1="52" x2="27" y2="55" stroke="url(#sidebarLineGradient4)" strokeWidth="2.5" />
          
          {/* Bottom-left circle */}
          <circle cx="30" cy="75" r="7" fill="#2C3E50" />
          <line x1="43" y1="59" x2="34" y2="70" stroke="url(#sidebarLineGradient5)" strokeWidth="2.5" />
          
          {/* Bottom circle */}
          <circle cx="50" cy="82" r="7" fill="#34495E" />
          <line x1="50" y1="62" x2="50" y2="75" stroke="url(#sidebarLineGradient6)" strokeWidth="2.5" />
          
          <defs>
            {/* Main gradient for central circle */}
            <linearGradient id="sidebarLogoGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#667EEA" />
              <stop offset="100%" stopColor="#764BA2" />
            </linearGradient>
            
            {/* Line gradients */}
            <linearGradient id="sidebarLineGradient1" x1="50" y1="38" x2="50" y2="27">
              <stop offset="0%" stopColor="#764BA2" />
              <stop offset="100%" stopColor="#5DADE2" />
            </linearGradient>
            <linearGradient id="sidebarLineGradient2" x1="44" y1="42" x2="30" y2="34">
              <stop offset="0%" stopColor="#667EEA" />
              <stop offset="100%" stopColor="#4A90A4" />
            </linearGradient>
            <linearGradient id="sidebarLineGradient3" x1="56" y1="42" x2="70" y2="34">
              <stop offset="0%" stopColor="#764BA2" />
              <stop offset="100%" stopColor="#5DADE2" />
            </linearGradient>
            <linearGradient id="sidebarLineGradient4" x1="38" y1="52" x2="27" y2="55">
              <stop offset="0%" stopColor="#667EEA" />
              <stop offset="100%" stopColor="#34495E" />
            </linearGradient>
            <linearGradient id="sidebarLineGradient5" x1="43" y1="59" x2="34" y2="70">
              <stop offset="0%" stopColor="#667EEA" />
              <stop offset="100%" stopColor="#2C3E50" />
            </linearGradient>
            <linearGradient id="sidebarLineGradient6" x1="50" y1="62" x2="50" y2="75">
              <stop offset="0%" stopColor="#764BA2" />
              <stop offset="100%" stopColor="#34495E" />
            </linearGradient>
          </defs>
        </svg>
        {isExpanded && <span className="text-xl font-semibold text-white">ScrapeMark</span>}
      </div>

      <div className="flex-1 px-3 overflow-y-auto">
        {/* MENU Section */}
        <div className="mb-6">
          {isExpanded && <p className="text-xs font-medium text-gray-500 uppercase px-3 mb-3">Menu</p>}
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveMenu(item.id);
                if (item.id === "home") router.push("/dashboard");
                if (item.id === "wallet") router.push("/wallet");
                if (item.id === "deep-search") router.push("/deep-search");
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                activeMenu === item.id 
                  ? "bg-[#2d3748] text-white" 
                  : "text-gray-400 hover:bg-[#2d3748] hover:text-white"
              }`}
              title={!isExpanded ? item.label : undefined}
            >
              <item.icon size={20} weight={activeMenu === item.id ? "fill" : "regular"} className="flex-shrink-0" />
              {isExpanded && (
                <>
                  <span className="text-sm font-medium flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className="bg-[#3b82f6] text-white text-xs font-semibold px-2 py-0.5 rounded-full min-w-[24px] text-center">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          ))}
        </div>

        {/* SERVICES Section */}
        <div>
          {isExpanded && <p className="text-xs font-medium text-gray-500 uppercase px-3 mb-3">Serviços</p>}
          {salesItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveMenu(item.id);
                if (item.id === "youtube") router.push("/youtube");
                if (item.id === "instagram") router.push("/instagram");
                if (item.id === "maps") router.push("/google-maps");
                if (item.id === "shopping") router.push("/google-shopping");
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                activeMenu === item.id 
                  ? "bg-[#2d3748] text-white" 
                  : "text-gray-400 hover:bg-[#2d3748] hover:text-white"
              }`}
              title={!isExpanded ? item.label : undefined}
            >
              <item.icon size={20} weight={activeMenu === item.id ? "fill" : "regular"} className="flex-shrink-0" />
              {isExpanded && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Settings and Logout */}
      <div className="p-3 border-t border-gray-700">
        <button 
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-[#2d3748] hover:text-white transition-colors mb-1"
          title={!isExpanded ? "Configurações" : undefined}
        >
          <Gear size={20} className="flex-shrink-0" />
          {isExpanded && <span className="text-sm font-medium">Configurações</span>}
        </button>
        <button 
          onClick={logoutAndRedirect} 
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-[#2d3748] hover:text-white transition-colors"
          title={!isExpanded ? "Sair" : undefined}
        >
          <SignOut size={20} className="flex-shrink-0" />
          {isExpanded && <span className="text-sm font-medium">Sair</span>}
        </button>
      </div>
    </div>
  );
}
