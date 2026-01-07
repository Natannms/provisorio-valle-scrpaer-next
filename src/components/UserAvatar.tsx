"use client";
import { useAuth } from "@/stores/auth";

export default function UserAvatar() {
  const userName = useAuth((s) => s.user_name);
  const userEmail = useAuth((s) => s.user_email);

  // Get initials from name or email
  const getInitials = () => {
    if (userName && userName.trim()) {
      const parts = userName.trim().split(" ");
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return userName.substring(0, 2).toUpperCase();
    }
    if (userEmail) {
      return userEmail.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const displayName = userName || userEmail?.split("@")[0] || "Usuário";
  const displayRole = userName ? "Membro" : "Usuário";

  return (
    <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
        {getInitials()}
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-900">{displayName}</p>
        <p className="text-xs text-gray-500">{displayRole}</p>
      </div>
    </div>
  );
}


