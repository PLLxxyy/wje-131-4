import { apiPaths } from '../constants/apiPaths';
import { NotificationListResponse, UnreadCountResponse, Notification } from '../types';
import { getData, patchData } from '../utils/request';

export const notificationApi = {
  list: (page = 1, pageSize = 20) =>
    getData<NotificationListResponse>(
      `${apiPaths.notifications}?page=${page}&pageSize=${pageSize}`
    ),

  unreadCount: () =>
    getData<UnreadCountResponse>(apiPaths.notificationUnreadCount),

  markAsRead: (id: number) =>
    patchData<Notification>(apiPaths.notificationMarkRead.replace(':id', String(id)), {}),

  markAllAsRead: () =>
    patchData<{ success: boolean }>(apiPaths.notificationMarkAllRead, {})
};
