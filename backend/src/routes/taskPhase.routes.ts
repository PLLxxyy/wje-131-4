import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../models/auditLog.entity';
import { Project } from '../models/project.entity';
import { TaskPhase } from '../models/taskPhase.entity';
import { TaskPhaseController } from '../controllers/taskPhase.controller';
import { AuditService } from '../services/audit.service';
import { TaskPhaseService } from '../services/taskPhase.service';
import { NotificationRoutesModule } from './notification.routes';

@Module({
  imports: [TypeOrmModule.forFeature([TaskPhase, AuditLog, Project]), NotificationRoutesModule],
  controllers: [TaskPhaseController],
  providers: [TaskPhaseService, AuditService]
})
export class TaskPhaseRoutesModule {}
