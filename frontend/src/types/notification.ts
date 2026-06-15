import { NotificationType } from './enums';

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  content?: string | null;
  read: boolean;
  userId: number;
  relatedId?: number | null;
  relatedType?: string | null;
  createdAt: string;
}

export interface NotificationListResponse {
  items: Notification[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UnreadCountResponse {
  count: number;
}
