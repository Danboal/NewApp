import type { ParsedTransaction, TransactionSource } from '../schemas/index.js'
import {
  generateBankExternalId,
  inferCategory,
  parseAmount,
  parseCsvRows,
  type ParseCsvResult,
} from './utils.js'

function decodeShiftJis(buffer: ArrayBuffer | Uint8Array | string): string {
  if (typeof buffer === 'string') {
    return buffer
  }
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  try {
    return new TextDecoder('shift_jis').decode(bytes)
  } catch {
    return new TextDecoder('utf-8').decode(bytes)
  }
}

function parseBankCsv(
  buffer: ArrayBuffer | Uint8Array | string,
  source: TransactionSource,
): ParseCsvResult {
  const content = decodeShiftJis(buffer)
  const rows = parseCsvRows(content).filter((row) => row.some((cell) => cell.length > 0))
  const transactions: ParsedTransaction[] = []
  const errors: string[] = []

  if (rows.length < 2) {
    return { transactions, errors: ['CSVにデータ行がありません'] }
  }

  const header = rows[0]
  const dateIdx = header.findIndex((h) => h.includes('取扱日') || h.includes('日付'))
  const debitIdx = header.findIndex((h) => h.includes('支払') || h.includes('出金'))
  const creditIdx = header.findIndex((h) => h.includes('預り') || h.includes('入金'))
  const descIdx = header.findIndex((h) => h.includes('取扱内容') || h.includes('摘要') || h.includes('内容'))
  const balanceIdx = header.findIndex((h) => h.includes('残高'))

  if (dateIdx === -1) {
    return { transactions, errors: ['銀行CSVの日付列が見つかりません'] }
  }

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const dateRaw = row[dateIdx]?.trim()
    if (!dateRaw) {
      continue
    }

    const debit = debitIdx >= 0 ? parseAmount(row[debitIdx]) : 0
    const credit = creditIdx >= 0 ? parseAmount(row[creditIdx]) : 0
    const description = descIdx >= 0 ? row[descIdx]?.trim() || null : null
    const balance = balanceIdx >= 0 ? parseAmount(row[balanceIdx]) : null

    const amount = credit > 0 ? credit : -debit
    if (amount === 0) {
      continue
    }

    const externalId = generateBankExternalId(source, dateRaw, debit, credit, description ?? '', balance)

    transactions.push({
      source,
      externalId,
      transactionDate: dateRaw,
      merchant: null,
      description,
      amount,
      category: inferCategory(null, description),
      paymentMethod: source === 'nishi_nippon' ? '西日本シティ銀行' : '福岡銀行',
    })
  }

  return { transactions, errors }
}

export function parseNishiNipponCsv(buffer: ArrayBuffer | Uint8Array | string): ParseCsvResult {
  return parseBankCsv(buffer, 'nishi_nippon')
}

export function parseFukuokaCsv(buffer: ArrayBuffer | Uint8Array | string): ParseCsvResult {
  return parseBankCsv(buffer, 'fukuoka')
}
