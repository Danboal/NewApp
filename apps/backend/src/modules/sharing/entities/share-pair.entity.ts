import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type { SharePairStatus } from '@app/shared'

@Entity('share_pairs')
@Index(['requesterId'])
@Index(['approverId'])
@Index(['inviteToken'])
export class SharePairEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'requester_id', type: 'uuid' })
  requesterId!: string

  @Column({ name: 'approver_id', type: 'uuid', nullable: true })
  approverId!: string | null

  @Column({ type: 'enum', enum: ['pending', 'active', 'revoked'] })
  status!: SharePairStatus

  @Column({ name: 'invite_token', type: 'uuid', unique: true })
  inviteToken!: string

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date

  @Column({ name: 'activated_at', type: 'timestamptz', nullable: true })
  activatedAt!: Date | null
}
