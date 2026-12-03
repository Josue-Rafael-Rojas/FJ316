import { formatUsd, formatVes, moneyGreater } from '../domain/money.ts'

export function Money({
  usd,
  compare,
  ves,
}: {
  usd: string
  compare?: string | null
  ves?: string
}) {
  const showCompare = compare != null && compare !== '' && moneyGreater(compare, usd)
  return (
    <p className="price">
      {showCompare ? <s>{formatUsd(compare)}</s> : null}
      <strong>{formatUsd(usd)}</strong>
      {ves ? <span className="ves">{formatVes(ves)}</span> : null}
    </p>
  )
}
