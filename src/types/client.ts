export const ClientStatus = {
  New: 'new',
  Active: 'active',
  Blocked: 'blocked',
} as const

export type ClientStatus = typeof ClientStatus[keyof typeof ClientStatus]

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  status: ClientStatus
  createdAt: string
}

export type ClientCreatePayload = Omit<Client, 'id' | 'createdAt'>
export type ClientUpdatePayload = Omit<Client, 'createdAt'>

export const CLIENT_STATUS_OPTIONS: { label: string; value: ClientStatus }[] = [
  { label: 'Новый', value: ClientStatus.New },
  { label: 'Активный', value: ClientStatus.Active },
  { label: 'Заблокирован', value: ClientStatus.Blocked },
]

export const CLIENT_STATUS_FILTER_OPTIONS = [
  { label: 'Все статусы', value: null },
  ...CLIENT_STATUS_OPTIONS,
]
