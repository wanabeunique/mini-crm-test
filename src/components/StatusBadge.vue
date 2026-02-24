<script setup lang="ts">
import { ClientStatus } from '@/types/client'

defineProps<{ status: ClientStatus }>()

const labelMap: Record<ClientStatus, string> = {
  [ClientStatus.New]: 'Новый',
  [ClientStatus.Active]: 'Активный',
  [ClientStatus.Blocked]: 'Заблокирован',
}

const severityMap: Record<ClientStatus, string> = {
  [ClientStatus.New]: 'info',
  [ClientStatus.Active]: 'success',
  [ClientStatus.Blocked]: 'danger',
}
</script>

<template>
  <Tag :value="labelMap[status]" :severity="severityMap[status]" />
</template>
