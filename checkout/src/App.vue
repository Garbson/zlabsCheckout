<script setup>
import { useCheckoutStore } from './stores/checkout'
import CheckoutDialog from './components/CheckoutDialog.vue'
import AiizeLogo from './components/AiizeLogo.vue'

const store = useCheckoutStore()

function openCheckout() {
  store.openCheckout({
    id: 'order-001',
    amount: 14990,
    description: 'Plano Pro - Mensal',
  })
}
</script>

<template>
  <div class="min-h-screen bg-offwhite flex items-center justify-center p-4">
    <div class="text-center space-y-8">
      <div class="flex flex-col items-center gap-4">
        <AiizeLogo :size="180" />
        <p class="text-gray-400 font-light">Clique no botão para testar o checkout</p>
      </div>

      <button
        @click="openCheckout"
        class="px-8 py-4 bg-blue text-white rounded-2xl text-lg font-semibold hover:bg-blue-hover transition-all shadow-xl shadow-blue/25 active:scale-[0.97]"
      >
        Pagar R$ 149,90
      </button>

      <div class="text-xs text-gray-400 space-y-1">
        <p>Integração Direta - API Cora (mTLS)</p>
        <p>PIX / Boleto</p>
      </div>
    </div>
  </div>

  <CheckoutDialog />
</template>
