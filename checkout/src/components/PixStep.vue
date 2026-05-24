<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useCheckoutStore } from '../stores/checkout'

const store = useCheckoutStore()
const copied = ref(false)
const payError = ref(null)
let pollInterval = null

async function copyCode() {
  try {
    await navigator.clipboard.writeText(store.pixData.qrCode)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    copied.value = false
  }
}

async function payInStage() {
  payError.value = null
  try {
    const invoiceId = store.pixData.transactionId
    if (!invoiceId || invoiceId.startsWith('mock')) {
      payError.value = 'Sem invoice real para pagar (usando mock)'
      return
    }
    await store.payInvoice(invoiceId)
  } catch (err) {
    payError.value = err.message
  }
}

onMounted(() => {
  if (store.pixData.transactionId) {
    pollInterval = setInterval(async () => {
      const status = await store.checkPaymentStatus(store.pixData.transactionId)
      if (status === 'PAID') clearInterval(pollInterval)
    }, 5000)
  }
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
})
</script>

<template>
  <div class="space-y-5 text-center">
    <!-- QR Code placeholder -->
    <div class="flex flex-col items-center gap-3">
      <div class="w-48 h-48 bg-offwhite rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center">
        <img
          v-if="store.pixData.qrCodeBase64"
          :src="`data:image/png;base64,${store.pixData.qrCodeBase64}`"
          alt="QR Code PIX"
          class="w-full h-full object-contain p-2"
        />
        <div v-else class="text-center p-4">
          <svg class="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" />
          </svg>
          <p class="text-xs text-gray-400">QR Code</p>
        </div>
      </div>

      <p class="text-sm text-gray-500">
        Escaneie o QR Code ou copie o código PIX
      </p>
    </div>

    <!-- Copia e cola -->
    <div class="relative">
      <div class="bg-offwhite rounded-xl p-3 text-xs text-gray-500 font-mono break-all max-h-20 overflow-y-auto">
        {{ store.pixData.qrCode }}
      </div>
      <button
        @click="copyCode"
        :class="[
          'mt-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all',
          copied
            ? 'bg-success text-white'
            : 'bg-blue text-white hover:bg-blue-hover active:scale-[0.98]'
        ]"
      >
        <span v-if="copied" class="flex items-center justify-center gap-1.5">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          Copiado!
        </span>
        <span v-else>Copiar código PIX</span>
      </button>
    </div>

    <!-- Status -->
    <div class="flex items-center justify-center gap-2 text-xs text-gray-400">
      <svg class="animate-spin w-3.5 h-3.5 text-blue" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span>Aguardando pagamento...</span>
    </div>

    <!-- Stage: pagar invoice real -->
    <div class="space-y-2">
      <button
        @click="payInStage"
        :disabled="store.loading"
        :class="[
          'w-full py-2.5 rounded-xl text-sm font-semibold transition-all',
          store.loading
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-success/10 text-success hover:bg-success/20 border border-success/30 active:scale-[0.98]'
        ]"
      >
        <span v-if="store.loading" class="flex items-center justify-center gap-2">
          <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Pagando...
        </span>
        <span v-else>(stage) Pagar este PIX</span>
      </button>

      <p v-if="payError" class="text-xs text-red-500 text-center">{{ payError }}</p>

      <button
        @click="store.simulateSuccess"
        class="text-xs text-gray-400 hover:text-blue underline transition-colors block mx-auto"
      >
        (dev) Simular pagamento confirmado
      </button>
    </div>

    <button
      @click="store.currentStep = 'payment'"
      class="text-xs text-gray-400 hover:text-navy transition-colors"
    >
      ← Voltar
    </button>
  </div>
</template>
