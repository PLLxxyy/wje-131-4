import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Material } from '../models/material.entity';
import { MaterialUsage } from '../models/materialUsage.entity';
import { User } from '../models/user.entity';
import { NotificationType, UserRole } from '../types/enums';
import { AuditService } from './audit.service';
import { NotificationService } from './notification.service';

@Injectable()
export class MaterialService {
  constructor(
    @InjectRepository(Material) private readonly materialRepository: Repository<Material>,
    @InjectRepository(MaterialUsage) private readonly usageRepository: Repository<MaterialUsage>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly auditService: AuditService,
    private readonly notificationService: NotificationService
  ) {}

  async findAll() {
    return this.materialRepository.find({ order: { id: 'ASC' } });
  }

  async usage(projectId?: number, phaseId?: number) {
    return this.usageRepository.find({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(phaseId ? { phaseId } : {})
      },
      relations: ['material', 'receiver'],
      order: { usedAt: 'DESC' }
    });
  }

  async receive(id: number, quantity: number, actorId = 1) {
    const material = await this.materialRepository.findOneBy({ id });
    if (!material) {
      throw new NotFoundException('材料不存在');
    }
    material.stockQuantity = String(Number(material.stockQuantity) + quantity);
    const updated = await this.materialRepository.save(material);
    await this.auditService.record('material.receive', 'Material', id, actorId, { quantity });
    return updated;
  }

  async issue(payload: Partial<MaterialUsage>, actorId = 1) {
    if (!payload.materialId || !payload.quantity) {
      throw new BadRequestException('材料和领用数量必填');
    }
    const material = await this.materialRepository.findOneBy({ id: payload.materialId });
    if (!material) {
      throw new NotFoundException('材料不存在');
    }
    const nextStock = Number(material.stockQuantity) - Number(payload.quantity);
    if (nextStock < 0) {
      throw new BadRequestException('库存不足');
    }
    material.stockQuantity = String(nextStock);
    await this.materialRepository.save(material);
    const usage = await this.usageRepository.save(this.usageRepository.create(payload));
    await this.auditService.record('material.issue', 'MaterialUsage', usage.id, actorId, payload);

    if (nextStock <= Number(material.minStockThreshold)) {
      await this.sendStockWarning(material);
    }

    return usage;
  }

  private async sendStockWarning(material: Material) {
    const managers = await this.userRepository.find({
      where: { role: In([UserRole.Admin, UserRole.ProjectManager]) }
    });
    const title = '库存预警';
    const content = `材料「${material.name}」(${material.specification}) 当前库存 ${material.stockQuantity} ${material.unit}，已低于最低阈值 ${material.minStockThreshold} ${material.unit}，请及时补货`;
    for (const user of managers) {
      await this.notificationService.create(
        user.id,
        NotificationType.StockWarning,
        title,
        content,
        material.id,
        'Material'
      );
    }
  }
}
