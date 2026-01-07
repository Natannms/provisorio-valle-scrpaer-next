"use client";
import { useEffect, useState } from "react";
import { Bell } from "@phosphor-icons/react";
import { useAuth } from "@/stores/auth";
import { useNotifications } from "@/stores/notifications";

export default function NotificationsBell() {
  const userId = useAuth((s) => s.user_id);
  const unread = useNotifications((s) => s.unreadCount);
  const items = useNotifications((s) => s.items);
  const loading = useNotifications((s) => s.loading);
  const error = useNotifications((s) => s.error);
  const subscribe = useNotifications((s) => s.subscribe);
  const markAsRead = useNotifications((s) => s.markAsRead);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribe(userId);
    return () => unsub?.();
  }, [userId, subscribe]);

  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)} className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
        <Bell size={24} className="text-gray-600" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white shadow-lg z-50">
          <div className="p-3 border-b flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-900">Notificações</span>
            <button onClick={() => setOpen(false)} className="text-xs text-gray-600">Fechar</button>
          </div>
          <div className="max-h-80 overflow-auto custom-scrollbar">
            {loading && <div className="p-3 text-sm text-gray-600">Carregando...</div>}
            {error && <div className="p-3 text-sm text-red-700">{error}</div>}
            {!loading && items.length === 0 && <div className="p-3 text-sm text-gray-600">Sem notificações</div>}
            {!loading && items.length > 0 && (
              <ul className="divide-y">
                {items.map((n) => (
                  <li key={n.id} className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{n.title || n.type || "Notificação"}</div>
                        <div className="text-xs text-gray-600">{n.message || n.status}</div>
                        <div className="text-xs text-gray-400">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</div>
                      </div>
                      {n.pending && (
                        <button onClick={() => markAsRead(n.id)} className="rounded-md border px-2 py-1 text-xs">Marcar como lida</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

