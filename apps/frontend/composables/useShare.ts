import type { Partner, ShareInviteResponse } from '@app/shared'
import QRCode from 'qrcode'

export function useShare() {
  const { apiFetch } = useApi()
  const invite = ref<ShareInviteResponse | null>(null)
  const partners = ref<Partner[]>([])
  const qrDataUrl = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function createInvite() {
    loading.value = true
    error.value = null
    try {
      const data = await apiFetch<ShareInviteResponse>('/sharing/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      invite.value = data
      qrDataUrl.value = await QRCode.toDataURL(data.inviteUrl, { width: 280, margin: 2 })
      return data
    } catch (e) {
      error.value = e instanceof Error ? e.message : '招待の作成に失敗しました'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function acceptInvite(token: string) {
    loading.value = true
    error.value = null
    try {
      await apiFetch('/sharing/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
    } catch (e) {
      error.value = e instanceof Error ? e.message : '共有の承認に失敗しました'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchPartners() {
    loading.value = true
    error.value = null
    try {
      partners.value = await apiFetch<Partner[]>('/sharing/partners')
      return partners.value
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'パートナー取得に失敗しました'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    invite,
    partners,
    qrDataUrl,
    loading,
    error,
    createInvite,
    acceptInvite,
    fetchPartners,
  }
}
