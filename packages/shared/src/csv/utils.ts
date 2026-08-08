import { createHash } from 'node:crypto'
import type { ParsedTransaction, TransactionSource } from '../schemas/index.js'

export function generateBankExternalId(
  source: TransactionSource,
  date: string,
  debit: number,
  credit: number,
  description: string,
  balance: number | null,
): string {
  const payload = [source, date, debit, credit, description, balance ?? ''].join('|')
  return createHash('sha256').update(payload).digest('hex').slice(0, 32)
}

export function parseAmount(value: string | undefined | null): number {
  if (!value || value === '-' || value.trim() === '') {
    return 0
  }
  const normalized = value.replace(/,/g, '').replace(/"/g, '').trim()
  const parsed = Number.parseInt(normalized, 10)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function parseCsvRows(content: string): string[][] {
  const rows: string[][] = []
  let current = ''
  let inQuotes = false
  let row: string[] = []

  for (let i = 0; i < content.length; i++) {
    const char = content[i]
    const next = content[i + 1]

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      row.push(current.trim())
      current = ''
      continue
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') {
        i++
      }
      row.push(current.trim())
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row)
      }
      row = []
      current = ''
      continue
    }

    current += char
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current.trim())
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row)
    }
  }

  return rows
}

export function inferCategory(merchant: string | null, description: string | null): ParsedTransaction['category'] {
  const text = `${merchant ?? ''} ${description ?? ''}`.toLowerCase()

  if (/suica|交通|電車|バス|タクシー|モバイル/.test(text)) {
    return 'transport'
  }
  if (/セブン|ファミマ|ローソン|マックスバリュ|スーパー|コンビニ|うどん|ラーメン|食堂|レストラン|カフェ/.test(text)) {
    return 'food'
  }
  if (/atm|振込|振替/.test(text)) {
    return 'transfer'
  }

  return 'other'
}

export interface ParseCsvResult {
  transactions: ParsedTransaction[]
  errors: string[]
}

export function deduplicateParsedTransactions(
  transactions: ParsedTransaction[],
  existingExternalIds: Set<string>,
): { newTransactions: ParsedTransaction[]; skippedCount: number } {
  const seen = new Set<string>()
  const newTransactions: ParsedTransaction[] = []
  let skippedCount = 0

  for (const tx of transactions) {
    if (seen.has(tx.externalId) || existingExternalIds.has(tx.externalId)) {
      skippedCount++
      continue
    }
    seen.add(tx.externalId)
    newTransactions.push(tx)
  }

  return { newTransactions, skippedCount }
}
