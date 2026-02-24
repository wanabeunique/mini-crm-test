import { ClientStatus } from '@/types/client'
import type { Client, ClientCreatePayload, ClientUpdatePayload } from '@/types/client'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

let nextId = 11

const db: Client[] = [
  { id: 1, name: 'Алексей Иванов', email: 'alexey@example.com', phone: '+7 900 111 22 33', status: ClientStatus.Active, createdAt: '2024-01-15T10:00:00Z' },
  { id: 2, name: 'Мария Петрова', email: 'maria@example.com', phone: '+7 900 222 33 44', status: ClientStatus.New, createdAt: '2024-02-20T09:30:00Z' },
  { id: 3, name: 'Дмитрий Сидоров', email: 'dmitry@example.com', phone: '+7 900 333 44 55', status: ClientStatus.Blocked, createdAt: '2024-03-05T14:15:00Z' },
  { id: 4, name: 'Ольга Козлова', email: 'olga@example.com', phone: '+7 900 444 55 66', status: ClientStatus.Active, createdAt: '2024-03-12T11:45:00Z' },
  { id: 5, name: 'Иван Новиков', email: 'ivan@example.com', phone: '+7 900 555 66 77', status: ClientStatus.New, createdAt: '2024-04-01T08:00:00Z' },
  { id: 6, name: 'Екатерина Морозова', email: 'kate@example.com', phone: '+7 900 666 77 88', status: ClientStatus.Active, createdAt: '2024-04-18T16:20:00Z' },
  { id: 7, name: 'Сергей Волков', email: 'sergey@example.com', phone: '+7 900 777 88 99', status: ClientStatus.Blocked, createdAt: '2024-05-03T13:00:00Z' },
  { id: 8, name: 'Наталья Соколова', email: 'natalia@example.com', phone: '+7 900 888 99 00', status: ClientStatus.Active, createdAt: '2024-05-22T10:30:00Z' },
  { id: 9, name: 'Андрей Лебедев', email: 'andrey@example.com', phone: '+7 900 999 00 11', status: ClientStatus.New, createdAt: '2024-06-10T12:00:00Z' },
  { id: 10, name: 'Татьяна Попова', email: 'tatiana@example.com', phone: '+7 901 000 11 22', status: ClientStatus.Active, createdAt: '2024-06-28T15:45:00Z' },
]

export const clientsApi = {
  async fetchAll(): Promise<Client[]> {
    await delay(600)
    return structuredClone(db)
  },

  async fetchById(id: number): Promise<Client> {
    await delay(300)
    const client = db.find((c) => c.id === id)
    if (!client) throw new Error(`Клиент с id=${id} не найден`)
    return structuredClone(client)
  },

  async create(payload: ClientCreatePayload): Promise<Client> {
    await delay(500)
    const newClient: Client = {
      ...payload,
      id: nextId++,
      createdAt: new Date().toISOString(),
    }
    db.push(newClient)
    return structuredClone(newClient)
  },

  async update(payload: ClientUpdatePayload): Promise<Client> {
    await delay(500)
    const index = db.findIndex((c) => c.id === payload.id)
    if (index === -1) throw new Error(`Клиент с id=${payload.id} не найден`)
    const updated: Client = { ...db[index]!, ...payload }
    db[index] = updated
    return structuredClone(updated)
  },

  async remove(id: number): Promise<void> {
    await delay(400)
    const index = db.findIndex((c) => c.id === id)
    if (index === -1) throw new Error(`Клиент с id=${id} не найден`)
    db.splice(index, 1)
  },
}
