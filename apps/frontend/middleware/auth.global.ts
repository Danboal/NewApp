export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()
  const publicPaths = ['/login', '/auth/callback']
  const isPublic = publicPaths.some((p) => to.path.startsWith(p))
    || to.path.startsWith('/share/accept')

  if (!authStore.loading && !authStore.isAuthenticated && !isPublic) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
