import { Injectable } from '@nestjs/common'
import type { Transaction } from '@app/shared'
import { TransactionEntity } from './entities/transaction.entity'

@Injectable()
export class TransactionMapper {
  toDto(entity: TransactionEntity): Transaction {
    return {
      id: entity.id,
      userId: entity.userId,
      source: entity.source,
      externalId: entity.externalId,
      transactionDate: entity.transactionDate.toISOString(),
      merchant: entity.merchant,
      description: entity.description,
      amount: entity.amount,
      category: entity.category,
      paymentMethod: entity.paymentMethod,
      latitude: entity.latitude,
      longitude: entity.longitude,
      geocodedAt: entity.geocodedAt?.toISOString() ?? null,
      createdAt: entity.createdAt.toISOString(),
    }
  }

  toDtoList(entities: TransactionEntity[]): Transaction[] {
    return entities.map((e) => this.toDto(e))
  }
}
