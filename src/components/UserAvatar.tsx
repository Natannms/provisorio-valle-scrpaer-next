"use client";
import { useState } from "react";
import { User, SignOut, Gear } from "@phosphor-icons/react";
import { useAuth } from "@/stores/auth";
import { useRouter } from "next/navigation";

export default function UserAvatar() {
  const user_name = useAuth((s) => s.user_name);
  const user_email = useAuth((s) => s.user_email);
  const clear = useAuth((s) => s.clear);
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    clear();
    router.push("/login");
  };

  // Get initials from user name or email
  const getInitials = () => {
    if (user_name) {
      return user_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user_email) {
      return user_email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen((v) => !v)} 
        className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold hover:shadow-lg transition-shadow"
        title={user_email || "User"}
      >
        {getInitials()}
      </button>
      
      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700 shadow-lg z-50">
          <div className="p-4 border-b dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                {getInitials()}
              </div>
              <div className="flex-1 min-w-0">
                {user_name && (
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {user_name}
                  </div>
                )}
                {user_email && (
                  <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {user_email}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-2">
            <button
              onClick={() => {
                setOpen(false);
                router.push("/settings");
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Gear size={18} />
              <span>Configurações</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <SignOut size={18} />
              <span>Sair</span>
            </button>
          </div>
          
          <div className="p-3 border-t dark:border-gray-700">
            <button 
              onClick={() => setOpen(false)} 
              className="w-full text-xs text-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
