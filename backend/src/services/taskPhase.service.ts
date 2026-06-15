import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../models/project.entity';
import { TaskPhase } from '../models/taskPhase.entity';
import { NotificationType, PhaseStatus } from '../types/enums';
import { AuditService } from './audit.service';
import { NotificationService } from './notification.service';

@Injectable()
export class TaskPhaseService {
  constructor(
    @InjectRepository(TaskPhase) private readonly phaseRepository: Repository<TaskPhase>,
    @InjectRepository(Project) private readonly projectRepository: Repository<Project>,
    private readonly auditService: AuditService,
    private readonly notificationService: NotificationService
  ) {}

  async findByProject(projectId: number) {
    return this.phaseRepository.find({ where: { projectId }, relations: ['subTasks'], order: { plannedStartDate: 'ASC' } });
  }

  async create(payload: Partial<TaskPhase>, actorId = 1) {
    const phase = await this.phaseRepository.save(this.phaseRepository.create(payload));
    await this.auditService.record('phase.create', 'TaskPhase', phase.id, actorId, payload);
    return phase;
  }

  async updateProgress(id: number, percentComplete: number, actorId = 1) {
    const phase = await this.phaseRepository.findOneBy({ id });
    if (!phase) {
      throw new NotFoundException('任务阶段不存在');
    }
    phase.percentComplete = percentComplete;
    phase.status = percentComplete >= 100 ? PhaseStatus.Completed : PhaseStatus.InProgress;
    const updated = await this.phaseRepository.save(phase);
    await this.auditService.record('phase.progress.update', 'TaskPhase', id, actorId, { percentComplete });
    return updated;
  }

  async setBlocked(id: number, blocked: boolean, actorId = 1) {
    const phase = await this.phaseRepository.findOneBy({ id });
    if (!phase) {
      throw new NotFoundException('任务阶段不存在');
    }
    phase.status = blocked ? PhaseStatus.Blocked : PhaseStatus.InProgress;
    const updated = await this.phaseRepository.save(phase);
    await this.auditService.record(blocked ? 'phase.block' : 'phase.unblock', 'TaskPhase', id, actorId);

    const project = await this.projectRepository.findOneBy({ id: phase.projectId });
    const notificationType = blocked ? NotificationType.PhaseBlocked : NotificationType.PhaseUnblocked;
    const title = blocked ? '阶段阻塞预警' : '阶段已解除阻塞';
    const content = blocked
      ? `阶段「${phase.name}」已被阻塞，请及时处理`
      : `阶段「${phase.name}」已解除阻塞，可继续推进`;

    await this.notificationService.create(
      phase.ownerId,
      notificationType,
      title,
      content,
      phase.id,
      'TaskPhase'
    );

    if (project && project.managerId !== phase.ownerId) {
      await this.notificationService.create(
        project.managerId,
        notificationType,
        title,
        content,
        phase.id,
        'TaskPhase'
      );
    }

    return updated;
  }
}
