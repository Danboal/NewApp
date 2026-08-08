import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parsePayPayCsv } from '../src/csv/parse-paypay.js'
import { deduplicateParsedTransactions } from '../src/csv/utils.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const samplePayPayPath = join(__dirname, '../../../Transactions_20260701-20260731.csv')

describe('parsePayPayCsv', () => {
  it('parses sample PayPay CSV', () => {
    const content = readFileSync(samplePayPayPath, 'utf-8')
    const result = parsePayPayCsv(content)

    expect(result.errors).toHaveLength(0)
    expect(result.transactions.length).toBeGreaterThan(0)

    const first = result.transactions[0]
    expect(first.source).toBe('paypay')
    expect(first.externalId).toMatch(/^PPCD_A_|^\d+$/)
    expect(first.amount).not.toBe(0)
  })

  it('deduplicates by external id', () => {
    const content = readFileSync(samplePayPayPath, 'utf-8')
    const result = parsePayPayCsv(content)
    const duplicated = [...result.transactions, result.transactions[0]]

    const { newTransactions, skippedCount } = deduplicateParsedTransactions(duplicated, new Set())
    expect(skippedCount).toBe(1)
    expect(newTransactions.length).toBe(result.transactions.length)
  })
})
