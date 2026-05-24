<script setup>
import { useCheckoutStore } from '../stores/checkout'

const store = useCheckoutStore()
</script>

<template>
  <div class="text-center py-4 space-y-4">
    <div class="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
      <svg class="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </div>

    <div>
      <h3 class="text-lg font-semibold text-navy">Pagamento confirmado!</h3>
      <p class="text-sm text-gray-400 mt-1">
        Seu pagamento de {{ store.formattedAmount }} foi processado com sucesso.
      </p>
    </div>

    <div class="bg-offwhite rounded-xl p-4 text-left space-y-2">
      <div class="flex justify-between text-sm">
        <span class="text-gray-400">Pedido</span>
        <span class="text-navy font-medium">{{ store.order.description }}</span>
      </div>
      <div class="flex justify-between text-sm">
        <span class="text-gray-400">Transação</span>
        <span class="text-navy font-mono text-xs">{{ store.pixData.transactionId }}</span>
      </div>
    </div>

    <button
      @click="store.closeCheckout"
      class="w-full py-3 rounded-xl text-sm font-semibold bg-blue text-white hover:bg-blue-hover transition-all active:scale-[0.98] shadow-lg shadow-blue/25"
    >
      Fechar
    </button>
  </div>
</template>
