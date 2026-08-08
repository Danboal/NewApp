import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import type { Partner, ShareInviteResponse } from '@app/shared'
import { v4 as uuidv4 } from 'uuid'
import { SharePairEntity } from './entities/share-pair.entity'
import { UsersRepository } from '../users/users.repository'

@Injectable()
export class SharingRepository {
  constructor(
    @InjectRepository(SharePairEntity)
    private readonly repo: Repository<SharePairEntity>,
    private readonly usersRepository: UsersRepository,
  ) {}

  async createInvite(requesterId: string, appUrl: string): Promise<ShareInviteResponse> {
    const inviteToken = uuidv4()
    const entity = this.repo.create({
      requesterId,
      inviteToken,
      status: 'pending',
    })
    await this.repo.save(entity)
    return {
      inviteToken,
      inviteUrl: `${appUrl}/share/accept?token=${inviteToken}`,
    }
  }

  async findByToken(token: string): Promise<SharePairEntity | null> {
    return this.repo.findOne({ where: { inviteToken: token } })
  }

  async acceptInvite(token: string, approverId: string): Promise<SharePairEntity | null> {
    const pair = await this.findByToken(token)
    if (!pair || pair.status !== 'pending') {
      return null
    }
    if (pair.requesterId === approverId) {
      return null
    }
    pair.approverId = approverId
    pair.status = 'active'
    pair.activatedAt = new Date()
    return this.repo.save(pair)
  }

  async getActivePartnerIds(userId: string): Promise<string[]> {
    const pairs = await this.repo
      .createQueryBuilder('sp')
      .where('sp.status = :status', { status: 'active' })
      .andWhere('(sp.requester_id = :userId OR sp.approver_id = :userId)', { userId })
      .getMany()

    return pairs.map((p) => (p.requesterId === userId ? p.approverId : p.requesterId)).filter((id): id is string => id !== null)
  }

  async getPartners(userId: string): Promise<Partner[]> {
    const partnerIds = await this.getActivePartnerIds(userId)
    const profiles = await this.usersRepository.findByIds(partnerIds)
    return profiles.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      email: p.email,
    }))
  }
}
