"use client";
import { create } from "zustand";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp, updateDoc, doc, serverTimestamp } from "firebase/firestore";

export type NotificationItem = {
  id: string;
  title?: string;
  message?: string;
  status?: string;
  category?: string;
  type?: string;
  tenantId?: string;
  jobId?: string;
  createdAt?: string;
  expiresAt?: string;
  pending?: boolean;
  read?: boolean;
};

type State = {
  items: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  subscribe: (userId: string) => () => void;
  markAsRead: (id: string) => Promise<void>;
  clear: () => void;
};

export const useNotifications = create<State>((set, get) => ({
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
  subscribe: (userId: string) => {
    set({ loading: true, error: null });
    const q = query(collection(db, "valle_scrapers_notifications"), where("userId", "==", userId));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: NotificationItem[] = snap.docs.map((d) => {
          const data = d.data() as any;
          const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : (data.createdAt ? String(data.createdAt) : undefined);
          const expiresAt = data.expiresAt instanceof Timestamp ? data.expiresAt.toDate().toISOString() : (data.expiresAt ? String(data.expiresAt) : undefined);
          const pending = typeof data.pending === "boolean" ? data.pending : !data.read; // fallback: pending if not read
          const read = typeof data.read === "boolean" ? data.read : false;
          return {
            id: d.id,
            title: data.title,
            message: data.message,
            status: data.status,
            category: data.category,
            type: data.type,
            tenantId: data.tenantId,
            jobId: data.jobId,
            createdAt,
            expiresAt,
            pending,
            read,
          } as NotificationItem;
        });
        const sorted = items.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
        const unreadCount = sorted.filter((n) => n.pending).length;
        set({ items: sorted, unreadCount, loading: false, error: null });
        console.log("[notifications] count", sorted.length, "unread", unreadCount);
      },
      (err) => set({ error: String(err?.message ?? err), loading: false })
    );
    return unsub;
  },
  markAsRead: async (id: string) => {
    try {
      await updateDoc(doc(db, "valle_scrapers_notifications", id), { read: true, pending: false, readAt: serverTimestamp() });
    } catch (e: any) {
      set({ error: String(e?.message ?? e) });
    }
  },
  clear: () => set({ items: [], unreadCount: 0, loading: false, error: null }),
}));

