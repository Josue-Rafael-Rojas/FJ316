import { accountFieldLabel, bankLabel, paymentHint, paymentLabel } from '../domain/labels.ts'
import type { StoreState } from '../domain/types.ts'

export function AccountBlock({ account }: { account: StoreState['paymentAccounts'][number] }) {
  const rows = Object.entries(account.accountData).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1] !== '')
  return (
    <div className="account">
      <p className="account-method">{paymentLabel(account.method)}</p>
      <p>{paymentHint(account.method)}</p>
      {account.bankCode ? <p>Banco {bankLabel(account.bankCode)}</p> : null}
      {rows.map(([key, value]) => (
        <p key={key}>
          <span>{accountFieldLabel(key)}</span>
          {value}
        </p>
      ))}
    </div>
  )
}
