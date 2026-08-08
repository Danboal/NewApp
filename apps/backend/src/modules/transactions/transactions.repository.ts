import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import type { MonthlySummary, TransactionCategory, TransactionQueryDto } from '@app/shared'
import { TransactionEntity } from './entities/transaction.entity'

@Injectable()
export class TransactionsRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly repo: Repository<TransactionEntity>,
  ) {}

  async findExistingExternalIds(userId: string, externalIds: string[]): Promise<Set<string>> {
    if (externalIds.length === 0) {
      return new Set()
    }
    const rows = await this.repo
      .createQueryBuilder('t')
      .select('t.external_id', 'externalId')
      .where('t.user_id = :userId', { userId })
      .andWhere('t.external_id IN (:...externalIds)', { externalIds })
      .getRawMany<{ externalId: string }>()
    return new Set(rows.map((r) => r.externalId))
  }

  async insertMany(entities: Partial<TransactionEntity>[]): Promise<TransactionEntity[]> {
    if (entities.length === 0) {
      return []
    }
    const created = this.repo.create(entities)
    return this.repo.save(created)
  }

  async findById(id: string): Promise<TransactionEntity | null> {
    return this.repo.findOne({ where: { id } })
  }

  async findAccessibleById(id: string, userId: string, partnerIds: string[]): Promise<TransactionEntity | null> {
    const allowedUserIds = [userId, ...partnerIds]
    return this.repo
      .createQueryBuilder('t')
      .where('t.id = :id', { id })
      .andWhere('t.user_id IN (:...allowedUserIds)', { allowedUserIds })
      .getOne()
  }

  async findMany(userId: string, partnerIds: string[], query: TransactionQueryDto): Promise<TransactionEntity[]> {
    const allowedUserIds = query.userId
      ? (query.userId === userId || partnerIds.includes(query.userId) ? [query.userId] : [])
      : [userId, ...partnerIds]

    if (allowedUserIds.length === 0) {
      return []
    }

    const qb = this.repo
      .createQueryBuilder('t')
      .where('t.user_id IN (:...allowedUserIds)', { allowedUserIds })
      .orderBy('t.transaction_date', 'DESC')

    if (query.year && query.month) {
      const start = new Date(query.year, query.month - 1, 1)
      const end = new Date(query.year, query.month, 1)
      qb.andWhere('t.transaction_date >= :start AND t.transaction_date < :end', { start, end })
    }

    if (query.category) {
      qb.andWhere('t.category = :category', { category: query.category })
    }

    if (query.source) {
      qb.andWhere('t.source = :source', { source: query.source })
    }

    return qb.getMany()
  }

  async updateCategory(id: string, userId: string, category: TransactionCategory): Promise<TransactionEntity | null> {
    const tx = await this.repo.findOne({ where: { id, userId } })
    if (!tx) {
      return null
    }
    tx.category = category
    return this.repo.save(tx)
  }

  async updateGeocode(
    id: string,
    latitude: number,
    longitude: number,
  ): Promise<void> {
    await this.repo.update(id, {
      latitude,
      longitude,
      geocodedAt: new Date(),
    })
  }

  async getMonthlySummaries(userId: string, partnerIds: string[]): Promise<MonthlySummary[]> {
    const allowedUserIds = [userId, ...partnerIds]
    const rows = await this.repo
      .createQueryBuilder('t')
      .select('EXTRACT(YEAR FROM t.transaction_date)', 'year')
      .addSelect('EXTRACT(MONTH FROM t.transaction_date)', 'month')
      .addSelect('t.category', 'category')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.user_id IN (:...allowedUserIds)', { allowedUserIds })
      .groupBy('year')
      .addGroupBy('month')
      .addGroupBy('t.category')
      .orderBy('year', 'DESC')
      .addOrderBy('month', 'DESC')
      .getRawMany<{ year: string, month: string, category: TransactionCategory, total: string }>()

    const summaryMap = new Map<string, MonthlySummary>()

    for (const row of rows) {
      const year = Number.parseInt(row.year, 10)
      const month = Number.parseInt(row.month, 10)
      const key = `${year}-${month}`
      let summary = summaryMap.get(key)
      if (!summary) {
        summary = {
          year,
          month,
          totalIncome: 0,
          totalExpense: 0,
          balance: 0,
          byCategory: {
            food: 0,
            transport: 0,
            daily: 0,
            entertainment: 0,
            utilities: 0,
            income: 0,
            transfer: 0,
            other: 0,
          },
        }
        summaryMap.set(key, summary)
      }

      const amount = Number.parseInt(row.total, 10)
      summary.byCategory[row.category] = amount
      if (amount >= 0) {
        summary.totalIncome += amount
      } else {
        summary.totalExpense += Math.abs(amount)
      }
      summary.balance += amount
    }

    return Array.from(summaryMap.values())
  }
}
