import type { TransactionSource } from '../schemas/index.js'
import { parseFukuokaCsv, parseNishiNipponCsv } from './parse-bank.js'
import { parsePayPayCsv } from './parse-paypay.js'
import type { ParseCsvResult } from './utils.js'

export function parseCsvBySource(
  source: TransactionSource,
  buffer: ArrayBuffer | Uint8Array | string,
): ParseCsvResult {
  switch (source) {
    case 'paypay':
      return parsePayPayCsv(buffer)
    case 'nishi_nippon':
      return parseNishiNipponCsv(buffer)
    case 'fukuoka':
      return parseFukuokaCsv(buffer)
    default: {
      const _exhaustive: never = source
      return _exhaustive
    }
  }
}

export * from './parse-paypay.js'
export * from './parse-bank.js'
export * from './utils.js'
