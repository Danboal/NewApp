import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import type { ShareInviteResponse } from '@app/shared'
import { SharingRepository } from './sharing.repository'
import { UsersRepository } from '../users/users.repository'

@Injectable()
export class CreateInviteUseCase {
  constructor(
    private readonly sharingRepository: SharingRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async execute(requesterId: string, userEmail: string | null): Promise<ShareInviteResponse> {
    await this.usersRepository.upsertProfile(requesterId, userEmail, null)
    const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
    return this.sharingRepository.createInvite(requesterId, appUrl)
  }
}

@Injectable()
export class AcceptShareUseCase {
  constructor(private readonly sharingRepository: SharingRepository) {}

  async execute(approverId: string, token: string): Promise<void> {
    const pair = await this.sharingRepository.acceptInvite(token, approverId)
    if (!pair) {
      throw new BadRequestException('招待が無効か、既に処理済みです')
    }
  }
}

@Injectable()
export class ListPartnersUseCase {
  constructor(private readonly sharingRepository: SharingRepository) {}

  async execute(userId: string) {
    return this.sharingRepository.getPartners(userId)
  }
}

@Injectable()
export class GetInviteByTokenUseCase {
  constructor(private readonly sharingRepository: SharingRepository) {}

  async execute(token: string) {
    const pair = await this.sharingRepository.findByToken(token)
    if (!pair) {
      throw new NotFoundException('招待が見つかりません')
    }
    return pair
  }
}
