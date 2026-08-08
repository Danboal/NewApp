import { z } from 'zod'

export const TransactionSourceSchema = z.enum([
  'paypay',
  'nishi_nippon',
  'fukuoka',
])
export type TransactionSource = z.infer<typeof TransactionSourceSchema>

export const TransactionCategorySchema = z.enum([
  'food',
  'transport',
  'daily',
  'entertainment',
  'utilities',
  'income',
  'transfer',
  'other',
])
export type TransactionCategory = z.infer<typeof TransactionCategorySchema>

export const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  food: '食費',
  transport: '交通',
  daily: '日用品',
  entertainment: '娯楽',
  utilities: '光熱費',
  income: '収入',
  transfer: '振替',
  other: '未分類',
}

export const SharePairStatusSchema = z.enum(['pending', 'active', 'revoked'])
export type SharePairStatus = z.infer<typeof SharePairStatusSchema>

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
  displayName: z.string().nullable(),
  createdAt: z.string().datetime(),
})
export type User = z.infer<typeof UserSchema>

export const TransactionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  source: TransactionSourceSchema,
  externalId: z.string(),
  transactionDate: z.string().datetime(),
  merchant: z.string().nullable(),
  description: z.string().nullable(),
  amount: z.number(),
  category: TransactionCategorySchema,
  paymentMethod: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  geocodedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
})
export type Transaction = z.infer<typeof TransactionSchema>

export const SharePairSchema = z.object({
  id: z.string().uuid(),
  requesterId: z.string().uuid(),
  approverId: z.string().uuid().nullable(),
  status: SharePairStatusSchema,
  inviteToken: z.string().uuid(),
  createdAt: z.string().datetime(),
  activatedAt: z.string().datetime().nullable(),
})
export type SharePair = z.infer<typeof SharePairSchema>

export const ParsedTransactionSchema = z.object({
  source: TransactionSourceSchema,
  externalId: z.string(),
  transactionDate: z.string(),
  merchant: z.string().nullable(),
  description: z.string().nullable(),
  amount: z.number(),
  category: TransactionCategorySchema.default('other'),
  paymentMethod: z.string().nullable(),
})
export type ParsedTransaction = z.infer<typeof ParsedTransactionSchema>

export const ImportResultSchema = z.object({
  imported: z.number(),
  skipped: z.number(),
  total: z.number(),
  transactions: z.array(TransactionSchema).optional(),
})
export type ImportResult = z.infer<typeof ImportResultSchema>

export const ImportCsvDtoSchema = z.object({
  source: TransactionSourceSchema,
})
export type ImportCsvDto = z.infer<typeof ImportCsvDtoSchema>

export const CreateShareInviteDtoSchema = z.object({})
export type CreateShareInviteDto = z.infer<typeof CreateShareInviteDtoSchema>

export const AcceptShareDtoSchema = z.object({
  token: z.string().uuid(),
})
export type AcceptShareDto = z.infer<typeof AcceptShareDtoSchema>

export const TransactionQueryDtoSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  category: TransactionCategorySchema.optional(),
  source: TransactionSourceSchema.optional(),
  userId: z.string().uuid().optional(),
})
export type TransactionQueryDto = z.infer<typeof TransactionQueryDtoSchema>

export const UpdateCategoryDtoSchema = z.object({
  category: TransactionCategorySchema,
})
export type UpdateCategoryDto = z.infer<typeof UpdateCategoryDtoSchema>

export const MonthlySummarySchema = z.object({
  year: z.number(),
  month: z.number(),
  totalIncome: z.number(),
  totalExpense: z.number(),
  balance: z.number(),
  byCategory: z.record(TransactionCategorySchema, z.number()),
})
export type MonthlySummary = z.infer<typeof MonthlySummarySchema>

export const ShareInviteResponseSchema = z.object({
  inviteToken: z.string().uuid(),
  inviteUrl: z.string().url(),
})
export type ShareInviteResponse = z.infer<typeof ShareInviteResponseSchema>

export const PartnerSchema = z.object({
  id: z.string().uuid(),
  displayName: z.string().nullable(),
  email: z.string().email().nullable(),
})
export type Partner = z.infer<typeof PartnerSchema>
