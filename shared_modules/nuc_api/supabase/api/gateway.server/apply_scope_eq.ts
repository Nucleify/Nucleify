import { type GatewayListScope } from 'nuc_server'

export function applyScopeEq<T>(
  q: T,
  scope: GatewayListScope,
  column: string
): T {
  if (scope.mode === 'own')
    return (q as { eq: (c: string, v: string) => T }).eq(column, scope.userId)
  return q
}
