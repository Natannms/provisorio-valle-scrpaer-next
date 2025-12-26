"use client";
import {
  House,
  Users,
  ShoppingCart,
  File,
  ChartLine,
  Package,
  Gear,
  SignOut,
  YoutubeLogo,
  GoogleLogo,
  InstagramLogo,
} from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { logoutAndRedirect } from "@/client/auth";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeMenu, setActiveMenu] = useState("home");

  useEffect(() => {
    if (pathname?.includes("/youtube")) setActiveMenu("youtube");
    else if (pathname?.includes("/instagram")) setActiveMenu("instagram");
    else if (pathname?.includes("/google-maps")) setActiveMenu("maps");
    else if (pathname?.includes("/google-shopping")) setActiveMenu("shopping");
    else if (pathname?.includes("/dashboard")) setActiveMenu("home");
    else setActiveMenu("home");
  }, [pathname]);

  const menuItems = [
    { id: "home", label: "Home", icon: House },
    { id: "customers", label: "Customers", icon: Users },
    { id: "orders", label: "Orders", icon: ShoppingCart, badge: 12 },
    { id: "documents", label: "Documents", icon: File },
    { id: "analytics", label: "Analytics", icon: ChartLine },
    { id: "products", label: "Products", icon: Package },
  ];

  const salesItems = [
    { id: "youtube", label: "Youtube", icon: YoutubeLogo },
    { id: "maps", label: "Google Maps", icon: GoogleLogo },
    { id: "instagram", label: "Instagram", icon: InstagramLogo },
    { id: "shopping", label: "E-commerce", icon: ShoppingCart },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
          <Package className="text-white" size={24} weight="fill" />
        </div>
        <span className="text-xl font-semibold text-gray-900">Marketeo</span>
      </div>

      <div className="flex-1 px-3">
        <div className="mb-6">
          <p className="text-xs font-medium text-gray-400 uppercase px-3 mb-2">Menu</p>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveMenu(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                activeMenu === item.id ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon size={20} weight={activeMenu === item.id ? "fill" : "regular"} />
              <span className="text-sm font-medium flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="bg-blue-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">{item.badge}</span>
              )}
            </button>
          ))}
        </div>

        <div>
          <p className="text-xs font-medium text-gray-400 uppercase px-3 mb-2">SERVICES</p>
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
                activeMenu === item.id ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon size={20} weight={activeMenu === item.id ? "fill" : "regular"} />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 border-t border-gray-200">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors mb-1">
          <Gear size={20} />
          <span className="text-sm font-medium">Settings</span>
        </button>
        <button onClick={logoutAndRedirect} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors">
          <SignOut size={20} />
          <span className="text-sm font-medium">Log out</span>
        </button>
      </div>
    </div>
  );
}
