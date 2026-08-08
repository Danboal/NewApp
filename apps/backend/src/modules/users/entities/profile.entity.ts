import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
} from 'typeorm'

@Entity('profiles')
export class ProfileEntity {
  @PrimaryColumn('uuid')
  id!: string

  @Column({ type: 'text', nullable: true })
  email!: string | null

  @Column({ name: 'display_name', type: 'text', nullable: true })
  displayName!: string | null

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date
}
