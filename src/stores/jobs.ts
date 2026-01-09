"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useAuth } from "@/stores/auth";
import { listJobsAction } from "@/actions/jobs";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";

export type JobItem = { id: string; type: string; status: string; createdAt: string; scraper?: string; title?: string; payload?: any };

type JobsState = {
  items: JobItem[];
  page: number;
  pageSize: number;
  hasNext: boolean;
  loading: boolean;
  error: string | null;
  setItems: (items: JobItem[], meta?: { page?: number; pageSize?: number; hasNext?: boolean }) => void;
  clear: () => void;
  load: (filters?: { status?: string; type?: string; page?: number; pageSize?: number }) => Promise<void>;
  subscribe: (userId: string) => () => void;
  subscribeAll: () => () => void;
  subscribeByScraper: (userId: string, scraper: string) => () => void;
};

export const useJobs = create<JobsState>()(
  persist(
    (set, get) => ({
      items: [],
      page: 1,
      pageSize: 20,
      hasNext: false,
      loading: false,
      error: null,
      setItems: (items, meta) =>
        set({
          items,
          page: meta?.page ?? get().page,
          pageSize: meta?.pageSize ?? get().pageSize,
          hasNext: meta?.hasNext ?? get().hasNext,
        }),
      clear: () => set({ items: [], page: 1, pageSize: 20, hasNext: false, error: null }),
      load: async (filters) => {
        set({ loading: true, error: null });
        try {
          const { access_token } = useAuth.getState();
          if (!access_token) throw new Error("401 Unauthorized");
          const out = await listJobsAction(access_token, filters);
          set({ items: out.items ?? [], page: out.page ?? 1, pageSize: out.pageSize ?? 20, hasNext: !!out.hasNext });
        } catch (err: any) {
          set({ error: String(err?.message ?? err) });
        } finally {
          set({ loading: false });
        }
      },
      subscribe: (userId) => {
        set({ loading: true, error: null });
        console.log("[jobs][subscribe] userId", userId);
        const q = query(collection(db, "valle_scrapers_jobs"), where("userId", "==", userId));
        const unsub = onSnapshot(
          q,
          (snap) => {
            const items = snap.docs.map((d) => {
              const data = d.data() as any;
              const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : String(data.createdAt);
              return { 
                id: d.id, 
                type: String(data.type), 
                status: String(data.status), 
                createdAt,
                scraper: String(data.scraper || ""),
                title: String(data.title || ""),
                payload: data.payload,
              } as JobItem;
            });
            const sorted = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            set({ items: sorted, loading: false, error: null, page: 1, pageSize: sorted.length, hasNext: false });
            console.log("[jobs][snapshot] count", sorted.length);
          },
          (err) => {
            set({ error: String(err?.message ?? err), loading: false });
          }
        );
        return unsub;
      },
      subscribeAll: () => {
        set({ loading: true, error: null });
        const q = query(collection(db, "valle_scrapers_jobs"));
        const unsub = onSnapshot(
          q,
          (snap) => {
            const items = snap.docs.map((d) => {
              const data = d.data() as any;
              const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : String(data.createdAt);
              return { id: d.id, type: String(data.type), status: String(data.status), createdAt, scraper: String(data.scraper || ""), title: String(data.title || ""), payload: data.payload } as JobItem;
            });
            const sorted = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            set({ items: sorted, loading: false, error: null, page: 1, pageSize: sorted.length, hasNext: false });
            console.log("[jobs][snapshot][all] count", sorted.length);
          },
          (err) => {
            set({ error: String(err?.message ?? err), loading: false });
          }
        );
        return unsub;
      },
      subscribeByScraper: (userId, scraper) => {
        set({ loading: true, error: null });
        const q = query(collection(db, "valle_scrapers_jobs"), where("userId", "==", userId), where("scraper", "==", scraper));
        const unsub = onSnapshot(
          q,
          (snap) => {
            const items = snap.docs.map((d) => {
              const data = d.data() as any;
              const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : String(data.createdAt);
              return {
                id: d.id,
                type: String(data.type),
                status: String(data.status),
                createdAt,
                scraper: String(data.scraper || ""),
                title: String(data.title || ""),
                payload: data.payload,
              } as JobItem;
            });
            const sorted = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            set({ items: sorted, loading: false, error: null, page: 1, pageSize: sorted.length, hasNext: false });
            console.log("[jobs][snapshot][scraper] count", sorted.length);
          },
          (err) => set({ error: String(err?.message ?? err), loading: false })
        );
        return unsub;
      },
    }),
    { name: "jobs", storage: createJSONStorage(() => localStorage) }
  )
);
