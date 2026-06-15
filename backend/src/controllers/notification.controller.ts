import { Controller, Get, Param, Patch, Query, Req } from '@nestjs/common';
import { NotificationService } from '../services/notification.service';
import { ok } from '../utils/response';

@Controller('api/notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async list(@Req() req: any, @Query('page') page = '1', @Query('pageSize') pageSize = '20') {
    const userId = req.user?.id || 1;
    const result = await this.notificationService.findByUser(userId, Number(page), Number(pageSize));
    return ok(result);
  }

  @Get('unread-count')
  async unreadCount(@Req() req: any) {
    const userId = req.user?.id || 1;
    const count = await this.notificationService.countUnread(userId);
    return ok({ count });
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.id || 1;
    const result = await this.notificationService.markAsRead(Number(id), userId);
    return ok(result);
  }

  @Patch('read-all')
  async markAllAsRead(@Req() req: any) {
    const userId = req.user?.id || 1;
    const result = await this.notificationService.markAllAsRead(userId);
    return ok(result);
  }
}
