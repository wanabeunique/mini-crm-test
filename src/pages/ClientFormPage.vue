<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useClientStore } from '@/stores/clientStore'
import { ClientStatus } from '@/types/client'
import type { ClientCreatePayload } from '@/types/client'
import { CLIENT_STATUS_OPTIONS } from '@/types/client'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const store = useClientStore()

const isEdit = computed(() => route.name === 'client-edit')
const clientId = computed(() => {
  const id = Array.isArray(route.params.id) ? route.params.id[0] : route.params.id
  return Number(id)
})

const pageTitle = computed(() => (isEdit.value ? 'Редактирование клиента' : 'Новый клиент'))

const loading = ref(false)
const saving = ref(false)
const submitted = ref(false)

const form = ref<ClientCreatePayload>({
  name: '',
  email: '',
  phone: '',
  status: ClientStatus.New,
})

const statusOptions = CLIENT_STATUS_OPTIONS

onMounted(async () => {
  if (!isEdit.value) return
  loading.value = true
  try {
    const client = await store.fetchClientById(clientId.value)
    form.value = {
      name: client.name,
      email: client.email,
      phone: client.phone,
      status: client.status,
    }
  } catch {
    toast.add({ severity: 'error', summary: 'Ошибка', detail: 'Клиент не найден', life: 3000 })
    router.push({ name: 'clients' })
  } finally {
    loading.value = false
  }
})

const nameError = computed(() => {
  if (!submitted.value) return ''
  if (!form.value.name.trim()) return 'Имя обязательно'
  if (form.value.name.trim().length < 2) return 'Минимум 2 символа'
  return ''
})

const emailError = computed(() => {
  if (!submitted.value) return ''
  if (!form.value.email.trim()) return 'Email обязателен'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) return 'Некорректный email'
  return ''
})

const phoneError = computed(() => {
  if (!submitted.value) return ''
  if (!form.value.phone.trim()) return 'Телефон обязателен'
  if (!/^\+?[\d\s\-()]{7,20}$/.test(form.value.phone)) return 'Некорректный телефон'
  return ''
})

const isValid = computed(
  () => !nameError.value && !emailError.value && !phoneError.value,
)

async function onSave() {
  submitted.value = true
  if (!isValid.value) return

  saving.value = true
  try {
    if (isEdit.value) {
      await store.updateClient({ id: clientId.value, ...form.value })
      toast.add({ severity: 'success', summary: 'Сохранено', detail: 'Клиент обновлён', life: 3000 })
    } else {
      await store.createClient(form.value)
      toast.add({ severity: 'success', summary: 'Создан', detail: 'Клиент добавлен', life: 3000 })
    }
    router.push({ name: 'clients' })
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: isEdit.value ? 'Не удалось сохранить клиента' : 'Не удалось создать клиента',
      life: 3000,
    })
  } finally {
    saving.value = false
  }
}

function onCancel() {
  router.push({ name: 'clients' })
}
</script>

<template>
  <div class="form-page">
    <div class="form-header">
      <Button
        icon="pi pi-arrow-left"
        text
        severity="secondary"
        aria-label="Назад"
        @click="onCancel"
      />
      <h1 class="page-title">{{ pageTitle }}</h1>
    </div>

    <div v-if="loading" class="form-loading">
      <ProgressSpinner style="width: 48px; height: 48px" />
    </div>

    <Card v-else class="form-card">
      <template #content>
        <form class="form-grid" @submit.prevent="onSave" novalidate>
          <!-- Имя -->
          <div class="field">
            <label for="name" class="field-label">Имя <span class="required">*</span></label>
            <InputText
              id="name"
              v-model="form.name"
              :invalid="!!nameError"
              placeholder="Введите имя"
              fluid
            />
            <small v-if="nameError" class="field-error">{{ nameError }}</small>
          </div>

          <!-- Email -->
          <div class="field">
            <label for="email" class="field-label">Email <span class="required">*</span></label>
            <InputText
              id="email"
              v-model="form.email"
              type="email"
              :invalid="!!emailError"
              placeholder="example@mail.com"
              fluid
            />
            <small v-if="emailError" class="field-error">{{ emailError }}</small>
          </div>

          <!-- Телефон -->
          <div class="field">
            <label for="phone" class="field-label">Телефон <span class="required">*</span></label>
            <InputText
              id="phone"
              v-model="form.phone"
              :invalid="!!phoneError"
              placeholder="+7 900 000 00 00"
              fluid
            />
            <small v-if="phoneError" class="field-error">{{ phoneError }}</small>
          </div>

          <!-- Статус -->
          <div class="field">
            <label for="status" class="field-label">Статус</label>
            <Select
              id="status"
              v-model="form.status"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              fluid
            />
          </div>
        </form>
      </template>

      <template #footer>
        <div class="form-actions">
          <Button label="Отмена" severity="secondary" outlined @click="onCancel" />
          <Button
            :label="isEdit ? 'Сохранить' : 'Создать'"
            icon="pi pi-check"
            :loading="saving"
            @click="onSave"
          />
        </div>
      </template>
    </Card>
  </div>
</template>

<style scoped>
.form-page {
  max-width: 640px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.form-loading {
  display: flex;
  justify-content: center;
  padding: 4rem;
}

.form-card {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.field-label {
  font-weight: 600;
  font-size: 0.875rem;
}

.required {
  color: var(--p-red-500);
}

.field-error {
  color: var(--p-red-500);
  font-size: 0.8rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}
</style>
