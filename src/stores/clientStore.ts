import { defineStore } from 'pinia'
import { ref } from 'vue'
import { clientsApi } from '@/api/clients'
import type { Client, ClientCreatePayload, ClientUpdatePayload } from '@/types/client'

export const useClientStore = defineStore('clients', () => {
  const clients = ref<Client[]>([])
  const loading = ref(false)

  async function fetchClients() {
    loading.value = true
    try {
      clients.value = await clientsApi.fetchAll()
    } finally {
      loading.value = false
    }
  }

  async function fetchClientById(id: number): Promise<Client> {
    return clientsApi.fetchById(id)
  }

  async function createClient(payload: ClientCreatePayload): Promise<Client> {
    const newClient = await clientsApi.create(payload)
    clients.value.unshift(newClient)
    return newClient
  }

  async function updateClient(payload: ClientUpdatePayload): Promise<Client> {
    const updated = await clientsApi.update(payload)
    const index = clients.value.findIndex((c) => c.id === updated.id)
    if (index !== -1) clients.value[index] = updated
    return updated
  }

  async function deleteClient(id: number): Promise<void> {
    await clientsApi.remove(id)
    clients.value = clients.value.filter((c) => c.id !== id)
  }

  return {
    clients,
    loading,
    fetchClients,
    fetchClientById,
    createClient,
    updateClient,
    deleteClient,
  }
})
