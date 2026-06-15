import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { NotificationType } from '../types/enums';
import { User } from './user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  content?: string | null;

  @Column({ default: false })
  read: boolean;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  user: User;

  @Column({ type: 'int', nullable: true })
  relatedId?: number | null;

  @Column({ length: 50, nullable: true })
  relatedType?: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
