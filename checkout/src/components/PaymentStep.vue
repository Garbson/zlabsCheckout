<script setup>
import { ref } from 'vue'
import { useCheckoutStore } from '../stores/checkout'

const store = useCheckoutStore()
const name = ref(store.order.customerName || 'Cliente Teste')
const email = ref(store.order.customerEmail || 'teste@aiize.com.br')
const document = ref(store.order.customerDocument || '020.662.304-64')
const zipCode = ref(store.order.customerZipCode || '01310-100')
const street = ref(store.order.customerStreet || 'Avenida Paulista')
const number = ref(store.order.customerNumber || '1374')
const district = ref(store.order.customerDistrict || 'Bela Vista')
const city = ref(store.order.customerCity || 'São Paulo')
const state = ref(store.order.customerState || 'SP')
const complement = ref(store.order.customerComplement || 'Apto 42')

function formatCPF(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

function formatCEP(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 5) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

function onDocumentInput(e) {
  document.value = formatCPF(e.target.value)
}

function onZipCodeInput(e) {
  zipCode.value = formatCEP(e.target.value)
}

async function submit() {
  store.order.customerName = name.value
  store.order.customerEmail = email.value
  store.order.customerDocument = document.value.replace(/\D/g, '')
  if (store.paymentMethod === 'boleto') {
    store.order.customerZipCode = zipCode.value
    store.order.customerStreet = street.value
    store.order.customerNumber = number.value
    store.order.customerDistrict = district.value
    store.order.customerCity = city.value
    store.order.customerState = state.value
    store.order.customerComplement = complement.value
  }
  await store.processPayment()
}

const isAddressValid = () =>
  store.paymentMethod !== 'boleto' || (
    zipCode.value.replace(/\D/g, '').length === 8 &&
    street.value && number.value && district.value && city.value && state.value.length === 2
  )

const isValid = () => name.value && email.value && document.value.replace(/\D/g, '').length === 11 && isAddressValid()
</script>

<template>
  <div class="space-y-4">
    <!-- Método de pagamento -->
    <div>
      <label class="text-xs font-medium text-gray-400 uppercase tracking-wider">Método de pagamento</label>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <button
          @click="store.paymentMethod = 'pix'"
          :class="[
            'flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all',
            store.paymentMethod === 'pix'
              ? 'border-blue bg-blue/5 text-blue'
              : 'border-gray-200 text-gray-500 hover:border-gray-300'
          ]"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.66 9.53l-4.73 4.73a1.5 1.5 0 01-2.12 0L6.08 9.53a1.5 1.5 0 010-2.12l4.73-4.73a1.5 1.5 0 012.12 0l4.73 4.73a1.5 1.5 0 010 2.12zM6.08 14.47l4.73 4.73a1.5 1.5 0 002.12 0l4.73-4.73" />
          </svg>
          PIX
        </button>
        <button
          @click="store.paymentMethod = 'boleto'"
          :class="[
            'flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all',
            store.paymentMethod === 'boleto'
              ? 'border-blue bg-blue/5 text-blue'
              : 'border-gray-200 text-gray-500 hover:border-gray-300'
          ]"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
          </svg>
          Boleto
        </button>
      </div>
    </div>

    <!-- Form -->
    <div class="space-y-3">
      <div>
        <label class="block text-xs font-medium text-gray-400 mb-1">Nome completo</label>
        <input
          v-model="name"
          type="text"
          placeholder="João da Silva"
          class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
        />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-400 mb-1">E-mail</label>
        <input
          v-model="email"
          type="email"
          placeholder="joao@email.com"
          class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
        />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-400 mb-1">CPF</label>
        <input
          :value="document"
          @input="onDocumentInput"
          type="text"
          placeholder="000.000.000-00"
          maxlength="14"
          class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
        />
      </div>

      <!-- Endereço — obrigatório para boleto -->
      <template v-if="store.paymentMethod === 'boleto'">
        <div class="pt-1">
          <p class="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Endereço</p>
          <div class="grid grid-cols-2 gap-2">
            <div class="col-span-2">
              <input
                :value="zipCode"
                @input="onZipCodeInput"
                type="text"
                placeholder="CEP (00000-000)"
                maxlength="9"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div class="col-span-2">
              <input
                v-model="street"
                type="text"
                placeholder="Rua / Avenida"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div>
              <input
                v-model="number"
                type="text"
                placeholder="Número"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div>
              <input
                v-model="complement"
                type="text"
                placeholder="Complemento"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div class="col-span-2">
              <input
                v-model="district"
                type="text"
                placeholder="Bairro"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div>
              <input
                v-model="city"
                type="text"
                placeholder="Cidade"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all"
              />
            </div>
            <div>
              <input
                v-model="state"
                type="text"
                placeholder="UF (ex: SP)"
                maxlength="2"
                class="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-navy placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue transition-all uppercase"
              />
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Submit -->
    <button
      @click="submit"
      :disabled="!isValid() || store.loading"
      :class="[
        'w-full py-3 rounded-xl text-sm font-semibold transition-all',
        isValid() && !store.loading
          ? 'bg-blue text-white hover:bg-blue-hover shadow-lg shadow-blue/25 active:scale-[0.98]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
      ]"
    >
      <span v-if="store.loading" class="flex items-center justify-center gap-2">
        <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Processando...
      </span>
      <span v-else>
        Pagar {{ store.formattedAmount }}
      </span>
    </button>

    <p v-if="store.error" class="text-xs text-red-500 text-center">{{ store.error }}</p>

  </div>
</template>
