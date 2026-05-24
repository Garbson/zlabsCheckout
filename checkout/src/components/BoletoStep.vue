<script setup>
import { ref } from 'vue'
import { useCheckoutStore } from '../stores/checkout'

const store = useCheckoutStore()
const copiedBarcode = ref(false)
const copiedPix = ref(false)
const payError = ref(null)

async function payInStage() {
  payError.value = null
  try {
    const invoiceId = store.boletoData.transactionId
    if (!invoiceId || invoiceId.startsWith('mock')) {
      payError.value = 'Sem invoice real para pagar (usando mock)'
      return
    }
    await store.payInvoice(invoiceId)
  } catch (err) {
    payError.value = err.message
  }
}

async function copyBarcode() {
  try {
    await navigator.clipboard.writeText(store.boletoData.barcode)
    copiedBarcode.value = true
    setTimeout(() => (copiedBarcode.value = false), 2000)
  } catch {
    copiedBarcode.value = false
  }
}

async function copyPixCode() {
  try {
    await navigator.clipboard.writeText(store.boletoData.pixCode)
    copiedPix.value = true
    setTimeout(() => (copiedPix.value = false), 2000)
  } catch {
    copiedPix.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- Boleto info -->
    <div class="text-center">
      <div class="w-14 h-14 bg-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
        <svg class="w-7 h-7 text-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
      </div>
      <h3 class="text-sm font-semibold text-navy">Boleto gerado</h3>
      <p class="text-xs text-gray-400 mt-1">Copie a linha digitável ou baixe o PDF</p>
    </div>

    <!-- Linha digitável -->
    <div>
      <label class="text-xs font-medium text-gray-400 uppercase tracking-wider">Linha digitável</label>
      <div class="mt-1.5 bg-offwhite rounded-xl p-3 text-xs text-gray-600 font-mono break-all">
        {{ store.boletoData.barcode }}
      </div>
      <button
        @click="copyBarcode"
        :class="[
          'mt-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all',
          copiedBarcode
            ? 'bg-success text-white'
            : 'bg-blue text-white hover:bg-blue-hover active:scale-[0.98]'
        ]"
      >
        <span v-if="copiedBarcode" class="flex items-center justify-center gap-1.5">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          Copiado!
        </span>
        <span v-else class="flex items-center justify-center gap-1.5">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
          </svg>
          Copiar linha digitável
        </span>
      </button>
    </div>

    <!-- PDF do boleto -->
    <a
      v-if="store.boletoData.url && store.boletoData.url !== '#'"
      :href="store.boletoData.url"
      target="_blank"
      rel="noopener"
      class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold border-2 border-blue text-blue hover:bg-blue/5 transition-all active:scale-[0.98]"
    >
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
      Baixar boleto PDF
    </a>

    <!-- PIX alternativo (Cora envia PIX junto com boleto) -->
    <div v-if="store.boletoData.pixCode" class="border-t border-gray-100 pt-4">
      <p class="text-xs text-gray-400 text-center mb-2">Ou pague via PIX</p>
      <div class="bg-offwhite rounded-xl p-3 text-xs text-gray-500 font-mono break-all max-h-16 overflow-y-auto">
        {{ store.boletoData.pixCode }}
      </div>
      <button
        @click="copyPixCode"
        :class="[
          'mt-2 w-full py-2 rounded-xl text-xs font-semibold transition-all',
          copiedPix
            ? 'bg-success text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 active:scale-[0.98]'
        ]"
      >
        {{ copiedPix ? 'Copiado!' : 'Copiar código PIX' }}
      </button>
    </div>

    <!-- Vencimento -->
    <div v-if="store.boletoData.expiresAt" class="text-center">
      <p class="text-xs text-gray-400">
        Vencimento: <span class="font-medium text-navy">{{ new Date(store.boletoData.expiresAt).toLocaleDateString('pt-BR') }}</span>
      </p>
    </div>

    <!-- Dev: pagar em stage / simular -->
    <div class="text-center space-y-2">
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
        <span v-else>(stage) Pagar este boleto</span>
      </button>

      <p v-if="payError" class="text-xs text-red-500">{{ payError }}</p>

      <button
        @click="store.simulateSuccess"
        class="text-xs text-gray-400 hover:text-blue underline transition-colors"
      >
        (dev) Simular pagamento confirmado
      </button>

      <button
        @click="store.currentStep = 'payment'"
        class="block mx-auto text-xs text-gray-400 hover:text-navy transition-colors"
      >
        ← Voltar
      </button>
    </div>
  </div>
</template>
