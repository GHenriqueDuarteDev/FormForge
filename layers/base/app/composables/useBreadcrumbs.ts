export function useBreadcrumbs() {
  const route = useRoute()

  return computed(() => {
    const current = route.meta.breadcrumb
    const title = current?.title ?? 'Início'

    if (route.path === '/') {
      return [{ title }]
    }

    return [{ title: 'Início', to: '/' }, { title }]
  })
}
