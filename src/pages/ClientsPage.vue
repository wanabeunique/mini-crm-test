<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { useClientStore } from '@/stores/clientStore'
import { useDebounce } from '@/composables/useDebounce'
import StatusBadge from '@/components/StatusBadge.vue'
import { ClientStatus } from '@/types/client'
import type { Client } from '@/types/client'
import { CLIENT_STATUS_FILTER_OPTIONS } from '@/types/client'
import { formatDate } from '@/utils/formatDate'

const router = useRouter()
const toast = useToast()
const confirm = useConfirm()
const store = useClientStore()

const SESSION_KEY_SEARCH = 'crm_search'
const SESSION_KEY_STATUS = 'crm_status'

const searchRaw = ref(sessionStorage.getItem(SESSION_KEY_SEARCH) ?? '')
const VALID_STATUSES = Object.values(ClientStatus)
const savedStatus = sessionStorage.getItem(SESSION_KEY_STATUS) as ClientStatus
const statusFilter = ref<ClientStatus | null>(
  VALID_STATUSES.includes(savedStatus) ? savedStatus : null,
)
const currentPage = ref(0)
const rowsPerPage = ref(5)

const searchDebounced = useDebounce(searchRaw, 300)

const statusOptions = CLIENT_STATUS_FILTER_OPTIONS

onMounted(async () => {
  try {
    await store.fetchClients()
  } catch {
    toast.add({ severity: 'error', summary: 'Ошибка', detail: 'Не удалось загрузить клиентов', life: 3000 })
  }
})

const filteredClients = computed(() => {
  let list = store.clients

  const q = searchDebounced.value.trim().toLowerCase()
  if (q) {
    list = list.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q),
    )
  }

  if (statusFilter.value) {
    list = list.filter((c) => c.status === statusFilter.value)
  }

  return list
})

function onSearchInput() {
  sessionStorage.setItem(SESSION_KEY_SEARCH, searchRaw.value)
  currentPage.value = 0
}

function onStatusChange() {
  sessionStorage.setItem(SESSION_KEY_STATUS, statusFilter.value ?? '')
  currentPage.value = 0
}

function onPage(event: { page: number; rows: number }) {
  currentPage.value = event.page
  rowsPerPage.value = event.rows
}

function editClient(client: Client) {
  router.push({ name: 'client-edit', params: { id: client.id } })
}

function confirmDelete(client: Client) {
  confirm.require({
    message: `Удалить клиента «${client.name}»?`,
    header: 'Подтверждение удаления',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Отмена',
    acceptLabel: 'Удалить',
    accept: () => deleteClient(client),
  })
}

async function deleteClient(client: Client) {
  try {
    await store.deleteClient(client.id)
    toast.add({ severity: 'success', summary: 'Удалено', detail: `Клиент «${client.name}» удалён`, life: 3000 })
  } catch {
    toast.add({ severity: 'error', summary: 'Ошибка', detail: 'Не удалось удалить клиента', life: 3000 })
  }
}

</script>

<template>
  <div class="clients-page">
    <div class="page-header">
      <h1 class="page-title">Клиенты</h1>
      <Button
        label="Добавить клиента"
        icon="pi pi-plus"
        @click="router.push({ name: 'client-new' })"
      />
    </div>

    <!-- Фильтры -->
    <div class="filters">
      <IconField class="search-field">
        <InputIcon class="pi pi-search" />
        <InputText
          v-model="searchRaw"
          placeholder="Поиск по имени или email"
          @input="onSearchInput"
        />
      </IconField>
      <Select
        v-model="statusFilter"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        placeholder="Все статусы"
        class="status-select"
        @change="onStatusChange"
      />
    </div>

    <!-- Таблица -->
    <DataTable
      :value="filteredClients"
      :loading="store.loading"
      removable-sort
      paginator
      :rows="rowsPerPage"
      :first="currentPage * rowsPerPage"
      paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
      :rows-per-page-options="[5, 10, 20]"
      @page="onPage"
      empty-message="Клиенты не найдены"
      class="clients-table"
      striped-rows
    >
      <template #loading>
        <div class="table-loading">
          <ProgressSpinner style="width: 40px; height: 40px" />
          <span>Загрузка...</span>
        </div>
      </template>

      <Column field="name" header="Имя" sortable style="min-width: 160px" />
      <Column field="email" header="Email" sortable style="min-width: 200px" />
      <Column field="phone" header="Телефон" style="min-width: 160px" />
      <Column field="status" header="Статус" sortable style="min-width: 140px">
        <template #body="{ data }">
          <StatusBadge :status="data.status" />
        </template>
      </Column>
      <Column field="createdAt" header="Создан" sortable style="min-width: 120px">
        <template #body="{ data }">
          {{ formatDate(data.createdAt) }}
        </template>
      </Column>
      <Column header="Действия" style="min-width: 120px">
        <template #body="{ data }">
          <div class="actions">
            <Button
              icon="pi pi-pencil"
              severity="secondary"
              text
              rounded
              aria-label="Редактировать"
              @click="editClient(data)"
            />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              aria-label="Удалить"
              @click="confirmDelete(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>

  </div>
</template>

<style scoped>
.clients-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.search-field {
  flex: 1;
  min-width: 300px;
}

.search-field :deep(input) {
  width: 260px;
}

.status-select {
  min-width: 180px;
}

.table-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 2rem;
  color: var(--p-text-muted-color);
}

.actions {
  display: flex;
  gap: 0.25rem;
}
</style>
