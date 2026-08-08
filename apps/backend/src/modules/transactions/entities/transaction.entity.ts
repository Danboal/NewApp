import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import type { TransactionCategory, TransactionSource } from '@app/shared'

@Entity('transactions')
@Unique(['userId', 'source', 'externalId'])
@Index(['userId', 'transactionDate'])
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string

  @Column({ type: 'enum', enum: ['paypay', 'nishi_nippon', 'fukuoka'] })
  source!: TransactionSource

  @Column({ name: 'external_id', type: 'text' })
  externalId!: string

  @Column({ name: 'transaction_date', type: 'timestamptz' })
  transactionDate!: Date

  @Column({ type: 'text', nullable: true })
  merchant!: string | null

  @Column({ type: 'text', nullable: true })
  description!: string | null

  @Column({ type: 'int' })
  amount!: number

  @Column({
    type: 'enum',
    enum: ['food', 'transport', 'daily', 'entertainment', 'utilities', 'income', 'transfer', 'other'],
    default: 'other',
  })
  category!: TransactionCategory

  @Column({ name: 'payment_method', type: 'text', nullable: true })
  paymentMethod!: string | null

  @Column({ type: 'double precision', nullable: true })
  latitude!: number | null

  @Column({ type: 'double precision', nullable: true })
  longitude!: number | null

  @Column({ name: 'geocoded_at', type: 'timestamptz', nullable: true })
  geocodedAt!: Date | null

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date
}
