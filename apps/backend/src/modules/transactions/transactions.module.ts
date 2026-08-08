import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { GeocodingModule } from '../geocoding/geocoding.module'
import { SharingModule } from '../sharing/sharing.module'
import { UsersModule } from '../users/users.module'
import { TransactionEntity } from './entities/transaction.entity'
import { TransactionMapper } from './transaction.mapper'
import { TransactionsController } from './transactions.controller'
import { TransactionsRepository } from './transactions.repository'
import {
  GetSummariesUseCase,
  GetTransactionUseCase,
  ImportTransactionsUseCase,
  ListTransactionsUseCase,
  UpdateCategoryUseCase,
} from './transactions.usecases'

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionEntity]),
    GeocodingModule,
    SharingModule,
    UsersModule,
  ],
  controllers: [TransactionsController],
  providers: [
    TransactionsRepository,
    TransactionMapper,
    ImportTransactionsUseCase,
    ListTransactionsUseCase,
    GetTransactionUseCase,
    UpdateCategoryUseCase,
    GetSummariesUseCase,
  ],
})
export class TransactionsModule {}
