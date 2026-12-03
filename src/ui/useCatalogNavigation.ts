import { useStore } from '../domain/useStore.ts'
import { useRouter } from './useRouter.ts'

/** Shared by header, category grid and footer: filter the catalog and jump to it. */
export function useCatalogNavigation() {
  const { setCategoryId, setQuery } = useStore()
  const { navigate } = useRouter()
  return {
    showCategory(categoryId: number | null) {
      setCategoryId(categoryId)
      navigate('/#catalogo')
    },
    showSearch(query: string) {
      setQuery(query)
      navigate('/#catalogo')
    },
  }
}
