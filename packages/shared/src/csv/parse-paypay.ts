import type { ParsedTransaction } from '../schemas/index.js'
import { inferCategory, parseAmount, parseCsvRows, type ParseCsvResult } from './utils.js'

const PAYPAY_HEADERS = [
  '取引日',
  '出金金額（円）',
  '入金金額（円）',
  '海外出金金額',
  '通貨',
  '変換レート（円）',
  '利用国',
  '取引内容',
  '取引先',
  '取引方法',
  '支払い区分',
  '利用者',
  '取引番号',
]

function decodeBuffer(buffer: ArrayBuffer | Uint8Array | string): string {
  if (typeof buffer === 'string') {
    return buffer
  }
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  return new TextDecoder('utf-8').decode(bytes)
}

function findHeaderIndex(headers: string[], name: string): number {
  return headers.findIndex((h) => h.trim() === name)
}

export function parsePayPayCsv(buffer: ArrayBuffer | Uint8Array | string): ParseCsvResult {
  const content = decodeBuffer(buffer)
  const rows = parseCsvRows(content).filter((row) => row.some((cell) => cell.length > 0))
  const errors: string[] = []
  const transactions: ParsedTransaction[] = []

  if (rows.length === 0) {
    return { transactions, errors: ['CSVが空です'] }
  }

  const headerRow = rows[0]
  const headerIndices = PAYPAY_HEADERS.map((name) => findHeaderIndex(headerRow, name))

  if (headerIndices.some((idx) => idx === -1)) {
    const altHeader = headerRow
    const dateIdx = findHeaderIndex(altHeader, '取引日')
    const debitIdx = findHeaderIndex(altHeader, '出金金額（円）')
    const creditIdx = findHeaderIndex(altHeader, '入金金額（円）')
    const contentIdx = findHeaderIndex(altHeader, '取引内容')
    const merchantIdx = findHeaderIndex(altHeader, '取引先')
    const methodIdx = findHeaderIndex(altHeader, '取引方法')
    const idIdx = findHeaderIndex(altHeader, '取引番号')

    if (dateIdx === -1 || idIdx === -1) {
      return { transactions, errors: ['PayPay CSVのヘッダー形式が不正です'] }
    }

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i]
      const externalId = row[idIdx]?.trim()
      if (!externalId) {
        continue
      }

      const debit = parseAmount(row[debitIdx])
      const credit = parseAmount(row[creditIdx])
      const amount = credit > 0 ? credit : -debit
      const merchant = row[merchantIdx]?.trim() || null
      const description = row[contentIdx]?.trim() || null

      transactions.push({
        source: 'paypay',
        externalId,
        transactionDate: row[dateIdx].trim(),
        merchant,
        description,
        amount,
        category: inferCategory(merchant, description),
        paymentMethod: row[methodIdx]?.trim() || null,
      })
    }

    return { transactions, errors }
  }

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const externalId = row[headerIndices[12]]?.trim()
    if (!externalId) {
      continue
    }

    const debit = parseAmount(row[headerIndices[1]])
    const credit = parseAmount(row[headerIndices[2]])
    const amount = credit > 0 ? credit : -debit
    const merchant = row[headerIndices[8]]?.trim() || null
    const description = row[headerIndices[7]]?.trim() || null

    transactions.push({
      source: 'paypay',
      externalId,
      transactionDate: row[headerIndices[0]].trim(),
      merchant,
      description,
      amount,
      category: inferCategory(merchant, description),
      paymentMethod: row[headerIndices[9]]?.trim() || null,
    })
  }

  return { transactions, errors }
}
