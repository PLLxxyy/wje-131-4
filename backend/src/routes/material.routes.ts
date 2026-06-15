import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../models/auditLog.entity';
import { Material } from '../models/material.entity';
import { MaterialUsage } from '../models/materialUsage.entity';
import { User } from '../models/user.entity';
import { MaterialController } from '../controllers/material.controller';
import { AuditService } from '../services/audit.service';
import { MaterialService } from '../services/material.service';
import { NotificationRoutesModule } from './notification.routes';

@Module({
  imports: [TypeOrmModule.forFeature([Material, MaterialUsage, AuditLog, User]), NotificationRoutesModule],
  controllers: [MaterialController],
  providers: [MaterialService, AuditService]
})
export class MaterialRoutesModule {}
