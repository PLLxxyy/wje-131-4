import { BellOutlined } from '@ant-design/icons';
import { Badge, Button, List, Popover, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../stores/notificationStore';
import { Notification, NotificationType } from '../types';
import { formatDateTime } from '../utils/formatDate';

const { Text, Paragraph } = Typography;

function getNotificationIconType(type: NotificationType) {
  switch (type) {
    case NotificationType.TaskAssigned:
      return '任务';
    case NotificationType.PhaseBlocked:
      return '阻塞';
    case NotificationType.PhaseUnblocked:
      return '解除';
    case NotificationType.StockWarning:
      return '预警';
    default:
      return '通知';
  }
}

function getNotificationColor(type: NotificationType) {
  switch (type) {
    case NotificationType.TaskAssigned:
      return '#1677ff';
    case NotificationType.PhaseBlocked:
      return '#ff4d4f';
    case NotificationType.PhaseUnblocked:
      return '#52c41a';
    case NotificationType.StockWarning:
      return '#faad14';
    default:
      return '#1677ff';
  }
}

function getNotificationUrl(item: Notification): string | null {
  switch (item.type) {
    case NotificationType.TaskAssigned:
    case NotificationType.PhaseBlocked:
    case NotificationType.PhaseUnblocked:
      return '/projects/1/board';
    case NotificationType.StockWarning:
      return '/materials';
    default:
      return null;
  }
}

export function NotificationCenter() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    loadNotifications,
    loadUnreadCount,
    markAsRead,
    markAllAsRead
  } = useNotificationStore();

  const [open, setOpen] = useState(false);

  useEffect(() => {
    void loadUnreadCount();
  }, [loadUnreadCount]);

  const handleOpenChange = (visible: boolean) => {
    setOpen(visible);
    if (visible) {
      void loadNotifications(1, 10);
    }
  };

  const handleMarkAllRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    void markAllAsRead();
  };

  const handleItemClick = (item: Notification) => {
    if (!item.read) {
      void markAsRead(item.id);
    }
    const url = getNotificationUrl(item);
    if (url) {
      setOpen(false);
      navigate(url);
    }
  };

  const content = (
    <div className="notification-panel">
      <div className="notification-panel-header">
        <Text strong>消息通知</Text>
        <Button type="link" size="small" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
          全部已读
        </Button>
      </div>
      <List
        className="notification-list"
        loading={loading}
        dataSource={notifications}
        locale={{ emptyText: '暂无通知' }}
        renderItem={(item) => (
          <List.Item
            className={`notification-item ${item.read ? 'read' : 'unread'}`}
            onClick={() => handleItemClick(item)}
          >
            <List.Item.Meta
              avatar={
                <span
                  className="notification-type-tag"
                  style={{ backgroundColor: getNotificationColor(item.type) }}
                >
                  {getNotificationIconType(item.type)}
                </span>
              }
              title={
                <div className="notification-title">
                  <Text strong>{item.title}</Text>
                  {!item.read && <span className="unread-dot" />}
                </div>
              }
              description={
                <div className="notification-content">
                  <Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ marginBottom: 4 }}>
                    {item.content}
                  </Paragraph>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatDateTime(item.createdAt)}
                  </Text>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={handleOpenChange}
      placement="bottomRight"
      overlayClassName="notification-popover"
      arrow
    >
      <Badge count={unreadCount} size="small" offset={[-2, 2]}>
        <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
      </Badge>
    </Popover>
  );
}
