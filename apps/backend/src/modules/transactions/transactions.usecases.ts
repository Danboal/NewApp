import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import {
  deduplicateParsedTransactions,
  parseCsvBySource,
  type ImportResult,
  type ParsedTransaction,
  TransactionSourceSchema,
} from '@app/shared'
import { GoogleMapsService } from '../geocoding/google-maps.service'
import { UsersRepository } from '../users/users.repository'
import { TransactionMapper } from './transaction.mapper'
import { TransactionsRepository } from './transactions.repository'

@Injectable()
export class ImportTransactionsUseCase {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly usersRepository: UsersRepository,
    private readonly googleMapsService: GoogleMapsService,
    private readonly mapper: TransactionMapper,
  ) {}

  async execute(
    userId: string,
    userEmail: string | null,
    sourceRaw: string,
    fileBuffer: Buffer,
  ): Promise<ImportResult> {
    const sourceResult = TransactionSourceSchema.safeParse(sourceRaw)
    if (!sourceResult.success) {
      throw new BadRequestException('無効なデータソースです')
    }
    const source = sourceResult.data

    await this.usersRepository.upsertProfile(userId, userEmail, null)

    const parseResult = parseCsvBySource(source, fileBuffer)
    if (parseResult.errors.length > 0 && parseResult.transactions.length === 0) {
      throw new BadRequestException(parseResult.errors.join(', '))
    }

    const existingIds = await this.transactionsRepository.findExistingExternalIds(
      userId,
      parseResult.transactions.map((t) => t.externalId),
    )

    const { newTransactions, skippedCount } = deduplicateParsedTransactions(
      parseResult.transactions,
      existingIds,
    )

    const entities = await this.transactionsRepository.insertMany(
      newTransactions.map((tx) => this.toEntity(userId, tx)),
    )

    for (const entity of entities) {
      if (entity.source === 'paypay' && entity.merchant) {
        const geocoded = await this.googleMapsService.geocode(entity.merchant)
        if (geocoded) {
          await this.transactionsRepository.updateGeocode(
            entity.id,
            geocoded.latitude,
            geocoded.longitude,
          )
          entity.latitude = geocoded.latitude
          entity.longitude = geocoded.longitude
        }
      }
    }

    return {
      imported: entities.length,
      skipped: skippedCount,
      total: parseResult.transactions.length,
      transactions: this.mapper.toDtoList(entities),
    }
  }

  private toEntity(userId: string, tx: ParsedTransaction) {
    return {
      userId,
      source: tx.source,
      externalId: tx.externalId,
      transactionDate: new Date(tx.transactionDate),
      merchant: tx.merchant,
      description: tx.description,
      amount: tx.amount,
      category: tx.category,
      paymentMethod: tx.paymentMethod,
    }
  }
}

@Injectable()
export class ListTransactionsUseCase {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly sharingRepository: SharingRepository,
    private readonly mapper: TransactionMapper,
  ) {}

  async execute(userId: string, query: import('@app/shared').TransactionQueryDto) {
    const partnerIds = await this.sharingRepository.getActivePartnerIds(userId)
    const entities = await this.transactionsRepository.findMany(userId, partnerIds, query)
    return this.mapper.toDtoList(entities)
  }
}

@Injectable()
export class GetTransactionUseCase {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly sharingRepository: SharingRepository,
    private readonly mapper: TransactionMapper,
  ) {}

  async execute(userId: string, id: string) {
    const partnerIds = await this.sharingRepository.getActivePartnerIds(userId)
    const entity = await this.transactionsRepository.findAccessibleById(id, userId, partnerIds)
    if (!entity) {
      throw new NotFoundException('明細が見つかりません')
    }
    return this.mapper.toDto(entity)
  }
}

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly mapper: TransactionMapper,
  ) {}

  async execute(userId: string, id: string, category: import('@app/shared').TransactionCategory) {
    const entity = await this.transactionsRepository.updateCategory(id, userId, category)
    if (!entity) {
      throw new NotFoundException('明細が見つかりません')
    }
    return this.mapper.toDto(entity)
  }
}

@Injectable()
export class GetSummariesUseCase {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly sharingRepository: SharingRepository,
  ) {}

  async execute(userId: string) {
    const partnerIds = await this.sharingRepository.getActivePartnerIds(userId)
    return this.transactionsRepository.getMonthlySummaries(userId, partnerIds)
  }
}
