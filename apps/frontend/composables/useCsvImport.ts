import {
  parseCsvBySource,
  type ImportResult,
  type ParsedTransaction,
  type TransactionSource,
} from '@app/shared'

export function useCsvImport() {
  const { apiFetch } = useApi()
  const previewTransactions = ref<ParsedTransaction[]>([])
  const previewErrors = ref<string[]>([])
  const importing = ref(false)
  const lastResult = ref<ImportResult | null>(null)

  function previewFile(source: TransactionSource, file: File) {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const buffer = reader.result
        if (!buffer) {
          reject(new Error('ファイルの読み込みに失敗しました'))
          return
        }
        const result = parseCsvBySource(source, buffer as ArrayBuffer)
        previewTransactions.value = result.transactions
        previewErrors.value = result.errors
        resolve()
      }
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(file)
    })
  }

  async function importFile(source: TransactionSource, file: File) {
    importing.value = true
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('source', source)

      const config = useRuntimeConfig()
      const authStore = useAuthStore()
      const headers: HeadersInit = {}
      if (authStore.accessToken) {
        headers.Authorization = `Bearer ${authStore.accessToken}`
      }

      const response = await fetch(`${config.public.apiBaseUrl}/transactions/import`, {
        method: 'POST',
        headers,
        body: formData,
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const result = await response.json() as ImportResult
      lastResult.value = result
      return result
    } finally {
      importing.value = false
    }
  }

  function resetPreview() {
    previewTransactions.value = []
    previewErrors.value = []
    lastResult.value = null
  }

  return {
    previewTransactions,
    previewErrors,
    importing,
    lastResult,
    previewFile,
    importFile,
    resetPreview,
  }
}
