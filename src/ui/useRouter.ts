import { createContext, useContext } from 'react'

export interface RouterApi {
  path: string
  navigate: (to: string) => void
}

export const RouterContext = createContext<RouterApi | null>(null)

export function useRouter(): RouterApi {
  const value = useContext(RouterContext)
  if (!value) throw new Error('useRouter fuera del proveedor')
  return value
}
