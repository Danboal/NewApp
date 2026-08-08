import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UsersModule } from '../users/users.module'
import { SharePairEntity } from './entities/share-pair.entity'
import { SharingController } from './sharing.controller'
import { SharingRepository } from './sharing.repository'
import {
  AcceptShareUseCase,
  CreateInviteUseCase,
  GetInviteByTokenUseCase,
  ListPartnersUseCase,
} from './sharing.usecases'

@Module({
  imports: [
    TypeOrmModule.forFeature([SharePairEntity]),
    UsersModule,
  ],
  controllers: [SharingController],
  providers: [
    SharingRepository,
    CreateInviteUseCase,
    AcceptShareUseCase,
    ListPartnersUseCase,
    GetInviteByTokenUseCase,
  ],
  exports: [SharingRepository],
})
export class SharingModule {}
