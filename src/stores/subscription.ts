"use client";
import { create } from "zustand";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";

export type SubscriptionItem = {
  id: string;
  userId: string;
  tenantId?: string;
  status?: string;
  subscription?: string;
  subscriptionId?: string;
  createdAt?: string;
  updatedAt?: string;
};

type State = {
  item: SubscriptionItem | null;
  loading: boolean;
  error: string | null;
  subscribeForUser: (userId: string) => () => void;
  clear: () => void;
};

export const useSubscription = create<State>((set) => ({
  item: null,
  loading: false,
  error: null,
  subscribeForUser: (userId: string) => {
    set({ loading: true, error: null });
    const q = query(collection(db, "valle_scrapers_subscriptions"), where("userId", "==", userId));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const d = snap.docs[0];
        if (!d) {
          set({ item: null, loading: false, error: null });
          return;
        }
        const data = d.data() as any;
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : String(data.createdAt ?? "");
        const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : String(data.updatedAt ?? "");
        set({
          item: {
            id: d.id,
            userId: String(data.userId ?? ""),
            tenantId: data.tenantId ? String(data.tenantId) : undefined,
            status: data.status ? String(data.status) : undefined,
            subscription: data.subscription ? String(data.subscription) : undefined,
            subscriptionId: data.subscriptionId ? String(data.subscriptionId) : undefined,
            createdAt,
            updatedAt,
          },
          loading: false,
          error: null,
        });
      },
      (err) => set({ error: String(err?.message ?? err), loading: false })
    );
    return unsub;
  },
  clear: () => set({ item: null, loading: false, error: null }),
}));

