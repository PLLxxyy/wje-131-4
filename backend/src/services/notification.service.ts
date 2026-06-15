import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../models/notification.entity';
import { NotificationType } from '../types/enums';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification) private readonly notificationRepository: Repository<Notification>
  ) {}

  async create(
    userId: number,
    type: NotificationType,
    title: string,
    content?: string,
    relatedId?: number,
    relatedType?: string
  ) {
    const notification = this.notificationRepository.create({
      userId,
      type,
      title,
      content,
      relatedId,
      relatedType,
      read: false
    });
    return this.notificationRepository.save(notification);
  }

  async findByUser(userId: number, page = 1, pageSize = 20) {
    const [items, total] = await this.notificationRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize
    });
    return { items, total, page, pageSize };
  }

  async countUnread(userId: number) {
    return this.notificationRepository.count({ where: { userId, read: false } });
  }

  async markAsRead(id: number, userId: number) {
    await this.notificationRepository.update({ id, userId }, { read: true });
    return this.notificationRepository.findOneBy({ id });
  }

  async markAllAsRead(userId: number) {
    await this.notificationRepository.update({ userId, read: false }, { read: true });
    return { success: true };
  }
}
