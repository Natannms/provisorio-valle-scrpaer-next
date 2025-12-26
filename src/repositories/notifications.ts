import { adminDb } from "@/lib/firebaseAdmin";

export type NotificationModel = {
  id: string;
  userId: string;
  tenantId: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  read: boolean;
  createdAt: number;
  metadata?: any;
};

export interface INotificationsRepository {
  create(notification: NotificationModel): Promise<void>;
}

export class FirestoreNotificationsRepository implements INotificationsRepository {
  async create(notification: NotificationModel): Promise<void> {
    const { id, ...data } = notification;
    await adminDb.collection("valle_scrapers_notifications").doc(id).set(data);
  }
}
