import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/clients' },
    { path: '/clients', name: 'clients', component: () => import('@/pages/ClientsPage.vue') },
    { path: '/clients/new', name: 'client-new', component: () => import('@/pages/ClientFormPage.vue') },
    { path: '/clients/:id/edit', name: 'client-edit', component: () => import('@/pages/ClientFormPage.vue') },
  ],
})

export default router
